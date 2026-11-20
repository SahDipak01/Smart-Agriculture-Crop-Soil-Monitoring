const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipient reference is required'],
      index: true
    },
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true
    },
    message: {
      type: String,
      required: [true, 'Notification message is required']
    },
    type: {
      type: String,
      enum: [
        'IRRIGATION_REMINDER',
        'SOIL_ALERT',
        'NUTRIENT_DEFICIT',
        'OFFICER_REVIEW',
        'WEATHER_WARNING',
        'SYSTEM_ANNOUNCEMENT'
      ],
      default: 'SYSTEM_ANNOUNCEMENT',
      index: true
    },
    priority: {
      type: String,
      enum: ['INFO', 'WARNING', 'URGENT'],
      default: 'INFO'
    },
    actionUrl: {
      type: String,
      default: ''
    },
    relatedEntity: {
      entityType: { type: String, default: '' },
      entityId: { type: mongoose.Schema.Types.ObjectId }
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    },
    readAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Notification', notificationSchema);
