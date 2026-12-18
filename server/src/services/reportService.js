const Complaint = require('../models/Complaint');
const { STATUSES, PRIORITIES, STATUS_GROUPS } = require('../utils/constants');

const monthKey = (d) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;

exports.overview = async () => {
  const start = new Date();
  start.setUTCDate(1); start.setUTCHours(0, 0, 0, 0); start.setUTCMonth(start.getUTCMonth() - 11);
  const monthly = (field) => [
    { $match: { [field]: { $gte: start } } },
    { $group: { _id: { y: { $year: `$${field}` }, m: { $month: `$${field}` } }, count: { $sum: 1 } } },
  ];
  const [status, priority, category, submitted, resolved, avg, critical] = await Promise.all([
    Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Complaint.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $lookup: { from: 'categories', localField: '_id', foreignField: '_id', as: 'cat' } },
      { $project: { _id: 0, name: { $ifNull: [{ $arrayElemAt: ['$cat.name', 0] }, 'Unknown'] }, count: 1 } },
      { $sort: { count: -1 } },
    ]),
    Complaint.aggregate(monthly('createdAt')),
    Complaint.aggregate(monthly('resolvedAt')),
    Complaint.aggregate([
      { $match: { resolvedAt: { $exists: true, $ne: null } } },
      { $group: { _id: null, avgMs: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } }, n: { $sum: 1 } } },
    ]),
    Complaint.countDocuments({ priority: 'Critical', status: { $nin: STATUS_GROUPS.resolved } }),
  ]);

  const countOf = (rows, key) => (rows.find((r) => r._id === key) || { count: 0 }).count;
  const byStatus = STATUSES.map((name) => ({ name, count: countOf(status, name) }));
  const byPriority = PRIORITIES.map((name) => ({ name, count: countOf(priority, name) }));
  const sum = (names) => names.reduce((a, n) => a + countOf(status, n), 0);

  const toMap = (rows) => Object.fromEntries(rows.map((r) => [`${r._id.y}-${String(r._id.m).padStart(2, '0')}`, r.count]));
  const sMap = toMap(submitted); const rMap = toMap(resolved);
  const trends = [];
  const cursor = new Date(start);
  for (let i = 0; i < 12; i += 1) {
    const key = monthKey(cursor);
    trends.push({ month: key, label: cursor.toLocaleString('en', { month: 'short', year: '2-digit', timeZone: 'UTC' }), submitted: sMap[key] || 0, resolved: rMap[key] || 0 });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return {
    totals: {
      total: byStatus.reduce((a, s) => a + s.count, 0),
      pending: sum(STATUS_GROUPS.pending),
      inProgress: sum(STATUS_GROUPS.active),
      resolved: sum(STATUS_GROUPS.resolved),
      critical,
      avgResolutionHours: avg[0] ? Math.round((avg[0].avgMs / 36e5) * 10) / 10 : null,
    },
    byStatus, byPriority, byCategory: category, trends,
  };
};

exports.userSummary = async (userId) => {
  const rows = await Complaint.aggregate([{ $match: { submittedBy: userId } }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
  const c = (names) => rows.filter((r) => names.includes(r._id)).reduce((a, r) => a + r.count, 0);
  return {
    total: rows.reduce((a, r) => a + r.count, 0),
    submitted: c(['Submitted', 'Under Review']),
    inProgress: c(STATUS_GROUPS.active),
    resolved: c(STATUS_GROUPS.resolved),
  };
};
