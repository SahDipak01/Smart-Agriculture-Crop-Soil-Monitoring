const Recommendation = require('../models/Recommendation');
const Farm = require('../models/Farm');
const LandPlot = require('../models/LandPlot');
const SoilTest = require('../models/SoilTest');
const CropCycle = require('../models/CropCycle');
const recommendationEngine = require('../services/recommendationEngine');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { ROLES } = require('../config/constants');

/**
 * Get recommendations
 */
const getRecommendations = async (req, res, next) => {
  try {
    const { plotId, category, priority, isApplied, isDismissed } = req.query;
    const filter = {};

    if (req.user.role === ROLES.FARMER) {
      filter.farmer = req.user._id;
    }
    if (plotId) filter.plot = plotId;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (isApplied !== undefined) filter.isApplied = isApplied === 'true';
    if (isDismissed !== undefined) filter.isDismissed = isDismissed === 'true';

    const recommendations = await Recommendation.find(filter)
      .populate('plot', 'plotName plotIdentifier area areaUnit')
      .populate('farm', 'name farmIdentifier')
      .populate('cropCycle', 'cropName variety currentGrowthStage')
      .sort({ createdAt: -1 });

    return successResponse(res, recommendations, 'Recommendations retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Mark recommendation as applied
 */
const applyRecommendation = async (req, res, next) => {
  try {
    const rec = await Recommendation.findById(req.params.id);
    if (!rec) return errorResponse(res, 'Recommendation not found', 404);

    if (req.user.role === ROLES.FARMER && rec.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    rec.isApplied = true;
    rec.appliedDate = new Date();
    await rec.save();

    return successResponse(res, rec, 'Recommendation marked as applied');
  } catch (err) {
    next(err);
  }
};

/**
 * Dismiss recommendation
 */
const dismissRecommendation = async (req, res, next) => {
  try {
    const rec = await Recommendation.findById(req.params.id);
    if (!rec) return errorResponse(res, 'Recommendation not found', 404);

    if (req.user.role === ROLES.FARMER && rec.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    rec.isDismissed = true;
    await rec.save();

    return successResponse(res, rec, 'Recommendation dismissed');
  } catch (err) {
    next(err);
  }
};

/**
 * Regenerate recommendations on demand for a plot
 */
const regenerateRecommendations = async (req, res, next) => {
  try {
    const { plotId } = req.params;
    const plot = await LandPlot.findById(plotId).populate('farm');
    if (!plot) return errorResponse(res, 'Plot not found', 404);

    const latestSoil = await SoilTest.findOne({ plot: plot._id }).sort({ testDate: -1 });
    const activeCropCycle = await CropCycle.findOne({ plot: plot._id, status: 'ACTIVE' }).populate('crop');

    const generated = await recommendationEngine.generateRecommendations({
      farmer: req.user,
      farm: plot.farm,
      plot,
      cropCycle: activeCropCycle,
      crop: activeCropCycle?.crop,
      soilTest: latestSoil
    });

    return successResponse(res, generated, `Generated ${generated.length} agronomic recommendations`);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getRecommendations,
  applyRecommendation,
  dismissRecommendation,
  regenerateRecommendations
};
