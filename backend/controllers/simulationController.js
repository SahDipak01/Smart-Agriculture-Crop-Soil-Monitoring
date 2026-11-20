const LandPlot = require('../models/LandPlot');
const Farm = require('../models/Farm');
const WhatIfSimulation = require('../models/WhatIfSimulation');
const { simulateScenario, CROP_AGRONOMIC_PROFILES, IRRIGATION_EFFICIENCIES } = require('../services/simulationService');

/**
 * @desc    Run What-If Cultivation Simulation (on-the-fly)
 * @route   POST /api/v1/simulations/run
 * @access  Private (Farmer / Officer)
 */
exports.runSimulation = async (req, res, next) => {
  try {
    const {
      plotId,
      farmId,
      baseCrop = 'Wheat',
      simulatedCrop = 'Mustard',
      baseIrrigationMethod = 'FLOOD',
      simulatedIrrigationMethod = 'DRIP',
      sowingDateOffsetDays = 0,
      area,
      areaUnit = 'ACRES'
    } = req.body;

    let targetArea = Number(area);
    let targetUnit = areaUnit;
    let targetState = 'Punjab';
    let targetDistrict = 'Ludhiana';

    if (plotId) {
      const plot = await LandPlot.findById(plotId).populate('farm');
      if (plot) {
        if (!targetArea) {
          targetArea = plot.area;
          targetUnit = plot.areaUnit || 'ACRES';
        }
        if (plot.farm && plot.farm.location) {
          targetState = plot.farm.location.state || targetState;
          targetDistrict = plot.farm.location.district || targetDistrict;
        }
      }
    } else if (farmId) {
      const farm = await Farm.findById(farmId);
      if (farm && farm.location) {
        targetState = farm.location.state || targetState;
        targetDistrict = farm.location.district || targetDistrict;
        if (!targetArea) {
          targetArea = farm.totalArea;
          targetUnit = farm.areaUnit || 'ACRES';
        }
      }
    }

    if (!targetArea || targetArea <= 0) {
      targetArea = 2.5; // Default 2.5 acres if unspecified
    }

    const simulationResult = await simulateScenario({
      area: targetArea,
      areaUnit: targetUnit,
      baseCropName: baseCrop,
      simulatedCropName: simulatedCrop,
      baseIrrigationMethod,
      simulatedIrrigationMethod,
      sowingDateOffsetDays: Number(sowingDateOffsetDays) || 0,
      state: targetState,
      district: targetDistrict
    });

    return res.status(200).json({
      success: true,
      data: simulationResult
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Save What-If Scenario to Farm Digital Twin
 * @route   POST /api/v1/simulations
 * @access  Private (Farmer)
 */
exports.saveSimulation = async (req, res, next) => {
  try {
    const {
      plotId,
      scenarioName,
      baseCrop = 'Wheat',
      simulatedCrop = 'Mustard',
      baseIrrigationMethod = 'FLOOD',
      simulatedIrrigationMethod = 'DRIP',
      sowingDateOffsetDays = 0,
      area,
      areaUnit = 'ACRES'
    } = req.body;

    if (!plotId) {
      return res.status(400).json({
        success: false,
        message: 'Plot ID is required to save simulation scenario to a Digital Twin'
      });
    }

    const plot = await LandPlot.findById(plotId).populate('farm');
    if (!plot) {
      return res.status(404).json({ success: false, message: 'Plot not found' });
    }

    // Verify ownership
    if (req.user.role === 'FARMER' && plot.farmer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You do not own this plot'
      });
    }

    const targetArea = Number(area) || plot.area || 1;
    const targetUnit = areaUnit || plot.areaUnit || 'ACRES';
    const state = plot.farm?.location?.state || 'Punjab';
    const district = plot.farm?.location?.district || 'Ludhiana';

    const result = await simulateScenario({
      area: targetArea,
      areaUnit: targetUnit,
      baseCropName: baseCrop,
      simulatedCropName: simulatedCrop,
      baseIrrigationMethod,
      simulatedIrrigationMethod,
      sowingDateOffsetDays: Number(sowingDateOffsetDays) || 0,
      state,
      district
    });

    const newSimulation = await WhatIfSimulation.create({
      plot: plot._id,
      farm: plot.farm._id,
      farmer: req.user.id,
      scenarioName: scenarioName || result.scenarioName,
      baseCrop: result.baseCrop,
      simulatedCrop: result.simulatedCrop,
      baseIrrigationMethod,
      simulatedIrrigationMethod,
      sowingDateOffsetDays: Number(sowingDateOffsetDays) || 0,
      area: targetArea,
      areaUnit: targetUnit,
      water: result.water,
      economics: result.economics,
      soilAndNutrient: result.soilAndNutrient,
      climateResilience: result.climateResilience,
      assumptionsCited: result.assumptionsCited,
      scientificCitations: result.scientificCitations,
      provenance: result.provenance
    });

    return res.status(201).json({
      success: true,
      message: 'Simulation scenario saved to Farm Digital Twin',
      data: newSimulation
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get All Saved Simulations for a Plot
 * @route   GET /api/v1/simulations/plot/:plotId
 * @access  Private
 */
exports.getSimulationsByPlot = async (req, res, next) => {
  try {
    const { plotId } = req.params;
    const query = { plot: plotId };
    if (req.user.role === 'FARMER') {
      query.farmer = req.user.id;
    }

    const simulations = await WhatIfSimulation.find(query)
      .sort({ createdAt: -1 })
      .populate('plot', 'plotName plotIdentifier area');

    return res.status(200).json({
      success: true,
      count: simulations.length,
      data: simulations
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get All Saved Simulations for a Farm
 * @route   GET /api/v1/simulations/farm/:farmId
 * @access  Private
 */
exports.getSimulationsByFarm = async (req, res, next) => {
  try {
    const { farmId } = req.params;
    const query = { farm: farmId };
    if (req.user.role === 'FARMER') {
      query.farmer = req.user.id;
    }

    const simulations = await WhatIfSimulation.find(query)
      .sort({ createdAt: -1 })
      .populate('plot', 'plotName plotIdentifier area');

    return res.status(200).json({
      success: true,
      count: simulations.length,
      data: simulations
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete Saved Simulation Scenario
 * @route   DELETE /api/v1/simulations/:id
 * @access  Private (Farmer)
 */
exports.deleteSimulation = async (req, res, next) => {
  try {
    const simulation = await WhatIfSimulation.findById(req.params.id);
    if (!simulation) {
      return res.status(404).json({ success: false, message: 'Simulation not found' });
    }

    if (req.user.role === 'FARMER' && simulation.farmer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    await WhatIfSimulation.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Simulation scenario deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get available crop profiles and irrigation methods metadata
 * @route   GET /api/v1/simulations/meta
 * @access  Public
 */
exports.getSimulationMeta = async (req, res, next) => {
  try {
    const crops = Object.entries(CROP_AGRONOMIC_PROFILES).map(([key, val]) => ({
      key,
      name: val.name,
      waterRequirementMm: val.waterRequirementMm,
      baseYieldQHa: val.baseYieldQHa,
      defaultMandiPriceQ: val.defaultMandiPriceQ,
      optimalSowingWindow: val.optimalSowingWindow,
      heatSensitivity: val.heatSensitivity
    }));

    const irrigationMethods = Object.entries(IRRIGATION_EFFICIENCIES).map(([method, eff]) => ({
      method,
      efficiencyPercent: Math.round(eff * 100),
      description: method === 'DRIP' ? 'Targeted root zone (92% efficient)' :
                   method === 'SPRINKLER' ? 'Overhead canopy spray (78% efficient)' :
                   'Surface gravity flood (45% efficient, 55% loss)'
    }));

    return res.status(200).json({
      success: true,
      data: {
        crops,
        irrigationMethods
      }
    });
  } catch (err) {
    next(err);
  }
};
