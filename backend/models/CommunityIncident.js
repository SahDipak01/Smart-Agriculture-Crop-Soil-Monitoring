const mongoose = require('mongoose');

const INCIDENT_TYPES = [
  'PEST_OUTBREAK',
  'DROUGHT_WATER_STRESS',
  'SOIL_DEGRADATION',
  'EXTREME_WEATHER_DAMAGE',
  'FUNGAL_BLIGHT'
];

const SEVERITY_LEVELS = [
  'MODERATE',
  'SEVERE',
  'CRITICAL'
];

const communityIncidentSchema = new mongoose.Schema(
  {
    incidentType: {
      type: String,
      enum: INCIDENT_TYPES,
      required: [true, 'Incident type is required'],
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    affectedCrop: {
      type: String,
      trim: true,
      default: 'General'
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      index: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      index: true
    },
    approximateCoordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    severity: {
      type: String,
      enum: SEVERITY_LEVELS,
      default: 'MODERATE',
      index: true
    },
    verifiedByOfficer: {
      type: Boolean,
      default: true
    },
    officerAdvisory: {
      type: String,
      default: ''
    },
    affectedAreaHectares: {
      type: Number,
      default: 50
    },
    reportedCount: {
      type: Number,
      default: 1
    },
    provenance: {
      type: String,
      default: '🛡️ Officer Certified Agrometeorological Warning'
    }
  },
  {
    timestamps: true
  }
);

communityIncidentSchema.index({ district: 1, incidentType: 1 });

module.exports = mongoose.model('CommunityIncident', communityIncidentSchema);
module.exports.INCIDENT_TYPES = INCIDENT_TYPES;
module.exports.SEVERITY_LEVELS = SEVERITY_LEVELS;
