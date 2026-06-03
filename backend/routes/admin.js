const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const JWT = require('jsonwebtoken');
const Admin = require("../model/Admin");
const bcrypt = require('bcryptjs');
const { authenticate, requireAdmin, requireRole, requirePermission } = require("../middleware/authMiddleware");
const Patient = require("../model/patient");
const Doctor = require('../model/doctor');
const Appointment = require("../model/Appointment");
const doctor = require("../model/doctor");
const Razorpay = require("razorpay");

const router = express.Router();
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const signToken = (id, type) =>
    JWT.sign({ id, type }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });


router.post('/auth/login', [
    body('email').isEmail(),
    body('password').notEmpty(),
], validate,
    async (req, res) => {
        try {
            const admin = await Admin.findOne({ email: req.body.email });
            if (!admin || !admin.isActive) {
                return res.unauthorized("Invalid Credencials or inactive account");
            }
            const validatePassword = await bcrypt.compare(req.body.password, admin.password);
            if (!validatePassword) {
                return res.unauthorized('Invalid Credencials or Correct Password')
            }
            admin.lastLogin = new Date();
            await admin.save();
            const token = signToken(admin._id, 'admin');
            res.ok({
                token,
                user: {
                    id: admin._id,
                    name: admin.name,
                    email: admin.email,
                    role: admin.role,
                    permissions: admin.permissions,
                    type: 'admin'
                }
            }, 'Admin login Successfully');
        } catch (error) {
            res.serverError('Login Failed', [error.message]);
        }
    }
)
// get admin profile
router.get('/profile', authenticate, requireAdmin, async (req, res) => {
    try {
        const admin = await Admin.findOne(req.user._id).select('-password');
        res.ok(admin, 'Admin profile fetched successfully!');
    } catch (error) {
        res.serverError('Admin profile fetch failed', [error.message]);
    }
}
)

// admin->dashbord

router.get('/dashboard', authenticate, requireAdmin, async (req, res) => {
    try {
        const [
            totalPatients,
            totalDoctors,
            totalAppointments,
            completedAppointments,
            pendingAppointments,
            totalRevenue
        ] = await Promise.all([
            Patient.countDocuments(),
            Doctor.countDocuments(),
            Appointment.countDocuments(),
            Appointment.countDocuments({ status: 'Completed' }),
            Appointment.countDocuments({ status: 'Scheduled' }),
            Appointment.aggregate([
                { $match: { status: 'Completed' } },
                { $group: { _id: null, total: { $sum: '$totalAmount' } } }
            ])
        ]);
        //get monthly revenue for 6 month
        const sixMonthAgo = new Date();
        sixMonthAgo.setMonth(sixMonthAgo.getMonth() - 6);

        const monthlyRevenue = await Appointment.aggregate([
            {
                $match: {
                    status: 'Completed',
                    createdAt: { $gte: sixMonthAgo }
                },
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    revenue: { $sum: '$totalAmount' }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        const [userGrowth, appointmentGrowths] = await Promise.all([
            Patient.aggregate([
                {
                    $match: {
                        createdAt: { $gte: sixMonthAgo }
                    },
                },
                {
                    $group: {
                        _id: {
                            year: { $year: '$createdAt' },
                            month: { $month: '$createdAt' }
                        },
                        patients: { $sum: 1 }
                    }
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } }
            ]),
            Appointment.aggregate([
                {
                    $match: {
                        createdAt: { $gte: sixMonthAgo }
                    },
                },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 }
                    }
                }
            ])
        ]);
        res.ok({
            stats: {
                totalPatients,
                totalDoctors,
                totalAppointments,
                completedAppointments,
                pendingAppointments,
                totalRevenue: totalRevenue[0]?.total || 0,
                monthlyRevenue,
                userGrowth,
                appointmentStats: appointmentGrowths
            }
        }, 'Admin dashboard fetched successfully!');

    } catch (error) {
        res.serverError('Admin dashboard fetch failed', [error.message]);
    }
})
// get all user
router.get('/users', authenticate, requireAdmin, requirePermission('userManagement'), async (req, res) => {
    try {
        const { page = 1, limit = 10, type, search } = req.query;
        const skip = (page - 1) * limit;

        let query = {};
        if (type) {
            query = { ...query, type };
        }
        if (search) {
            query = {
                ...query, $or: [
                    { name: { $regex: search, $option: 'i' } },
                    { email: { $regex: search, $option: 'i' } },
                ]
            }
        }
        const [patients, doctors] = await Promise.all([
            Patient.find(query).select('-password').skip(skip).limit(parseInt(limit)),
            Doctor.find(query).select('-password').skip(skip).limit(parseInt(limit))
        ]);

        const users = [
            ...patients.map(patient => ({ ...patient.toObject(), type: 'patient' })),
            ...doctors.map(doctors => ({ ...doctors.toObject(), type: 'doctor' })),
        ];

        res.ok(users, 'Users retrieved successfully!');
    } catch (error) {
        res.serverError('Failed to retrieve users', [error.message]);
    }
})

// update user status
router.put('/users/:userId/status', authenticate, requireAdmin, requirePermission('userManagement'), async (req, res) => {
    try {
        const { userId } = req.params;
        const { isActive } = req.body;

        //first check which collection the user belongs
        const patient = await Patient.findById(userId);
        const doctor = await Doctor.findById(userId);

        let updatedUser;

        if (patient) {
            updatedUser = await Patient.findByIdAndUpdate(userId, { isActive }, { new: true }).select('-password')
        } else if (doctor) {
            updatedUser = await Doctor.findByIdAndUpdate(userId, { isActive }, { new: true }).select('-password')
        } else {
            return res.notFound('User not found');
        };
        res.ok(updatedUser, 'User status updated successfully!');
    } catch (error) {
        res.serverError('Failed to update user status', [error.message]);
    }
})

// payment get for doctor
router.get('/payments', authenticate, requireAdmin, requirePermission('paymentManagement'), async (req, res) => {
    try {
        const { page = 1, limit = 10, payoutStatus } = req.query;
        const skip = (page - 1) * limit;
        let matchedQuery = { status: 'Completed' };
        if (payoutStatus) {
            matchedQuery.payoutStatus = payoutStatus;
        }
        //get complete appintment with payment
        const appointments = await Appointment.aggregate([
            {
                $match: matchedQuery
            },
            {
                $lookup: {
                    from: 'doctors',
                    localField: 'doctorId',
                    foreignField: '_id',
                    as: 'doctor' //output aarray filed
                }
            },
            // convert doctor array into single field
            {
                $unwind: '$doctor'
            },
            {
                $lookup: {
                    from: 'patients',
                    localField: 'patientId',
                    foreignField: '_id',
                    as: 'patient' //output aarray filed
                }
            },
            // convert doctor array into single field
            {
                $unwind: '$patient'
            },
            // select require field & rename join field
            {
                $project: {
                    _id: 1,
                    date: 1,
                    doctorName: '$doctor.name',
                    doctorEmail: '$doctor.email',
                    patientName: '$patient.name',
                    patientEmail: '$patient.email',
                    consultationFees: 1,
                    platformFees: 1,
                    totalAmount: 1,
                    paymentStatus: 1,
                    payoutStatus: 1,
                    payoutDate: 1,
                    createdAt: 1
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $skip: skip
            },
            {
                $limit: parseInt(limit)
            }
        ]);

        res.ok(appointments, 'Payments retrieved successfully!');
    } catch (error) {
        res.serverError('Failed to fetch payments', [error.message]);
    }
})

//process payout to doctor
router.put('/payments/:appointmentId/payout', authenticate, requireAdmin, requirePermission('paymentManagement'), async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { payoutStatus } = req.body;

        const appintment = await Appointment.findById(appointmentId);
        if (!appintment) {
            return res.notFound('Appintment not found');
        }
        if (appintment.status !== "Completed") {
            return res.badRequest('can only process payout for completed appintment');
        }
        const payoutAmount = appintment.consultationFees;
        const platformFees = appintment.platformFees;

        const updateData = {
            payoutStatus
        };

        if (payoutStatus === "Paid") {
            updateData.payoutDate = new Date();
        }
        const updatedAppointment = await Appointment.findByIdAndUpdate(
            appointmentId,
            updateData,
            { new: true }
        ).populate('doctorId', 'name email')
            .populate('patientId', 'name email');

        res.ok({
            ...updatedAppointment.toObject(),
            payoutAmount,
            platformFees,
            message: payoutStatus === 'Paid' ? `Payout marked as paid. Doctor recieives ₹${payoutAmount}, plateform keeps ₹${platformFees}`
                : `Payout marked as ${payoutStatus.toLowerCase()} Successfully!`
        }, `Payout marked as ${payoutStatus.toLowerCase()} Successfully!`)
    } catch (error) {
        res.serverError('Failed to payout payments', [error.message]);

    }
})

// CREATE PAYOUT ORDER
router.post('/create-payout-order', authenticate, requireAdmin, requirePermission('paymentManagement'), async (req, res) => {
    try {
        const { appointmentId } = req.body;

        // Find appointment
        const appointment =
            await Appointment.findById(appointmentId);
        if (!appointment) {
            return res.notFound(
                'Appointment not found'
            );
        }
        // Appointment should be completed
        if (appointment.status !== "Completed") {
            return res.badRequest(
                'Appointment not completed'
            );
        }
        // Patient payment should be paid
        if (appointment.paymentStatus !== "Paid") {
            return res.badRequest(
                'Patient payment pending'
            );
        }
        // Already paid check
        if (appointment.payoutStatus === "Paid") {
            return res.badRequest(
                'Doctor payout already completed'
            );
        }
        // Create Razorpay Order
        const order = await razorpay.orders.create({
            amount:
                appointment.consultationFees * 100,
            currency: "INR",

            receipt:
                `doctor_payout_${appointmentId}`,

            notes: {
                appointmentId:
                    appointment._id.toString(),
                doctorId:
                    appointment.doctorId.toString()
            }
        });
        // Send order data
        res.ok({
            success: true,
            orderId: order.id,
            amount:
                appointment.consultationFees,
            currency: "INR",
            key:
                process.env.RAZORPAY_KEY_ID
        }, 'Payout order created successfully');
    } catch (error) {
        console.log(error);
        res.serverError(
            'Failed to create payout order',
            [error.message]
        );
    }
}
);

// PAYOUT ANALYTICS
router.get('/payment-analytics', authenticate, requireAdmin, requirePermission('paymentManagement'), async (req, res) => {
    try {
        // Total Revenue
        const totalRevenueData =
            await Appointment.aggregate([
                {
                    $match: { paymentStatus: "Paid" }
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: { $sum: "$totalAmount" }
                    }
                }
            ]);
        // Total Doctor Paid
        const totalDoctorPaidData =
            await Appointment.aggregate([
                {
                    $match: { payoutStatus: "Paid" }
                },
                {
                    $group: {
                        _id: null,
                        totalDoctorPaid: { $sum: "$consultationFees" }
                    }
                }
            ]);
        // Platform Earnings
        const totalPlatformFeesData =
            await Appointment.aggregate([
                {
                    $match: { paymentStatus: "Paid" }
                },
                {
                    $group: {
                        _id: null,
                        totalPlatformFees: { $sum: "$platformFees" }
                    }
                }
            ]);
        // Pending Payout
        const pendingPayoutData =
            await Appointment.aggregate([
                {
                    $match: { payoutStatus: "Pending" }
                },
                {
                    $group: {
                        _id: null,
                        pendingAmount: { $sum: "$consultationFees" }
                    }
                }
            ]);
        // Cancelled Payout
        const cancelledPayoutData =
            await Appointment.aggregate([
                {
                    $match: { payoutStatus: "Cancelled" }
                },
                {
                    $group: {
                        _id: null,
                        cancelledAmount: { $sum: "$consultationFees" }
                    }
                }
            ]);
        res.ok({
            totalRevenue: totalRevenueData[0]?.totalRevenue || 0,
            totalDoctorPaid: totalDoctorPaidData[0]?.totalDoctorPaid || 0,
            totalPlatformFees: totalPlatformFeesData[0]?.totalPlatformFees || 0,
            pendingPayout: pendingPayoutData[0]?.pendingAmount || 0,
            cancelledPayout: cancelledPayoutData[0]?.cancelledAmount || 0,
        }, "Payment analytics fetched successfully");
    } catch (error) {
        res.serverError("Failed to fetch analytics", [error.message]);
    }
}
);
// GET REPORTS
router.get("/reports", authenticate, requireAdmin, requirePermission("paymentManagement"), async (req, res) => {
    try {
        const report = await Appointment.aggregate([
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$totalAmount" },
                    totalDoctorPayout: {
                        $sum: {
                            $cond: [
                                { $eq: ["$payoutStatus", "Paid"] }, "$consultationFees", 0
                            ]
                        }
                    },
                    totalPlatformEarnings: { $sum: "$platformFees" },
                    pendingPayout: {
                        $sum: {
                            $cond: [
                                { $eq: ["$payoutStatus", "Pending"] }, "$consultationFees", 0
                            ]
                        }
                    },
                    totalAppointments: { $sum: 1 }
                }
            }
        ]);
        res.ok(report[0] || {}, "Reports fetched successfully");
    } catch (error) {
        res.serverError("Failed to fetch reports", [error.message]);
    }
}
);
// GET DOCTOR PAYOUT REPORT
router.get(
    "/doctor-payout-report",
    authenticate,
    requireAdmin,
    requirePermission("paymentManagement"),
    async (req, res) => {
        try {
            const { doctorId } = req.query;
            let matchQuery = {payoutStatus: "Paid"
            };
            if (doctorId) {
                matchQuery.doctorId =new mongoose.Types.ObjectId(doctorId);
            }
            const reports = await Appointment.aggregate([
                {
                    $match: matchQuery
                },
                {
                    $lookup: {
                        from: "doctors",
                        localField: "doctorId",
                        foreignField: "_id",
                        as: "doctor"
                    }
                },
                {
                    $unwind: "$doctor"
                },
                {
                    $project: {
                        _id: 1,

                        doctorName: "$doctor.name",
                        doctorEmail: "$doctor.email",

                        consultationFees: 1,
                        platformFees: 1,
                        totalAmount: 1,

                        payoutStatus: 1, // IMPORTANT

                        payoutDate: 1,

                        razorpayPaymentId: 1,

                        createdAt: 1
                    }
                },
                {
                    $sort: {
                        payoutDate: -1
                    }
                }
            ]);
            res.ok(reports,"Doctor payout report fetched successfully");
        } catch (error) {
            res.serverError("Failed to fetch doctor payout report",[error.message]
            );

        }
    }
);
module.exports = router;