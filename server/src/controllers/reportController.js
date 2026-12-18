const Complaint = require('../models/Complaint');
const asyncHandler = require('../utils/asyncHandler');
const { send } = require('../utils/ApiResponse');
const { overview } = require('../services/reportService');
const svc = require('../services/complaintService');
const csv = require('../utils/csv');

exports.overview = asyncHandler(async (_req, res) => send(res, { data: await overview() }));

exports.exportCsv = asyncHandler(async (req, res) => {
  const filter = await svc.buildFilter(req.query, { admin: true });
  const rows = await Complaint.find(filter).populate(svc.POPULATE).sort({ createdAt: -1 }).limit(10000).lean();
  const header = ['Complaint ID', 'Title', 'Category', 'Priority', 'Status', 'Submitted By', 'Email', 'Assigned To', 'Location', 'Created At', 'Updated At', 'Resolved At'];
  const lines = [header.join(',')].concat(rows.map((c) => [
    c.complaintId, c.title, c.category && c.category.name, c.priority, c.status,
    c.submittedBy && c.submittedBy.name, c.submittedBy && c.submittedBy.email, c.assignedTo && c.assignedTo.name,
    c.location, c.createdAt, c.updatedAt, c.resolvedAt,
  ].map(csv.cell).join(',')));
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="complaints-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(`\uFEFF${lines.join('\r\n')}`);
});
