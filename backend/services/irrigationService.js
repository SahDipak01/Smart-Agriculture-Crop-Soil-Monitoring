const { calculateIrrigationVolume, toHectares } = require('../utils/scientificCalculations');

class IrrigationService {
  /**
   * Evaluates irrigation needs for a crop cycle at its current stage
   */
  evaluateCropIrrigationNeeds(crop, currentStage, plotArea, areaUnit = 'ACRES', soilMoisture = null) {
    const stageInfo = crop.growthStages?.find((s) => s.stageName === currentStage) || {
      stageName: currentStage,
      waterRequirementMm: 40,
      isCriticalWaterStage: false
    };

    const volume = calculateIrrigationVolume(plotArea, areaUnit, stageInfo.waterRequirementMm);

    let urgency = 'NORMAL';
    let advisory = `Recommended application depth for ${currentStage} stage is ${stageInfo.waterRequirementMm} mm.`;

    if (stageInfo.isCriticalWaterStage) {
      urgency = 'CRITICAL';
      advisory = `CRITICAL MOISTURE STAGE: ${currentStage} is a critical physiological stage for ${crop.name}. Moisture stress during this period causes irreversible yield reduction.`;
    }

    if (soilMoisture != null && soilMoisture < 25) {
      urgency = 'URGENT';
      advisory += ` Recorded soil moisture (${soilMoisture}%) is below the permanent wilting threshold for typical loamy soils. Immediate irrigation advised.`;
    }

    return {
      stageName: currentStage,
      isCriticalStage: stageInfo.isCriticalWaterStage,
      suggestedDepthMm: stageInfo.waterRequirementMm,
      recommendedVolume: volume,
      urgency,
      advisory
    };
  }

  /**
   * Aggregates total water consumption across irrigation records
   */
  aggregateWaterConsumption(irrigationRecords = []) {
    let totalLiters = 0;
    const methodCounts = {};

    for (const record of irrigationRecords) {
      let liters = record.waterQuantity;
      if (record.waterQuantityUnit === 'M3') {
        liters = record.waterQuantity * 1000;
      } else if (record.waterQuantityUnit === 'ACRE_INCHES') {
        liters = record.waterQuantity * 102790;
      }
      totalLiters += liters;

      methodCounts[record.irrigationMethod] = (methodCounts[record.irrigationMethod] || 0) + 1;
    }

    return {
      totalEvents: irrigationRecords.length,
      totalLiters: Math.round(totalLiters),
      totalCubicMeters: parseFloat((totalLiters / 1000).toFixed(2)),
      totalAcreInches: parseFloat((totalLiters / 102790).toFixed(2)),
      breakdownByMethod: methodCounts
    };
  }
}

module.exports = new IrrigationService();
