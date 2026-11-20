const mongoose = require('mongoose');

const mandiPriceSchema = new mongoose.Schema(
  {
    commodity: {
      type: String,
      required: [true, 'Commodity name is required'],
      trim: true,
      index: true
    },
    variety: {
      type: String,
      trim: true,
      default: 'Standard / Desi'
    },
    state: {
      type: String,
      required: [true, 'State name is required'],
      trim: true,
      index: true
    },
    district: {
      type: String,
      required: [true, 'District name is required'],
      trim: true,
      index: true
    },
    marketName: {
      type: String,
      required: [true, 'Market / APMC Mandi name is required'],
      trim: true
    },
    minPricePerQuintal: {
      type: Number,
      required: [true, 'Minimum price per quintal is required'],
      min: [0, 'Price must be positive']
    },
    maxPricePerQuintal: {
      type: Number,
      required: [true, 'Maximum price per quintal is required'],
      min: [0, 'Price must be positive']
    },
    modalPricePerQuintal: {
      type: Number,
      required: [true, 'Modal price per quintal is required'],
      min: [0, 'Price must be positive']
    },
    priceDate: {
      type: Date,
      default: Date.now,
      index: true
    },
    arrivalQuantityTonnes: {
      type: Number,
      default: 25
    },
    trend: {
      type: String,
      enum: ['RISING', 'STABLE', 'FALLING'],
      default: 'STABLE'
    },
    priceChangePercent: {
      type: Number,
      default: 0
    },
    mspPricePerQuintal: {
      type: Number,
      default: null // Official Minimum Support Price if designated by Govt of India
    },
    dataSource: {
      type: String,
      default: 'Agmarknet / State Agricultural Marketing Board'
    },
    isVerified: {
      type: Boolean,
      default: true
    },
    provenance: {
      type: String,
      default: '📊 Mandi Certified (APMC Agmarknet Feed)'
    }
  },
  {
    timestamps: true
  }
);

mandiPriceSchema.index({ commodity: 1, state: 1, district: 1 });
mandiPriceSchema.index({ priceDate: -1 });

module.exports = mongoose.model('MandiPrice', mandiPriceSchema);
