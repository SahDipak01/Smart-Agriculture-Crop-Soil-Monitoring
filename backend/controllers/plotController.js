const LandPlot = require('../models/LandPlot');
const Farm = require('../models/Farm');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { ROLES } = require('../config/constants');

/**
 * Get all plots belonging to a farm
 */
const getPlotsByFarm = async (req, res, next) => {
  try {
    const { farmId } = req.params;
    const farm = await Farm.findById(farmId);
    if (!farm) {
      return errorResponse(res, 'Farm not found', 404);
    }

    if (req.user.role === ROLES.FARMER && farm.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    const plots = await LandPlot.find({ farm: farmId })
      .populate('currentCrop')
      .sort({ plotIdentifier: 1 });

    return successResponse(res, plots, 'Plots retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Add a new plot to a farm
 */
const createPlot = async (req, res, next) => {
  try {
    const { farmId } = req.params;
    const farm = await Farm.findById(farmId);
    if (!farm) {
      return errorResponse(res, 'Farm not found', 404);
    }

    if (req.user.role === ROLES.FARMER && farm.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    const { plotName, plotIdentifier, area, areaUnit, soilType, coordinates, slope, drainage } = req.body;

    const plot = await LandPlot.create({
      farm: farm._id,
      farmer: farm.farmer,
      plotName,
      plotIdentifier: plotIdentifier.toUpperCase(),
      area,
      areaUnit: areaUnit || farm.areaUnit,
      soilType: soilType || farm.primarySoilType,
      coordinates: coordinates || farm.location.coordinates,
      slope: slope || 'FLAT',
      drainage: drainage || 'GOOD',
      status: 'FALLOW'
    });

    return successResponse(res, plot, 'Land plot created successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Update plot details
 */
const updatePlot = async (req, res, next) => {
  try {
    const plot = await LandPlot.findById(req.params.id);
    if (!plot) {
      return errorResponse(res, 'Plot not found', 404);
    }

    if (req.user.role === ROLES.FARMER && plot.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    const updatedPlot = await LandPlot.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    return successResponse(res, updatedPlot, 'Plot updated successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Delete plot
 */
const deletePlot = async (req, res, next) => {
  try {
    const plot = await LandPlot.findById(req.params.id);
    if (!plot) {
      return errorResponse(res, 'Plot not found', 404);
    }

    if (req.user.role === ROLES.FARMER && plot.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    await LandPlot.findByIdAndDelete(req.params.id);
    return successResponse(res, null, 'Plot deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPlotsByFarm,
  createPlot,
  updatePlot,
  deletePlot
};
