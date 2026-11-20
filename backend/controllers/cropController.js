const Crop = require('../models/Crop');
const CropCycle = require('../models/CropCycle');
const LandPlot = require('../models/LandPlot');
const Farm = require('../models/Farm');
const Notification = require('../models/Notification');
const AuditService = require('../services/auditService');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { ROLES } = require('../config/constants');

/**
 * Get crop reference catalog
 */
const getCropCatalog = async (req, res, next) => {
  try {
    const { category, season } = req.query;
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (season) filter.seasons = season;

    const crops = await Crop.find(filter).sort({ name: 1 });
    return successResponse(res, crops, 'Crop reference catalog retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Get crop cycles (active and historical)
 */
const getCropCycles = async (req, res, next) => {
  try {
    const { farmId, plotId, status } = req.query;
    const filter = {};

    if (req.user.role === ROLES.FARMER) {
      filter.farmer = req.user._id;
    }
    if (farmId) filter.farm = farmId;
    if (plotId) filter.plot = plotId;
    if (status) filter.status = status;

    const cropCycles = await CropCycle.find(filter)
      .populate('crop', 'name scientificName category optimalPh growthStages standardNpkRequirementKgHa')
      .populate('farm', 'name farmIdentifier location')
      .populate('plot', 'plotName plotIdentifier area areaUnit')
      .sort({ sowingDate: -1 });

    return successResponse(res, cropCycles, 'Crop cycles retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Get single crop cycle by ID
 */
const getCropCycleById = async (req, res, next) => {
  try {
    const cropCycle = await CropCycle.findById(req.params.id)
      .populate('crop')
      .populate('farm')
      .populate('plot')
      .populate('farmer', 'name email phone');

    if (!cropCycle) {
      return errorResponse(res, 'Crop cycle not found', 404);
    }

    if (req.user.role === ROLES.FARMER && cropCycle.farmer._id.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    return successResponse(res, cropCycle, 'Crop cycle retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Start a new crop cycle on a plot
 */
const createCropCycle = async (req, res, next) => {
  try {
    const {
      cropId,
      plotId,
      variety,
      season,
      sowingDate,
      expectedHarvestDate,
      cultivatedArea,
      expectedYieldQuintals,
      notes
    } = req.body;

    const plot = await LandPlot.findById(plotId).populate('farm');
    if (!plot) return errorResponse(res, 'Land plot not found', 404);

    if (req.user.role === ROLES.FARMER && plot.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied. You do not own this plot.', 403);
    }

    const crop = await Crop.findById(cropId);
    if (!crop) return errorResponse(res, 'Selected crop reference not found', 404);

    // Calculate default harvest date based on total crop growth stages if not explicitly provided
    let calculatedHarvestDate = expectedHarvestDate ? new Date(expectedHarvestDate) : null;
    if (!calculatedHarvestDate && crop.growthStages?.length > 0) {
      const totalDurationDays = crop.growthStages.reduce((acc, stage) => acc + (stage.durationDays || 0), 0);
      calculatedHarvestDate = new Date(new Date(sowingDate).getTime() + totalDurationDays * 24 * 60 * 60 * 1000);
    }

    const cropCycle = await CropCycle.create({
      crop: crop._id,
      cropName: crop.name,
      variety: variety || '',
      plot: plot._id,
      farm: plot.farm._id,
      farmer: req.user._id,
      season,
      sowingDate: sowingDate || new Date(),
      expectedHarvestDate: calculatedHarvestDate,
      cultivatedArea: cultivatedArea || plot.area,
      areaUnit: plot.areaUnit,
      currentGrowthStage: 'SOWING',
      expectedYieldQuintals: expectedYieldQuintals || 0,
      status: 'ACTIVE',
      notes: notes || ''
    });

    // Update plot currentCrop reference and status
    plot.currentCrop = cropCycle._id;
    plot.status = 'CULTIVATED';
    await plot.save();

    await Notification.create({
      recipient: req.user._id,
      title: 'Crop Cycle Commenced',
      message: `Cultivation of ${crop.name} registered on ${plot.plotName}. Expected harvest: ${calculatedHarvestDate?.toLocaleDateString() || 'N/A'}.`,
      type: 'SYSTEM_ANNOUNCEMENT',
      priority: 'INFO',
      actionUrl: `/farmer/crops/${cropCycle._id}`
    });

    await AuditService.log({
      actorId: req.user._id,
      action: 'CROP_CYCLE_STARTED',
      targetEntity: 'CropCycle',
      targetId: cropCycle._id,
      ipAddress: req.ip,
      details: { crop: crop.name, plot: plot.plotName }
    });

    return successResponse(res, cropCycle, 'Crop cultivation cycle registered successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Update crop growth stage along the timeline
 */
const updateGrowthStage = async (req, res, next) => {
  try {
    const { stage, notes } = req.body;
    const cropCycle = await CropCycle.findById(req.params.id).populate('crop plot');

    if (!cropCycle) return errorResponse(res, 'Crop cycle not found', 404);
    if (req.user.role === ROLES.FARMER && cropCycle.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    cropCycle.currentGrowthStage = stage;
    if (notes) cropCycle.notes = notes;
    await cropCycle.save();

    // Check if new stage is a critical watering stage
    const stageInfo = cropCycle.crop?.growthStages?.find((s) => s.stageName === stage);
    if (stageInfo && stageInfo.isCriticalWaterStage) {
      await Notification.create({
        recipient: cropCycle.farmer,
        title: `CRITICAL WATERING STAGE: ${stage}`,
        message: `${cropCycle.cropName} on ${cropCycle.plot?.plotName} entered ${stage}. Moisture stress now can reduce yield by up to 30%. Timely irrigation required.`,
        type: 'IRRIGATION_REMINDER',
        priority: 'URGENT',
        actionUrl: `/farmer/irrigation?cycleId=${cropCycle._id}`
      });
    }

    return successResponse(res, cropCycle, `Crop growth stage updated to ${stage}`);
  } catch (err) {
    next(err);
  }
};

/**
 * Record actual harvest and conclude cycle
 */
const recordHarvest = async (req, res, next) => {
  try {
    const { actualHarvestDate, actualYieldQuintals, notes } = req.body;
    const cropCycle = await CropCycle.findById(req.params.id).populate('plot');

    if (!cropCycle) return errorResponse(res, 'Crop cycle not found', 404);
    if (req.user.role === ROLES.FARMER && cropCycle.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    cropCycle.status = 'HARVESTED';
    cropCycle.currentGrowthStage = 'HARVESTED';
    cropCycle.actualHarvestDate = actualHarvestDate || new Date();
    cropCycle.actualYieldQuintals = actualYieldQuintals || 0;
    if (notes) cropCycle.notes = notes;
    await cropCycle.save();

    // Reset plot state to RESTING / FALLOW
    if (cropCycle.plot) {
      await LandPlot.findByIdAndUpdate(cropCycle.plot._id, {
        currentCrop: null,
        status: 'FALLOW'
      });
    }

    return successResponse(res, cropCycle, 'Harvest successfully documented and cycle concluded');
  } catch (err) {
    next(err);
  }
};

/**
 * Smart Crop Decision Matrix - Evaluates ICAR suitability for a plot or manual parameters
 */
const getCropSuitability = async (req, res, next) => {
  try {
    const { evaluateCropSuitability } = require('../services/cropSuitabilityService');
    const SoilTest = require('../models/SoilTest');

    const plotId = req.params.plotId || req.query.plotId;
    const targetSeason = req.query.season || 'RABI';
    const irrigationMethod = req.query.irrigationMethod || 'FLOOD';
    const waterAvailability = req.query.waterAvailability || 'ADEQUATE';

    let plot = null;
    let soilTest = null;

    if (plotId) {
      plot = await LandPlot.findById(plotId).populate('farm');
      if (plot) {
        soilTest = await SoilTest.findOne({
          $or: [{ plot: plot._id }, { farm: plot.farm._id }]
        }).sort({ testDate: -1 });
      }
    }

    const evaluation = await evaluateCropSuitability({
      soilTest,
      plot,
      targetSeason,
      irrigationMethod,
      waterAvailability
    });

    return successResponse(res, evaluation, 'Crop suitability decision matrix generated successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getCropCatalog,
  getCropCycles,
  getCropCycleById,
  createCropCycle,
  updateGrowthStage,
  recordHarvest,
  getCropSuitability
};
