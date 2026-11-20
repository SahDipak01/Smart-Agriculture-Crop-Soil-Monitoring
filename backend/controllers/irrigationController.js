const IrrigationRecord = require('../models/IrrigationRecord');
const LandPlot = require('../models/LandPlot');
const Farm = require('../models/Farm');
const CropCycle = require('../models/CropCycle');
const irrigationService = require('../services/irrigationService');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { ROLES } = require('../config/constants');

/**
 * Get irrigation logs with filters
 */
const getIrrigationRecords = async (req, res, next) => {
  try {
    const { plotId, cycleId, farmId } = req.query;
    const filter = {};

    if (req.user.role === ROLES.FARMER) {
      filter.farmer = req.user._id;
    }
    if (plotId) filter.plot = plotId;
    if (cycleId) filter.cropCycle = cycleId;
    if (farmId) filter.farm = farmId;

    const records = await IrrigationRecord.find(filter)
      .populate('plot', 'plotName plotIdentifier area areaUnit')
      .populate('cropCycle', 'cropName variety currentGrowthStage')
      .populate('farm', 'name farmIdentifier')
      .sort({ date: -1 });

    return successResponse(res, records, 'Irrigation records retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Log a new irrigation event
 */
const logIrrigation = async (req, res, next) => {
  try {
    const {
      plotId,
      cropCycleId,
      date,
      time,
      waterQuantity,
      waterQuantityUnit,
      irrigationMethod,
      waterSource,
      durationMinutes,
      soilMoistureBeforePercent,
      soilMoistureAfterPercent,
      notes
    } = req.body;

    const plot = await LandPlot.findById(plotId).populate('farm');
    if (!plot) return errorResponse(res, 'Plot not found', 404);

    if (req.user.role === ROLES.FARMER && plot.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    const record = await IrrigationRecord.create({
      plot: plot._id,
      farm: plot.farm._id,
      farmer: plot.farmer,
      cropCycle: cropCycleId || null,
      date: date || new Date(),
      time: time || '',
      waterQuantity,
      waterQuantityUnit: waterQuantityUnit || 'LITERS',
      irrigationMethod: irrigationMethod || 'DRIP',
      waterSource: waterSource || 'BOREWELL',
      durationMinutes: durationMinutes || 60,
      soilMoistureBeforePercent: soilMoistureBeforePercent != null ? Number(soilMoistureBeforePercent) : undefined,
      soilMoistureAfterPercent: soilMoistureAfterPercent != null ? Number(soilMoistureAfterPercent) : undefined,
      notes: notes || ''
    });

    return successResponse(res, record, 'Irrigation event logged successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Get aggregated water consumption statistics
 */
const getIrrigationAnalytics = async (req, res, next) => {
  try {
    const { farmId, plotId } = req.query;
    const filter = {};

    if (req.user.role === ROLES.FARMER) {
      filter.farmer = req.user._id;
    }
    if (farmId) filter.farm = farmId;
    if (plotId) filter.plot = plotId;

    const records = await IrrigationRecord.find(filter);
    const analytics = irrigationService.aggregateWaterConsumption(records);

    return successResponse(res, analytics, 'Irrigation analytics computed successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getIrrigationRecords,
  logIrrigation,
  getIrrigationAnalytics
};
