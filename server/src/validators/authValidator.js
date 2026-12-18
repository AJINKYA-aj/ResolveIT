const { z } = require('zod');
const phone = z.string().trim().regex(/^[+\d][\d\s-]{6,19}$/, 'Enter a valid phone number').optional().or(z.literal(''));
const password = z.string().min(8, 'Password must be at least 8 characters').max(72)
  .regex(/[A-Za-z]/, 'Password must contain a letter').regex(/\d/, 'Password must contain a number');

exports.registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  phone,
  password,
}).strip();
exports.loginSchema = z.object({ email: z.string().trim().toLowerCase().email('Enter a valid email'), password: z.string().min(1, 'Password is required') });
exports.profileSchema = z.object({ name: z.string().trim().min(2).max(80), phone });
exports.passwordSchema = z.object({ currentPassword: z.string().min(1, 'Current password is required'), newPassword: password });
