const User = require('../models/User');
const AgriculturalOfficer = require('../models/AgriculturalOfficer');
const Farm = require('../models/Farm');
const LandPlot = require('../models/LandPlot');
const SoilTest = require('../models/SoilTest');
const CropCycle = require('../models/CropCycle');
const AuditLog = require('../models/AuditLog');
const AgriculturalReferenceData = require('../models/AgriculturalReferenceData');
const Notification = require('../models/Notification');
const AuditService = require('../services/auditService');
const { toAcres } = require('../utils/scientificCalculations');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { ROLES, USER_STATUS } = require('../config/constants');

/**
 * Get comprehensive platform-wide analytics
 * All figures derived directly from real database aggregations
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const totalFarmers = await User.countDocuments({ role: ROLES.FARMER });
    const totalOfficers = await User.countDocuments({ role: ROLES.AGRICULTURAL_OFFICER });
    const activeOfficers = await User.countDocuments({
      role: ROLES.AGRICULTURAL_OFFICER,
      status: USER_STATUS.ACTIVE
    });
    const pendingOfficerApprovals = await AgriculturalOfficer.countDocuments({
      approvalStatus: 'PENDING'
    });

    const totalFarms = await Farm.countDocuments();
    const totalPlots = await LandPlot.countDocuments();
    const totalSoilTests = await SoilTest.countDocuments();
    const activeCropCycles = await CropCycle.countDocuments({ status: 'ACTIVE' });

    // Aggregate total land area converted to standard Acres
    const farms = await Farm.find({}, 'totalArea areaUnit primarySoilType');
    let totalMonitoredAcres = 0;
    const soilTypeCounts = {};

    for (const farm of farms) {
      totalMonitoredAcres += toAcres(farm.totalArea, farm.areaUnit);
      soilTypeCounts[farm.primarySoilType] = (soilTypeCounts[farm.primarySoilType] || 0) + 1;
    }

    // Recent registered users
    const recentUsers = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(8);

    // Recent system activity
    const recentActivity = await AuditLog.find()
      .populate('actor', 'name email role')
      .sort({ createdAt: -1 })
      .limit(10);

    return successResponse(
      res,
      {
        totalFarmers,
        totalOfficers,
        activeOfficers,
        pendingOfficerApprovals,
        totalFarms,
        totalPlots,
        totalSoilTests,
        activeCropCycles,
        totalMonitoredAcres: parseFloat(totalMonitoredAcres.toFixed(1)),
        soilDistribution: soilTypeCounts,
        recentUsers,
        recentActivity
      },
      'Administrative dashboard statistics computed successfully'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * List all users with filtering, searching, and pagination
 */
const getUsers = async (req, res, next) => {
  try {
    const { role, status, search, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    return paginatedResponse(res, users, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

/**
 * Update user status (Activate, Suspend, Deactivate)
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!Object.values(USER_STATUS).includes(status)) {
      return errorResponse(res, 'Invalid user status.', 400);
    }

    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 'User not found', 404);

    if (user.role === ROLES.ADMIN) {
      return errorResponse(res, 'Administrator account status cannot be altered via this endpoint.', 403);
    }

    const oldStatus = user.status;
    user.status = status;
    await user.save();

    await AuditService.log({
      actorId: req.user._id,
      action: 'USER_STATUS_UPDATED',
      targetEntity: 'User',
      targetId: user._id,
      ipAddress: req.ip,
      details: { oldStatus, newStatus: status, email: user.email }
    });

    return successResponse(res, user, `User status updated to ${status}`);
  } catch (err) {
    next(err);
  }
};

/**
 * Get pending agricultural officers
 */
const getPendingOfficers = async (req, res, next) => {
  try {
    const officers = await AgriculturalOfficer.find({ approvalStatus: 'PENDING' })
      .populate('user', 'name email phone status createdAt')
      .sort({ createdAt: -1 });

    return successResponse(res, officers, 'Pending officer applications retrieved');
  } catch (err) {
    next(err);
  }
};

/**
 * Approve Agricultural Officer
 */
const approveOfficer = async (req, res, next) => {
  try {
    const officer = await AgriculturalOfficer.findById(req.params.id).populate('user');
    if (!officer) return errorResponse(res, 'Officer application record not found', 404);

    officer.approvalStatus = 'APPROVED';
    officer.approvedBy = req.user._id;
    officer.approvalDate = new Date();
    await officer.save();

    await User.findByIdAndUpdate(officer.user._id, {
      status: USER_STATUS.ACTIVE
    });

    // Notify Officer
    await Notification.create({
      recipient: officer.user._id,
      title: 'Agricultural Officer Verification Approved',
      message: 'Your officer credentials have been verified by the Administrator. You now have full access to assigned farms, soil reviews, and consultations.',
      type: 'SYSTEM_ANNOUNCEMENT',
      priority: 'INFO',
      actionUrl: '/officer/dashboard'
    });

    await AuditService.log({
      actorId: req.user._id,
      action: 'OFFICER_APPROVED',
      targetEntity: 'AgriculturalOfficer',
      targetId: officer._id,
      ipAddress: req.ip,
      details: { officerName: officer.user.name, employeeId: officer.employeeId }
    });

    return successResponse(res, officer, 'Agricultural Officer approved and activated successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Reject Agricultural Officer
 */
const rejectOfficer = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const officer = await AgriculturalOfficer.findById(req.params.id).populate('user');
    if (!officer) return errorResponse(res, 'Officer application record not found', 404);

    officer.approvalStatus = 'REJECTED';
    officer.rejectionReason = reason || 'Documentation could not be verified.';
    await officer.save();

    await User.findByIdAndUpdate(officer.user._id, {
      status: USER_STATUS.DEACTIVATED
    });

    await AuditService.log({
      actorId: req.user._id,
      action: 'OFFICER_REJECTED',
      targetEntity: 'AgriculturalOfficer',
      targetId: officer._id,
      ipAddress: req.ip,
      details: { officerName: officer.user.name, reason }
    });

    return successResponse(res, officer, 'Agricultural Officer application rejected');
  } catch (err) {
    next(err);
  }
};

/**
 * Get immutable audit logs
 */
const getAuditLogs = async (req, res, next) => {
  try {
    const { action, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (action) filter.action = action;

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const total = await AuditLog.countDocuments(filter);
    const logs = await AuditLog.find(filter)
      .populate('actor', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    return paginatedResponse(res, logs, { total, page, limit });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Agricultural Reference Standards
 */
const getAgriculturalStandards = async (req, res, next) => {
  try {
    const standards = await AgriculturalReferenceData.find().sort({ category: 1 });
    return successResponse(res, standards, 'Agricultural standards and reference data retrieved');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  updateUserStatus,
  getPendingOfficers,
  approveOfficer,
  rejectOfficer,
  getAuditLogs,
  getAgriculturalStandards
};
