const mongoose = require('mongoose');

const agriculturalOfficerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      trim: true
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      default: 'Department of Agriculture & Farmers Welfare'
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      default: 'Agricultural Extension Officer'
    },
    specialization: {
      type: String,
      enum: ['AGRONOMY', 'SOIL_SCIENCE', 'PLANT_PATHOLOGY', 'HORTICULTURE', 'ENTOMOLOGY'],
      default: 'AGRONOMY'
    },
    assignedDistrict: {
      type: String,
      required: [true, 'Assigned District is required'],
      index: true
    },
    assignedFarms: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Farm'
      }
    ],
    qualification: {
      type: String,
      required: [true, 'Highest Agricultural Qualification is required']
    },
    approvalStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
      index: true
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvalDate: {
      type: Date
    },
    rejectionReason: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('AgriculturalOfficer', agriculturalOfficerSchema);
