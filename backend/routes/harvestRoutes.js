const express = require('express');
const router = express.Router();
const {
  createHarvestBatch,
  getHarvestBatchesByFarm,
  getPublicProducePassport
} = require('../controllers/harvestController');
const { protect } = require('../middleware/auth');

// Public route for QR code verification
router.get('/passport/:slug', getPublicProducePassport);

// Protected routes for farmers/officers
router.post('/batches', protect, createHarvestBatch);
router.get('/batches/farm/:farmId', protect, getHarvestBatchesByFarm);

module.exports = router;
