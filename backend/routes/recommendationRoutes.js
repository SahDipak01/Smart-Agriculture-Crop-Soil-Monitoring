const express = require('express');
const router = express.Router();
const {
  getRecommendations,
  applyRecommendation,
  dismissRecommendation,
  regenerateRecommendations
} = require('../controllers/recommendationController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getRecommendations);
router.put('/:id/apply', protect, applyRecommendation);
router.put('/:id/dismiss', protect, dismissRecommendation);
router.post('/generate/:plotId', protect, regenerateRecommendations);

module.exports = router;
