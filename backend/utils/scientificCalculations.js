/**
 * Smart Agriculture Scientific Calculations & Agronomic Models
 * Formulated in accordance with ICAR & FAO Soil Testing Guidelines
 */

const {
  AREA_TO_HECTARES,
  AREA_TO_ACRES,
  SOIL_THRESHOLDS,
  FERTILIZER_DATABASE
} = require('../config/constants');

/**
 * Converts any agricultural area to standard Hectares
 */
const toHectares = (area, unit = 'ACRES') => {
  const factor = AREA_TO_HECTARES[unit] || AREA_TO_HECTARES.ACRES;
  return area * factor;
};

/**
 * Converts any agricultural area to standard Acres
 */
const toAcres = (area, unit = 'ACRES') => {
  const factor = AREA_TO_ACRES[unit] || 1.0;
  return area * factor;
};

/**
 * Evaluates soil pH according to ICAR standards
 */
const classifyPh = (ph) => {
  if (ph == null || isNaN(ph)) return { status: 'UNSPECIFIED', label: 'Not Measured', rating: 'UNKNOWN', score: 0 };
  if (ph < 5.5) return { status: 'VERY_ACIDIC', label: 'Very Acidic (pH < 5.5)', rating: 'POOR', score: 35 };
  if (ph <= 6.4) return { status: 'ACIDIC', label: 'Slightly to Moderately Acidic (pH 5.5 - 6.4)', rating: 'MODERATE', score: 75 };
  if (ph <= 7.5) return { status: 'OPTIMAL', label: 'Neutral & Optimal (pH 6.5 - 7.5)', rating: 'OPTIMAL', score: 100 };
  if (ph <= 8.4) return { status: 'ALKALINE', label: 'Moderately Alkaline (pH 7.6 - 8.4)', rating: 'MODERATE', score: 75 };
  return { status: 'HIGHLY_ALKALINE', label: 'Strongly Alkaline / Sodic (pH > 8.4)', rating: 'POOR', score: 35 };
};

/**
 * Evaluates Electrical Conductivity (EC in dS/m)
 */
const classifyEc = (ec) => {
  if (ec == null || isNaN(ec)) return { status: 'UNSPECIFIED', label: 'Not Measured', rating: 'UNKNOWN', score: 0 };
  if (ec <= 1.0) return { status: 'NORMAL', label: 'Normal Non-saline (< 1.0 dS/m)', rating: 'OPTIMAL', score: 100 };
  if (ec <= 2.0) return { status: 'SLIGHTLY_SALINE', label: 'Slightly Saline (1.0 - 2.0 dS/m)', rating: 'MODERATE', score: 80 };
  if (ec <= 3.0) return { status: 'MODERATELY_SALINE', label: 'Moderately Saline (2.0 - 3.0 dS/m)', rating: 'POOR', score: 55 };
  return { status: 'HIGHLY_SALINE', label: 'Critically Saline / Toxic (> 3.0 dS/m)', rating: 'CRITICAL', score: 25 };
};

/**
 * Evaluates Organic Carbon (% OC)
 */
const classifyOrganicCarbon = (oc) => {
  if (oc == null || isNaN(oc)) return { status: 'UNSPECIFIED', label: 'Not Measured', rating: 'UNKNOWN', score: 0 };
  if (oc < 0.50) return { status: 'LOW', label: 'Deficient (< 0.50%)', rating: 'DEFICIENT', score: 50 };
  if (oc <= 0.75) return { status: 'MEDIUM', label: 'Medium (0.50 - 0.75%)', rating: 'SUFFICIENT', score: 85 };
  return { status: 'HIGH', label: 'High / Optimal (> 0.75%)', rating: 'OPTIMAL', score: 100 };
};

/**
 * Evaluates Available Nitrogen (kg/ha)
 */
const classifyNitrogen = (n) => {
  if (n == null || isNaN(n)) return { status: 'UNSPECIFIED', label: 'Not Measured', rating: 'UNKNOWN', score: 0 };
  if (n < 280) return { status: 'LOW', label: 'Low (< 280 kg/ha)', rating: 'DEFICIENT', score: 55 };
  if (n <= 560) return { status: 'MEDIUM', label: 'Medium (280 - 560 kg/ha)', rating: 'SUFFICIENT', score: 100 };
  return { status: 'HIGH', label: 'High (> 560 kg/ha)', rating: 'OPTIMAL', score: 85 };
};

/**
 * Evaluates Available Phosphorus (kg/ha P2O5)
 */
const classifyPhosphorus = (p) => {
  if (p == null || isNaN(p)) return { status: 'UNSPECIFIED', label: 'Not Measured', rating: 'UNKNOWN', score: 0 };
  if (p < 10) return { status: 'LOW', label: 'Low (< 10 kg/ha)', rating: 'DEFICIENT', score: 55 };
  if (p <= 25) return { status: 'MEDIUM', label: 'Medium (10 - 25 kg/ha)', rating: 'SUFFICIENT', score: 100 };
  return { status: 'HIGH', label: 'High (> 25 kg/ha)', rating: 'OPTIMAL', score: 85 };
};

/**
 * Evaluates Available Potassium (kg/ha K2O)
 */
const classifyPotassium = (k) => {
  if (k == null || isNaN(k)) return { status: 'UNSPECIFIED', label: 'Not Measured', rating: 'UNKNOWN', score: 0 };
  if (k < 108) return { status: 'LOW', label: 'Low (< 108 kg/ha)', rating: 'DEFICIENT', score: 55 };
  if (k <= 280) return { status: 'MEDIUM', label: 'Medium (108 - 280 kg/ha)', rating: 'SUFFICIENT', score: 100 };
  return { status: 'HIGH', label: 'High (> 280 kg/ha)', rating: 'OPTIMAL', score: 85 };
};

/**
 * Calculates Composite Soil Health Index (0 - 100)
 * Weighted Formula:
 * SHI = 0.25*pH + 0.25*OC + 0.30*NPK_Avg + 0.10*EC + 0.10*Micro_Avg
 */
const calculateSoilHealthScore = (soilData) => {
  const phEval = classifyPh(soilData.ph?.value ?? soilData.ph);
  const ecEval = classifyEc(soilData.electricalConductivity?.value ?? soilData.electricalConductivity);
  const ocEval = classifyOrganicCarbon(soilData.organicCarbon?.value ?? soilData.organicCarbon);
  const nEval = classifyNitrogen(soilData.nitrogen?.value ?? soilData.nitrogen);
  const pEval = classifyPhosphorus(soilData.phosphorus?.value ?? soilData.phosphorus);
  const kEval = classifyPotassium(soilData.potassium?.value ?? soilData.potassium);

  const npkAvg = (nEval.score + pEval.score + kEval.score) / 3;

  // Micronutrient evaluation
  let microScore = 70; // baseline if unmeasured
  const zn = soilData.zinc?.value ?? soilData.zinc;
  const fe = soilData.iron?.value ?? soilData.iron;
  const s = soilData.sulfur?.value ?? soilData.sulfur;
  const b = soilData.boron?.value ?? soilData.boron;

  let measuredMicros = 0;
  let microTotal = 0;
  if (zn != null) { measuredMicros++; microTotal += zn >= SOIL_THRESHOLDS.MICRONUTRIENTS_CRITICAL_PPM.ZINC ? 100 : 50; }
  if (fe != null) { measuredMicros++; microTotal += fe >= SOIL_THRESHOLDS.MICRONUTRIENTS_CRITICAL_PPM.IRON ? 100 : 50; }
  if (s != null) { measuredMicros++; microTotal += s >= SOIL_THRESHOLDS.MICRONUTRIENTS_CRITICAL_PPM.SULFUR ? 100 : 50; }
  if (b != null) { measuredMicros++; microTotal += b >= SOIL_THRESHOLDS.MICRONUTRIENTS_CRITICAL_PPM.BORON ? 100 : 50; }

  if (measuredMicros > 0) {
    microScore = microTotal / measuredMicros;
  }

  const finalScore = Math.round(
    0.25 * phEval.score +
    0.25 * ocEval.score +
    0.30 * npkAvg +
    0.10 * ecEval.score +
    0.10 * microScore
  );

  return Math.max(0, Math.min(100, finalScore));
};

/**
 * Calculates Soil Amendment Requirement (Lime or Gypsum)
 * - Acidic soils (pH < 6.0): Lime (tonnes/ha) = (6.5 - pH) * 1.8
 * - Alkaline/Sodic soils (pH > 8.2): Gypsum (tonnes/ha) = (pH - 8.0) * 2.5
 */
const calculateSoilAmendment = (ph, areaInHectares) => {
  if (ph == null || isNaN(ph)) return null;

  if (ph < 6.0) {
    const limeRateTonnesPerHa = parseFloat(((6.5 - ph) * 1.8).toFixed(2));
    const totalLimeTonnes = parseFloat((limeRateTonnesPerHa * areaInHectares).toFixed(2));
    return {
      type: 'AGRICULTURAL_LIME',
      product: 'Agricultural Lime (Calcium Carbonate - CaCO3)',
      ratePerHa: `${limeRateTonnesPerHa} tonnes/ha`,
      totalRequiredTonnes: totalLimeTonnes,
      purpose: 'Neutralize soil acidity, raise pH toward 6.5, and alleviate Aluminum/Manganese toxicity.',
      instructions: 'Broadcast evenly across the plot 2 to 3 weeks before sowing and incorporate thoroughly with disc plough.'
    };
  }

  if (ph > 8.2) {
    const gypsumRateTonnesPerHa = parseFloat(((ph - 8.0) * 2.5).toFixed(2));
    const totalGypsumTonnes = parseFloat((gypsumRateTonnesPerHa * areaInHectares).toFixed(2));
    return {
      type: 'AGRICULTURAL_GYPSUM',
      product: 'Agricultural Mineral Gypsum (Calcium Sulfate Dihydrate - CaSO4·2H2O)',
      ratePerHa: `${gypsumRateTonnesPerHa} tonnes/ha`,
      totalRequiredTonnes: totalGypsumTonnes,
      purpose: 'Reclaim sodic/alkaline soil by displacing exchangeable Sodium with Calcium and improving water infiltration.',
      instructions: 'Apply uniformly in summer, irrigate to pond water for sodium leaching, followed by green manuring with Sesbania (Dhaincha).'
    };
  }

  return null;
};

/**
 * Calculates Soil Test Crop Response (STCR) Fertilizer Requirements
 * Returns tailored requirements for Urea, DAP, and MOP
 */
const calculateStcrFertilizer = (cropStandards, soilTest, plotArea, areaUnit = 'ACRES') => {
  const areaHa = toHectares(plotArea, areaUnit);

  // Determine adjustment factors based on soil nutrient category
  const nEval = classifyNitrogen(soilTest?.nitrogen?.value ?? soilTest?.nitrogen);
  const pEval = classifyPhosphorus(soilTest?.phosphorus?.value ?? soilTest?.phosphorus);
  const kEval = classifyPotassium(soilTest?.potassium?.value ?? soilTest?.potassium);

  const factorMap = { LOW: 1.25, MEDIUM: 1.0, HIGH: 0.75, UNSPECIFIED: 1.0 };

  const nFactor = factorMap[nEval.status] || 1.0;
  const pFactor = factorMap[pEval.status] || 1.0;
  const kFactor = factorMap[kEval.status] || 1.0;

  // Pure nutrient target in kg for entire plot
  const targetN_kg = cropStandards.n * nFactor * areaHa;
  const targetP_kg = cropStandards.p * pFactor * areaHa;
  const targetK_kg = cropStandards.k * kFactor * areaHa;

  // Commercial Fertilizer Mathematics:
  // 1. DAP (18% N, 46% P2O5) supplies the P requirement
  const dapKg = targetP_kg > 0 ? targetP_kg / 0.46 : 0;
  const nSuppliedByDap = dapKg * 0.18;

  // 2. Urea (46% N) supplies remaining N
  const remainingN_kg = Math.max(0, targetN_kg - nSuppliedByDap);
  const ureaKg = remainingN_kg > 0 ? remainingN_kg / 0.46 : 0;

  // 3. MOP (60% K2O) supplies the K requirement
  const mopKg = targetK_kg > 0 ? targetK_kg / 0.60 : 0;

  return {
    plotAreaHectares: parseFloat(areaHa.toFixed(3)),
    soilNutrientStatus: {
      nitrogen: nEval.status,
      phosphorus: pEval.status,
      potassium: kEval.status
    },
    pureNutrientDeficitKg: {
      n: parseFloat(targetN_kg.toFixed(1)),
      p: parseFloat(targetP_kg.toFixed(1)),
      k: parseFloat(targetK_kg.toFixed(1))
    },
    commercialFertilizersRequiredKg: {
      dap: Math.round(dapKg),
      urea: Math.round(ureaKg),
      mop: Math.round(mopKg)
    },
    applicationSplits: {
      basal: {
        stage: 'At Sowing / Basal Dressing',
        dap: Math.round(dapKg),
        mop: Math.round(mopKg),
        urea: Math.round(ureaKg * 0.33),
        note: 'Apply 100% DAP, 100% MOP, and 1/3rd of total Urea below the seed zone at sowing.'
      },
      topDress1: {
        stage: 'Active Tillering / Vegetative (30-35 DAS)',
        urea: Math.round(ureaKg * 0.33),
        note: 'Broadcast remaining Urea in moist soil followed by light irrigation.'
      },
      topDress2: {
        stage: 'Panicle Initiation / Flowering (50-60 DAS)',
        urea: Math.round(ureaKg * 0.34),
        note: 'Final top dressing of Urea to support grain/fruit filling.'
      }
    }
  };
};

/**
 * Calculates Crop Water Volume Requirement
 * Volume (Liters) = Area (m2) * Depth (mm)
 */
const calculateIrrigationVolume = (area, unit, depthMm = 40) => {
  const areaHa = toHectares(area, unit);
  const areaM2 = areaHa * 10000;
  const totalLiters = areaM2 * depthMm; // 1 mm over 1 m2 = 1 Liter
  const totalM3 = totalLiters / 1000;
  const totalAcreInches = totalLiters / 102790;

  return {
    areaM2: Math.round(areaM2),
    depthMm,
    liters: Math.round(totalLiters),
    m3: parseFloat(totalM3.toFixed(2)),
    acreInches: parseFloat(totalAcreInches.toFixed(2))
  };
};

module.exports = {
  toHectares,
  toAcres,
  classifyPh,
  classifyEc,
  classifyOrganicCarbon,
  classifyNitrogen,
  classifyPhosphorus,
  classifyPotassium,
  calculateSoilHealthScore,
  calculateSoilAmendment,
  calculateStcrFertilizer,
  calculateIrrigationVolume
};
