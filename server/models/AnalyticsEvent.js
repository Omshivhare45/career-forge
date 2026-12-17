const mongoose = require('mongoose');

const analyticsEventSchema = new mongoose.Schema({
  eventType: {
    type: String,
    enum: ['install', 'session_start', 'heartbeat'],
    required: true,
    index: true
  },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  deviceId: { type: String, required: true, index: true },
  installationId: { type: String, index: true },
  sessionId: { type: String, index: true },
  date: { type: String, required: true, index: true },
  timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: false });

analyticsEventSchema.index({ userId: 1, date: 1 });
analyticsEventSchema.index({ timestamp: -1 });
analyticsEventSchema.index({ deviceId: 1, eventType: 1, timestamp: -1 });

module.exports = mongoose.model('AnalyticsEvent', analyticsEventSchema);
