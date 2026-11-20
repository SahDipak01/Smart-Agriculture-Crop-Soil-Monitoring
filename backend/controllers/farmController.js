const Farm = require('../models/Farm');
const LandPlot = require('../models/LandPlot');
const SoilTest = require('../models/SoilTest');
const CropCycle = require('../models/CropCycle');
const AuditService = require('../services/auditService');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { ROLES } = require('../config/constants');

/**
 * Generate unique farm identifier: FRM-2026-XXXX
 */
const generateFarmIdentifier = async () => {
  const year = new Date().getFullYear();
  const count = await Farm.countDocuments();
  const serial = String(count + 1).padStart(4, '0');
  return `FRM-${year}-${serial}`;
};

/**
 * Get all accessible farms based on role
 */
const getFarms = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role === ROLES.FARMER) {
      filter.farmer = req.user._id;
    } else if (req.user.role === ROLES.AGRICULTURAL_OFFICER) {
      // Find assigned farms
      const AgriculturalOfficer = require('../models/AgriculturalOfficer');
      const officer = await AgriculturalOfficer.findOne({ user: req.user._id });
      if (officer && officer.assignedFarms?.length > 0) {
        filter._id = { $in: officer.assignedFarms };
      } else if (officer && officer.assignedDistrict) {
        filter['location.district'] = officer.assignedDistrict;
      }
    }
    // Admin has no filter (sees all)

    const farms = await Farm.find(filter)
      .populate('farmer', 'name email phone')
      .sort({ createdAt: -1 });

    return successResponse(res, farms, 'Farms retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Get single farm by ID with its plots, active crops, and latest soil health
 */
const getFarmById = async (req, res, next) => {
  try {
    const farm = await Farm.findById(req.params.id).populate('farmer', 'name email phone');
    if (!farm) {
      return errorResponse(res, 'Farm not found', 404);
    }

    // Authorization check
    if (req.user.role === ROLES.FARMER && farm.farmer._id.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied. You do not own this farm record.', 403);
    }

    const plots = await LandPlot.find({ farm: farm._id }).populate('currentCrop');
    const latestSoilTests = await SoilTest.find({ farm: farm._id })
      .sort({ testDate: -1 })
      .limit(5);
    const activeCropCycles = await CropCycle.find({ farm: farm._id, status: 'ACTIVE' })
      .populate('crop', 'name scientificName category growthStages');

    return successResponse(
      res,
      {
        farm,
        plots,
        latestSoilTests,
        activeCropCycles
      },
      'Farm details retrieved successfully'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new farm
 */
const createFarm = async (req, res, next) => {
  try {
    const {
      name,
      totalArea,
      areaUnit,
      location,
      primarySoilType,
      irrigationSources,
      primaryIrrigationMethod,
      previousCropHistory,
      photos
    } = req.body;

    const farmIdentifier = await generateFarmIdentifier();

    const farm = await Farm.create({
      farmer: req.user._id,
      name,
      farmIdentifier,
      totalArea,
      areaUnit: areaUnit || 'ACRES',
      location,
      primarySoilType,
      irrigationSources: irrigationSources || ['BOREWELL'],
      primaryIrrigationMethod: primaryIrrigationMethod || 'DRIP',
      previousCropHistory: previousCropHistory || [],
      photos: photos || [],
      status: 'ACTIVE'
    });

    // Auto-create initial default Plot 1 covering the land
    await LandPlot.create({
      farm: farm._id,
      farmer: req.user._id,
      plotName: `${name} - Main Plot 1`,
      plotIdentifier: 'PLT-01',
      area: totalArea,
      areaUnit: areaUnit || 'ACRES',
      soilType: primarySoilType,
      coordinates: location.coordinates,
      status: 'FALLOW'
    });

    await AuditService.log({
      actorId: req.user._id,
      action: 'FARM_CREATED',
      targetEntity: 'Farm',
      targetId: farm._id,
      ipAddress: req.ip,
      details: { identifier: farmIdentifier, name, totalArea }
    });

    return successResponse(res, farm, 'Farm and initial plot registered successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Update farm details
 */
const updateFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findById(req.params.id);
    if (!farm) {
      return errorResponse(res, 'Farm not found', 404);
    }

    if (req.user.role === ROLES.FARMER && farm.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied. You do not own this farm record.', 403);
    }

    const updatedFarm = await Farm.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    return successResponse(res, updatedFarm, 'Farm details updated successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Delete farm
 */
const deleteFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findById(req.params.id);
    if (!farm) {
      return errorResponse(res, 'Farm not found', 404);
    }

    if (req.user.role === ROLES.FARMER && farm.farmer.toString() !== req.user._id.toString()) {
      return errorResponse(res, 'Access denied. You do not own this farm record.', 403);
    }

    // Cascade delete associated plots
    await LandPlot.deleteMany({ farm: farm._id });
    await Farm.findByIdAndDelete(req.params.id);

    await AuditService.log({
      actorId: req.user._id,
      action: 'FARM_DELETED',
      targetEntity: 'Farm',
      targetId: farm._id,
      ipAddress: req.ip,
      details: { name: farm.name }
    });

    return successResponse(res, null, 'Farm and associated plots removed successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getFarms,
  getFarmById,
  createFarm,
  updateFarm,
  deleteFarm
};
