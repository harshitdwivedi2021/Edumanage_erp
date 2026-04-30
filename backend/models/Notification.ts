import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: String,
  type: {
    type: String,
    enum: ['visitor_alert', 'gate_pass', 'announcement', 'fee_reminder', 'System Alert'],
    required: true
  },
  message: String,
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  link: String,
  instituteId: String
});

export const NotificationModel = mongoose.model('Notification', notificationSchema);
