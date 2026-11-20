const mongoose = require('mongoose');
const { AREA_UNITS } = require('../config/constants');

const farmerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    experienceYears: {
      type: Number,
      default: 0,
      min: [0, 'Experience years cannot be negative']
    },
    primaryFarmingType: {
      type: String,
      enum: ['ORGANIC', 'CONVENTIONAL', 'MIXED', 'HORTICULTURE', 'CASH_CROPS'],
      default: 'MIXED'
    },
    preferredUnitSystem: {
      type: String,
      enum: ['INDIAN_STANDARD', 'METRIC', 'IMPERIAL'],
      default: 'INDIAN_STANDARD'
    },
    preferredAreaUnit: {
      type: String,
      enum: Object.values(AREA_UNITS),
      default: AREA_UNITS.ACRES
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
      index: true
    },
    village: {
      type: String,
      trim: true,
      default: ''
    },
    pincode: {
      type: String,
      trim: true,
      default: ''
    },
    emergencyContact: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('FarmerProfile', farmerProfileSchema);
