/**
 * Farm Digital Twin - What-If Cultivation Simulation Engine
 * Rigorous agronomic and economic simulation for Indian farming scenarios.
 * Sources: ICAR Package of Practices, FAO 56, CGWB Micro-irrigation benchmarks, CACP MSP reports.
 */

const { AREA_TO_HECTARES } = require('../config/constants');
const MandiPrice = require('../models/MandiPrice');

// Agronomic reference database for simulation
const CROP_AGRONOMIC_PROFILES = {
  WHEAT: {
    name: 'Wheat',
    waterRequirementMm: 450,
    baseYieldQHa: 45, // Quintals per Hectare
    baseCostOfCultivationHa: 42000, // INR per Hectare
    defaultMandiPriceQ: 2275, // INR per Quintal (CACP MSP 2024-25)
    npkDemandKgHa: { n: 120, p: 60, k: 40 },
    ocImpact: 'NEUTRAL',
    heatSensitivity: 75,
    optimalSowingWindow: 'Nov 1 - Nov 20'
  },
  MUSTARD: {
    name: 'Mustard',
    waterRequirementMm: 300,
    baseYieldQHa: 18,
    baseCostOfCultivationHa: 28000,
    defaultMandiPriceQ: 5650, // CACP MSP
    npkDemandKgHa: { n: 80, p: 40, k: 20 },
    ocImpact: 'POSITIVE',
    heatSensitivity: 40,
    optimalSowingWindow: 'Oct 15 - Nov 5'
  },
  PADDY: {
    name: 'Rice (Paddy)',
    waterRequirementMm: 1200,
    baseYieldQHa: 50,
    baseCostOfCultivationHa: 55000,
    defaultMandiPriceQ: 2300, // CACP MSP
    npkDemandKgHa: { n: 120, p: 60, k: 60 },
    ocImpact: 'MODERATE_DEPLETION',
    heatSensitivity: 50,
    optimalSowingWindow: 'Jun 15 - Jul 10'
  },
  COTTON: {
    name: 'Cotton',
    waterRequirementMm: 750,
    baseYieldQHa: 22,
    baseCostOfCultivationHa: 58000,
    defaultMandiPriceQ: 7121,
    npkDemandKgHa: { n: 150, p: 60, k: 60 },
    ocImpact: 'MODERATE_DEPLETION',
    heatSensitivity: 60,
    optimalSowingWindow: 'May 1 - May 25'
  },
  MAIZE: {
    name: 'Maize',
    waterRequirementMm: 500,
    baseYieldQHa: 55,
    baseCostOfCultivationHa: 38000,
    defaultMandiPriceQ: 2090,
    npkDemandKgHa: { n: 120, p: 60, k: 40 },
    ocImpact: 'NEUTRAL',
    heatSensitivity: 55,
    optimalSowingWindow: 'Jun 20 - Jul 15'
  },
  CHICKPEA: {
    name: 'Chickpea (Gram)',
    waterRequirementMm: 280,
    baseYieldQHa: 17,
    baseCostOfCultivationHa: 26000,
    defaultMandiPriceQ: 5440,
    npkDemandKgHa: { n: 25, p: 50, k: 20 }, // Nitrogen-fixing legume!
    ocImpact: 'POSITIVE',
    heatSensitivity: 45,
    optimalSowingWindow: 'Oct 15 - Nov 10'
  },
  SOYBEAN: {
    name: 'Soybean',
    waterRequirementMm: 450,
    baseYieldQHa: 24,
    baseCostOfCultivationHa: 34000,
    defaultMandiPriceQ: 4892,
    npkDemandKgHa: { n: 30, p: 60, k: 40 }, // Legume
    ocImpact: 'POSITIVE',
    heatSensitivity: 50,
    optimalSowingWindow: 'Jun 20 - Jul 10'
  },
  POTATO: {
    name: 'Potato',
    waterRequirementMm: 500,
    baseYieldQHa: 220,
    baseCostOfCultivationHa: 75000,
    defaultMandiPriceQ: 1400,
    npkDemandKgHa: { n: 180, p: 80, k: 100 },
    ocImpact: 'NEUTRAL',
    heatSensitivity: 80,
    optimalSowingWindow: 'Oct 15 - Nov 5'
  },
  TOMATO: {
    name: 'Tomato',
    waterRequirementMm: 600,
    baseYieldQHa: 260,
    baseCostOfCultivationHa: 85000,
    defaultMandiPriceQ: 1800,
    npkDemandKgHa: { n: 160, p: 80, k: 80 },
    ocImpact: 'NEUTRAL',
    heatSensitivity: 70,
    optimalSowingWindow: 'Oct 1 - Nov 15'
  },
  ONION: {
    name: 'Onion',
    waterRequirementMm: 420,
    baseYieldQHa: 190,
    baseCostOfCultivationHa: 70000,
    defaultMandiPriceQ: 2100,
    npkDemandKgHa: { n: 100, p: 50, k: 80 },
    ocImpact: 'NEUTRAL',
    heatSensitivity: 60,
    optimalSowingWindow: 'Nov 1 - Dec 15'
  }
};

// Application efficiency factors by irrigation method (FAO 56 and ICAR)
const IRRIGATION_EFFICIENCIES = {
  FLOOD: 0.45,     // 45% efficient (high runoff and evaporation)
  FURROW: 0.55,    // 55% efficient
  BASIN: 0.58,     // 58% efficient
  SPRINKLER: 0.78, // 78% efficient
  DRIP: 0.92       // 92% efficient (direct root zone delivery)
};

/**
 * Normalize crop name string to internal profile key
 */
function resolveCropKey(cropName) {
  if (!cropName) return 'WHEAT';
  const upper = cropName.toUpperCase().trim();
  for (const key of Object.keys(CROP_AGRONOMIC_PROFILES)) {
    if (upper.includes(key) || key.includes(upper)) {
      return key;
    }
  }
  if (upper.includes('RICE')) return 'PADDY';
  if (upper.includes('GRAM') || upper.includes('CHANA')) return 'CHICKPEA';
  if (upper.includes('SARSON')) return 'MUSTARD';
  return 'WHEAT';
}

/**
 * Execute What-If Cultivation Simulation
 */
async function simulateScenario({
  area,
  areaUnit = 'ACRES',
  baseCropName = 'Wheat',
  simulatedCropName = 'Mustard',
  baseIrrigationMethod = 'FLOOD',
  simulatedIrrigationMethod = 'DRIP',
  sowingDateOffsetDays = 0,
  soilOrganicCarbon = 0.55,
  state = 'Punjab',
  district = 'Ludhiana'
}) {
  const areaHaFactor = AREA_TO_HECTARES[areaUnit] || AREA_TO_HECTARES.ACRES;
  const areaHa = area * areaHaFactor;

  const baseKey = resolveCropKey(baseCropName);
  const simKey = resolveCropKey(simulatedCropName);

  const baseProfile = CROP_AGRONOMIC_PROFILES[baseKey];
  const simProfile = CROP_AGRONOMIC_PROFILES[simKey];

  const baseEff = IRRIGATION_EFFICIENCIES[baseIrrigationMethod] || 0.45;
  const simEff = IRRIGATION_EFFICIENCIES[simulatedIrrigationMethod] || 0.92;

  // 1. Water Requirements & Volumetric Savings
  // 1 mm over 1 ha = 10,000 Liters
  const baseGrossWaterMm = baseProfile.waterRequirementMm / baseEff;
  const simGrossWaterMm = simProfile.waterRequirementMm / simEff;

  const baseVolumeLiters = Math.round(baseGrossWaterMm * areaHa * 10000);
  const simVolumeLiters = Math.round(simGrossWaterMm * areaHa * 10000);

  const projectedWaterSavingsLiters = Math.max(0, baseVolumeLiters - simVolumeLiters);
  const waterSavingsPercentage = baseVolumeLiters > 0 
    ? Math.round(((baseVolumeLiters - simVolumeLiters) / baseVolumeLiters) * 100)
    : 0;

  // Pumping energy cost: ~Rs 0.0038 per liter of ground water pumped (diesel/electric tariff)
  const electricitySavingsInr = Math.round(projectedWaterSavingsLiters * 0.0038);

  // 2. Yield Modeling with Sowing Date & Irrigation Adjustments
  let yieldMultiplier = 1.0;

  // Drip irrigation gives 14% yield enhancement due to constant moisture tension
  if (simulatedIrrigationMethod === 'DRIP' && baseIrrigationMethod !== 'DRIP') {
    yieldMultiplier += 0.14;
  } else if (simulatedIrrigationMethod === 'SPRINKLER' && baseIrrigationMethod === 'FLOOD') {
    yieldMultiplier += 0.08;
  }

  // Late sowing penalty: -1.2% per day of delay past day 0 for rabi crops (terminal heat risk)
  if (sowingDateOffsetDays > 0) {
    const penalty = (sowingDateOffsetDays * 0.012);
    yieldMultiplier = Math.max(0.65, yieldMultiplier - penalty);
  } else if (sowingDateOffsetDays < 0 && sowingDateOffsetDays >= -10) {
    // Timely early sowing optimal
    yieldMultiplier += 0.03;
  }

  const baseYieldQuintals = Math.round(baseProfile.baseYieldQHa * areaHa * 10) / 10;
  const projectedYieldQuintals = Math.round(simProfile.baseYieldQHa * areaHa * yieldMultiplier * 10) / 10;

  // 3. Mandi Market Price Lookup (Live DB price if present, else CACP benchmark)
  let simulatedMandiRate = simProfile.defaultMandiPriceQ;
  let baseMandiRate = baseProfile.defaultMandiPriceQ;

  try {
    const liveSimPrice = await MandiPrice.findOne({
      commodity: new RegExp(simProfile.name, 'i')
    }).sort({ priceDate: -1 });

    if (liveSimPrice && liveSimPrice.modalPricePerQuintal > 0) {
      simulatedMandiRate = liveSimPrice.modalPricePerQuintal;
    }

    const liveBasePrice = await MandiPrice.findOne({
      commodity: new RegExp(baseProfile.name, 'i')
    }).sort({ priceDate: -1 });

    if (liveBasePrice && liveBasePrice.modalPricePerQuintal > 0) {
      baseMandiRate = liveBasePrice.modalPricePerQuintal;
    }
  } catch (err) {
    // Keep standard fallback
  }

  // 4. Economics & Profitability
  const baseGrossRevenueInr = Math.round(baseYieldQuintals * baseMandiRate);
  const projectedGrossRevenueInr = Math.round(projectedYieldQuintals * simulatedMandiRate);

  // Base cost of cultivation (includes labor + inputs)
  const baseCostInr = Math.round(baseProfile.baseCostOfCultivationHa * areaHa);

  // Simulated cost of cultivation - adjust for fertilizer requirement difference
  let simCostInr = Math.round(simProfile.baseCostOfCultivationHa * areaHa);
  if (simulatedIrrigationMethod === 'DRIP') {
    // Fertigation reduces fertilizer waste by 25% (saving ~Rs 1,500/ha)
    simCostInr -= Math.round(1500 * areaHa);
  }

  const baselineNetProfitInr = baseGrossRevenueInr - baseCostInr;
  const projectedNetProfitInr = (projectedGrossRevenueInr - simCostInr) + electricitySavingsInr;
  const netProfitDeltaInr = projectedNetProfitInr - baselineNetProfitInr;
  const netProfitPercentageDelta = baselineNetProfitInr > 0
    ? Math.round((netProfitDeltaInr / baselineNetProfitInr) * 100)
    : 100;

  // 5. Nutrient Demand Delta (N, P, K in kg for total area)
  const nDelta = Math.round((simProfile.npkDemandKgHa.n - baseProfile.npkDemandKgHa.n) * areaHa);
  const pDelta = Math.round((simProfile.npkDemandKgHa.p - baseProfile.npkDemandKgHa.p) * areaHa);
  const kDelta = Math.round((simProfile.npkDemandKgHa.k - baseProfile.npkDemandKgHa.k) * areaHa);

  // 6. Climate & Water Stress Risk Modeling
  let waterStressScore = Math.round((simGrossWaterMm / 1200) * 80);
  if (simulatedIrrigationMethod === 'DRIP') waterStressScore = Math.max(15, waterStressScore - 35);
  
  let heatStressScore = simProfile.heatSensitivity;
  if (sowingDateOffsetDays > 10) heatStressScore = Math.min(95, heatStressScore + (sowingDateOffsetDays * 1.5));

  let resilienceRating = 'MODERATE';
  if (waterStressScore < 40 && heatStressScore < 50) {
    resilienceRating = 'EXCELLENT';
  } else if (waterStressScore > 70 || heatStressScore > 75) {
    resilienceRating = 'HIGH_RISK';
  }

  // 7. Scientific Citations & Assumptions
  const assumptionsCited = [
    `Crop water depth: Baseline ${baseProfile.name} (${baseProfile.waterRequirementMm} mm) vs Simulated ${simProfile.name} (${simProfile.waterRequirementMm} mm)`,
    `Irrigation efficiency factor: ${baseIrrigationMethod} (${Math.round(baseEff * 100)}%) vs ${simulatedIrrigationMethod} (${Math.round(simEff * 100)}%) based on FAO 56 standards`,
    `Electricity/Diesel ground pumping savings calculated at Indian agricultural benchmark tariff of ₹0.0038/Liter`,
    sowingDateOffsetDays > 0 ? `Late sowing thermal penalty applied: -1.2% yield loss per day past optimal window (${baseProfile.optimalSowingWindow})` : 'Timely sowing window preserved',
    `Mandi rate benchmark: ₹${simulatedMandiRate}/q for ${simProfile.name} (Source: Agmarknet APMC modal benchmark)`
  ];

  const scientificCitations = [
    'ICAR - Indian Agricultural Research Institute (IARI) Package of Practices',
    'FAO Irrigation and Drainage Paper No. 56: Crop Evapotranspiration Guidelines',
    'Central Ground Water Board (CGWB) Micro-Irrigation Impact Evaluation Matrix',
    'Commission for Agricultural Costs and Prices (CACP) Price Policy for Kharif/Rabi Crops'
  ];

  return {
    scenarioName: `${simProfile.name} under ${simulatedIrrigationMethod} (vs ${baseProfile.name})`,
    baseCrop: baseProfile.name,
    simulatedCrop: simProfile.name,
    baseIrrigationMethod,
    simulatedIrrigationMethod,
    sowingDateOffsetDays,
    area,
    areaUnit,
    water: {
      baseWaterRequirementMm: Math.round(baseGrossWaterMm),
      simulatedWaterRequirementMm: Math.round(simGrossWaterMm),
      baseWaterVolumeLiters: baseVolumeLiters,
      simulatedWaterVolumeLiters: simVolumeLiters,
      projectedWaterSavingsLiters,
      waterSavingsPercentage,
      projectedElectricityPumpingCostSavingsInr: electricitySavingsInr
    },
    economics: {
      projectedYieldQuintals,
      projectedMandiPricePerQuintalInr: simulatedMandiRate,
      projectedGrossRevenueInr,
      estimatedCultivationCostInr: simCostInr,
      projectedNetProfitInr,
      baselineNetProfitInr,
      netProfitDeltaInr,
      netProfitPercentageDelta
    },
    soilAndNutrient: {
      nitrogenDemandDeltaKg: nDelta,
      phosphorusDemandDeltaKg: pDelta,
      potassiumDemandDeltaKg: kDelta,
      organicCarbonImpact: simProfile.ocImpact
    },
    climateResilience: {
      waterStressRiskScore: waterStressScore,
      heatStressRiskScore: Math.round(heatStressScore),
      resilienceRating
    },
    assumptionsCited,
    scientificCitations,
    provenance: '🔮 Simulation Estimate (Derived Mathematical Scenario)'
  };
}

module.exports = {
  simulateScenario,
  CROP_AGRONOMIC_PROFILES,
  IRRIGATION_EFFICIENCIES,
  resolveCropKey
};
