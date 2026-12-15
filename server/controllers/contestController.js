const ContestEvent = require('../models/ContestEvent');
const { id, problems } = require('../shared/striver/contest.json');
const SheetAttempt = require('../models/SheetAttempt');
const publicUserId = require('../utils/publicUserId');

async function standings(event) {
  const results = await SheetAttempt.aggregate([
    { $match: {
      contest: id, status: 'solved', problem: { $in: problems },
      createdAt: { $gte: event.startsAt, $lt: event.endsAt }
    } },
    { $group: { _id: '$user', solved: { $addToSet: '$problem' } } }
  ]);
  const scores = new Map(results.map(row => [String(row._id), row.solved.length]));
  const rows = event.participants.map(user => ({
    publicId: publicUserId(user), solved: scores.get(String(user)) || 0
  })).sort((a, b) => b.solved - a.solved || a.publicId.localeCompare(b.publicId));
  let rank = 0;
  return rows.map((row, i) => {
    if (row.solved !== rows[i - 1]?.solved) rank = i + 1;
    return { ...row, rank };
  });
}

async function state(userId) {
  const [event] = await ContestEvent.aggregate([
    { $match: { _id: id } },
    { $project: { startsAt: 1, endsAt: 1, participants: { $ifNull: ['$participants', []] } } }
  ]);
  const registered = Boolean(event?.participants.some(user => String(user) === String(userId)));
  const finished = event?.endsAt && event.endsAt <= new Date();
  return {
    startsAt: event?.startsAt || null, endsAt: event?.endsAt || null,
    registered, publicId: publicUserId(userId), serverTime: Date.now(),
    leaderboard: registered && finished ? await standings(event) : null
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
