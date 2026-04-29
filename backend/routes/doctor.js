const express = require('express');
const { query, body } = require('express-validator');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/authMiddleware');
const Doctor = require('../model/doctor');

const router = express.Router();


router.get('/list', [
    query('search').optional().isString(),
    query('spacialization').optional().isString(),
    query('city').optional().isString(),
    query('category').optional().isString(),
    query('minFees').optional().isInt({ min: 0 }),
    query('maxFees').optional().isInt({ min: 0 }),
    query('sortBy').optional().isIn(['fees', 'experience', 'name', 'createdAt']),
    query('sortOrder').optional().isIn(['asc', 'desc']),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 })
],
    validate,
    async (req, res) => {
        try {
            const { search, spacialization, city, category,
                minFees, maxFees, sortBy = 'createdBy',
                sortOrder = 'desc', page = 1, limit = 20 } = req.query;

            const filter = { isVarifyd: true };
            if (spacialization) filter.spacialization = { $regex: `^${spacialization}$`, $options: 'i' }
            if (city) filter['hospitalInfo.city'] = { $regex: city, $options: 'i' }
            if (category) filter.category = category;
            if (minFees || maxFees) {
                filter.fees = {};
                if (minFees) filter.fees.$gte = Number(minFees);
                if (maxFees) filter.fees.$lte = Number(maxFees);
            }
            if (search) {
                filter.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { specialization: { $regex: search, $options: 'i' } },
                    { 'hospitalInfo.name': { $regex: search, $options: 'i' } },

                ]
            }

            const sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
            const skip = (Number(page - 1)) * Number(limit);

            const [items, total] = await Promise.all([
                Doctor.find(filter).select('-password -googleId').sort(sortOptions).skip(skip).limit(Number(limit)),
                Doctor.countDocuments(filter)
            ]);
            res.ok(items, 'Doctor list fetched successfully', { page: Number(page), limit: Number(limit), total });
        } catch (error) {
            console.error('Error fetching doctor list:', error);
            res.serverError('Error occurred while fetching doctor list', [error.message]);
        }
    })

//get profile doctor
router.get(
    '/me',
    authenticate,
    requireRole('doctor'), async (req, res) => {
        const doctor = await Doctor.findById(req.user._id).select(
            '-password -googleId');
        res.ok(doctor, 'Doctor profile fetched successfully');
    }
);

// update doctor profile
router.put('/onboarding/update', authenticate, requireRole('doctor'),
    [
        body('name').optional().notEmpty(),
        body('specialization').optional().notEmpty(),
        body('qualification').optional().notEmpty(),
        body('category').optional().notEmpty(),
        body('experience').optional().isInt({ min: 0 }),
        body('about').optional().isString(),
        body('fees').optional().isInt({ min: 0 }),
        body('hospitalInfo').optional().isObject(),
        body('availabilityRange.startDate').optional().isISO8601(),
        body('availabilityRange.endDate').optional().isISO8601(),
        body('availabilityRange.excludedWeekdays').optional().isArray(), body('dailyTimeRanges').isArray({ min: 1 }),
        body('dailyTimeRanges.*.start').isString(),
        body('dailyTimeRanges.*.end').isString(),
        body('slotDurationMinutes').optional().isInt({ min: 5, max: 180 })
    ], validate,
  async (req, res) => {
    try {
      const updated = { ...req.body };
      delete updated.password;
      updated.isVerified = true; //Mark profile as verified on update
      const doc = await Doctor.findByIdAndUpdate(req.user._id, updated, {
        new: true,
      }).select("-password -googleId");
      res.ok(doc, "Profile updated");
    } catch (error) {
        console
      res.serverError("updated failed", [error.message]);
    }
  }
);
module.exports = router;
