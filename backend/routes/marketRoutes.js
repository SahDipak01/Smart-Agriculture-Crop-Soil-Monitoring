const express = require('express');
const router = express.Router();
const {
  getMandiPrices,
  getMarketMeta,
  getMandiTrends,
  getFarmExpenses,
  createFarmExpense,
  deleteFarmExpense,
  getFarmEconomicSummary
} = require('../controllers/marketController');
const { protect } = require('../middleware/auth');

// Public Mandi routes
router.get('/prices', getMandiPrices);
router.get('/meta', getMarketMeta);
router.get('/trends/:commodity', getMandiTrends);

// Farm Expenses & Economics (Protected)
router.get('/expenses/farm/:farmId', protect, getFarmExpenses);
router.post('/expenses', protect, createFarmExpense);
router.delete('/expenses/:id', protect, deleteFarmExpense);
router.get('/economics/summary/:farmId', protect, getFarmEconomicSummary);

module.exports = router;
