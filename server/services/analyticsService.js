const AppInstallation = require('../models/AppInstallation');
const DeviceSession = require('../models/DeviceSession');
const AnalyticsEvent = require('../models/AnalyticsEvent');
const DailyMetric = require('../models/DailyMetric');
const PlatformAnalytics = require('../models/PlatformAnalytics');
const VersionAnalytics = require('../models/VersionAnalytics');
const User = require('../models/User');

const IST_TIME_ZONE = 'Asia/Kolkata';

const istDateKey = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);

const startOfIstDay = (date = new Date()) =>
  new Date(`${istDateKey(date)}T00:00:00+05:30`);

const addDays = (date, days) => new Date(date.getTime() + days * 86400000);

const identityKey = (userId, deviceId) =>
  userId ? `user:${String(userId)}` : `device:${String(deviceId || '')}`;

const getInstallIdentity = (record) =>
  record.userId ? `user:${String(record.userId)}` : `device:${String(record.deviceId || record.installationId || record._id)}`;

const getActiveIdentitySet = async (start, end = new Date()) => {
  const identities = new Set();

  const events = await AnalyticsEvent.find({
    eventType: { $in: ['session_start', 'heartbeat'] },
    timestamp: { $gte: start, $lte: end }
  }).select('userId deviceId').lean();
  events.forEach(e => identities.add(identityKey(e.userId, e.deviceId)));

  const sessions = await DeviceSession.find({
    $or: [{ lastSeen: { $gte: start, $lte: end } }, { startTime: { $gte: start, $lte: end } }]
  }).select('userId installationId').lean();
  sessions.forEach(s => identities.add(identityKey(s.userId, s.installationId)));

  const users = await User.find({
    $or: [
      { lastActiveAt: { $gte: start, $lte: end } },
      { lastActiveDate: { $gte: start, $lte: end } }
    ]
  }).select('_id').lean();
  users.forEach(u => identities.add(`user:${String(u._id)}`));

  const installations = await AppInstallation.find({
    $or: [
      { lastActiveAt: { $gte: start, $lte: end } },
      { lastActiveDate: { $gte: start, $lte: end } }
    ]
  }).select('userId deviceId installationId').lean();
  installations.forEach(i => identities.add(identityKey(i.userId, i.deviceId || i.installationId)));

  return identities;
};

const getInstallMap = async () => {
  const installations = await AppInstallation.find()
    .select('installationId deviceId userId installationDate installedAt firstLaunchDate')
    .lean();
  const map = new Map();
  installations.forEach(i => {
    const key = i.userId ? `user:${String(i.userId)}` : `device:${String(i.deviceId || i.installationId)}`;
    const installedAt = i.installedAt || i.installationDate || i.firstLaunchDate || i.createdAt;
    if (installedAt && (!map.has(key) || new Date(installedAt) < map.get(key))) {
      map.set(key, new Date(installedAt));
    }
  });
  return map;
};

const getInstallCount = (start, end) =>
  AppInstallation.countDocuments({
    $or: [
      { installedAt: { $gte: start, ...(end ? { $lt: end } : {}) } },
      { installationDate: { $gte: start, ...(end ? { $lt: end } : {}) } }
    ]
  });

const getDashboardStats = async () => {
  const now = new Date();
  const todayStart = startOfIstDay(now);
  const istWeekday = new Intl.DateTimeFormat('en-US', {
    timeZone: IST_TIME_ZONE,
    weekday: 'short'
  }).format(now);
  const weekdayOffsets = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const weekStart = addDays(todayStart, -(weekdayOffsets[istWeekday] || 0));
  const monthStart = new Date(`${istDateKey(now).slice(0, 7)}-01T00:00:00+05:30`);
  const wauStart = addDays(todayStart, -7);
  const mauStart = addDays(todayStart, -30);
  const onlineSince = new Date(now.getTime() - 3 * 60 * 1000);
  const activeDevices = await AppInstallation.countDocuments({
    $or: [
      { lastActiveAt: { $gte: onlineSince } },
      { lastActiveDate: { $gte: onlineSince } }
    ]
  });

  const [dauSet, wauSet, mauSet] = await Promise.all([
    getActiveIdentitySet(todayStart, now),
    getActiveIdentitySet(wauStart, now),
    getActiveIdentitySet(mauStart, now)
  ]);

  const totalInstalls = await AppInstallation.countDocuments();
  const installsToday = await getInstallCount(todayStart, now);
  const installsThisWeek = await getInstallCount(todayStart.getTime() === weekStart.getTime() ? weekStart : weekStart, now);
  const installsThisMonth = await getInstallCount(monthStart, now);

  const installMap = await getInstallMap();
  const returningSet = new Set();
  for (const key of dauSet) {
    if (!key) continue;
    if (key.startsWith('device:')) {
      const deviceId = key.slice(7);
      const record = await AppInstallation.findOne({ $or: [{ deviceId }, { installationId: deviceId }] })
        .select('installedAt installationDate').lean();
      const installedAt = record?.installedAt || record?.installationDate;
      if (installedAt && new Date(installedAt) < todayStart) returningSet.add(key);
    } else {
      const installedAt = installMap.get(key);
      if (installedAt && installedAt < todayStart) returningSet.add(key);
    }
  }

  const sessionStats = await DeviceSession.aggregate([
    { $match: { duration: { $gt: 0 } } },
    { $group: { _id: null, avgDuration: { $avg: '$duration' }, totalSessions: { $sum: 1 } } }
  ]);

  return {
    totalInstalls,
    currentOnline: activeDevices > 0
      ? await getActiveIdentitySet(onlineSince, now).then(set => set.size)
      : 0,
    activeDevices,
    installsToday,
    installsThisWeek,
    installsThisMonth,
    newInstallsToday: installsToday,
    newInstallsThisWeek: installsThisWeek,
    newInstallsThisMonth: installsThisMonth,
    dau: dauSet.size,
    wau: wauSet.size,
    mau: mauSet.size,
    returningUsers: returningSet.size,
    avgSessionDuration: sessionStats[0] ? Math.round(sessionStats[0].avgDuration) : 0,
    totalSessions: sessionStats[0]?.totalSessions || 0
  };
};

const getHistoricalCharts = async (range = '30d') => {
  const now = new Date();
  const today = istDateKey(now);
  const rangeDays = range === 'all' ? 3650 : ({ '7d': 7, '30d': 30, '90d': 90 }[range] || 30);
  let start;
  if (range === 'all') {
    const earliestMetric = await DailyMetric.find().sort({ date: 1 }).limit(1).lean();
    const earliestInstall = await AppInstallation.find().sort({ installedAt: 1, installationDate: 1 }).limit(1).lean();
    const earliestDate = earliestMetric[0]?.date ||
      (earliestInstall[0]?.installedAt || earliestInstall[0]?.installationDate
        ? istDateKey(earliestInstall[0].installedAt || earliestInstall[0].installationDate)
        : today);
    start = earliestDate;
  } else {
    start = istDateKey(addDays(startOfIstDay(now), -(rangeDays - 1)));
  }
  const rows = await DailyMetric.find({
    date: { $gte: start || '1970-01-01', $lte: today }
  }).sort({ date: 1 }).lean();

  const byDate = new Map(rows.map(row => [row.date, row]));
  const history = [];
  const startDate = start ? new Date(`${start}T00:00:00+05:30`) : startOfIstDay(now);
  const endDate = startOfIstDay(now);
  let cumulative = 0;
  const beforeRows = await DailyMetric.find({ date: { $lt: start } }).sort({ date: -1 }).limit(1).lean();
  if (beforeRows[0]?.totalInstallsCumulative != null) cumulative = beforeRows[0].totalInstallsCumulative;

  for (let cursor = startDate; cursor <= endDate; cursor = addDays(cursor, 1)) {
    const date = istDateKey(cursor);
    const existing = byDate.get(date);
    cumulative = existing?.totalInstallsCumulative ?? cumulative + (existing?.installs || 0);
    history.push({
      date,
      installs: existing?.installs || 0,
      totalInstalls: cumulative,
      dau: existing?.dau || 0,
      returningUsers: existing?.returningUsers || 0
    });
  }

  return {
    dailyActiveTrend: history,
    history,
    peakUsageHours: [],
    platformDistribution: [],
    newVsReturning: history.map(row => ({
      date: row.date,
      newUsers: row.installs,
      returningUsers: row.returningUsers
    }))
  };
};

const backfillAnalytics = async () => {
  const users = await User.find().select('_id createdAt lastActiveAt lastActiveDate').lean();
  for (const user of users) {
    const installedAt = user.installedAt || user.createdAt;
    const installationId = `user:${String(user._id)}`;
    await AppInstallation.findOneAndUpdate(
      { $or: [{ userId: user._id }, { installationId }] },
      {
        $set: {
          installationId,
          deviceId: installationId,
          userId: user._id,
          installationDate: installedAt,
          installedAt,
          lastActiveDate: user.lastActiveAt || user.lastActiveDate || installedAt,
          lastActiveAt: user.lastActiveAt || user.lastActiveDate || installedAt
        }
      },
      { upsert: true, new: true }
    );
  }

  const sessions = await DeviceSession.find()
    .select('userId installationId startTime lastSeen').lean();
  for (const session of sessions) {
    const timestamp = session.lastSeen || session.startTime;
    if (!timestamp) continue;
    await AnalyticsEvent.updateOne(
      { eventType: 'session_start', sessionId: session._id?.toString() || `${session.installationId}:${timestamp}` },
      {
        $setOnInsert: {
          eventType: 'session_start',
          userId: session.userId,
          deviceId: session.installationId || `device:${session._id}`,
          installationId: session.installationId,
          date: istDateKey(timestamp),
          timestamp: session.startTime || timestamp
        }
      },
      { upsert: true }
    );
  }

  const installs = await AppInstallation.find()
    .select('installationId deviceId userId installedAt installationDate').lean();
  for (const install of installs) {
    const timestamp = install.installedAt || install.installationDate;
    if (!timestamp) continue;
    await AnalyticsEvent.updateOne(
      { eventType: 'install', deviceId: install.deviceId || install.installationId },
      {
        $setOnInsert: {
          eventType: 'install',
          userId: install.userId,
          deviceId: install.deviceId || install.installationId,
          installationId: install.installationId,
          date: istDateKey(timestamp),
          timestamp
        }
      },
      { upsert: true }
    );
  }

  const earliestCandidates = await AppInstallation.find().sort({ installedAt: 1 }).limit(1).lean();
  let earliest = earliestCandidates[0]?.installedAt || earliestCandidates[0]?.installationDate;
  if (!earliest) earliest = new Date();
  const firstDay = startOfIstDay(earliest);
  const today = startOfIstDay(new Date());

  for (let cursor = firstDay; cursor <= today; cursor = addDays(cursor, 1)) {
    const date = istDateKey(cursor);
    const next = addDays(cursor, 1);
    const active = await getActiveIdentitySet(cursor, addDays(cursor, 1));
    const installMap = await getInstallMap();
    let installsToday = 0;
    for (const [, installedAt] of installMap) {
      if (installedAt >= cursor && installedAt < next) installsToday += 1;
    }
    let cumulative = 0;
    for (const [, installedAt] of installMap) {
      if (installedAt < next) cumulative += 1;
    }
    let returningUsers = 0;
    for (const identity of active) {
      const installedAt = installMap.get(identity) ||
        (identity.startsWith('device:')
          ? installMap.get(identity)
          : null);
      if (installedAt && installedAt < cursor) returningUsers += 1;
    }
    await DailyMetric.findOneAndUpdate(
      { date },
      {
        $set: {
          date,
          installs: installsToday,
          totalInstallsCumulative: cumulative,
          totalInstalls: cumulative,
          dau: active.size,
          returningUsers,
          lastUpdated: new Date()
        }
      },
      { upsert: true, new: true }
    );
  }
  return { success: true };
};

const getVersionDistribution = async () => {
  const totalInstalls = await AppInstallation.countDocuments();
  const latest = await VersionAnalytics.findOne({ isLatest: true }).lean();
  const rows = await AppInstallation.aggregate([
    { $group: { _id: '$appVersion', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  return {
    latestVersion: latest?.appVersion || '1.0.0',
    latestAdoptionRate: totalInstalls ? 100 : 0,
    alertOutdated: false,
    versions: rows.map(row => ({
      version: row._id || 'Unknown',
      count: row.count,
      percentage: totalInstalls ? Math.round(row.count / totalInstalls * 100) : 0,
      isLatest: row._id === (latest?.appVersion || '1.0.0')
    }))
  };
};

module.exports = {
  getDashboardStats,
  getHistoricalCharts,
  getVersionDistribution,
  backfillAnalytics,
  updateDailySnapshot: async () => {},
  istDateKey
};
