const mongoose = require('mongoose');

const EXPENSE_CATEGORIES = [
  'SEEDS',
  'FERTILIZER',
  'IRRIGATION_ELECTRICITY',
  'LABOR',
  'TRACTOR_MACHINERY',
  'PESTICIDE',
  'TRANSPORT',
  'PACKAGING',
  'OTHER'
];

const PAYMENT_MODES = [
  'CASH',
  'UPI',
  'BANK_TRANSFER',
  'KCC_CREDIT',
  'OTHER'
];

const farmExpenseSchema = new mongoose.Schema(
  {
    farm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farm',
      required: [true, 'Farm reference is required'],
      index: true
    },
    plot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LandPlot',
      default: null,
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
    expenseCategory: {
      type: String,
      enum: EXPENSE_CATEGORIES,
      required: [true, 'Expense category is required'],
      index: true
    },
    amountInr: {
      type: Number,
      required: [true, 'Expense amount in INR is required'],
      min: [0, 'Amount must be positive']
    },
    expenseDate: {
      type: Date,
      default: Date.now,
      index: true
    },
    paymentMode: {
      type: String,
      enum: PAYMENT_MODES,
      default: 'CASH'
    },
    description: {
      type: String,
      trim: true,
      default: ''
    },
    quantity: {
      type: Number,
      default: null
    },
    quantityUnit: {
      type: String,
      trim: true,
      default: ''
    },
    vendorOrLaborName: {
      type: String,
      trim: true,
      default: ''
    },
    invoiceReceiptUrl: {
      type: String,
      trim: true,
      default: ''
    },
    provenance: {
      type: String,
      default: '📝 Farmer Reported'
    }
  },
  {
    timestamps: true
  }
);

farmExpenseSchema.index({ farm: 1, expenseDate: -1 });
farmExpenseSchema.index({ farmer: 1, expenseCategory: 1 });

module.exports = mongoose.model('FarmExpense', farmExpenseSchema);
module.exports.EXPENSE_CATEGORIES = EXPENSE_CATEGORIES;
module.exports.PAYMENT_MODES = PAYMENT_MODES;
