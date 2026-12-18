const mongoose = require('mongoose');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { send } = require('../utils/ApiResponse');
const svc = require('../services/complaintService');
const { overview } = require('../services/reportService');
const { parsePage, meta } = require('../utils/pagination');

exports.dashboard = asyncHandler(async (_req, res) => send(res, { data: await overview() }));
exports.listComplaints = asyncHandler(async (req, res) => send(res, { data: await svc.list(req.query, { admin: true }) }));

const act = (fn) => asyncHandler(async (req, res) => {
  const complaint = await svc.getAccessible(req.params.id, req.user);
  const updated = await fn(complaint, req);
  await updated.populate(svc.POPULATE);
  send(res, { message: 'Complaint updated', data: { complaint: updated } });
});
exports.changeStatus = act((c, req) => svc.changeStatus(c, req.body.status, req.user, req.body.remarks));
exports.changePriority = act((c, req) => svc.changePriority(c, req.body.priority, req.user, req.body.remarks));
exports.assign = act((c, req) => svc.assign(c, req.body.assignedTo, req.user, req.body.remarks));

exports.staff = asyncHandler(async (_req, res) => {
  send(res, { data: { staff: await User.find({ role: 'admin', isActive: true }).select('name email').sort('name').lean() } });
});

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
exports.listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePage(req.query);
  const f = {};
  if (['user', 'admin'].includes(req.query.role)) f.role = req.query.role;
  if (req.query.isActive === 'true' || req.query.isActive === 'false') f.isActive = req.query.isActive === 'true';
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const re = new RegExp(esc(req.query.search.trim().slice(0, 100)), 'i');
    f.$or = [{ name: re }, { email: re }];
  }
  const [items, total] = await Promise.all([User.find(f).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), User.countDocuments(f)]);
  const counts = await Complaint.aggregate([{ $match: { submittedBy: { $in: items.map((u) => u._id) } } }, { $group: { _id: '$submittedBy', n: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  send(res, { data: { items: items.map((u) => ({ ...u, password: undefined, complaintCount: map[String(u._id)] || 0 })), pagination: meta(page, limit, total) } });
});

exports.getUser = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, 'Invalid user id');
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  const complaints = await Complaint.find({ submittedBy: user._id }).populate(svc.POPULATE).sort({ createdAt: -1 }).limit(100).lean();
  send(res, { data: { user, complaints } });
});

async function guardAdminChange(target, actor) {
  if (String(target._id) === String(actor._id)) throw new ApiError(400, 'You cannot change your own account status or role');
  if (target.role === 'admin' && target.isActive) {
    const others = await User.countDocuments({ role: 'admin', isActive: true, _id: { $ne: target._id } });
    if (others === 0) throw new ApiError(400, 'At least one active administrator must remain');
  }
}
const loadTarget = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid user id');
  const u = await User.findById(id);
  if (!u) throw new ApiError(404, 'User not found');
  return u;
};

exports.setUserStatus = asyncHandler(async (req, res) => {
  const target = await loadTarget(req.params.id);
  if (!req.body.isActive) await guardAdminChange(target, req.user);
  target.isActive = req.body.isActive;
  await target.save();
  send(res, { message: target.isActive ? 'User activated' : 'User deactivated', data: { user: target } });
});

exports.setUserRole = asyncHandler(async (req, res) => {
  const target = await loadTarget(req.params.id);
  if (req.body.role === target.role) throw new ApiError(400, `User is already ${target.role}`);
  if (req.body.role === 'user') await guardAdminChange(target, req.user);
  else if (String(target._id) === String(req.user._id)) throw new ApiError(400, 'You cannot change your own role');
  target.role = req.body.role;
  await target.save();
  send(res, { message: 'Role updated', data: { user: target } });
});
