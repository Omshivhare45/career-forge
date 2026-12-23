const AudienceBrowser = require('../models/AudienceBrowser');
const User = require('../models/User');
const Feedback = require('../models/Feedback');

// @desc    Get all users (admin)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').populate('activeDomain');
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user role (admin)
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user (admin)
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get assigned students (mentor)
exports.getAssignedStudents = async (req, res) => {
  try {
    const mentor = await User.findById(req.user._id);
    const students = await User.find({ assignedMentor: req.user._id })
      .select('-password')
      .populate('activeDomain');
    res.json({ success: true, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send feedback (mentor)
exports.sendFeedback = async (req, res) => {
  try {
    const { studentId, message, type } = req.body;
    const feedback = await Feedback.create({
      mentorId: req.user._id,
      studentId,
      message,
      type: type || 'feedback'
    });
    res.status(201).json({ success: true, data: feedback });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get feedback for student
exports.getMyFeedback = async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ studentId: req.user._id })
      .populate('mentorId', 'fullName email')
      .sort('-createdAt');
    res.json({ success: true, data: feedbacks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Admin dashboard stats
exports.getAdminStats = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const [totalUsers, guestVisitors, videoViewers, registrationsToday] = await Promise.all([
      User.countDocuments(),
      AudienceBrowser.countDocuments({
        guest: true,
        isBot: { $ne: true },
        userAgent: { $not: /bot|crawler|spider|slurp|headless|lighthouse|preview/i }
      }),
      AudienceBrowser.countDocuments({
        viewer: true,
        isBot: { $ne: true },
        userAgent: { $not: /bot|crawler|spider|slurp|headless|lighthouse|preview/i }
      }),
      User.countDocuments({ createdAt: { $gte: startOfDay, $lt: new Date(startOfDay.getTime() + 86400000) } }),
    ]);
    res.json({ success: true, data: { totalUsers, guestVisitors, videoViewers, registrationsToday } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user progress/XP/profile (admin)
exports.updateUserProgress = async (req, res) => {
  try {
    const { xp, overallProgress, currentPhase, profile } = req.body;
    const user = await User.findById(req.params.id).populate('activeDomain');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (profile !== undefined) {
      user.profile = { ...user.profile.toObject(), ...profile };
    }

    // Safely update domainsProgress
    const getProgressKey = (slug) => {
      if (!slug) return 'dsa';
      const lowercaseSlug = slug.toLowerCase();
      if (lowercaseSlug === 'web-development' || lowercaseSlug === 'webdev') return 'webdev';
      if (lowercaseSlug === 'open-source' || lowercaseSlug === 'opensource') return 'opensource';
      if (lowercaseSlug === 'devops') return 'devops';
      if (lowercaseSlug === 'dsa') return 'dsa';
      if (lowercaseSlug.includes('web') || lowercaseSlug.includes('ui-ux')) return 'webdev';
      if (lowercaseSlug.includes('open') || lowercaseSlug.includes('git')) return 'opensource';
      if (lowercaseSlug.includes('dsa') || lowercaseSlug.includes('data')) return 'dsa';
      return 'devops';
    };

    const key = getProgressKey(user.activeDomain?.slug);
    if (!user.domainsProgress) user.domainsProgress = {};
    if (!user.domainsProgress[key]) {
      user.domainsProgress[key] = {
        xp: 0,
        currentPhase: 0,
        overallProgress: 0,
        completedTopics: [],
        startedTopics: [],
        testResults: [],
        codeSubmissions: []
      };
    }

    if (xp !== undefined) user.domainsProgress[key].xp = xp;
    if (overallProgress !== undefined) user.domainsProgress[key].overallProgress = overallProgress;
    if (currentPhase !== undefined) user.domainsProgress[key].currentPhase = currentPhase;

    user.markModified(`domainsProgress.${key}`);

    await user.save();
    
    const updatedUser = await User.findById(user._id).select('-password').populate('activeDomain');
    res.json({ success: true, data: updatedUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAnalytics = async (req, res) => {
  const range = req.query.range || '30d';
  if (!['7d', '30d', '90d', 'all'].includes(range)) {
    return res.status(400).json({ success: false, message: 'Invalid analytics range' });
  }
  const today = new Date().toISOString().slice(0, 10);
  const start = new Date(today);
  if (range !== 'all') start.setUTCDate(start.getUTCDate() - parseInt(range, 10) + 1);
  const first = range === 'all' ? '' : start.toISOString().slice(0, 10);
  try {
    const dates = { $gte: first, $lte: today };
    const [activity, registrations] = await Promise.all([
      User.aggregate([
        { $project: { activityLog: 1 } },
        { $unwind: '$activityLog' },
        { $match: { 'activityLog.date': { ...dates, $regex: /^\d{4}-\d{2}-\d{2}$/ } } },
        { $group: { _id: { day: '$activityLog.date', user: '$_id' }, minutes: { $sum: '$activityLog.minutes' } } },
        { $group: { _id: '$_id.day', activeUsers: { $sum: 1 }, minutes: { $sum: '$minutes' } } }
      ]),
      User.aggregate([
        { $match: { createdAt: { ...(first && { $gte: start }), $lte: new Date() } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, registrations: { $sum: 1 } } }
      ])
    ]);
    const byDay = new Map();
    for (const { _id, ...values } of [...activity, ...registrations]) {
      byDay.set(_id, { ...byDay.get(_id), ...values });
    }
    const history = [];
    const firstDay = first || [...byDay.keys()].sort()[0];
    for (const day = new Date(firstDay); day <= new Date(today); day.setUTCDate(day.getUTCDate() + 1)) {
      const date = day.toISOString().slice(0, 10);
      history.push({ date, registrations: 0, activeUsers: 0, minutes: 0, ...byDay.get(date) });
    }
    res.json({ success: true, data: { history } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
