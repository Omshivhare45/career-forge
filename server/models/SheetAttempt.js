const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  contest: String,
  problem: { type: String, required: true, maxlength: 200 },
  language: { type: String, required: true, maxlength: 40 },
  code: { type: String, required: true, maxlength: 100000 },
  status: { type: String, enum: ['solved', 'attempted'], default: 'attempted' },
  day: { type: String, required: true }
}, { timestamps: true });

schema.index({ user: 1, day: 1 });
module.exports = mongoose.model('SheetAttempt', schema);
