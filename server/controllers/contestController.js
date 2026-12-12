const ContestEvent = require('../models/ContestEvent');
const { id } = require('../shared/striver/contest.json');

async function state(userId) {
  const [event] = await ContestEvent.aggregate([
    { $match: { _id: id } },
    { $project: { startsAt: 1, endsAt: 1, registered: { $in: [userId, { $ifNull: ['$participants', []] }] } } }
  ]);
  return {
    startsAt: event?.startsAt || null, endsAt: event?.endsAt || null,
    registered: Boolean(event?.registered), serverTime: Date.now()
  };
}

exports.details = async (req, res, next) => {
  try { res.json(await state(req.user._id)); } catch (err) { next(err); }
};

exports.register = async (req, res, next) => {
  try {
    await ContestEvent.updateOne({ _id: id }, { $setOnInsert: { _id: id } }, { upsert: true });
    const result = await ContestEvent.updateOne({
      _id: id, $or: [{ endsAt: null }, { endsAt: { $gt: new Date() } }]
    }, { $addToSet: { participants: req.user._id } });
    if (!result.matchedCount) return res.status(409).json({ message: 'Registration has closed.' });
    res.json(await state(req.user._id));
  } catch (err) { next(err); }
};

exports.schedule = async (req, res, next) => {
  try {
    const { startsAt, minutes } = req.body;
    const start = new Date(startsAt);
    const end = new Date(start.getTime() + minutes * 60000);
    if (typeof startsAt !== 'string' || !Number.isInteger(minutes) || minutes < 1 ||
        !Number.isFinite(end.getTime()) || end <= new Date()) {
      return res.status(400).json({ message: 'Choose a start time and a positive duration that ends in the future.' });
    }
    await ContestEvent.updateOne({ _id: id }, { $set: { startsAt: start, endsAt: end } }, { upsert: true });
    res.json(await state(req.user._id));
  } catch (err) { next(err); }
};

exports.canSubmit = async userId => {
  const now = new Date();
  return ContestEvent.exists({ _id: id, participants: userId, startsAt: { $lte: now }, endsAt: { $gt: now } });
};
