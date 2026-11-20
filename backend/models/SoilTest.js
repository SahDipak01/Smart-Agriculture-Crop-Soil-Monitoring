const mongoose = require('mongoose');

const soilTestSchema = new mongoose.Schema(
  {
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
    testDate: {
      type: Date,
      required: [true, 'Soil sample/test date is required'],
      index: true
    },
    sampleDepthCm: {
      type: Number,
      default: 15,
      min: [1, 'Sample depth must be at least 1 cm'],
      max: [100, 'Sample depth cannot exceed 100 cm']
    },
    dataSource: {
      type: String,
      enum: ['LABORATORY_REPORT', 'FARMER_OBSERVATION', 'FIELD_TEST_KIT', 'MANUALLY_ESTIMATED'],
      required: [true, 'Data source must be specified'],
      default: 'LABORATORY_REPORT',
      index: true
    },
    labName: {
      type: String,
      trim: true,
      default: ''
    },
    reportNumber: {
      type: String,
      trim: true,
      default: ''
    },
    // Core Soil Chemistry Parameters
    ph: {
      value: { type: Number, min: 2.0, max: 12.0 },
      unit: { type: String, default: 'pH' },
      status: { type: String, default: '' } // VERY_ACIDIC, ACIDIC, OPTIMAL, ALKALINE, HIGHLY_ALKALINE
    },
    electricalConductivity: {
      value: { type: Number, min: 0.0, max: 50.0 },
      unit: { type: String, default: 'dS/m' },
      status: { type: String, default: '' } // NORMAL, SLIGHTLY_SALINE, MODERATELY_SALINE, HIGHLY_SALINE
    },
    organicCarbon: {
      value: { type: Number, min: 0.0, max: 20.0 },
      unit: { type: String, default: '%' },
      status: { type: String, default: '' } // LOW, MEDIUM, HIGH
    },
    nitrogen: {
      value: { type: Number, min: 0.0, max: 2500.0 },
      unit: { type: String, default: 'kg/ha' },
      status: { type: String, default: '' } // LOW, MEDIUM, HIGH
    },
    phosphorus: {
      value: { type: Number, min: 0.0, max: 500.0 },
      unit: { type: String, default: 'kg/ha' },
      status: { type: String, default: '' } // LOW, MEDIUM, HIGH
    },
    potassium: {
      value: { type: Number, min: 0.0, max: 2000.0 },
      unit: { type: String, default: 'kg/ha' },
      status: { type: String, default: '' } // LOW, MEDIUM, HIGH
    },
    soilMoisture: {
      value: { type: Number, min: 0.0, max: 100.0 },
      unit: { type: String, default: '%' }
    },
    soilTemperature: {
      value: { type: Number, min: -10.0, max: 65.0 },
      unit: { type: String, default: '°C' }
    },
    // Secondary & Micronutrients (ppm)
    sulfur: {
      value: { type: Number, min: 0.0 },
      unit: { type: String, default: 'ppm' }
    },
    zinc: {
      value: { type: Number, min: 0.0 },
      unit: { type: String, default: 'ppm' }
    },
    iron: {
      value: { type: Number, min: 0.0 },
      unit: { type: String, default: 'ppm' }
    },
    copper: {
      value: { type: Number, min: 0.0 },
      unit: { type: String, default: 'ppm' }
    },
    manganese: {
      value: { type: Number, min: 0.0 },
      unit: { type: String, default: 'ppm' }
    },
    boron: {
      value: { type: Number, min: 0.0 },
      unit: { type: String, default: 'ppm' }
    },
    soilTexture: {
      type: String,
      enum: ['SANDY', 'LOAMY', 'CLAYEY', 'SANDY_LOAM', 'CLAY_LOAM', 'SILTY_CLAY', 'NOT_SPECIFIED'],
      default: 'NOT_SPECIFIED'
    },
    overallHealthScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    missingParameters: [
      {
        type: String
      }
    ],
    verifiedByOfficer: {
      officer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      isVerified: { type: Boolean, default: false },
      verificationDate: { type: Date },
      remarks: { type: String, default: '' }
    },
    reportDocumentUrl: {
      type: String,
      default: ''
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

soilTestSchema.index({ plot: 1, testDate: -1 });

module.exports = mongoose.model('SoilTest', soilTestSchema);
