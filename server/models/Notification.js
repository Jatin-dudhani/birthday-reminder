const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  contactId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Contact',
    required: true
  },
  type: {
    type: String,
    enum: ['today', 'advance'],
    required: true
  },
  method: {
    type: String,
    enum: ['email', 'sms', 'whatsapp'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed'],
    default: 'pending'
  },
  sentAt: {
    type: Date
  },
  scheduledFor: {
    type: Date,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  error: {
    type: String
  }
}, {
  timestamps: true
});

// Index for efficient querying
notificationSchema.index({ userId: 1, scheduledFor: 1, status: 1 });
notificationSchema.index({ contactId: 1, type: 1, scheduledFor: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
