const Farm = require('../models/Farm');
const LandPlot = require('../models/LandPlot');
const SoilTest = require('../models/SoilTest');
const CropCycle = require('../models/CropCycle');
const IrrigationRecord = require('../models/IrrigationRecord');
const FertilizerRecord = require('../models/FertilizerRecord');
const CropHealthRecord = require('../models/CropHealthRecord');
const Recommendation = require('../models/Recommendation');
const reportService = require('../services/reportService');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { ROLES } = require('../config/constants');

/**
 * Get aggregated comprehensive farm report dossier
 */
const getFarmDossier = async (req, res, next) => {
  try {
    const { farmId } = req.params;
    const farm = await Farm.findById(farmId).populate('farmer', 'name email phone');

    if (!farm) return errorResponse(res, 'Farm not found', 404);
    if (req.user.role === ROLES.FARMER && farm.farmer._id.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    const plots = await LandPlot.find({ farm: farm._id });
    const soilTests = await SoilTest.find({ farm: farm._id }).sort({ testDate: -1 });
    const cropCycles = await CropCycle.find({ farm: farm._id }).sort({ sowingDate: -1 });
    const irrigations = await IrrigationRecord.find({ farm: farm._id }).sort({ date: -1 });
    const fertilizers = await FertilizerRecord.find({ farm: farm._id }).sort({ applicationDate: -1 });
    const healthRecords = await CropHealthRecord.find({ farmer: farm.farmer._id }).sort({ observationDate: -1 });
    const recommendations = await Recommendation.find({ farm: farm._id }).sort({ createdAt: -1 });

    const dossier = reportService.compileFarmDossier({
      farm,
      plots,
      soilTests,
      cropCycles,
      irrigations,
      fertilizers,
      healthRecords,
      recommendations
    });

    return successResponse(res, dossier, 'Comprehensive farm dossier generated successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Export Soil Tests CSV
 */
const exportSoilCsv = async (req, res, next) => {
  try {
    const { farmId } = req.query;
    const filter = {};
    if (req.user.role === ROLES.FARMER) filter.farmer = req.user._id;
    if (farmId) filter.farm = farmId;

    const tests = await SoilTest.find(filter)
      .populate('farm', 'name farmIdentifier')
      .populate('plot', 'plotName plotIdentifier')
      .sort({ testDate: -1 });

    const flattened = tests.map((t) => ({
      TestDate: new Date(t.testDate).toLocaleDateString(),
      FarmIdentifier: t.farm?.farmIdentifier || '',
      PlotIdentifier: t.plot?.plotIdentifier || '',
      DataSource: t.dataSource,
      HealthScore: t.overallHealthScore,
      pH: t.ph?.value ?? '',
      pH_Status: t.ph?.status ?? '',
      EC_dSm: t.electricalConductivity?.value ?? '',
      OrganicCarbon_Pct: t.organicCarbon?.value ?? '',
      Nitrogen_kgHa: t.nitrogen?.value ?? '',
      Phosphorus_kgHa: t.phosphorus?.value ?? '',
      Potassium_kgHa: t.potassium?.value ?? '',
      Zinc_ppm: t.zinc?.value ?? '',
      Sulfur_ppm: t.sulfur?.value ?? '',
      Texture: t.soilTexture || ''
    }));

    const fields = [
      'TestDate',
      'FarmIdentifier',
      'PlotIdentifier',
      'DataSource',
      'HealthScore',
      'pH',
      'pH_Status',
      'EC_dSm',
      'OrganicCarbon_Pct',
      'Nitrogen_kgHa',
      'Phosphorus_kgHa',
      'Potassium_kgHa',
      'Zinc_ppm',
      'Sulfur_ppm',
      'Texture'
    ];

    const csv = reportService.generateCsv(flattened, fields);
    res.header('Content-Type', 'text/csv');
    res.attachment(`soil_tests_${Date.now()}.csv`);
    return res.send(csv);
  } catch (err) {
    next(err);
  }
};

/**
 * Export Irrigation Records CSV
 */
const exportIrrigationCsv = async (req, res, next) => {
  try {
    const { farmId } = req.query;
    const filter = {};
    if (req.user.role === ROLES.FARMER) filter.farmer = req.user._id;
    if (farmId) filter.farm = farmId;

    const logs = await IrrigationRecord.find(filter)
      .populate('farm', 'name farmIdentifier')
      .populate('plot', 'plotName plotIdentifier')
      .populate('cropCycle', 'cropName currentGrowthStage')
      .sort({ date: -1 });

    const flattened = logs.map((l) => ({
      Date: new Date(l.date).toLocaleDateString(),
      Farm: l.farm?.name || '',
      Plot: l.plot?.plotName || '',
      Crop: l.cropCycle?.cropName || '',
      Stage: l.cropCycle?.currentGrowthStage || '',
      Quantity: l.waterQuantity,
      Unit: l.waterQuantityUnit,
      Method: l.irrigationMethod,
      Source: l.waterSource,
      DurationMinutes: l.durationMinutes,
      MoistureBefore: l.soilMoistureBeforePercent ?? '',
      MoistureAfter: l.soilMoistureAfterPercent ?? ''
    }));

    const fields = [
      'Date',
      'Farm',
      'Plot',
      'Crop',
      'Stage',
      'Quantity',
      'Unit',
      'Method',
      'Source',
      'DurationMinutes',
      'MoistureBefore',
      'MoistureAfter'
    ];

    const csv = reportService.generateCsv(flattened, fields);
    res.header('Content-Type', 'text/csv');
    res.attachment(`irrigation_records_${Date.now()}.csv`);
    return res.send(csv);
  } catch (err) {
    next(err);
  }
};

/**
 * Export Fertilizer Records CSV
 */
const exportFertilizerCsv = async (req, res, next) => {
  try {
    const { farmId } = req.query;
    const filter = {};
    if (req.user.role === ROLES.FARMER) filter.farmer = req.user._id;
    if (farmId) filter.farm = farmId;

    const logs = await FertilizerRecord.find(filter)
      .populate('farm', 'name farmIdentifier')
      .populate('plot', 'plotName plotIdentifier')
      .populate('cropCycle', 'cropName currentGrowthStage')
      .sort({ applicationDate: -1 });

    const flattened = logs.map((l) => ({
      ApplicationDate: new Date(l.applicationDate).toLocaleDateString(),
      Farm: l.farm?.name || '',
      Plot: l.plot?.plotName || '',
      Crop: l.cropCycle?.cropName || '',
      Category: l.fertilizerCategory,
      FertilizerName: l.fertilizerName,
      Quantity: l.quantityApplied,
      Unit: l.quantityUnit,
      Method: l.applicationMethod,
      Supplied_N_kg: l.calculatedNutrientSupplied?.n_kg || 0,
      Supplied_P_kg: l.calculatedNutrientSupplied?.p_kg || 0,
      Supplied_K_kg: l.calculatedNutrientSupplied?.k_kg || 0
    }));

    const fields = [
      'ApplicationDate',
      'Farm',
      'Plot',
      'Crop',
      'Category',
      'FertilizerName',
      'Quantity',
      'Unit',
      'Method',
      'Supplied_N_kg',
      'Supplied_P_kg',
      'Supplied_K_kg'
    ];

    const csv = reportService.generateCsv(flattened, fields);
    res.header('Content-Type', 'text/csv');
    res.attachment(`fertilizer_records_${Date.now()}.csv`);
    return res.send(csv);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getFarmDossier,
  exportSoilCsv,
  exportIrrigationCsv,
  exportFertilizerCsv
};
