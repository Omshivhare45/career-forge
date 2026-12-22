const mongoose = require('mongoose');

const dailyMetricSchema = new mongoose.Schema({
  date: { type: String, required: true, unique: true, index: true },
  installs: { type: Number, default: 0 },
  totalInstallsCumulative: { type: Number, default: 0 },
  totalInstalls: { type: Number, default: 0 },
  dau: { type: Number, default: 0 },
  returningUsers: { type: Number, default: 0 },
  wau: { type: Number, default: 0 },
  mau: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('DailyMetric', dailyMetricSchema);
