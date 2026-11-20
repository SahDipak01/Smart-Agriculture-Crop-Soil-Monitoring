const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getSoilTests,
  getSoilTestById,
  createSoilTest,
  compareSoilTests
} = require('../controllers/soilTestController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const soilTestValidation = [
  body('farmId').notEmpty().withMessage('Farm reference is required'),
  body('plotId').notEmpty().withMessage('Plot reference is required'),
  body('dataSource').isIn(['LABORATORY_REPORT', 'FARMER_OBSERVATION', 'FIELD_TEST_KIT', 'MANUALLY_ESTIMATED']).withMessage('Valid data source is required')
];

router.get('/compare', protect, compareSoilTests);
router.route('/')
  .get(protect, getSoilTests)
  .post(protect, validate(soilTestValidation), createSoilTest);
router.route('/:id')
  .get(protect, getSoilTestById);

module.exports = router;
