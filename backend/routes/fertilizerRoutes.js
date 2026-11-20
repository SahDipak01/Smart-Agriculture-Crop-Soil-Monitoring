const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getFertilizerRecords,
  logFertilizer,
  getNutrientAnalytics
} = require('../controllers/fertilizerController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const fertilizerValidation = [
  body('plotId').notEmpty().withMessage('Plot reference is required'),
  body('fertilizerName').trim().notEmpty().withMessage('Fertilizer name is required'),
  body('quantityApplied').isFloat({ min: 0.01 }).withMessage('Quantity applied must be positive')
];

router.get('/analytics', protect, getNutrientAnalytics);
router.route('/')
  .get(protect, getFertilizerRecords)
  .post(protect, validate(fertilizerValidation), logFertilizer);

module.exports = router;
