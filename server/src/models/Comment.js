const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', required: true, index: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  visibility: { type: String, enum: ['public', 'internal'], default: 'public' },
}, { timestamps: { createdAt: true, updatedAt: false } });
module.exports = mongoose.model('Comment', schema);
