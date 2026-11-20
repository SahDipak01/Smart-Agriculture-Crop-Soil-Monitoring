const mongoose = require('mongoose');

const agriculturalReferenceDataSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: [true, 'Unique reference key is required'],
      unique: true,
      uppercase: true,
      trim: true,
      index: true
    },
    title: {
      type: String,
      required: true
    },
    category: {
      type: String,
      enum: ['SOIL_STANDARDS', 'FERTILIZER_STANDARDS', 'IRRIGATION_STANDARDS', 'CROP_GUIDELINES'],
      required: true
    },
    description: {
      type: String,
      default: ''
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('AgriculturalReferenceData', agriculturalReferenceDataSchema);
