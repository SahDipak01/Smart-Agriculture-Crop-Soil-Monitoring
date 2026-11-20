const mongoose = require('mongoose');
const { AREA_UNITS } = require('../config/constants');

const landPlotSchema = new mongoose.Schema(
  {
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
    plotName: {
      type: String,
      required: [true, 'Plot name is required'],
      trim: true
    },
    plotIdentifier: {
      type: String,
      required: [true, 'Plot identifier is required (e.g. PLT-A1)'],
      trim: true,
      uppercase: true
    },
    area: {
      type: Number,
      required: [true, 'Plot area is required'],
      min: [0.01, 'Area must be positive']
    },
    areaUnit: {
      type: String,
      enum: Object.values(AREA_UNITS),
      default: AREA_UNITS.ACRES
    },
    soilType: {
      type: String,
      default: ''
    },
    currentCrop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropCycle',
      default: null
    },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number },
      polygon: [
        {
          lat: { type: Number },
          lng: { type: Number }
        }
      ]
    },
    slope: {
      type: String,
      enum: ['FLAT', 'GENTLE', 'MODERATE', 'STEEP'],
      default: 'FLAT'
    },
    drainage: {
      type: String,
      enum: ['EXCELLENT', 'GOOD', 'MODERATE', 'POOR'],
      default: 'GOOD'
    },
    status: {
      type: String,
      enum: ['CULTIVATED', 'FALLOW', 'PREPARATION', 'RESTING'],
      default: 'FALLOW',
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Unique plot identifier per farm
landPlotSchema.index({ farm: 1, plotIdentifier: 1 }, { unique: true });

module.exports = mongoose.model('LandPlot', landPlotSchema);
