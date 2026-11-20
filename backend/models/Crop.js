const mongoose = require('mongoose');
const { CROP_CATEGORIES, SEASONS, GROWTH_STAGES } = require('../config/constants');

const cropSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Crop name is required'],
      unique: true,
      trim: true,
      index: true
    },
    scientificName: {
      type: String,
      trim: true,
      default: ''
    },
    category: {
      type: String,
      enum: CROP_CATEGORIES,
      required: true,
      index: true
    },
    seasons: [
      {
        type: String,
        enum: SEASONS
      }
    ],
    optimalPh: {
      min: { type: Number, default: 6.0 },
      max: { type: Number, default: 7.5 }
    },
    suitableSoilTypes: [
      {
        type: String
      }
    ],
    // Standard ICAR NPK requirements (kg per Hectare for standard yield)
    standardNpkRequirementKgHa: {
      n: { type: Number, required: true },
      p: { type: Number, required: true },
      k: { type: Number, required: true }
    },
    totalWaterRequirementMm: {
      type: Number,
      default: 450
    },
    growthStages: [
      {
        stageName: { type: String, enum: GROWTH_STAGES, required: true },
        durationDays: { type: Number, required: true },
        waterRequirementMm: { type: Number, default: 50 },
        isCriticalWaterStage: { type: Boolean, default: false },
        description: { type: String, default: '' }
      }
    ],
    averageYieldQuintalsPerAcre: {
      min: { type: Number, default: 10 },
      max: { type: Number, default: 25 }
    },
    imageUrl: {
      type: String,
      default: ''
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Crop', cropSchema);
