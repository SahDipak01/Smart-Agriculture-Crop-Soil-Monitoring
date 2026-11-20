const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getPendingOfficers,
  approveOfficer,
  rejectOfficer,
  getAuditLogs,
  getAgriculturalStandards
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const { ROLES } = require('../config/constants');

// Apply protection and Admin role to all admin routes
router.use(protect, authorize(ROLES.ADMIN));

router.get('/dashboard-stats', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/officers/pending', getPendingOfficers);
router.put('/officers/:id/approve', approveOfficer);
router.put('/officers/:id/reject', rejectOfficer);
router.get('/audit-logs', getAuditLogs);
router.get('/standards', getAgriculturalStandards);

module.exports = router;
