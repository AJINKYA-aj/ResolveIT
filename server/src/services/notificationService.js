const Notification = require('../models/Notification');
const User = require('../models/User');

exports.notify = async (recipientIds, { title, message, complaint }, session) => {
  const ids = [...new Set(recipientIds.filter(Boolean).map(String))];
  if (!ids.length) return [];
  return Notification.insertMany(ids.map((recipient) => ({ recipient, title, message, complaint })), { session });
};
exports.notifyAdmins = async (payload, session, excludeId) => {
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id').lean();
  return exports.notify(admins.map((a) => a._id).filter((id) => String(id) !== String(excludeId)), payload, session);
};
