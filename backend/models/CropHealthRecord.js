const mongoose = require('mongoose');

const cropHealthRecordSchema = new mongoose.Schema(
  {
    cropCycle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropCycle',
      required: [true, 'Crop cycle reference is required'],
      index: true
    },
    plot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LandPlot',
      required: [true, 'Plot reference is required'],
      index: true
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer reference is required'],
      index: true
    },
    observationDate: {
      type: Date,
      required: [true, 'Observation date is required'],
      index: true
    },
    healthStatus: {
      type: String,
      enum: ['HEALTHY', 'MILD_STRESS', 'MODERATE_ISSUE', 'SEVERE_OUTBREAK'],
      default: 'HEALTHY',
      index: true
    },
    reportedSymptoms: [
      {
        type: String,
        enum: [
          'LEAF_YELLOWING_CHLOROSIS',
          'LEAF_SPOTS',
          'WILTING',
          'STEM_BORER_HOLES',
          'STUNTED_GROWTH',
          'POWDER_ON_LEAVES',
          'ROOT_ROT_SIGNS',
          'INSECT_INFESTATION',
          'TIP_BURNING',
          'UNUSUAL_COLORATION',
          'NONE_HEALTHY'
        ]
      }
    ],
    symptomSeverity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'LOW'
    },
    growthObservation: {
      type: String,
      required: [true, 'Growth and visual observations are required']
    },
    photographs: [
      {
        type: String
      }
    ],
    // Clear scientific distinction between user-reported symptoms and verified agronomic diagnosis
    isDiagnosedByOfficer: {
      type: Boolean,
      default: false
    },
    officerDiagnosis: {
      officer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      diagnosisTitle: { type: String, default: '' },
      causativeAgent: {
        type: String,
        enum: [
          'FUNGAL',
          'BACTERIAL',
          'VIRAL',
          'PEST',
          'NUTRIENT_DEFICIENCY',
          'WATER_STRESS',
          'WEATHER_HAZARD',
          'OTHER'
        ]
      },
      prescribedAction: { type: String, default: '' },
      diagnosisDate: { type: Date }
    },
    resolved: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

cropHealthRecordSchema.index({ cropCycle: 1, observationDate: -1 });

module.exports = mongoose.model('CropHealthRecord', cropHealthRecordSchema);
