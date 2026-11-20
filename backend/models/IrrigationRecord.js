const mongoose = require('mongoose');
const { IRRIGATION_METHODS, WATER_SOURCES } = require('../config/constants');

const irrigationRecordSchema = new mongoose.Schema(
  {
    cropCycle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropCycle',
      index: true
    },
    plot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LandPlot',
      required: [true, 'Land plot reference is required'],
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
    date: {
      type: Date,
      required: [true, 'Irrigation date is required'],
      index: true
    },
    time: {
      type: String,
      default: ''
    },
    waterQuantity: {
      type: Number,
      required: [true, 'Water quantity applied is required'],
      min: [0.1, 'Water quantity must be positive']
    },
    waterQuantityUnit: {
      type: String,
      enum: ['LITERS', 'M3', 'ACRE_INCHES'],
      default: 'LITERS'
    },
    irrigationMethod: {
      type: String,
      enum: IRRIGATION_METHODS,
      required: [true, 'Irrigation method is required']
    },
    waterSource: {
      type: String,
      enum: WATER_SOURCES,
      required: [true, 'Water source is required']
    },
    durationMinutes: {
      type: Number,
      default: 60,
      min: [1, 'Duration must be at least 1 minute']
    },
    soilMoistureBeforePercent: {
      type: Number,
      min: 0,
      max: 100
    },
    soilMoistureAfterPercent: {
      type: Number,
      min: 0,
      max: 100
    },
    notes: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

irrigationRecordSchema.index({ plot: 1, date: -1 });

module.exports = mongoose.model('IrrigationRecord', irrigationRecordSchema);
