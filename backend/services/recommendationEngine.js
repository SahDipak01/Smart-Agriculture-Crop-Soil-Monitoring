const {
  calculateSoilAmendment,
  calculateStcrFertilizer,
  toHectares
} = require('../utils/scientificCalculations');
const Recommendation = require('../models/Recommendation');

class RecommendationEngine {
  /**
   * Generates rule-based recommendations for a plot and optional active crop cycle
   */
  async generateRecommendations({ farmer, farm, plot, cropCycle = null, crop = null, soilTest = null }) {
    const recommendations = [];
    const plotArea = plot.area || farm.totalArea || 1.0;
    const areaUnit = plot.areaUnit || farm.areaUnit || 'ACRES';
    const areaHa = toHectares(plotArea, areaUnit);

    // Rule Group 1: Soil Amendments (pH and Organic Carbon)
    if (soilTest && soilTest.ph?.value != null) {
      const ph = soilTest.ph.value;
      const amendment = calculateSoilAmendment(ph, areaHa);

      if (amendment) {
        recommendations.push({
          farmer: farmer._id,
          farm: farm._id,
          plot: plot._id,
          cropCycle: cropCycle?._id,
          category: 'SOIL_IMPROVEMENT',
          title: `Soil Amendment: ${amendment.product}`,
          reason: `Plot soil pH is measured at ${ph} (${amendment.purpose})`,
          supportingData: {
            keyParam: 'Soil pH',
            measuredValue: `${ph}`,
            targetBenchmark: '6.5 - 7.5 (Optimal neutral range)'
          },
          suggestedAction: amendment.instructions,
          dosageOrQuantity: `Total dosage: ${amendment.totalRequiredTonnes} Tonnes (${amendment.ratePerHa})`,
          priority: ph < 5.0 || ph > 8.5 ? 'URGENT' : 'HIGH',
          confidenceScore: soilTest.dataSource === 'LABORATORY_REPORT' ? 95 : 75,
          dataCompletenessRating: 100,
          scientificReference: 'ICAR Handbook of Agriculture - Soil Reclamation and Liming/Gypsum Standards'
        });
      }
    }

    // Rule Group 2: Organic Carbon Deficiency
    if (soilTest && soilTest.organicCarbon?.value != null) {
      const oc = soilTest.organicCarbon.value;
      if (oc < 0.50) {
        const fymTonnes = Math.round(areaHa * 8);
        recommendations.push({
          farmer: farmer._id,
          farm: farm._id,
          plot: plot._id,
          cropCycle: cropCycle?._id,
          category: 'SOIL_IMPROVEMENT',
          title: 'Organic Carbon Enrichment with Well-Decomposed FYM / Vermicompost',
          reason: `Organic Carbon is critically low at ${oc}% (Deficient < 0.50%). Low organic matter impairs soil microbial life and fertilizer use efficiency.`,
          supportingData: {
            keyParam: 'Organic Carbon (% OC)',
            measuredValue: `${oc}%`,
            targetBenchmark: '> 0.75% for productive arable soils'
          },
          suggestedAction: 'Incorporate well-rotted Farm Yard Manure (FYM) or Vermicompost before land preparation. Adopt green manuring (Sunhemp/Dhaincha) during fallow periods.',
          dosageOrQuantity: `Apply ${fymTonnes} tonnes of FYM (or ${Math.round(fymTonnes * 0.4)} tonnes Vermicompost) for this ${plotArea} ${areaUnit} plot.`,
          priority: 'MEDIUM',
          confidenceScore: 90,
          dataCompletenessRating: 100,
          scientificReference: 'FAO Soil Organic Carbon: the hidden potential & ICAR Organic Farming Package'
        });
      }
    }

    // Rule Group 3: Electrical Conductivity / Salinity Alert
    if (soilTest && soilTest.electricalConductivity?.value != null) {
      const ec = soilTest.electricalConductivity.value;
      if (ec > 2.0) {
        recommendations.push({
          farmer: farmer._id,
          farm: farm._id,
          plot: plot._id,
          cropCycle: cropCycle?._id,
          category: 'SOIL_IMPROVEMENT',
          title: 'Soil Salinity Leaching & Drainage Intervention',
          reason: `Electrical Conductivity is elevated at ${ec} dS/m, indicating soluble salt accumulation that impairs root osmosis and germination.`,
          supportingData: {
            keyParam: 'Electrical Conductivity (EC)',
            measuredValue: `${ec} dS/m`,
            targetBenchmark: '< 1.0 dS/m'
          },
          suggestedAction: 'Ensure effective drainage channels to avoid standing water. Provide excess irrigation with good quality water to leach salts beyond the root zone. Avoid saline canal/borewell water.',
          dosageOrQuantity: 'Leaching fraction: Apply 15-20% extra irrigation volume during pre-sowing.',
          priority: ec > 3.0 ? 'URGENT' : 'HIGH',
          confidenceScore: 92,
          dataCompletenessRating: 100,
          scientificReference: 'Central Soil Salinity Research Institute (CSSRI) - Guidelines for Saline Soils'
        });
      }
    }

    // Rule Group 4: Micronutrient Deficiencies (Zinc & Sulfur)
    if (soilTest) {
      if (soilTest.zinc?.value != null && soilTest.zinc.value < 0.6) {
        const znKg = Math.round(areaHa * 25);
        recommendations.push({
          farmer: farmer._id,
          farm: farm._id,
          plot: plot._id,
          cropCycle: cropCycle?._id,
          category: 'NUTRIENT_MANAGEMENT',
          title: 'Zinc Deficiency Correction with Zinc Sulphate',
          reason: `Available Zinc is ${soilTest.zinc.value} ppm (Critical threshold: 0.6 ppm). Zinc deficiency causes Khaira disease in paddy and white bud in maize.`,
          supportingData: {
            keyParam: 'Available Zinc (Zn)',
            measuredValue: `${soilTest.zinc.value} ppm`,
            targetBenchmark: '≥ 0.60 ppm'
          },
          suggestedAction: 'Apply Zinc Sulphate (Zn 21%) to the soil during basal land preparation. Do not mix directly with phosphatic fertilizers like DAP.',
          dosageOrQuantity: `Soil application: ${znKg} kg Zinc Sulphate for this plot (or foliar spray of 0.5% ZnSO4 + 0.25% lime at 30 DAS).`,
          priority: 'MEDIUM',
          confidenceScore: 90,
          dataCompletenessRating: 95,
          scientificReference: 'ICAR All India Coordinated Research Project on Micro and Secondary Nutrients'
        });
      }

      if (soilTest.sulfur?.value != null && soilTest.sulfur.value < 10.0) {
        recommendations.push({
          farmer: farmer._id,
          farm: farm._id,
          plot: plot._id,
          cropCycle: cropCycle?._id,
          category: 'NUTRIENT_MANAGEMENT',
          title: 'Sulfur Deficiency Rectification',
          reason: `Available Sulfur is ${soilTest.sulfur.value} ppm (Critical: 10 ppm). Sulfur is critical for chlorophyll synthesis and oil content in oilseeds/pulses.`,
          supportingData: {
            keyParam: 'Available Sulfur (S)',
            measuredValue: `${soilTest.sulfur.value} ppm`,
            targetBenchmark: '≥ 10.0 ppm'
          },
          suggestedAction: 'Use Single Super Phosphate (SSP - contains 11% Sulfur) as phosphorus source or apply elemental agricultural sulfur / gypsum.',
          dosageOrQuantity: `Apply 20-25 kg elemental sulfur per hectare or use SSP for basal dressing.`,
          priority: 'MEDIUM',
          confidenceScore: 88,
          dataCompletenessRating: 90,
          scientificReference: 'The Sulphur Institute & ICAR Fertilizer Recommendations'
        });
      }
    }

    // Rule Group 5: Active Crop Calibrated NPK Management
    if (crop && crop.standardNpkRequirementKgHa && soilTest) {
      const plan = calculateStcrFertilizer(crop.standardNpkRequirementKgHa, soilTest, plotArea, areaUnit);
      recommendations.push({
        farmer: farmer._id,
        farm: farm._id,
        plot: plot._id,
        cropCycle: cropCycle?._id,
        category: 'NUTRIENT_MANAGEMENT',
        title: `Calibrated Fertilizer Schedule for ${crop.name}`,
        reason: `Calculated from Soil Test Crop Response (STCR) principles adjusting for soil nutrient levels (N: ${soilTest.nitrogen?.status || 'N/A'}, P: ${soilTest.phosphorus?.status || 'N/A'}, K: ${soilTest.potassium?.status || 'N/A'}).`,
        supportingData: {
          keyParam: 'Crop NPK Standard',
          measuredValue: `N:${soilTest.nitrogen?.value || 'N/A'} P:${soilTest.phosphorus?.value || 'N/A'} K:${soilTest.potassium?.value || 'N/A'} kg/ha`,
          targetBenchmark: `Crop target: N:${crop.standardNpkRequirementKgHa.n} P:${crop.standardNpkRequirementKgHa.p} K:${crop.standardNpkRequirementKgHa.k} kg/ha`
        },
        suggestedAction: `Basal dressing: ${plan.applicationSplits.basal.dap} kg DAP, ${plan.applicationSplits.basal.mop} kg MOP, and ${plan.applicationSplits.basal.urea} kg Urea. Top dress remaining Urea in 2 equal splits.`,
        dosageOrQuantity: `Total Commercial Requirements: DAP: ${plan.commercialFertilizersRequiredKg.dap} kg, Urea: ${plan.commercialFertilizersRequiredKg.urea} kg, MOP: ${plan.commercialFertilizersRequiredKg.mop} kg.`,
        priority: 'HIGH',
        confidenceScore: 92,
        dataCompletenessRating: soilTest.nitrogen && soilTest.phosphorus && soilTest.potassium ? 100 : 70,
        scientificReference: 'ICAR STCR Equations & TNAU Agritech Portal Nutrient Management Guide'
      });
    }

    // Rule Group 6: Critical Stage Irrigation Planning
    if (crop && cropCycle && cropCycle.currentGrowthStage) {
      const currentStage = crop.growthStages?.find((s) => s.stageName === cropCycle.currentGrowthStage);
      if (currentStage && currentStage.isCriticalWaterStage) {
        recommendations.push({
          farmer: farmer._id,
          farm: farm._id,
          plot: plot._id,
          cropCycle: cropCycle._id,
          category: 'IRRIGATION_PLANNING',
          title: `Critical Water Stage: ${currentStage.stageName} in ${crop.name}`,
          reason: `${crop.name} is currently in the ${currentStage.stageName} stage. Water stress at this critical juncture causes heavy flower/grain drop and up to 40% yield loss.`,
          supportingData: {
            keyParam: 'Crop Growth Stage',
            measuredValue: currentStage.stageName,
            targetBenchmark: `Critical Moisture Stage (${currentStage.waterRequirementMm} mm water depth)`
          },
          suggestedAction: 'Schedule timely irrigation immediately. Ensure uniform moisture in the root zone without creating waterlogging.',
          dosageOrQuantity: `Recommended irrigation depth: ${currentStage.waterRequirementMm} mm.`,
          priority: 'URGENT',
          confidenceScore: 95,
          dataCompletenessRating: 100,
          scientificReference: 'FAO Irrigation and Drainage Paper No. 56 - Crop Evapotranspiration'
        });
      }
    }

    // Persist generated recommendations in database
    const savedRecommendations = [];
    for (const rec of recommendations) {
      const doc = await Recommendation.create(rec);
      savedRecommendations.push(doc);
    }

    return savedRecommendations;
  }
}

module.exports = new RecommendationEngine();
