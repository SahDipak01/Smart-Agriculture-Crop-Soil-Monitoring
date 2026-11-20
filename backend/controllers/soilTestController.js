const SoilTest = require('../models/SoilTest');
const Farm = require('../models/Farm');
const LandPlot = require('../models/LandPlot');
const CropCycle = require('../models/CropCycle');
const soilAnalysisService = require('../services/soilAnalysisService');
const recommendationEngine = require('../services/recommendationEngine');
const Notification = require('../models/Notification');
const AuditService = require('../services/auditService');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { ROLES } = require('../config/constants');

/**
 * Get list of soil tests with optional filters
 */
const getSoilTests = async (req, res, next) => {
  try {
    const { farmId, plotId } = req.query;
    const filter = {};

    if (req.user.role === ROLES.FARMER) {
      filter.farmer = req.user._id;
    }
    if (farmId) filter.farm = farmId;
    if (plotId) filter.plot = plotId;

    const soilTests = await SoilTest.find(filter)
      .populate('farm', 'name farmIdentifier location')
      .populate('plot', 'plotName plotIdentifier area areaUnit')
      .populate('verifiedByOfficer.officer', 'name email')
      .sort({ testDate: -1 });

    return successResponse(res, soilTests, 'Soil tests retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Get single soil test by ID
 */
const getSoilTestById = async (req, res, next) => {
  try {
    const soilTest = await SoilTest.findById(req.params.id)
      .populate('farm', 'name farmIdentifier location primarySoilType totalArea areaUnit')
      .populate('plot', 'plotName plotIdentifier area areaUnit coordinates')
      .populate('farmer', 'name email phone')
      .populate('verifiedByOfficer.officer', 'name email');

    if (!soilTest) {
      return errorResponse(res, 'Soil test not found', 404);
    }

    if (req.user.role === ROLES.FARMER && soilTest.farmer._id.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied', 403);
    }

    return successResponse(res, soilTest, 'Soil test record retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Register a new soil test record
 * Evaluates parameters, calculates health score, and automatically generates scientific recommendations
 */
const createSoilTest = async (req, res, next) => {
  try {
    const {
      farmId,
      plotId,
      testDate,
      sampleDepthCm,
      dataSource,
      labName,
      reportNumber,
      ph,
      electricalConductivity,
      organicCarbon,
      nitrogen,
      phosphorus,
      potassium,
      soilMoisture,
      soilTemperature,
      sulfur,
      zinc,
      iron,
      copper,
      manganese,
      boron,
      soilTexture,
      reportDocumentUrl,
      notes
    } = req.body;

    const farm = await Farm.findById(farmId);
    if (!farm) return errorResponse(res, 'Farm not found', 404);

    const plot = await LandPlot.findById(plotId);
    if (!plot) return errorResponse(res, 'Land plot not found', 404);

    if (req.user.role === ROLES.FARMER && farm.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied. You do not own this farm.', 403);
    }

    // Process parameters through the scientific analysis service
    const processed = soilAnalysisService.processSoilTest({
      ph,
      electricalConductivity,
      organicCarbon,
      nitrogen,
      phosphorus,
      potassium,
      soilMoisture: soilMoisture ? { value: soilMoisture } : undefined,
      soilTemperature: soilTemperature ? { value: soilTemperature } : undefined,
      sulfur: sulfur ? { value: sulfur } : undefined,
      zinc: zinc ? { value: zinc } : undefined,
      iron: iron ? { value: iron } : undefined,
      copper: copper ? { value: copper } : undefined,
      manganese: manganese ? { value: manganese } : undefined,
      boron: boron ? { value: boron } : undefined
    });

    const soilTest = await SoilTest.create({
      plot: plot._id,
      farm: farm._id,
      farmer: farm.farmer,
      testDate: testDate || new Date(),
      sampleDepthCm: sampleDepthCm || 15,
      dataSource: dataSource || 'LABORATORY_REPORT',
      labName: labName || '',
      reportNumber: reportNumber || '',
      ph: processed.ph,
      electricalConductivity: processed.electricalConductivity,
      organicCarbon: processed.organicCarbon,
      nitrogen: processed.nitrogen,
      phosphorus: processed.phosphorus,
      potassium: processed.potassium,
      soilMoisture: processed.soilMoisture,
      soilTemperature: processed.soilTemperature,
      sulfur: processed.sulfur,
      zinc: processed.zinc,
      iron: processed.iron,
      copper: processed.copper,
      manganese: processed.manganese,
      boron: processed.boron,
      soilTexture: soilTexture || 'NOT_SPECIFIED',
      overallHealthScore: processed.overallHealthScore,
      missingParameters: processed.missingParameters,
      reportDocumentUrl: reportDocumentUrl || '',
      notes: notes || ''
    });

    // Check for active crop cycle on this plot to generate targeted fertilizer and management advice
    const activeCropCycle = await CropCycle.findOne({ plot: plot._id, status: 'ACTIVE' }).populate('crop');

    // Run Rule-Based Recommendation Engine
    const generatedRecommendations = await recommendationEngine.generateRecommendations({
      farmer: req.user,
      farm,
      plot,
      cropCycle: activeCropCycle,
      crop: activeCropCycle?.crop,
      soilTest
    });

    // Create Notification for the Farmer
    await Notification.create({
      recipient: farm.farmer,
      title: 'New Soil Health Analysis Completed',
      message: `Soil test registered for ${plot.plotName}. Overall Soil Health Score: ${processed.overallHealthScore}/100. ${generatedRecommendations.length} tailored agronomic recommendations generated.`,
      type: 'SOIL_ALERT',
      priority: processed.overallHealthScore < 50 ? 'WARNING' : 'INFO',
      actionUrl: `/farmer/soil-tests/${soilTest._id}`,
      relatedEntity: {
        entityType: 'SoilTest',
        entityId: soilTest._id
      }
    });

    await AuditService.log({
      actorId: req.user._id,
      action: 'SOIL_TEST_CREATED',
      targetEntity: 'SoilTest',
      targetId: soilTest._id,
      ipAddress: req.ip,
      details: { plotId: plot._id, score: processed.overallHealthScore }
    });

    return successResponse(
      res,
      {
        soilTest,
        recommendations: generatedRecommendations
      },
      'Soil test record and scientific analysis completed successfully',
      201
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Compare two soil tests from the same plot to analyze delta trends
 */
const compareSoilTests = async (req, res, next) => {
  try {
    const { test1Id, test2Id } = req.query;
    if (!test1Id || !test2Id) {
      return errorResponse(res, 'Two soil test IDs (test1Id and test2Id) are required for comparison.', 400);
    }

    const test1 = await SoilTest.findById(test1Id).populate('plot farm');
    const test2 = await SoilTest.findById(test2Id).populate('plot farm');

    if (!test1 || !test2) {
      return errorResponse(res, 'One or both soil test records could not be found.', 404);
    }

    // Order older and newer tests
    const olderTest = new Date(test1.testDate) <= new Date(test2.testDate) ? test1 : test2;
    const newerTest = new Date(test1.testDate) > new Date(test2.testDate) ? test1 : test2;

    const comparison = soilAnalysisService.compareTests(olderTest, newerTest);

    return successResponse(
      res,
      {
        olderTest,
        newerTest,
        comparison
      },
      'Soil test historical comparison generated successfully'
    );
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getSoilTests,
  getSoilTestById,
  createSoilTest,
  compareSoilTests
};
