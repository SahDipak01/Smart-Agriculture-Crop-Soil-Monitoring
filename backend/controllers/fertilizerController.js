const FertilizerRecord = require('../models/FertilizerRecord');
const LandPlot = require('../models/LandPlot');
const Farm = require('../models/Farm');
const CropCycle = require('../models/CropCycle');
const nutrientCalculationService = require('../services/nutrientCalculationService');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { ROLES } = require('../config/constants');

/**
 * Get fertilizer application records
 */
const getFertilizerRecords = async (req, res, next) => {
  try {
    const { plotId, cycleId, farmId } = req.query;
    const filter = {};

    if (req.user.role === ROLES.FARMER) {
      filter.farmer = req.user._id;
    }
    if (plotId) filter.plot = plotId;
    if (cycleId) filter.cropCycle = cycleId;
    if (farmId) filter.farm = farmId;

    const records = await FertilizerRecord.find(filter)
      .populate('plot', 'plotName plotIdentifier area areaUnit')
      .populate('cropCycle', 'cropName variety currentGrowthStage')
      .populate('farm', 'name farmIdentifier')
      .sort({ applicationDate: -1 });

    return successResponse(res, records, 'Fertilizer application records retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Log a new fertilizer application
 */
const logFertilizer = async (req, res, next) => {
  try {
    const {
      plotId,
      cropCycleId,
      applicationDate,
      fertilizerCategory,
      fertilizerName,
      npkRatio,
      quantityApplied,
      quantityUnit,
      applicationMethod,
      notes
    } = req.body;

    const plot = await LandPlot.findById(plotId).populate('farm');
    if (!plot) return errorResponse(res, 'Plot not found', 404);

    if (req.user.role === ROLES.FARMER && plot.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    const record = await FertilizerRecord.create({
      plot: plot._id,
      farm: plot.farm._id,
      farmer: plot.farmer,
      cropCycle: cropCycleId || null,
      applicationDate: applicationDate || new Date(),
      fertilizerCategory: fertilizerCategory || 'CHEMICAL',
      fertilizerName,
      npkRatio: npkRatio || { nPercent: 0, pPercent: 0, kPercent: 0 },
      quantityApplied,
      quantityUnit: quantityUnit || 'KG',
      applicationMethod: applicationMethod || 'BROADCASTING',
      notes: notes || ''
    });

    return successResponse(res, record, 'Fertilizer application documented successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Get nutrient application analytics
 */
const getNutrientAnalytics = async (req, res, next) => {
  try {
    const { farmId, plotId, cycleId } = req.query;
    const filter = {};

    if (req.user.role === ROLES.FARMER) {
      filter.farmer = req.user._id;
    }
    if (farmId) filter.farm = farmId;
    if (plotId) filter.plot = plotId;
    if (cycleId) filter.cropCycle = cycleId;

    const records = await FertilizerRecord.find(filter);
    const analytics = nutrientCalculationService.aggregateNutrientApplications(records);

    return successResponse(res, analytics, 'Nutrient analytics calculated successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getFertilizerRecords,
  logFertilizer,
  getNutrientAnalytics
};
