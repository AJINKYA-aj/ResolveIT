const Complaint = require('../models/Complaint');
const asyncHandler = require('../utils/asyncHandler');
const { send } = require('../utils/ApiResponse');
const svc = require('../services/complaintService');
const { userSummary } = require('../services/reportService');

exports.create = asyncHandler(async (req, res) => {
  const complaint = await svc.createComplaint({ user: req.user, data: req.body, attachments: req.attachments });
  send(res, { status: 201, message: 'Complaint submitted', data: { complaint } });
});

exports.mine = asyncHandler(async (req, res) => {
  send(res, { data: await svc.list(req.query, { scope: { submittedBy: req.user._id } }) });
});

exports.summary = asyncHandler(async (req, res) => {
  const [summary, recent] = await Promise.all([
    userSummary(req.user._id),
    Complaint.find({ submittedBy: req.user._id }).populate(svc.POPULATE).sort({ updatedAt: -1 }).limit(5).lean(),
  ]);
  send(res, { data: { summary, recent } });
});

exports.getOne = asyncHandler(async (req, res) => {
  const complaint = await svc.getAccessible(req.params.id, req.user);
  await complaint.populate(svc.POPULATE);
  const timeline = await svc.getTimeline(complaint, req.user);
  send(res, { data: { complaint, ...timeline } });
});

exports.update = asyncHandler(async (req, res) => {
  const complaint = await svc.getAccessible(req.params.id, req.user);
  const updated = await svc.updateOwn(complaint, req.user, req.body);
  send(res, { message: 'Complaint updated', data: { complaint: updated } });
});

exports.addComment = asyncHandler(async (req, res) => {
  const complaint = await svc.getAccessible(req.params.id, req.user);
  const comment = await svc.addComment(complaint, req.user, req.body);
  await comment.populate('author', 'name role');
  send(res, { status: 201, message: 'Comment added', data: { comment } });
});

exports.history = asyncHandler(async (req, res) => {
  const complaint = await svc.getAccessible(req.params.id, req.user);
  send(res, { data: { history: (await svc.getTimeline(complaint, req.user)).history } });
});

exports.reopen = asyncHandler(async (req, res) => {
  const complaint = await svc.getAccessible(req.params.id, req.user);
  const updated = await svc.reopen(complaint, req.user, req.body.reason);
  send(res, { message: 'Complaint reopened', data: { complaint: updated } });
});
