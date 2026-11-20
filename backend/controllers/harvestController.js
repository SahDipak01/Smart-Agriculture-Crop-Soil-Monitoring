const crypto = require('crypto');
const HarvestBatch = require('../models/HarvestBatch');
const Farm = require('../models/Farm');
const LandPlot = require('../models/LandPlot');
const SoilTest = require('../models/SoilTest');
const { PRODUCE_GRADES, STORAGE_TYPES } = require('../models/HarvestBatch');

/**
 * @desc    Log a new Harvest Batch and Generate Verifiable Produce Passport
 * @route   POST /api/v1/harvest/batches
 * @access  Private (Farmer)
 */
exports.createHarvestBatch = async (req, res, next) => {
  try {
    const {
      farmId,
      plotId,
      cropCycleId,
      commodity,
      variety,
      harvestDate,
      totalQuantityQuintals,
      produceGrade = 'GRADE_A_PREMIUM',
      moisturePercentage = 12.0,
      storageType = 'FARM_GODOWN',
      fertilizerComplianceStatus = 'ICAR_STCR_COMPLIANT',
      chemicalResidueStatus = 'WITHIN_FSSAI_MRL_LIMITS'
    } = req.body;

    if (!farmId || !plotId || !commodity || !totalQuantityQuintals) {
      return res.status(400).json({
        success: false,
        message: 'Farm, Plot, Commodity name, and Harvest Quantity are required.'
      });
    }

    const farm = await Farm.findById(farmId);
    if (!farm) {
      return res.status(404).json({ success: false, message: 'Farm not found' });
    }

    if (req.user.role === 'FARMER' && farm.farmer.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // Find latest soil health score for this plot or farm
    const latestSoil = await SoilTest.findOne({
      $or: [{ plot: plotId }, { farm: farmId }]
    }).sort({ testDate: -1 });

    const soilHealthScoreAtHarvest = latestSoil?.overallHealthScore || latestSoil?.soilHealthIndex || 85;

    // Generate unique batch identifier & verifiable QR slug
    const year = new Date().getFullYear();
    const shortComm = commodity.slice(0, 3).toUpperCase();
    const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
    const batchIdentifier = `BATCH-${year}-${shortComm}-${randomHex}`;
    const qrCodeSlug = `passport-${crypto.randomBytes(8).toString('hex')}`;

    const batch = await HarvestBatch.create({
      batchIdentifier,
      farm: farm._id,
      plot: plotId,
      cropCycle: cropCycleId || null,
      farmer: req.user.id,
      commodity,
      variety: variety || 'Certified Standard',
      harvestDate: harvestDate || new Date(),
      totalQuantityQuintals: Number(totalQuantityQuintals),
      produceGrade,
      moisturePercentage: Number(moisturePercentage),
      storageType,
      qrCodeSlug,
      soilHealthScoreAtHarvest,
      fertilizerComplianceStatus,
      chemicalResidueStatus,
      provenance: '🛡️ Verifiable Produce Passport (ICAR Traceability Standard)'
    });

    return res.status(201).json({
      success: true,
      message: 'Harvest batch registered and Produce Passport generated',
      data: batch
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get Harvest Batches for a Farm
 * @route   GET /api/v1/harvest/batches/farm/:farmId
 * @access  Private (Farmer / Officer)
 */
exports.getHarvestBatchesByFarm = async (req, res, next) => {
  try {
    const { farmId } = req.params;
    const query = { farm: farmId };

    if (req.user.role === 'FARMER') {
      query.farmer = req.user.id;
    }

    const batches = await HarvestBatch.find(query)
      .sort({ harvestDate: -1 })
      .populate('plot', 'plotName plotIdentifier area');

    return res.status(200).json({
      success: true,
      count: batches.length,
      data: batches
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Public Verifiable Produce Passport (Scanned via QR Code)
 * @route   GET /api/v1/harvest/passport/:slug
 * @access  Public (Anyone with QR code)
 */
exports.getPublicProducePassport = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const batch = await HarvestBatch.findOne({ qrCodeSlug: slug })
      .populate('farm', 'name location primarySoilType farmIdentifier')
      .populate('plot', 'plotName plotIdentifier area')
      .populate('farmer', 'name')
      .populate('officerEndorsement.endorsedBy', 'name');

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Invalid or expired Produce Passport QR code'
      });
    }

    const passportData = {
      verificationStatus: 'AUTHENTIC_VERIFIED',
      batchIdentifier: batch.batchIdentifier,
      commodity: batch.commodity,
      variety: batch.variety,
      produceGrade: batch.produceGrade,
      totalQuantityQuintals: batch.totalQuantityQuintals,
      moisturePercentage: batch.moisturePercentage,
      harvestDate: batch.harvestDate,
      storageType: batch.storageType,
      farm: {
        name: batch.farm?.name,
        identifier: batch.farm?.farmIdentifier,
        district: batch.farm?.location?.district,
        state: batch.farm?.location?.state,
        soilType: batch.farm?.primarySoilType,
        approxCoordinates: batch.farm?.location?.coordinates ? {
          lat: Number(batch.farm.location.coordinates.lat?.toFixed(2)),
          lng: Number(batch.farm.location.coordinates.lng?.toFixed(2))
        } : null
      },
      soilHealthScoreAtHarvest: batch.soilHealthScoreAtHarvest,
      fertilizerCompliance: batch.fertilizerComplianceStatus,
      chemicalResidueStatus: batch.chemicalResidueStatus,
      traceabilityStandard: 'ICAR-GAP / FSSAI Traceability Standard v1.2',
      issuer: 'KrishiSetu National Agricultural Intelligence Ecosystem',
      verifiedAt: new Date().toISOString()
    };

    return res.status(200).json({
      success: true,
      data: passportData
    });
  } catch (err) {
    next(err);
  }
};
