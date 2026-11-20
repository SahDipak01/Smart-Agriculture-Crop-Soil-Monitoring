const express = require('express');
const router = express.Router();
const {
  getAssignedFarms,
  getPendingReviews,
  verifySoilTest,
  getConsultations,
  createConsultation,
  replyConsultation,
  getRegionalHeatmap,
  reportIncident,
  createServiceRequest,
  getServiceRequests,
  updateServiceRequest
} = require('../controllers/officerController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const { ROLES } = require('../config/constants');

// Assigned farms & pending reviews (Officer & Admin)
router.get('/assigned-farms', protect, authorize(ROLES.AGRICULTURAL_OFFICER, ROLES.ADMIN), getAssignedFarms);
router.get('/pending-reviews', protect, authorize(ROLES.AGRICULTURAL_OFFICER, ROLES.ADMIN), getPendingReviews);
router.put('/verify-soil/:soilTestId', protect, authorize(ROLES.AGRICULTURAL_OFFICER, ROLES.ADMIN), verifySoilTest);

// Consultations (Farmer and Officer)
router.get('/consultations', protect, getConsultations);
router.post('/consultations', protect, createConsultation);
router.post('/consultations/:id/reply', protect, replyConsultation);

// Regional Problem Heatmap (Accessible to both Farmers and Officers)
router.get('/heatmap', protect, getRegionalHeatmap);
router.post('/heatmap/incident', protect, reportIncident);

// Institutional Service Requests (Soil Sample Collection, Disaster Survey)
router.route('/service-requests')
  .get(protect, getServiceRequests)
  .post(protect, createServiceRequest);
router.put('/service-requests/:id', protect, updateServiceRequest);

module.exports = router;
