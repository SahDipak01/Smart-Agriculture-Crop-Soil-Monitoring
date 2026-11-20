const mongoose = require('mongoose');

const fertilizerRecordSchema = new mongoose.Schema(
  {
    cropCycle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CropCycle',
      index: true
    },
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
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required'],
      index: true
    },
    fertilizerCategory: {
      type: String,
      enum: ['CHEMICAL', 'ORGANIC_COMPOST', 'BIO_FERTILIZER', 'MICRONUTRIENT_SPRAY'],
      required: true,
      default: 'CHEMICAL'
    },
    fertilizerName: {
      type: String,
      required: [true, 'Fertilizer name is required'],
      trim: true
    },
    npkRatio: {
      nPercent: { type: Number, default: 0, min: 0, max: 100 },
      pPercent: { type: Number, default: 0, min: 0, max: 100 },
      kPercent: { type: Number, default: 0, min: 0, max: 100 }
    },
    quantityApplied: {
      type: Number,
      required: [true, 'Applied quantity is required'],
      min: [0.01, 'Quantity must be positive']
    },
    quantityUnit: {
      type: String,
      enum: ['KG', 'QUINTAL', 'LITERS'],
      default: 'KG'
    },
    applicationMethod: {
      type: String,
      enum: ['BROADCASTING', 'BAND_PLACEMENT', 'FERTIGATION', 'FOLIAR_SPRAY', 'BASAL_APPLICATION'],
      default: 'BROADCASTING'
    },
    calculatedNutrientSupplied: {
      n_kg: { type: Number, default: 0 },
      p_kg: { type: Number, default: 0 },
      k_kg: { type: Number, default: 0 }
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

// Pre-save calculation of pure nutrients supplied
fertilizerRecordSchema.pre('save', function (next) {
  let multiplier = 1;
  if (this.quantityUnit === 'QUINTAL') {
    multiplier = 100;
  }
  const totalWeightKg = this.quantityApplied * multiplier;
  this.calculatedNutrientSupplied = {
    n_kg: parseFloat(((totalWeightKg * (this.npkRatio.nPercent || 0)) / 100).toFixed(2)),
    p_kg: parseFloat(((totalWeightKg * (this.npkRatio.pPercent || 0)) / 100).toFixed(2)),
    k_kg: parseFloat(((totalWeightKg * (this.npkRatio.kPercent || 0)) / 100).toFixed(2))
  };
  next();
});

fertilizerRecordSchema.index({ plot: 1, applicationDate: -1 });

module.exports = mongoose.model('FertilizerRecord', fertilizerRecordSchema);
