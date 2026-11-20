const mongoose = require('mongoose');
const { IRRIGATION_METHODS, AREA_UNITS } = require('../config/constants');

const whatIfSimulationSchema = new mongoose.Schema(
  {
    plot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LandPlot',
      required: [true, 'Plot reference is required'],
      index: true
    },
    farm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farm',
      required: [true, 'Farm reference is required'],
      index: true
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer reference is required'],
      index: true
    },
    scenarioName: {
      type: String,
      trim: true,
      default: 'Cultivation Scenario'
    },
    baseCrop: {
      type: String,
      required: [true, 'Baseline crop name is required'],
      trim: true
    },
    simulatedCrop: {
      type: String,
      required: [true, 'Simulated crop name is required'],
      trim: true
    },
    baseIrrigationMethod: {
      type: String,
      enum: IRRIGATION_METHODS,
      default: 'FLOOD'
    },
    simulatedIrrigationMethod: {
      type: String,
      enum: IRRIGATION_METHODS,
      default: 'DRIP'
    },
    sowingDateOffsetDays: {
      type: Number,
      default: 0,
      min: -45,
      max: 45
    },
    area: {
      type: Number,
      required: [true, 'Cultivation area is required'],
      min: 0.01
    },
    areaUnit: {
      type: String,
      enum: Object.values(AREA_UNITS),
      default: AREA_UNITS.ACRES
    },
    water: {
      baseWaterRequirementMm: { type: Number, default: 0 },
      simulatedWaterRequirementMm: { type: Number, default: 0 },
      baseWaterVolumeLiters: { type: Number, default: 0 },
      simulatedWaterVolumeLiters: { type: Number, default: 0 },
      projectedWaterSavingsLiters: { type: Number, default: 0 },
      waterSavingsPercentage: { type: Number, default: 0 },
      projectedElectricityPumpingCostSavingsInr: { type: Number, default: 0 }
    },
    economics: {
      projectedYieldQuintals: { type: Number, default: 0 },
      projectedMandiPricePerQuintalInr: { type: Number, default: 0 },
      projectedGrossRevenueInr: { type: Number, default: 0 },
      estimatedCultivationCostInr: { type: Number, default: 0 },
      projectedNetProfitInr: { type: Number, default: 0 },
      baselineNetProfitInr: { type: Number, default: 0 },
      netProfitDeltaInr: { type: Number, default: 0 },
      netProfitPercentageDelta: { type: Number, default: 0 }
    },
    soilAndNutrient: {
      nitrogenDemandDeltaKg: { type: Number, default: 0 },
      phosphorusDemandDeltaKg: { type: Number, default: 0 },
      potassiumDemandDeltaKg: { type: Number, default: 0 },
      organicCarbonImpact: {
        type: String,
        enum: ['POSITIVE', 'NEUTRAL', 'MODERATE_DEPLETION', 'HEAVY_DEPLETION'],
        default: 'NEUTRAL'
      }
    },
    climateResilience: {
      waterStressRiskScore: { type: Number, min: 0, max: 100, default: 50 },
      heatStressRiskScore: { type: Number, min: 0, max: 100, default: 50 },
      resilienceRating: {
        type: String,
        enum: ['EXCELLENT', 'MODERATE', 'HIGH_RISK'],
        default: 'MODERATE'
      }
    },
    assumptionsCited: [
      {
        type: String
      }
    ],
    scientificCitations: [
      {
        type: String
      }
    ],
    provenance: {
      type: String,
      default: '🔮 Simulation Estimate (Derived Mathematical Scenario)'
    }
  },
  {
    timestamps: true
  }
);

whatIfSimulationSchema.index({ farmer: 1, plot: 1, createdAt: -1 });

module.exports = mongoose.model('WhatIfSimulation', whatIfSimulationSchema);
