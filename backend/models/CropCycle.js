const mongoose = require('mongoose');
const { SEASONS, GROWTH_STAGES, AREA_UNITS } = require('../config/constants');

const cropCycleSchema = new mongoose.Schema(
  {
    crop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Crop',
      required: [true, 'Crop reference is required'],
      index: true
    },
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true
    },
    variety: {
      type: String,
      trim: true,
      default: ''
    },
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
    season: {
      type: String,
      enum: SEASONS,
      required: [true, 'Season is required']
    },
    sowingDate: {
      type: Date,
      required: [true, 'Sowing date is required'],
      index: true
    },
    expectedHarvestDate: {
      type: Date
    },
    actualHarvestDate: {
      type: Date
    },
    cultivatedArea: {
      type: Number,
      required: [true, 'Cultivated land area is required'],
      min: [0.01, 'Cultivated area must be greater than zero']
    },
    areaUnit: {
      type: String,
      enum: Object.values(AREA_UNITS),
      default: AREA_UNITS.ACRES
    },
    currentGrowthStage: {
      type: String,
      enum: GROWTH_STAGES,
      default: 'SOWING',
      index: true
    },
    expectedYieldQuintals: {
      type: Number,
      min: 0,
      default: 0
    },
    actualYieldQuintals: {
      type: Number,
      min: 0,
      default: 0
    },
    status: {
      type: String,
      enum: ['PLANNED', 'ACTIVE', 'HARVESTED', 'FAILED'],
      default: 'ACTIVE',
      index: true
    },
    photographs: [
      {
        url: { type: String, required: true },
        caption: { type: String, default: '' },
        stage: { type: String, default: '' },
        uploadedAt: { type: Date, default: Date.now }
      }
    ],
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

cropCycleSchema.index({ farmer: 1, status: 1 });
cropCycleSchema.index({ plot: 1, status: 1 });

module.exports = mongoose.model('CropCycle', cropCycleSchema);
