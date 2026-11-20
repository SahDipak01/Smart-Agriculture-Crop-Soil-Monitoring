const mongoose = require('mongoose');

const REQUEST_TYPES = [
  'SOIL_SAMPLE_COLLECTION',
  'PEST_DISEASE_DIAGNOSIS',
  'DISASTER_CROP_DAMAGE_SURVEY',
  'WATER_STRESS_AUDIT',
  'GOVT_SCHEME_ASSISTANCE'
];

const REQUEST_STATUS = [
  'SUBMITTED',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'REJECTED'
];

const REQUEST_PRIORITIES = [
  'NORMAL',
  'HIGH',
  'CRITICAL_DISASTER'
];

const serviceRequestSchema = new mongoose.Schema(
  {
    ticketNumber: {
      type: String,
      unique: true,
      required: true,
      trim: true,
      index: true
    },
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
      default: null
    },
    assignedOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    requestType: {
      type: String,
      enum: REQUEST_TYPES,
      required: [true, 'Request type is required'],
      index: true
    },
    title: {
      type: String,
      required: [true, 'Request title is required'],
      trim: true
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    preferredVisitDate: {
      type: Date,
      default: () => new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
    },
    status: {
      type: String,
      enum: REQUEST_STATUS,
      default: 'SUBMITTED',
      index: true
    },
    priority: {
      type: String,
      enum: REQUEST_PRIORITIES,
      default: 'NORMAL',
      index: true
    },
    officerNotes: {
      type: String,
      trim: true,
      default: ''
    },
    resolutionDate: {
      type: Date,
      default: null
    },
    provenance: {
      type: String,
      default: '🏛️ Official Extension Dispatch (State Department of Agriculture)'
    }
  },
  {
    timestamps: true
  }
);

serviceRequestSchema.index({ farmer: 1, status: 1 });
serviceRequestSchema.index({ assignedOfficer: 1, status: 1 });

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
module.exports.REQUEST_TYPES = REQUEST_TYPES;
module.exports.REQUEST_STATUS = REQUEST_STATUS;
module.exports.REQUEST_PRIORITIES = REQUEST_PRIORITIES;
