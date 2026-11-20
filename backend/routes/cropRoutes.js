const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getCropCatalog,
  getCropCycles,
  getCropCycleById,
  createCropCycle,
  updateGrowthStage,
  recordHarvest,
  getCropSuitability
} = require('../controllers/cropController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const cropCycleValidation = [
  body('cropId').notEmpty().withMessage('Crop reference is required'),
  body('plotId').notEmpty().withMessage('Plot reference is required'),
  body('season').isIn(['KHARIF', 'RABI', 'ZAID']).withMessage('Valid season (Kharif, Rabi, Zaid) is required'),
  body('sowingDate').notEmpty().withMessage('Sowing date is required')
];

router.get('/catalog', protect, getCropCatalog);
router.get('/suitability', protect, getCropSuitability);
router.get('/suitability/plot/:plotId', protect, getCropSuitability);
router.route('/cycles')
  .get(protect, getCropCycles)
  .post(protect, validate(cropCycleValidation), createCropCycle);
router.route('/cycles/:id')
  .get(protect, getCropCycleById);
router.put('/cycles/:id/stage', protect, updateGrowthStage);
router.put('/cycles/:id/harvest', protect, recordHarvest);

module.exports = router;
