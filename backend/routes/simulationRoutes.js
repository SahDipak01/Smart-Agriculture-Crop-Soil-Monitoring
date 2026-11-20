const express = require('express');
const router = express.Router();
const {
  runSimulation,
  saveSimulation,
  getSimulationsByPlot,
  getSimulationsByFarm,
  deleteSimulation,
  getSimulationMeta
} = require('../controllers/simulationController');
const { protect } = require('../middleware/auth');

// Public metadata
router.get('/meta', getSimulationMeta);

// Simulation actions
router.post('/run', protect, runSimulation);
router.post('/', protect, saveSimulation);
router.get('/plot/:plotId', protect, getSimulationsByPlot);
router.get('/farm/:farmId', protect, getSimulationsByFarm);
router.delete('/:id', protect, deleteSimulation);

module.exports = router;
