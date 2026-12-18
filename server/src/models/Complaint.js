const mongoose = require('mongoose');
const { STATUSES, PRIORITIES, PRIORITY_RANK } = require('../utils/constants');

const attachmentSchema = new mongoose.Schema({
  url: String, filename: String, mimeType: String, size: Number, storage: String,
}, { _id: false });

const complaintSchema = new mongoose.Schema({
  complaintId: { type: String, required: true, unique: true },
  title: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
  priority: { type: String, enum: PRIORITIES, default: 'Medium', index: true },
  priorityRank: { type: Number, default: 2 },
  status: { type: String, enum: STATUSES, default: 'Submitted', index: true },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  attachments: [attachmentSchema],
  location: { type: String, trim: true, maxlength: 200, default: '' },
  resolvedAt: Date,
  closedAt: Date,
}, { timestamps: true });

complaintSchema.index({ createdAt: -1 });
complaintSchema.pre('validate', function setRank(next) { this.priorityRank = PRIORITY_RANK[this.priority]; next(); });

module.exports = mongoose.model('Complaint', complaintSchema);
