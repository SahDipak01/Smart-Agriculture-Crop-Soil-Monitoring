const { calculateStcrFertilizer, toHectares } = require('../utils/scientificCalculations');

class NutrientCalculationService {
  /**
   * Generates a calibrated fertilizer plan based on target crop, soil test results, and plot size
   */
  generateFertilizerPlan(crop, soilTest, plotArea, areaUnit = 'ACRES') {
    if (!crop || !crop.standardNpkRequirementKgHa) {
      throw new Error('Valid crop with standard NPK requirements is required to compute fertilizer plan.');
    }

    const stcrResult = calculateStcrFertilizer(
      crop.standardNpkRequirementKgHa,
      soilTest || {},
      plotArea,
      areaUnit
    );

    return {
      cropName: crop.name,
      plotArea,
      areaUnit,
      ...stcrResult,
      scientificCitation: 'ICAR All India Coordinated Research Project on Soil Test Crop Response (STCR) Guidelines'
    };
  }

  /**
   * Aggregates total active nutrients (N, P, K in kg) applied across multiple fertilizer records
   */
  aggregateNutrientApplications(fertilizerRecords = []) {
    let totalN = 0;
    let totalP = 0;
    let totalK = 0;
    let chemicalCount = 0;
    let organicCount = 0;

    for (const record of fertilizerRecords) {
      totalN += record.calculatedNutrientSupplied?.n_kg || 0;
      totalP += record.calculatedNutrientSupplied?.p_kg || 0;
      totalK += record.calculatedNutrientSupplied?.k_kg || 0;
      if (record.fertilizerCategory === 'CHEMICAL') chemicalCount++;
      if (record.fertilizerCategory === 'ORGANIC_COMPOST' || record.fertilizerCategory === 'BIO_FERTILIZER') organicCount++;
    }

    return {
      totalApplications: fertilizerRecords.length,
      chemicalApplications: chemicalCount,
      organicApplications: organicCount,
      totalActiveNutrientsKg: {
        nitrogen: parseFloat(totalN.toFixed(2)),
        phosphorus: parseFloat(totalP.toFixed(2)),
        potassium: parseFloat(totalK.toFixed(2))
      }
    };
  }
}

module.exports = new NutrientCalculationService();
