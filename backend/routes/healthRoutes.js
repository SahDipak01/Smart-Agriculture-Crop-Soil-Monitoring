const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getHealthRecords,
  reportSymptom,
  addOfficerDiagnosis,
  resolveHealthIssue
} = require('../controllers/healthController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const { validate } = require('../middleware/validate');
const { ROLES } = require('../config/constants');

const healthValidation = [
  body('cropCycleId').notEmpty().withMessage('Crop cycle reference is required'),
  body('growthObservation').trim().notEmpty().withMessage('Observation details are required')
];

router.route('/')
  .get(protect, getHealthRecords)
  .post(protect, validate(healthValidation), reportSymptom);

router.put('/:id/diagnose', protect, authorize(ROLES.AGRICULTURAL_OFFICER, ROLES.ADMIN), addOfficerDiagnosis);
router.put('/:id/resolve', protect, resolveHealthIssue);

module.exports = router;
