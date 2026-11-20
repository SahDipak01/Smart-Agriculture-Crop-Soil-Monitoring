const mongoose = require('mongoose');

const PRODUCE_GRADES = [
  'GRADE_A_PREMIUM',
  'GRADE_B_FAIR',
  'GRADE_C_STANDARD'
];

const STORAGE_TYPES = [
  'FARM_GODOWN',
  'COLD_STORAGE',
  'OPEN_SILO',
  'DIRECT_MANDI_SALE',
  'OTHER'
];

const harvestBatchSchema = new mongoose.Schema(
  {
    batchIdentifier: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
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
      required: [true, 'Land plot reference is required'],
      index: true
    },
    cropCycle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropCycle',
      default: null,
      index: true
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Farmer reference is required'],
      index: true
    },
    commodity: {
      type: String,
      required: [true, 'Commodity / Crop name is required'],
      trim: true
    },
    variety: {
      type: String,
      trim: true,
      default: 'Standard'
    },
    harvestDate: {
      type: Date,
      required: [true, 'Harvest date is required'],
      default: Date.now,
      index: true
    },
    totalQuantityQuintals: {
      type: Number,
      required: [true, 'Harvest quantity in Quintals is required'],
      min: [0.1, 'Quantity must be positive']
    },
    produceGrade: {
      type: String,
      enum: PRODUCE_GRADES,
      default: 'GRADE_A_PREMIUM'
    },
    moisturePercentage: {
      type: Number,
      default: 12.0
    },
    storageType: {
      type: String,
      enum: STORAGE_TYPES,
      default: 'FARM_GODOWN'
    },
    qrCodeSlug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    soilHealthScoreAtHarvest: {
      type: Number,
      default: 85
    },
    fertilizerComplianceStatus: {
      type: String,
      enum: ['ICAR_STCR_COMPLIANT', 'ORGANIC_PRACTICE', 'STANDARD_CONVENTIONAL'],
      default: 'ICAR_STCR_COMPLIANT'
    },
    chemicalResidueStatus: {
      type: String,
      enum: ['WITHIN_FSSAI_MRL_LIMITS', 'NIL_DETECTED', 'NOT_TESTED'],
      default: 'WITHIN_FSSAI_MRL_LIMITS'
    },
    officerEndorsement: {
      endorsedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
      endorsedAt: { type: Date, default: null },
      officerNotes: { type: String, default: '' }
    },
    provenance: {
      type: String,
      default: '🛡️ Verifiable Produce Passport (ICAR Traceability Standard)'
    }
  },
  {
    timestamps: true
  }
);

harvestBatchSchema.index({ farm: 1, harvestDate: -1 });

module.exports = mongoose.model('HarvestBatch', harvestBatchSchema);
module.exports.PRODUCE_GRADES = PRODUCE_GRADES;
module.exports.STORAGE_TYPES = STORAGE_TYPES;
