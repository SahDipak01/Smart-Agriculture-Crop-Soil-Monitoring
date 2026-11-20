const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const farmRoutes = require('./farmRoutes');
const plotRoutes = require('./plotRoutes');
const soilTestRoutes = require('./soilTestRoutes');
const cropRoutes = require('./cropRoutes');
const irrigationRoutes = require('./irrigationRoutes');
const fertilizerRoutes = require('./fertilizerRoutes');
const healthRoutes = require('./healthRoutes');
const recommendationRoutes = require('./recommendationRoutes');
const weatherRoutes = require('./weatherRoutes');
const reportRoutes = require('./reportRoutes');
const notificationRoutes = require('./notificationRoutes');
const officerRoutes = require('./officerRoutes');
const adminRoutes = require('./adminRoutes');
const simulationRoutes = require('./simulationRoutes');
const marketRoutes = require('./marketRoutes');
const harvestRoutes = require('./harvestRoutes');
const schemeRoutes = require('./schemeRoutes');

// Public Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ONLINE',
    service: 'Smart Agriculture Crop & Soil Monitoring System API',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

router.use('/auth', authRoutes);
router.use('/farms', farmRoutes);
router.use('/plots', plotRoutes);
router.use('/soil-tests', soilTestRoutes);
router.use('/crops', cropRoutes);
router.use('/irrigation', irrigationRoutes);
router.use('/fertilizer', fertilizerRoutes);
router.use('/crop-health', healthRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/weather', weatherRoutes);
router.use('/reports', reportRoutes);
router.use('/notifications', notificationRoutes);
router.use('/officer', officerRoutes);
router.use('/admin', adminRoutes);
router.use('/simulations', simulationRoutes);
router.use('/market', marketRoutes);
router.use('/harvest', harvestRoutes);
router.use('/schemes', schemeRoutes);

module.exports = router;
