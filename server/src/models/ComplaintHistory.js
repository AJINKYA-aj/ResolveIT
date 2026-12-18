const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', required: true, index: true },
  action: { type: String, required: true }, // created | status_changed | priority_changed | assigned | comment_added | internal_note_added | reopened | updated
  previousValue: String,
  newValue: String,
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  remarks: String,
  internal: { type: Boolean, default: false }, // hidden from regular users
}, { timestamps: { createdAt: true, updatedAt: false } });
module.exports = mongoose.model('ComplaintHistory', schema);
