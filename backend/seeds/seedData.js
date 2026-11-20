require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');

// Models
const User = require('../models/User');
const FarmerProfile = require('../models/FarmerProfile');
const AgriculturalOfficer = require('../models/AgriculturalOfficer');
const Farm = require('../models/Farm');
const LandPlot = require('../models/LandPlot');
const SoilTest = require('../models/SoilTest');
const Crop = require('../models/Crop');
const CropCycle = require('../models/CropCycle');
const IrrigationRecord = require('../models/IrrigationRecord');
const FertilizerRecord = require('../models/FertilizerRecord');
const CropHealthRecord = require('../models/CropHealthRecord');
const Recommendation = require('../models/Recommendation');
const Notification = require('../models/Notification');
const AgriculturalReferenceData = require('../models/AgriculturalReferenceData');
const AuditLog = require('../models/AuditLog');
const WhatIfSimulation = require('../models/WhatIfSimulation');
const MandiPrice = require('../models/MandiPrice');
const FarmExpense = require('../models/FarmExpense');
const { seedMarketData } = require('./seedMarketData');

const { ROLES, USER_STATUS, SOIL_THRESHOLDS, FERTILIZER_DATABASE } = require('../config/constants');
const soilAnalysisService = require('../services/soilAnalysisService');

const seedDatabase = async (shouldExit = true) => {
  try {
    if (shouldExit) {
      console.log('[Seed] Connecting to database...');
      await connectDB();
    }

    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      FarmerProfile.deleteMany({}),
      AgriculturalOfficer.deleteMany({}),
      Farm.deleteMany({}),
      LandPlot.deleteMany({}),
      SoilTest.deleteMany({}),
      Crop.deleteMany({}),
      CropCycle.deleteMany({}),
      IrrigationRecord.deleteMany({}),
      FertilizerRecord.deleteMany({}),
      CropHealthRecord.deleteMany({}),
      Recommendation.deleteMany({}),
      Notification.deleteMany({}),
      AgriculturalReferenceData.deleteMany({}),
      AuditLog.deleteMany({}),
      WhatIfSimulation.deleteMany({}),
      MandiPrice.deleteMany({}),
      FarmExpense.deleteMany({})
    ]);

    console.log('[Seed] 1. Seeding ICAR Agricultural Reference Standards...');
    await AgriculturalReferenceData.create([
      {
        key: 'SOIL_NUTRIENT_THRESHOLDS',
        title: 'ICAR National Soil Health Card Parameter Benchmarks',
        category: 'SOIL_STANDARDS',
        description: 'Standard critical limits for Macro and Micronutrients adopted across Indian soil testing laboratories.',
        data: SOIL_THRESHOLDS
      },
      {
        key: 'FERTILIZER_DATABASE',
        title: 'Fertilizer Control Order (FCO) Nutrient Specifications',
        category: 'FERTILIZER_STANDARDS',
        description: 'Guaranteed elemental percentages for major commercial fertilizers.',
        data: FERTILIZER_DATABASE
      }
    ]);

    console.log('[Seed] 2. Seeding Authoritative Crop Catalog (ICAR Practices)...');
    const createdCrops = await Crop.create([
      {
        name: 'Wheat',
        scientificName: 'Triticum aestivum',
        category: 'CEREAL',
        seasons: ['RABI'],
        optimalPh: { min: 6.0, max: 7.5 },
        suitableSoilTypes: ['ALLUVIAL', 'CLAY_LOAM', 'SILT_LOAM'],
        standardNpkRequirementKgHa: { n: 120, p: 60, k: 40 },
        totalWaterRequirementMm: 450,
        averageYieldQuintalsPerAcre: { min: 18, max: 24 },
        growthStages: [
          { stageName: 'LAND_PREP', durationDays: 10, waterRequirementMm: 50, isCriticalWaterStage: false, description: 'Field preparation and pre-sowing irrigation.' },
          { stageName: 'SOWING', durationDays: 5, waterRequirementMm: 20, isCriticalWaterStage: false, description: 'Seed drilling with basal fertilizer placement.' },
          { stageName: 'GERMINATION', durationDays: 10, waterRequirementMm: 30, isCriticalWaterStage: false, description: 'Coleoptile emergence and seedling establishment.' },
          { stageName: 'VEGETATIVE', durationDays: 25, waterRequirementMm: 75, isCriticalWaterStage: true, description: 'Crown Root Initiation (CRI) stage (21-25 DAS) - Most critical irrigation stage.' },
          { stageName: 'FLOWERING', durationDays: 25, waterRequirementMm: 80, isCriticalWaterStage: true, description: 'Booting and anthesis/flowering stage.' },
          { stageName: 'FRUIT_GRAIN_FORMATION', durationDays: 30, waterRequirementMm: 65, isCriticalWaterStage: true, description: 'Milking and dough stage for grain filling.' },
          { stageName: 'MATURITY', durationDays: 15, waterRequirementMm: 10, isCriticalWaterStage: false, description: 'Grain drying and harvest maturity.' }
        ]
      },
      {
        name: 'Paddy / Basmati Rice',
        scientificName: 'Oryza sativa',
        category: 'CEREAL',
        seasons: ['KHARIF'],
        optimalPh: { min: 5.5, max: 7.0 },
        suitableSoilTypes: ['CLAY_LOAM', 'ALLUVIAL', 'SILTY_CLAY'],
        standardNpkRequirementKgHa: { n: 120, p: 50, k: 50 },
        totalWaterRequirementMm: 1200,
        averageYieldQuintalsPerAcre: { min: 20, max: 28 },
        growthStages: [
          { stageName: 'LAND_PREP', durationDays: 15, waterRequirementMm: 150, isCriticalWaterStage: true, description: 'Wet puddling and bund plastering.' },
          { stageName: 'SOWING', durationDays: 5, waterRequirementMm: 50, isCriticalWaterStage: false, description: 'Transplanting 21-day nursery seedlings.' },
          { stageName: 'VEGETATIVE', durationDays: 35, waterRequirementMm: 300, isCriticalWaterStage: true, description: 'Active tillering stage.' },
          { stageName: 'FLOWERING', durationDays: 30, waterRequirementMm: 350, isCriticalWaterStage: true, description: 'Panicle initiation and flowering.' },
          { stageName: 'FRUIT_GRAIN_FORMATION', durationDays: 25, waterRequirementMm: 250, isCriticalWaterStage: false, description: 'Grain filling.' },
          { stageName: 'MATURITY', durationDays: 15, waterRequirementMm: 50, isCriticalWaterStage: false, description: 'Drain field 10 days before harvest.' }
        ]
      },
      {
        name: 'Maize (Corn)',
        scientificName: 'Zea mays',
        category: 'CEREAL',
        seasons: ['KHARIF', 'RABI'],
        optimalPh: { min: 6.0, max: 7.5 },
        suitableSoilTypes: ['ALLUVIAL', 'SANDY_LOAM', 'RED'],
        standardNpkRequirementKgHa: { n: 120, p: 60, k: 40 },
        totalWaterRequirementMm: 500,
        averageYieldQuintalsPerAcre: { min: 22, max: 30 },
        growthStages: [
          { stageName: 'LAND_PREP', durationDays: 10, waterRequirementMm: 40, isCriticalWaterStage: false, description: 'Deep plowing and ridge making.' },
          { stageName: 'VEGETATIVE', durationDays: 30, waterRequirementMm: 120, isCriticalWaterStage: true, description: 'Knee-high vegetative growth.' },
          { stageName: 'FLOWERING', durationDays: 25, waterRequirementMm: 160, isCriticalWaterStage: true, description: 'Tasseling and silking stage.' },
          { stageName: 'FRUIT_GRAIN_FORMATION', durationDays: 30, waterRequirementMm: 130, isCriticalWaterStage: true, description: 'Grain development.' },
          { stageName: 'MATURITY', durationDays: 15, waterRequirementMm: 20, isCriticalWaterStage: false, description: 'Cob drying.' }
        ]
      },
      {
        name: 'Cotton',
        scientificName: 'Gossypium hirsutum',
        category: 'CASH_CROP',
        seasons: ['KHARIF'],
        optimalPh: { min: 6.5, max: 8.0 },
        suitableSoilTypes: ['BLACK', 'ALLUVIAL'],
        standardNpkRequirementKgHa: { n: 150, p: 60, k: 60 },
        totalWaterRequirementMm: 700,
        averageYieldQuintalsPerAcre: { min: 8, max: 14 },
        growthStages: [
          { stageName: 'VEGETATIVE', durationDays: 45, waterRequirementMm: 150, isCriticalWaterStage: false, description: 'Square formation.' },
          { stageName: 'FLOWERING', durationDays: 40, waterRequirementMm: 250, isCriticalWaterStage: true, description: 'Peak flowering.' },
          { stageName: 'FRUIT_GRAIN_FORMATION', durationDays: 50, waterRequirementMm: 220, isCriticalWaterStage: true, description: 'Boll development.' },
          { stageName: 'MATURITY', durationDays: 25, waterRequirementMm: 40, isCriticalWaterStage: false, description: 'Boll bursting and picking.' }
        ]
      },
      {
        name: 'Mustard',
        scientificName: 'Brassica juncea',
        category: 'OILSEED',
        seasons: ['RABI'],
        optimalPh: { min: 6.0, max: 7.5 },
        suitableSoilTypes: ['ALLUVIAL', 'SANDY_LOAM'],
        standardNpkRequirementKgHa: { n: 80, p: 40, k: 40 },
        totalWaterRequirementMm: 300,
        averageYieldQuintalsPerAcre: { min: 6, max: 10 },
        growthStages: [
          { stageName: 'VEGETATIVE', durationDays: 30, waterRequirementMm: 80, isCriticalWaterStage: true, description: 'Rosette stage.' },
          { stageName: 'FLOWERING', durationDays: 30, waterRequirementMm: 120, isCriticalWaterStage: true, description: 'Siliqua formation.' },
          { stageName: 'MATURITY', durationDays: 30, waterRequirementMm: 50, isCriticalWaterStage: false, description: 'Seed maturation.' }
        ]
      },
      {
        name: 'Tomato',
        scientificName: 'Solanum lycopersicum',
        category: 'VEGETABLE',
        seasons: ['KHARIF', 'RABI', 'ZAID'],
        optimalPh: { min: 6.0, max: 7.0 },
        suitableSoilTypes: ['SANDY_LOAM', 'CLAY_LOAM', 'RED'],
        standardNpkRequirementKgHa: { n: 150, p: 100, k: 120 },
        totalWaterRequirementMm: 600,
        averageYieldQuintalsPerAcre: { min: 100, max: 180 },
        growthStages: [
          { stageName: 'VEGETATIVE', durationDays: 30, waterRequirementMm: 120, isCriticalWaterStage: false, description: 'Branching and canopy growth.' },
          { stageName: 'FLOWERING', durationDays: 25, waterRequirementMm: 180, isCriticalWaterStage: true, description: 'First cluster flowering.' },
          { stageName: 'FRUIT_GRAIN_FORMATION', durationDays: 45, waterRequirementMm: 220, isCriticalWaterStage: true, description: 'Fruit development and color turning.' },
          { stageName: 'MATURITY', durationDays: 30, waterRequirementMm: 80, isCriticalWaterStage: false, description: 'Multiple harvest pickings.' }
        ]
      }
    ]);

    const wheatCrop = createdCrops[0];

    console.log('[Seed] 3. Seeding User Accounts (Admin, Officers, Farmers)...');

    // Admin
    const admin = await User.create({
      name: 'Dr. Rajesh Sharma',
      email: 'admin@smartagri.com',
      password: 'admin123',
      phone: '+91 98765 43210',
      role: ROLES.ADMIN,
      status: USER_STATUS.ACTIVE
    });

    // Approved Agricultural Officer
    const officerUser = await User.create({
      name: 'Er. Gurpreet Singh',
      email: 'officer@smartagri.com',
      password: 'officer123',
      phone: '+91 98111 22334',
      role: ROLES.AGRICULTURAL_OFFICER,
      status: USER_STATUS.ACTIVE
    });

    const officerProfile = await AgriculturalOfficer.create({
      user: officerUser._id,
      employeeId: 'AEO-PUN-2024-001',
      department: 'Department of Agriculture & Farmers Welfare, Punjab',
      designation: 'Senior Agricultural Extension Officer',
      specialization: 'SOIL_SCIENCE',
      assignedDistrict: 'Ludhiana',
      qualification: 'M.Sc. in Soil Science & Agricultural Chemistry (PAU Ludhiana)',
      approvalStatus: 'APPROVED',
      approvedBy: admin._id,
      approvalDate: new Date()
    });

    // Pending Agricultural Officer (for testing Admin Approval workflow)
    const pendingOfficerUser = await User.create({
      name: 'Dr. Ananya Verma',
      email: 'pending.officer@smartagri.com',
      password: 'officer123',
      phone: '+91 98222 33445',
      role: ROLES.AGRICULTURAL_OFFICER,
      status: USER_STATUS.PENDING_APPROVAL
    });

    await AgriculturalOfficer.create({
      user: pendingOfficerUser._id,
      employeeId: 'AEO-HAR-2025-004',
      department: 'Department of Agriculture, Haryana',
      designation: 'District Agronomist',
      specialization: 'AGRONOMY',
      assignedDistrict: 'Karnal',
      qualification: 'Ph.D. in Agronomy (CCS HAU Hisar)',
      approvalStatus: 'PENDING'
    });

    // Farmer 1: Ramesh Kumar (Ludhiana)
    const farmerRamesh = await User.create({
      name: 'Ramesh Kumar',
      email: 'farmer.ramesh@smartagri.com',
      password: 'farmer123',
      phone: '+91 98720 11223',
      role: ROLES.FARMER,
      status: USER_STATUS.ACTIVE
    });

    await FarmerProfile.create({
      user: farmerRamesh._id,
      experienceYears: 18,
      primaryFarmingType: 'CONVENTIONAL',
      preferredUnitSystem: 'INDIAN_STANDARD',
      preferredAreaUnit: 'ACRES',
      state: 'Punjab',
      district: 'Ludhiana',
      village: 'Samrala',
      pincode: '141114'
    });

    // Farmer 2: Sunita Devi (Karnal)
    const farmerSunita = await User.create({
      name: 'Sunita Devi',
      email: 'farmer.sunita@smartagri.com',
      password: 'farmer123',
      phone: '+91 98960 44556',
      role: ROLES.FARMER,
      status: USER_STATUS.ACTIVE
    });

    await FarmerProfile.create({
      user: farmerSunita._id,
      experienceYears: 12,
      primaryFarmingType: 'ORGANIC',
      preferredUnitSystem: 'INDIAN_STANDARD',
      preferredAreaUnit: 'ACRES',
      state: 'Haryana',
      district: 'Karnal',
      village: 'Taraori',
      pincode: '132116'
    });

    console.log('[Seed] 4. Seeding Farms & Land Plots...');

    // Farm 1 (Ramesh)
    const rameshFarm = await Farm.create({
      farmer: farmerRamesh._id,
      name: 'Green Valley Agro Farm',
      farmIdentifier: 'FRM-2026-0001',
      totalArea: 5.5,
      areaUnit: 'ACRES',
      location: {
        address: 'GT Road, Near Samrala Bypass',
        village: 'Samrala',
        district: 'Ludhiana',
        state: 'Punjab',
        pincode: '141114',
        country: 'India',
        coordinates: { lat: 30.9010, lng: 75.8573 }
      },
      primarySoilType: 'ALLUVIAL',
      irrigationSources: ['BOREWELL', 'CANAL'],
      primaryIrrigationMethod: 'DRIP',
      previousCropHistory: [
        { cropName: 'Paddy / Basmati Rice', season: 'KHARIF', year: 2025, yieldQuintals: 135 }
      ],
      status: 'ACTIVE'
    });

    // Assign Ramesh Farm to Officer Gurpreet
    officerProfile.assignedFarms.push(rameshFarm._id);
    await officerProfile.save();

    // Plots under Farm 1
    const plotA1 = await LandPlot.create({
      farm: rameshFarm._id,
      farmer: farmerRamesh._id,
      plotName: 'North Canal Plot A1',
      plotIdentifier: 'PLT-A1',
      area: 3.5,
      areaUnit: 'ACRES',
      soilType: 'ALLUVIAL',
      coordinates: { lat: 30.9022, lng: 75.8580 },
      slope: 'FLAT',
      drainage: 'EXCELLENT',
      status: 'CULTIVATED'
    });

    const plotA2 = await LandPlot.create({
      farm: rameshFarm._id,
      farmer: farmerRamesh._id,
      plotName: 'Tube-well Plot A2',
      plotIdentifier: 'PLT-A2',
      area: 2.0,
      areaUnit: 'ACRES',
      soilType: 'ALLUVIAL',
      coordinates: { lat: 30.9002, lng: 75.8565 },
      slope: 'FLAT',
      drainage: 'GOOD',
      status: 'FALLOW'
    });

    console.log('[Seed] 5. Seeding Laboratory Soil Tests...');

    // Plot A1 Soil Test (Current)
    const testA1 = await SoilTest.create({
      plot: plotA1._id,
      farm: rameshFarm._id,
      farmer: farmerRamesh._id,
      testDate: new Date('2026-10-15'),
      sampleDepthCm: 15,
      dataSource: 'LABORATORY_REPORT',
      labName: 'Punjab Agricultural University (PAU) District Soil Testing Lab',
      reportNumber: 'PAU-STL-2026-8841',
      ph: { value: 7.2, unit: 'pH', status: 'OPTIMAL' },
      electricalConductivity: { value: 0.65, unit: 'dS/m', status: 'NORMAL' },
      organicCarbon: { value: 0.62, unit: '%', status: 'MEDIUM' },
      nitrogen: { value: 310, unit: 'kg/ha', status: 'MEDIUM' },
      phosphorus: { value: 18.5, unit: 'kg/ha', status: 'MEDIUM' },
      potassium: { value: 215, unit: 'kg/ha', status: 'MEDIUM' },
      soilMoisture: { value: 32, unit: '%' },
      soilTemperature: { value: 22.5, unit: '°C' },
      zinc: { value: 0.72, unit: 'ppm' },
      sulfur: { value: 12.4, unit: 'ppm' },
      iron: { value: 5.8, unit: 'ppm' },
      soilTexture: 'LOAMY',
      overallHealthScore: 88,
      missingParameters: [],
      verifiedByOfficer: {
        officer: officerUser._id,
        isVerified: true,
        verificationDate: new Date('2026-10-18'),
        remarks: 'Optimal neutral pH, healthy organic carbon and balanced macronutrients. Ideal for Rabi Wheat cultivation.'
      }
    });

    // Plot A1 Historical Soil Test (1 year prior, showing improvement)
    await SoilTest.create({
      plot: plotA1._id,
      farm: rameshFarm._id,
      farmer: farmerRamesh._id,
      testDate: new Date('2025-10-10'),
      sampleDepthCm: 15,
      dataSource: 'LABORATORY_REPORT',
      labName: 'PAU Soil Lab',
      reportNumber: 'PAU-STL-2025-4120',
      ph: { value: 7.4, unit: 'pH', status: 'OPTIMAL' },
      electricalConductivity: { value: 0.78, unit: 'dS/m', status: 'NORMAL' },
      organicCarbon: { value: 0.48, unit: '%', status: 'LOW' },
      nitrogen: { value: 260, unit: 'kg/ha', status: 'LOW' },
      phosphorus: { value: 14.0, unit: 'kg/ha', status: 'MEDIUM' },
      potassium: { value: 195, unit: 'kg/ha', status: 'MEDIUM' },
      overallHealthScore: 71,
      missingParameters: ['Zinc (Zn)', 'Sulfur (S)'],
      verifiedByOfficer: {
        officer: officerUser._id,
        isVerified: true,
        verificationDate: new Date('2025-10-12'),
        remarks: 'Low organic carbon noted. Recommended compost addition.'
      }
    });

    console.log('[Seed] 6. Seeding Active Crop Cultivation Cycles...');

    const rabiWheatCycle = await CropCycle.create({
      crop: wheatCrop._id,
      cropName: wheatCrop.name,
      variety: 'HD-2967 (Pusa Wheat)',
      plot: plotA1._id,
      farm: rameshFarm._id,
      farmer: farmerRamesh._id,
      season: 'RABI',
      sowingDate: new Date('2026-11-01'),
      expectedHarvestDate: new Date('2027-04-10'),
      cultivatedArea: 3.5,
      areaUnit: 'ACRES',
      currentGrowthStage: 'VEGETATIVE',
      expectedYieldQuintals: 75,
      status: 'ACTIVE',
      notes: 'Sown with zero-tillage seed drill following paddy harvest.'
    });

    plotA1.currentCrop = rabiWheatCycle._id;
    await plotA1.save();

    console.log('[Seed] 7. Seeding Irrigation & Fertilizer Management Records...');

    // Irrigation Record (CRI Stage watering)
    await IrrigationRecord.create({
      cropCycle: rabiWheatCycle._id,
      plot: plotA1._id,
      farm: rameshFarm._id,
      farmer: farmerRamesh._id,
      date: new Date('2026-11-18'),
      time: '07:30 AM',
      waterQuantity: 140000,
      waterQuantityUnit: 'LITERS',
      irrigationMethod: 'DRIP',
      waterSource: 'BOREWELL',
      durationMinutes: 90,
      soilMoistureBeforePercent: 24,
      soilMoistureAfterPercent: 42,
      notes: 'First crown root initiation irrigation applied uniformly.'
    });

    // Fertilizer Application Record 1: Basal DAP & MOP
    await FertilizerRecord.create({
      cropCycle: rabiWheatCycle._id,
      plot: plotA1._id,
      farm: rameshFarm._id,
      farmer: farmerRamesh._id,
      applicationDate: new Date('2026-11-01'),
      fertilizerCategory: 'CHEMICAL',
      fertilizerName: 'DAP (Diammonium Phosphate)',
      npkRatio: { nPercent: 18, pPercent: 46, kPercent: 0 },
      quantityApplied: 185,
      quantityUnit: 'KG',
      applicationMethod: 'BASAL_APPLICATION',
      notes: 'Applied below seed zone during drilling.'
    });

    // Fertilizer Application Record 2: Urea First Top Dressing
    await FertilizerRecord.create({
      cropCycle: rabiWheatCycle._id,
      plot: plotA1._id,
      farm: rameshFarm._id,
      farmer: farmerRamesh._id,
      applicationDate: new Date('2026-11-19'),
      fertilizerCategory: 'CHEMICAL',
      fertilizerName: 'Neem Coated Urea',
      npkRatio: { nPercent: 46, pPercent: 0, kPercent: 0 },
      quantityApplied: 120,
      quantityUnit: 'KG',
      applicationMethod: 'BROADCASTING',
      notes: 'Applied immediately following first irrigation while soil was moist.'
    });

    console.log('[Seed] 8. Seeding Crop Health Observations & Diagnostics...');

    await CropHealthRecord.create({
      cropCycle: rabiWheatCycle._id,
      plot: plotA1._id,
      farmer: farmerRamesh._id,
      observationDate: new Date('2026-11-17'),
      healthStatus: 'MILD_STRESS',
      reportedSymptoms: ['LEAF_YELLOWING_CHLOROSIS'],
      symptomSeverity: 'LOW',
      growthObservation: 'Light pale yellowing noticed on oldest lower leaves of seedlings.',
      isDiagnosedByOfficer: true,
      officerDiagnosis: {
        officer: officerUser._id,
        diagnosisTitle: 'Transient Nitrogen Dilution Chlorosis',
        causativeAgent: 'NUTRIENT_DEFICIENCY',
        prescribedAction: 'Apply scheduled first top dressing of Neem-coated Urea (35 kg/acre) along with first irrigation. Normal color will restore within 5 days.',
        diagnosisDate: new Date('2026-11-17')
      },
      resolved: true
    });

    console.log('[Seed] 9. Seeding Actionable Rule-Based Recommendations...');

    await Recommendation.create([
      {
        farmer: farmerRamesh._id,
        farm: rameshFarm._id,
        plot: plotA1._id,
        cropCycle: rabiWheatCycle._id,
        category: 'IRRIGATION_PLANNING',
        title: 'Critical Irrigation at Crown Root Initiation (CRI Stage)',
        reason: 'Wheat has entered the Crown Root Initiation (21-25 DAS) phase. Moisture stress at CRI reduces tillering and permanently stunts panicle count.',
        supportingData: {
          keyParam: 'Crop Growth Stage',
          measuredValue: 'VEGETATIVE (CRI)',
          targetBenchmark: 'Critical Water Need (75 mm)'
        },
        suggestedAction: 'Ensure soil moisture is maintained at field capacity. Use drip irrigation for uniform distribution and avoidance of ponding.',
        dosageOrQuantity: 'Recommended volume: 140,000 Liters for this 3.5 Acre plot.',
        priority: 'URGENT',
        confidenceScore: 98,
        dataCompletenessRating: 100,
        scientificReference: 'ICAR Wheat Package of Practices (Bulletin 2021) & FAO Crop Water Guidelines',
        isApplied: true,
        appliedDate: new Date('2026-11-18')
      },
      {
        farmer: farmerRamesh._id,
        farm: rameshFarm._id,
        plot: plotA1._id,
        cropCycle: rabiWheatCycle._id,
        category: 'NUTRIENT_MANAGEMENT',
        title: 'Second Nitrogen Split at Tillering Stage (50-55 DAS)',
        reason: 'Soil test indicates medium nitrogen reserve (310 kg/ha). Top dressing in splits prevents nitrogen leaching and optimizes protein synthesis in grain.',
        supportingData: {
          keyParam: 'Soil Nitrogen Status',
          measuredValue: '310 kg/ha (Medium)',
          targetBenchmark: '120 kg/ha pure N requirement'
        },
        suggestedAction: 'Broadcast second split of Neem Coated Urea in early morning or late afternoon before scheduled watering.',
        dosageOrQuantity: '115 kg Neem Coated Urea for this 3.5 Acre plot.',
        priority: 'HIGH',
        confidenceScore: 92,
        dataCompletenessRating: 100,
        scientificReference: 'ICAR STCR Fertilizer Recommendations for Punjab Agro-Climatic Zone',
        isApplied: false
      }
    ]);

    console.log('[Seed] 10. Seeding In-App Notifications...');

    await Notification.create([
      {
        recipient: farmerRamesh._id,
        title: 'Soil Health Card Ready & Verified',
        message: 'Your soil test for North Canal Plot A1 has been certified by Agricultural Officer Gurpreet Singh. Overall Health Score: 88/100.',
        type: 'SOIL_ALERT',
        priority: 'INFO',
        actionUrl: `/farmer/soil-tests/${testA1._id}`,
        isRead: false
      },
      {
        recipient: farmerRamesh._id,
        title: 'Officer Reviewed Health Observation',
        message: 'Officer Gurpreet Singh provided diagnosis for leaf yellowing on Wheat HD-2967. Prescribed: Urea top dressing.',
        type: 'OFFICER_REVIEW',
        priority: 'INFO',
        isRead: true
      },
      {
        recipient: officerUser._id,
        title: 'New Plot Registration Assigned',
        message: 'Farmer Ramesh Kumar registered Green Valley Agro Farm (5.5 Acres) in your assigned district (Ludhiana).',
        type: 'SYSTEM_ANNOUNCEMENT',
        priority: 'INFO',
        isRead: false
      }
    ]);

    console.log('[Seed] 11. Seeding Audit Logs...');

    await AuditLog.create([
      {
        actor: admin._id,
        action: 'PLATFORM_INITIALIZED',
        targetEntity: 'System',
        details: { message: 'Agricultural database initialized with ICAR references.' }
      },
      {
        actor: admin._id,
        action: 'OFFICER_APPROVED',
        targetEntity: 'AgriculturalOfficer',
        targetId: officerProfile._id,
        details: { officerName: officerUser.name, employeeId: officerProfile.employeeId }
      }
    ]);

    console.log('[Seed] 10. Seeding Agmarknet Mandi Prices & Farm Economic Ledger...');
    await seedMarketData();

    console.log('=======================================================');
    console.log(' ✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('=======================================================');
    console.log(' Default Login Credentials for Testing:');
    console.log(' 👑 Administrator:       admin@smartagri.com          / admin123');
    console.log(' 👨‍🌾 Approved Officer:   officer@smartagri.com        / officer123');
    console.log(' ⏳ Pending Officer:     pending.officer@smartagri.com/ officer123');
    console.log(' 🚜 Farmer (Ramesh):     farmer.ramesh@smartagri.com  / farmer123');
    console.log(' 🚜 Farmer (Sunita):     farmer.sunita@smartagri.com  / farmer123');
    console.log('=======================================================');

    if (shouldExit) {
      await disconnectDB();
      process.exit(0);
    }
  } catch (err) {
    console.error('[Seed] Critical error seeding database:', err);
    if (shouldExit) {
      await disconnectDB();
      process.exit(1);
    }
    throw err;
  }
};

module.exports = seedDatabase;

if (require.main === module) {
  seedDatabase(true);
}
