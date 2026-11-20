const CropHealthRecord = require('../models/CropHealthRecord');
const CropCycle = require('../models/CropCycle');
const LandPlot = require('../models/LandPlot');
const Notification = require('../models/Notification');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { ROLES } = require('../config/constants');

/**
 * Get crop health observation logs
 */
const getHealthRecords = async (req, res, next) => {
  try {
    const { cycleId, plotId, status } = req.query;
    const filter = {};

    if (req.user.role === ROLES.FARMER) {
      filter.farmer = req.user._id;
    }
    if (cycleId) filter.cropCycle = cycleId;
    if (plotId) filter.plot = plotId;
    if (status) filter.healthStatus = status;

    const records = await CropHealthRecord.find(filter)
      .populate('cropCycle', 'cropName variety currentGrowthStage')
      .populate('plot', 'plotName plotIdentifier')
      .populate('officerDiagnosis.officer', 'name email designation')
      .sort({ observationDate: -1 });

    return successResponse(res, records, 'Crop health observations retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Report a crop health observation / symptom
 */
const reportSymptom = async (req, res, next) => {
  try {
    const {
      cropCycleId,
      plotId,
      observationDate,
      healthStatus,
      reportedSymptoms,
      symptomSeverity,
      growthObservation,
      photographs
    } = req.body;

    const cycle = await CropCycle.findById(cropCycleId).populate('plot farm');
    if (!cycle) return errorResponse(res, 'Crop cycle not found', 404);

    if (req.user.role === ROLES.FARMER && cycle.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    const record = await CropHealthRecord.create({
      cropCycle: cycle._id,
      plot: plotId || cycle.plot._id,
      farmer: cycle.farmer,
      observationDate: observationDate || new Date(),
      healthStatus: healthStatus || 'MODERATE_ISSUE',
      reportedSymptoms: reportedSymptoms || [],
      symptomSeverity: symptomSeverity || 'MEDIUM',
      growthObservation,
      photographs: photographs || [],
      isDiagnosedByOfficer: false,
      resolved: false
    });

    return successResponse(res, record, 'Crop observation documented successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Add verified agricultural officer diagnosis
 */
const addOfficerDiagnosis = async (req, res, next) => {
  try {
    const { diagnosisTitle, causativeAgent, prescribedAction } = req.body;
    const record = await CropHealthRecord.findById(req.params.id).populate('cropCycle');

    if (!record) return errorResponse(res, 'Crop health record not found', 404);

    record.isDiagnosedByOfficer = true;
    record.officerDiagnosis = {
      officer: req.user._id,
      diagnosisTitle,
      causativeAgent,
      prescribedAction,
      diagnosisDate: new Date()
    };
    await record.save();

    // Notify farmer about officer diagnosis
    await Notification.create({
      recipient: record.farmer,
      title: `Officer Diagnosis: ${diagnosisTitle}`,
      message: `An agricultural officer reviewed your health observation on ${record.cropCycle?.cropName}. Prescribed action: ${prescribedAction}`,
      type: 'OFFICER_REVIEW',
      priority: 'HIGH',
      actionUrl: `/farmer/health?recordId=${record._id}`,
      relatedEntity: {
        entityType: 'CropHealthRecord',
        entityId: record._id
      }
    });

    return successResponse(res, record, 'Verified officer diagnosis attached successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Mark health issue as resolved
 */
const resolveHealthIssue = async (req, res, next) => {
  try {
    const record = await CropHealthRecord.findById(req.params.id);
    if (!record) return errorResponse(res, 'Crop health record not found', 404);

    if (req.user.role === ROLES.FARMER && record.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    record.resolved = true;
    record.healthStatus = 'HEALTHY';
    await record.save();

    return successResponse(res, record, 'Health incident marked as resolved');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getHealthRecords,
  reportSymptom,
  addOfficerDiagnosis,
  resolveHealthIssue
};
