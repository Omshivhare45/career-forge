const mongoose = require('mongoose');

module.exports = mongoose.model('ContestEvent', new mongoose.Schema({
  _id: String,
  startsAt: Date,
  endsAt: Date,
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}));
