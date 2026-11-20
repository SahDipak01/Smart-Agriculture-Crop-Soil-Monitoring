const AgriculturalOfficer = require('../models/AgriculturalOfficer');
const Farm = require('../models/Farm');
const SoilTest = require('../models/SoilTest');
const CropHealthRecord = require('../models/CropHealthRecord');
const Consultation = require('../models/Consultation');
const Notification = require('../models/Notification');
const AuditService = require('../services/auditService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * Get officer's assigned farms and farmers
 */
const getAssignedFarms = async (req, res, next) => {
  try {
    const officer = await AgriculturalOfficer.findOne({ user: req.user._id });
    if (!officer) return errorResponse(res, 'Officer profile not found', 404);

    let farmFilter = {};
    if (officer.assignedFarms?.length > 0) {
      farmFilter._id = { $in: officer.assignedFarms };
    } else if (officer.assignedDistrict) {
      farmFilter['location.district'] = officer.assignedDistrict;
    }

    const farms = await Farm.find(farmFilter).populate('farmer', 'name email phone');
    return successResponse(res, farms, 'Assigned farms retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Get pending reviews for the officer (unverified soil tests & undiagnosed health issues)
 */
const getPendingReviews = async (req, res, next) => {
  try {
    const officer = await AgriculturalOfficer.findOne({ user: req.user._id });
    let farmFilter = {};
    if (officer && officer.assignedFarms?.length > 0) {
      farmFilter = { farm: { $in: officer.assignedFarms } };
    }

    const pendingSoilTests = await SoilTest.find({
      ...farmFilter,
      'verifiedByOfficer.isVerified': false
    })
      .populate('farm', 'name farmIdentifier location')
      .populate('plot', 'plotName plotIdentifier')
      .populate('farmer', 'name email phone')
      .sort({ testDate: -1 })
      .limit(20);

    const pendingHealthIssues = await CropHealthRecord.find({
      isDiagnosedByOfficer: false,
      healthStatus: { $ne: 'HEALTHY' }
    })
      .populate('cropCycle', 'cropName variety currentGrowthStage')
      .populate('plot', 'plotName plotIdentifier')
      .populate('farmer', 'name email phone')
      .sort({ observationDate: -1 })
      .limit(20);

    return successResponse(
      res,
      {
        pendingSoilTests,
        pendingHealthIssues
      },
      'Pending agronomic reviews retrieved successfully'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Verify and approve a soil test record
 */
const verifySoilTest = async (req, res, next) => {
  try {
    const { soilTestId } = req.params;
    const { remarks } = req.body;

    const soilTest = await SoilTest.findById(soilTestId).populate('farmer');
    if (!soilTest) return errorResponse(res, 'Soil test record not found', 404);

    soilTest.verifiedByOfficer = {
      officer: req.user._id,
      isVerified: true,
      verificationDate: new Date(),
      remarks: remarks || 'Laboratory parameters verified by Agricultural Extension Officer.'
    };
    await soilTest.save();

    await Notification.create({
      recipient: soilTest.farmer._id,
      title: 'Soil Test Verified by Agricultural Officer',
      message: `Your soil test report has been reviewed and verified by an Agricultural Officer. Remarks: ${remarks || 'Parameters validated.'}`,
      type: 'OFFICER_REVIEW',
      priority: 'INFO',
      actionUrl: `/farmer/soil-tests/${soilTest._id}`
    });

    await AuditService.log({
      actorId: req.user._id,
      action: 'SOIL_TEST_VERIFIED',
      targetEntity: 'SoilTest',
      targetId: soilTest._id,
      ipAddress: req.ip,
      details: { remarks }
    });

    return successResponse(res, soilTest, 'Soil test report verified successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Get consultations for the officer or farmer
 */
const getConsultations = async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'FARMER') {
      filter.farmer = req.user._id;
    } else if (req.user.role === 'AGRICULTURAL_OFFICER') {
      filter.officer = req.user._id;
    }

    const consultations = await Consultation.find(filter)
      .populate('farmer', 'name email phone')
      .populate('officer', 'name email designation')
      .populate('cropCycle', 'cropName variety')
      .populate('plot', 'plotName plotIdentifier')
      .sort({ updatedAt: -1 });

    return successResponse(res, consultations, 'Consultations retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new consultation request (Farmer -> Officer)
 */
const createConsultation = async (req, res, next) => {
  try {
    const { officerId, plotId, cropCycleId, subject, farmerQuery, farmerPhotographs } = req.body;

    const consultation = await Consultation.create({
      farmer: req.user._id,
      officer: officerId,
      plot: plotId || null,
      cropCycle: cropCycleId || null,
      subject,
      farmerQuery,
      farmerPhotographs: farmerPhotographs || [],
      status: 'PENDING_REVIEW',
      messages: [
        {
          sender: req.user._id,
          message: farmerQuery,
          sentAt: new Date()
        }
      ]
    });

    // Notify Officer
    await Notification.create({
      recipient: officerId,
      title: `New Consultation: ${subject}`,
      message: `Farmer ${req.user.name} submitted an agricultural inquiry: "${subject}".`,
      type: 'OFFICER_REVIEW',
      priority: 'HIGH',
      actionUrl: `/officer/consultations`
    });

    return successResponse(res, consultation, 'Consultation query submitted successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Reply to consultation thread
 */
const replyConsultation = async (req, res, next) => {
  try {
    const { message, officerObservation, officerRecommendations, status } = req.body;
    const consultation = await Consultation.findById(req.params.id);

    if (!consultation) return errorResponse(res, 'Consultation not found', 404);

    consultation.messages.push({
      sender: req.user._id,
      message,
      sentAt: new Date()
    });

    if (req.user.role === 'AGRICULTURAL_OFFICER') {
      if (officerObservation) consultation.officerObservation = officerObservation;
      if (officerRecommendations) consultation.officerRecommendations = officerRecommendations;
      if (status) consultation.status = status;
    }

    await consultation.save();

    // Notify counterpart
    const recipientId = req.user.role === 'AGRICULTURAL_OFFICER' ? consultation.farmer : consultation.officer;
    await Notification.create({
      recipient: recipientId,
      title: `New Message in: ${consultation.subject}`,
      message: `${req.user.name}: ${message.substring(0, 100)}...`,
      type: 'OFFICER_REVIEW',
      priority: 'INFO'
    });

    return successResponse(res, consultation, 'Message posted successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Get Regional Agricultural Problem Heatmap (Pest, Drought, Soil Acidity)
 */
const getRegionalHeatmap = async (req, res, next) => {
  try {
    const CommunityIncident = require('../models/CommunityIncident');
    const { incidentType, state, district, severity } = req.query;
    const filter = {};

    if (incidentType && incidentType !== 'ALL') filter.incidentType = incidentType;
    if (state && state !== 'ALL') filter.state = new RegExp(state, 'i');
    if (district && district !== 'ALL') filter.district = new RegExp(district, 'i');
    if (severity && severity !== 'ALL') filter.severity = severity;

    const incidents = await CommunityIncident.find(filter).sort({ severity: -1, createdAt: -1 });

    const totalIncidents = incidents.length;
    const criticalCount = incidents.filter(i => i.severity === 'CRITICAL').length;
    const severeCount = incidents.filter(i => i.severity === 'SEVERE').length;

    return successResponse(res, {
      totalIncidents,
      criticalCount,
      severeCount,
      incidents
    }, 'Regional geospatial heatmap incidents retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Report Community Incident (Farmer or Officer)
 */
const reportIncident = async (req, res, next) => {
  try {
    const CommunityIncident = require('../models/CommunityIncident');
    const {
      incidentType,
      title,
      affectedCrop,
      district,
      state,
      approximateCoordinates,
      severity,
      officerAdvisory,
      affectedAreaHectares
    } = req.body;

    const incident = await CommunityIncident.create({
      incidentType,
      title,
      affectedCrop: affectedCrop || 'General',
      district,
      state,
      approximateCoordinates: approximateCoordinates || { lat: 30.90, lng: 75.85 },
      severity: severity || 'MODERATE',
      verifiedByOfficer: req.user.role === 'AGRICULTURAL_OFFICER',
      officerAdvisory: officerAdvisory || '',
      affectedAreaHectares: affectedAreaHectares || 25,
      provenance: req.user.role === 'AGRICULTURAL_OFFICER' ? '🛡️ Officer Certified' : '📝 Farmer Reported'
    });

    return successResponse(res, incident, 'Community agricultural incident logged successfully', 201);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAssignedFarms,
  getPendingReviews,
  verifySoilTest,
  getConsultations,
  createConsultation,
  replyConsultation,
  getRegionalHeatmap,
  reportIncident
};
