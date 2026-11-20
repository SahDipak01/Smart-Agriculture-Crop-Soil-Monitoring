const express = require('express');
const router = express.Router();
const { getSchemes, calculateSubsidy } = require('../controllers/schemeController');
const { protect } = require('../middleware/auth');

// Public / Authenticated schemes catalog
router.get('/', getSchemes);

// Authenticated subsidy eligibility calculator
router.post('/calculate-subsidy', protect, calculateSubsidy);

module.exports = router;
