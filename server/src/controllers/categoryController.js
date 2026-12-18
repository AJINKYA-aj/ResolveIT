const mongoose = require('mongoose');
const Category = require('../models/Category');
const Complaint = require('../models/Complaint');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { send } = require('../utils/ApiResponse');

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.list = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const categories = await Category.find(isAdmin && req.query.all === 'true' ? {} : { isActive: true }).sort('name').lean();
  if (isAdmin && req.query.withCounts === 'true') {
    const counts = await Complaint.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
    const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    categories.forEach((c) => { c.complaintCount = map[String(c._id)] || 0; });
  }
  send(res, { data: { categories } });
});

exports.create = asyncHandler(async (req, res) => {
  if (await Category.exists({ name: new RegExp(`^${esc(req.body.name)}$`, 'i') })) throw new ApiError(409, 'A category with this name already exists');
  send(res, { status: 201, message: 'Category created', data: { category: await Category.create(req.body) } });
});

const load = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid category id');
  const c = await Category.findById(id);
  if (!c) throw new ApiError(404, 'Category not found');
  return c;
};
exports.update = asyncHandler(async (req, res) => {
  const c = await load(req.params.id);
  if (await Category.exists({ _id: { $ne: c._id }, name: new RegExp(`^${esc(req.body.name)}$`, 'i') })) throw new ApiError(409, 'A category with this name already exists');
  Object.assign(c, req.body);
  await c.save();
  send(res, { message: 'Category updated', data: { category: c } });
});
// Categories are never hard-deleted: referenced categories would orphan complaints. Deactivate instead.
exports.setStatus = asyncHandler(async (req, res) => {
  const c = await load(req.params.id);
  c.isActive = req.body.isActive;
  await c.save();
  send(res, { message: c.isActive ? 'Category activated' : 'Category deactivated', data: { category: c } });
});
