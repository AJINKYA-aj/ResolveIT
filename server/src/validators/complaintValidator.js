const { z } = require('zod');
const { STATUSES, PRIORITIES } = require('../utils/constants');
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const remarks = z.string().trim().max(500).optional();

exports.objectId = objectId;
exports.createComplaintSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(150),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
  category: objectId,
  priority: z.enum(PRIORITIES).default('Medium'),
  location: z.string().trim().max(200).optional().default(''),
});
exports.updateComplaintSchema = exports.createComplaintSchema.partial().omit({ category: true });
exports.commentSchema = z.object({ message: z.string().trim().min(1, 'Comment cannot be empty').max(2000), visibility: z.enum(['public', 'internal']).default('public') });
exports.reopenSchema = z.object({ reason: z.string().trim().min(5, 'Please give a reason (at least 5 characters)').max(500) });
exports.statusSchema = z.object({ status: z.enum(STATUSES), remarks });
exports.prioritySchema = z.object({ priority: z.enum(PRIORITIES), remarks });
exports.assignSchema = z.object({ assignedTo: objectId, remarks });
exports.categorySchema = z.object({ name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60), description: z.string().trim().max(200).optional().default('') });
exports.activeSchema = z.object({ isActive: z.boolean() });
exports.roleSchema = z.object({ role: z.enum(['user', 'admin']) });
