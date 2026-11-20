const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getIrrigationRecords,
  logIrrigation,
  getIrrigationAnalytics
} = require('../controllers/irrigationController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const irrigationValidation = [
  body('plotId').notEmpty().withMessage('Plot reference is required'),
  body('waterQuantity').isFloat({ min: 0.1 }).withMessage('Water quantity must be positive'),
  body('irrigationMethod').notEmpty().withMessage('Irrigation method is required'),
  body('waterSource').notEmpty().withMessage('Water source is required')
];

router.get('/analytics', protect, getIrrigationAnalytics);
router.route('/')
  .get(protect, getIrrigationRecords)
  .post(protect, validate(irrigationValidation), logIrrigation);

module.exports = router;
