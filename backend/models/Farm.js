const mongoose = require('mongoose');
const { AREA_UNITS, SOIL_TYPES, IRRIGATION_METHODS, WATER_SOURCES } = require('../config/constants');

const farmSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer reference is required'],
      index: true
    },
    name: {
      type: String,
      required: [true, 'Farm name is required'],
      trim: true
    },
    farmIdentifier: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true
    },
    totalArea: {
      type: Number,
      required: [true, 'Total land area is required'],
      min: [0.01, 'Area must be greater than zero']
    },
    areaUnit: {
      type: String,
      enum: Object.values(AREA_UNITS),
      default: AREA_UNITS.ACRES
    },
    location: {
      address: { type: String, default: '' },
      village: { type: String, required: [true, 'Village/Town is required'] },
      district: { type: String, required: [true, 'District is required'], index: true },
      state: { type: String, required: [true, 'State is required'] },
      pincode: { type: String, default: '' },
      country: { type: String, default: 'India' },
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
      }
    },
    primarySoilType: {
      type: String,
      enum: SOIL_TYPES,
      required: [true, 'Primary soil type is required']
    },
    irrigationSources: [
      {
        type: String,
        enum: WATER_SOURCES
      }
    ],
    primaryIrrigationMethod: {
      type: String,
      enum: IRRIGATION_METHODS,
      default: 'DRIP'
    },
    previousCropHistory: [
      {
        cropName: { type: String, required: true },
        variety: { type: String, default: '' },
        season: { type: String, enum: ['KHARIF', 'RABI', 'ZAID'] },
        year: { type: Number },
        yieldQuintals: { type: Number }
      }
    ],
    photos: [{ type: String }],
    status: {
      type: String,
      enum: ['ACTIVE', 'FALLOW', 'INACTIVE'],
      default: 'ACTIVE',
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index for efficient farmer querying
farmSchema.index({ farmer: 1, status: 1 });

module.exports = mongoose.model('Farm', farmSchema);
