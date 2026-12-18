const r = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const c = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { registerSchema, loginSchema } = require('../validators/authValidator');
const env = require('../config/env');

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, skip: () => env.isTest, message: { success: false, message: 'Too many attempts. Try again in 15 minutes.' } });
r.post('/register', limiter, validate(registerSchema), c.register);
r.post('/login', limiter, validate(loginSchema), c.login);
r.post('/logout', c.logout);
r.get('/me', protect, c.me);
module.exports = r;
