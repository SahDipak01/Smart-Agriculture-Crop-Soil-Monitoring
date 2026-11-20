const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer reference is required'],
      index: true
    },
    farm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farm',
      required: [true, 'Farm reference is required'],
      index: true
    },
    plot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LandPlot',
      required: [true, 'Plot reference is required'],
      index: true
    },
    cropCycle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropCycle'
    },
    category: {
      type: String,
      enum: [
        'SOIL_IMPROVEMENT',
        'NUTRIENT_MANAGEMENT',
        'IRRIGATION_PLANNING',
        'CROP_SUITABILITY',
        'DISEASE_PEST_CONTROL',
        'SEASONAL_ADVISORY'
      ],
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Recommendation title is required'],
      trim: true
    },
    reason: {
      type: String,
      required: [true, 'Scientific rationale and supporting reason are required']
    },
    supportingData: {
      keyParam: { type: String, default: '' },
      measuredValue: { type: String, default: '' },
      targetBenchmark: { type: String, default: '' }
    },
    suggestedAction: {
      type: String,
      required: [true, 'Actionable suggested steps are required']
    },
    dosageOrQuantity: {
      type: String,
      default: ''
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      default: 'MEDIUM',
      index: true
    },
    confidenceScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 85
    },
    dataCompletenessRating: {
      type: Number,
      min: 0,
      max: 100,
      default: 100
    },
    scientificReference: {
      type: String,
      required: [true, 'Scientific standard or ICAR/FAO reference is required']
    },
    isApplied: {
      type: Boolean,
      default: false
    },
    appliedDate: {
      type: Date
    },
    isDismissed: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

recommendationSchema.index({ farmer: 1, isApplied: 1, isDismissed: 1 });

module.exports = mongoose.model('Recommendation', recommendationSchema);
