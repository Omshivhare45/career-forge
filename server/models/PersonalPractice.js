const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: String,
  uuid: String,
  version: String,
  setId: String,
  revision: Number,
  mode: String,
  started: Number,
  deadline: Number,
  finished: Number,
  active: Boolean,
  answers: [Number],
  answeredAt: [Number],
  review: [Number],
  cursor: Number,
  correct: Number,
  attempted: Number,
  syncedAt: Date,
});
schema.index({ user: 1, uuid: 1 }, { unique: true });
schema.index({ user: 1, syncedAt: -1 });
module.exports = mongoose.model('PersonalPractice', schema);
