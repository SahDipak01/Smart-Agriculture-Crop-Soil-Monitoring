const express = require('express');
const router = express.Router();
const {
  getFarmDossier,
  exportSoilCsv,
  exportIrrigationCsv,
  exportFertilizerCsv
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.get('/farm-dossier/:farmId', protect, getFarmDossier);
router.get('/export/soil', protect, exportSoilCsv);
router.get('/export/irrigation', protect, exportIrrigationCsv);
router.get('/export/fertilizer', protect, exportFertilizerCsv);

module.exports = router;
