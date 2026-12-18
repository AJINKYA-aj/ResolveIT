const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const Category = require('../models/Category');
const Comment = require('../models/Comment');
const User = require('../models/User');
const ComplaintHistory = require('../models/ComplaintHistory');
const ApiError = require('../utils/ApiError');
const withTransaction = require('../utils/withTransaction');
const generateComplaintId = require('../utils/generateComplaintId');
const history = require('./historyService');
const { notify, notifyAdmins } = require('./notificationService');
const { parsePage, meta } = require('../utils/pagination');
const { STATUSES, PRIORITIES, PRIORITY_RANK, TRANSITIONS, STATUS_GROUPS } = require('../utils/constants');

const POPULATE = [
  { path: 'category', select: 'name isActive' },
  { path: 'submittedBy', select: 'name email phone' },
  { path: 'assignedTo', select: 'name email' },
];
exports.POPULATE = POPULATE;

/** Loads a complaint by Mongo _id or human complaintId. Non-owners get 404 (no existence leak). */
exports.getAccessible = async (idParam, user) => {
  const q = mongoose.isValidObjectId(idParam) ? { _id: idParam } : { complaintId: String(idParam).toUpperCase() };
  const complaint = await Complaint.findOne(q);
  if (!complaint || (user.role !== 'admin' && String(complaint.submittedBy) !== String(user._id))) throw new ApiError(404, 'Complaint not found');
  return complaint;
};

exports.createComplaint = async ({ user, data, attachments }) => {
  const category = await Category.findById(data.category);
  if (!category || !category.isActive) throw new ApiError(400, 'Invalid or inactive category');
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await withTransaction(async (session) => {
        const [complaint] = await Complaint.create([{ ...data, complaintId: generateComplaintId(), submittedBy: user._id, attachments }], { session });
        await history.log({ complaint: complaint._id, action: 'created', newValue: 'Submitted', performedBy: user._id, session });
        await notify([user._id], { title: 'Complaint submitted', message: `Your complaint ${complaint.complaintId} was registered successfully.`, complaint: complaint._id }, session);
        const critical = complaint.priority === 'Critical';
        await notifyAdmins({
          title: critical ? 'Critical complaint submitted' : 'New complaint submitted',
          message: `${user.name} submitted ${complaint.complaintId}: ${complaint.title}`,
          complaint: complaint._id,
        }, session, user._id);
        return complaint;
      });
    } catch (e) {
      if (e.code === 11000 && e.keyPattern && e.keyPattern.complaintId) continue; // ID collision, retry
      throw e;
    }
  }
  throw new ApiError(500, 'Could not generate a unique complaint ID');
};

exports.updateOwn = async (complaint, user, data) => {
  if (String(complaint.submittedBy) !== String(user._id)) throw new ApiError(403, 'Only the complainant can edit this complaint');
  if (complaint.status !== 'Submitted') throw new ApiError(400, 'A complaint can only be edited before review has started');
  return withTransaction(async (session) => {
    Object.assign(complaint, data);
    await complaint.save({ session });
    await history.log({ complaint: complaint._id, action: 'updated', performedBy: user._id, remarks: 'Complaint details edited', session });
    return complaint;
  });
};

exports.changeStatus = async (complaint, newStatus, admin, remarks) => {
  const allowed = TRANSITIONS[complaint.status] || [];
  if (!allowed.includes(newStatus)) throw new ApiError(400, `Invalid status transition: ${complaint.status} → ${newStatus}`);
  if (newStatus === 'Assigned' && !complaint.assignedTo) throw new ApiError(400, 'Assign the complaint to someone before setting it to Assigned');
  const set = { status: newStatus };
  if (newStatus === 'Resolved') set.resolvedAt = new Date();
  if (newStatus === 'Closed') set.closedAt = new Date();
  return withTransaction(async (session) => {
    const updated = await Complaint.findOneAndUpdate({ _id: complaint._id, status: complaint.status }, { $set: set }, { new: true, session });
    if (!updated) throw new ApiError(409, 'This complaint was changed by someone else. Refresh and try again.');
    await history.log({ complaint: complaint._id, action: 'status_changed', previousValue: complaint.status, newValue: newStatus, performedBy: admin._id, remarks, session });
    await notify([complaint.submittedBy], {
      title: newStatus === 'Resolved' ? 'Complaint resolved' : 'Complaint status updated',
      message: `${complaint.complaintId} moved from ${complaint.status} to ${newStatus}.`,
      complaint: complaint._id,
    }, session);
    return updated;
  });
};

exports.changePriority = async (complaint, priority, admin, remarks) => {
  if (complaint.priority === priority) throw new ApiError(400, `Priority is already ${priority}`);
  return withTransaction(async (session) => {
    const updated = await Complaint.findByIdAndUpdate(complaint._id, { $set: { priority, priorityRank: PRIORITY_RANK[priority] } }, { new: true, session });
    await history.log({ complaint: complaint._id, action: 'priority_changed', previousValue: complaint.priority, newValue: priority, performedBy: admin._id, remarks, session });
    return updated;
  });
};

exports.assign = async (complaint, assigneeId, admin, remarks) => {
  if (['Resolved', 'Closed'].includes(complaint.status)) throw new ApiError(400, 'Cannot assign a resolved or closed complaint');
  const assignee = await User.findOne({ _id: assigneeId, role: 'admin', isActive: true });
  if (!assignee) throw new ApiError(400, 'Assignee must be an active administrator');
  if (String(complaint.assignedTo) === String(assignee._id)) throw new ApiError(400, 'Already assigned to this person');
  const prev = complaint.assignedTo ? await User.findById(complaint.assignedTo).select('name') : null;
  const advance = complaint.status === 'Under Review';
  return withTransaction(async (session) => {
    const updated = await Complaint.findOneAndUpdate(
      { _id: complaint._id, status: complaint.status },
      { $set: { assignedTo: assignee._id, ...(advance ? { status: 'Assigned' } : {}) } },
      { new: true, session },
    );
    if (!updated) throw new ApiError(409, 'This complaint was changed by someone else. Refresh and try again.');
    await history.log({ complaint: complaint._id, action: 'assigned', previousValue: prev ? prev.name : 'Unassigned', newValue: assignee.name, performedBy: admin._id, remarks, session });
    if (advance) await history.log({ complaint: complaint._id, action: 'status_changed', previousValue: 'Under Review', newValue: 'Assigned', performedBy: admin._id, remarks: 'Automatically set on assignment', session });
    const verb = prev ? 'reassigned' : 'assigned';
    await notify([complaint.submittedBy], { title: `Complaint ${verb}`, message: `${complaint.complaintId} was ${verb} to ${assignee.name}.`, complaint: complaint._id }, session);
    if (String(assignee._id) !== String(admin._id)) {
      await notify([assignee._id], { title: 'Complaint assigned to you', message: `${complaint.complaintId}: ${complaint.title}`, complaint: complaint._id }, session);
    }
    return updated;
  });
};

exports.addComment = async (complaint, author, { message, visibility }) => {
  const isAdmin = author.role === 'admin';
  const vis = isAdmin ? visibility : 'public'; // users can never post internal notes
  return withTransaction(async (session) => {
    const [comment] = await Comment.create([{ complaint: complaint._id, author: author._id, message, visibility: vis }], { session });
    await history.log({
      complaint: complaint._id, action: vis === 'internal' ? 'internal_note_added' : 'comment_added',
      newValue: message.slice(0, 120), performedBy: author._id, internal: vis === 'internal', session,
    });
    if (vis === 'public') {
      if (isAdmin) {
        await notify([complaint.submittedBy], { title: 'New comment from support', message: `${complaint.complaintId}: ${message.slice(0, 100)}`, complaint: complaint._id }, session);
      } else if (complaint.assignedTo) {
        await notify([complaint.assignedTo], { title: 'New comment from user', message: `${complaint.complaintId}: ${message.slice(0, 100)}`, complaint: complaint._id }, session);
      } else {
        await notifyAdmins({ title: 'New comment from user', message: `${complaint.complaintId}: ${message.slice(0, 100)}`, complaint: complaint._id }, session, author._id);
      }
    }
    return comment;
  });
};

exports.reopen = async (complaint, user, reason) => {
  if (!['Resolved', 'Closed'].includes(complaint.status)) throw new ApiError(400, 'Only resolved or closed complaints can be reopened');
  return withTransaction(async (session) => {
    const updated = await Complaint.findOneAndUpdate(
      { _id: complaint._id, status: complaint.status },
      { $set: { status: 'Under Review' }, $unset: { resolvedAt: 1, closedAt: 1 } },
      { new: true, session },
    );
    if (!updated) throw new ApiError(409, 'This complaint was changed by someone else. Refresh and try again.');
    await history.log({ complaint: complaint._id, action: 'reopened', previousValue: complaint.status, newValue: 'Under Review', performedBy: user._id, remarks: reason, session });
    const payload = { title: 'Complaint reopened', message: `${complaint.complaintId} was reopened. Reason: ${reason.slice(0, 100)}`, complaint: complaint._id };
    await notifyAdmins(payload, session, user._id);
    if (user.role === 'admin') await notify([complaint.submittedBy], payload, session);
    return updated;
  });
};

exports.getTimeline = async (complaint, user) => {
  const isAdmin = user.role === 'admin';
  const [comments, entries] = await Promise.all([
    Comment.find({ complaint: complaint._id, ...(isAdmin ? {} : { visibility: 'public' }) }).populate('author', 'name role').sort({ createdAt: 1 }).lean(),
    ComplaintHistory.find({ complaint: complaint._id, ...(isAdmin ? {} : { internal: false }) }).populate('performedBy', 'name role').sort({ createdAt: 1 }).lean(),
  ]);
  return { comments, history: entries };
};

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const validId = (v) => (typeof v === 'string' && mongoose.isValidObjectId(v) ? v : undefined);

exports.buildFilter = async (q, { admin = false } = {}) => {
  const f = {};
  const status = str(q.status);
  if (status) f.status = { $in: status.split(',').filter((s) => STATUSES.includes(s)) };
  const group = str(q.statusGroup);
  if (group && STATUS_GROUPS[group]) f.status = { $in: STATUS_GROUPS[group] };
  const priority = str(q.priority);
  if (priority) f.priority = { $in: priority.split(',').filter((p) => PRIORITIES.includes(p)) };
  if (validId(q.category)) f.category = q.category;
  if (admin) {
    if (q.assignedTo === 'unassigned') f.assignedTo = null;
    else if (validId(q.assignedTo)) f.assignedTo = q.assignedTo;
    if (validId(q.submittedBy)) f.submittedBy = q.submittedBy;
  }
  const from = str(q.from) && new Date(q.from);
  const to = str(q.to) && new Date(q.to);
  if ((from && !Number.isNaN(+from)) || (to && !Number.isNaN(+to))) {
    f.createdAt = {};
    if (from && !Number.isNaN(+from)) f.createdAt.$gte = from;
    if (to && !Number.isNaN(+to)) { to.setUTCHours(23, 59, 59, 999); f.createdAt.$lte = to; }
  }
  const term = str(q.search);
  if (term) {
    const re = new RegExp(esc(term.slice(0, 100)), 'i');
    const or = [{ title: re }, { complaintId: re }, { location: re }];
    if (admin) {
      const users = await User.find({ $or: [{ name: re }, { email: re }] }).select('_id').limit(100).lean();
      if (users.length) or.push({ submittedBy: { $in: users.map((u) => u._id) } });
    }
    f.$or = or;
  }
  return f;
};

exports.list = async (query, { scope = {}, admin = false } = {}) => {
  const { page, limit, skip } = parsePage(query);
  const filter = { ...(await exports.buildFilter(query, { admin })), ...scope };
  const sortField = ['createdAt', 'updatedAt', 'priorityRank'].includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sort = { [sortField]: query.order === 'asc' ? 1 : -1, _id: -1 };
  const [items, total] = await Promise.all([
    Complaint.find(filter).populate(POPULATE).sort(sort).skip(skip).limit(limit).lean(),
    Complaint.countDocuments(filter),
  ]);
  return { items, pagination: meta(page, limit, total) };
};
