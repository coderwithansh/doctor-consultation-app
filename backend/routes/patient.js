const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/authMiddleware');
const Patient = require('../model/patient');
const { computeAgeFromDob } = require('../utils/date');

const router = express.Router();
//get profile patient
router.get('/me', authenticate, 
    requireRole('patient'), async (req, res) => {
    const patient = await Patient.findById(req.user._id).select('-password -googleId');
    res.ok(patient, 'Patient profile fetched successfully');
}
);

// update patient profile
router.put('/onboarding/update', authenticate, requireRole('patient'),
    [
        body('name').optional().notEmpty(),
        body('phone').optional().isString(),
        body('dob').optional().isISO8601(),
        body('gender').optional().isIn(['male', 'female', 'other']),
        body('bloodGroup').optional().isString(),
        body('about').optional().isString(),

        body('emergencyContact').optional().isObject(),
        body('emergencyContact.name').optional().isString().notEmpty(),
        body('emergencyContact.phone').optional().isString().notEmpty(),
        body('emergencyContact.relationship').optional().isString().notEmpty(),
        
        body('medicalHistory').optional().isObject(),
        body('medicalHistory.allergies').optional().isString().notEmpty(),
        body('medicalHistory.currentMedications').optional().isString().notEmpty(),
        body('medicalHistory.chronicConditions').optional().isString().notEmpty(),
        
       
    ],validate ,
   async(req,res) => {
    try {
         const updated = {...req.body};

         if(updated.dob){
            updated.age = computeAgeFromDob(updated.dob)
         }
         delete updated.password;
         updated.isVerified = true; //Mark profile as verified on update
         const doc = await Patient.findByIdAndUpdate(req.user._id,updated, {new:true}).select('-password -googleId');
         res.ok(doc, 'Profile updated')
    } catch (error) {
        res.serverError("updated failed", [error.message])
    }
   }
 );
// update patient settings
 router.put(
  "/settings",
  authenticate,
  requireRole("patient"),
  async (req, res) => {
    try {
      const updated = { ...req.body };

      delete updated.password;
      delete updated.email;
      delete updated.googleId;

      const patient = await Patient.findByIdAndUpdate(
        req.user._id,
        updated,
        {
          new: true,
          runValidators: true,
        }
      ).select("-password -googleId");

      res.ok(patient, "Settings updated successfully");
    } catch (error) {
      res.serverError("Settings update failed", [error.message]);
    }
  }
);
router.patch(
  "/change-password",
  authenticate,
  requireRole("patient"),
  async (req, res) => {
    try {
      const {
        currentPassword,
        newPassword,
        confirmPassword,
      } = req.body;

      if (newPassword !== confirmPassword) {
        return res.badRequest("Passwords do not match");
      }

      const patient = await Patient.findById(req.user._id);

      const isMatch = await bcrypt.compare(
        currentPassword,
        patient.password
      );

      if (!isMatch) {
        return res.unauthorized("Current password is incorrect");
      }

      const hashedPassword = await bcrypt.hash(
        newPassword,
        12
      );

      await Patient.updateOne(
        { _id: patient._id },
        {
          $set: {
            password: hashedPassword,
          },
        }
      );

      res.ok(null, "Password changed successfully");
    } catch (error) {
      res.serverError(
        "Password change failed",
        [error.message]
      );
    }
  }
);
// Patient appointments
router.get("/patient/appointments", authenticate, async (req, res) => {
  try {
    const patientId = req.user.id || req.user._id;

    const appointments = await Appointment.find({ patientId })
      .populate(
        "patientId",
        "name email phone age gender dob bloodGroup emergencyContact profileImage"
      )
      .populate(
        "doctorId",
        "name email phone specialization hospitalInfo profileImage"
      )
      .sort({ createdAt: -1 });

    res.ok(appointments, "Patient appointments fetched successfully");
  } catch (error) {
    console.error("Patient appointments error", error);
    res.serverError("Failed to fetch patient appointments", [error.message]);
  }
});
module.exports = router;