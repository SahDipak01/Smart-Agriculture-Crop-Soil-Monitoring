const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer reference is required'],
      index: true
    },
    officer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Officer reference is required'],
      index: true
    },
    plot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LandPlot'
    },
    cropCycle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropCycle'
    },
    subject: {
      type: String,
      required: [true, 'Consultation subject is required'],
      trim: true
    },
    farmerQuery: {
      type: String,
      required: [true, 'Farmer inquiry details are required']
    },
    farmerPhotographs: [{ type: String }],
    officerObservation: {
      type: String,
      default: ''
    },
    officerRecommendations: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['PENDING_REVIEW', 'IN_PROGRESS', 'RESOLVED'],
      default: 'PENDING_REVIEW',
      index: true
    },
    messages: [
      {
        sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        message: { type: String, required: true },
        sentAt: { type: Date, default: Date.now }
      }
    ]
  },
  {
    timestamps: true
  }
);

consultationSchema.index({ farmer: 1, status: 1 });
consultationSchema.index({ officer: 1, status: 1 });

module.exports = mongoose.model('Consultation', consultationSchema);
