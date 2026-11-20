const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getPlotsByFarm,
  createPlot,
  updatePlot,
  deletePlot
} = require('../controllers/plotController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const plotValidation = [
  body('plotName').trim().notEmpty().withMessage('Plot name is required'),
  body('plotIdentifier').trim().notEmpty().withMessage('Plot identifier is required (e.g. PLT-A1)'),
  body('area').isFloat({ min: 0.01 }).withMessage('Area must be greater than zero')
];

router.get('/farm/:farmId', protect, getPlotsByFarm);
router.post('/farm/:farmId', protect, validate(plotValidation), createPlot);
router.route('/:id')
  .put(protect, updatePlot)
  .delete(protect, deletePlot);

module.exports = router;
