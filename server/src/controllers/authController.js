const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { send } = require('../utils/ApiResponse');

const cookieOpts = () => ({ httpOnly: true, secure: env.isProd || env.cookieSameSite === 'none', sameSite: env.cookieSameSite, maxAge: 7 * 24 * 3600 * 1000, path: '/' });
const issue = (res, user) => {
  const token = jwt.sign({ sub: String(user._id) }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  res.cookie(env.cookieName, token, cookieOpts());
};
exports.issue = issue;

exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (await User.exists({ email })) throw new ApiError(409, 'An account with this email already exists');
  const user = await User.create({ name, email, phone, password, role: 'user' }); // role is never taken from the client
  issue(res, user);
  send(res, { status: 201, message: 'Registration successful', data: { user } });
});

exports.login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated. Contact an administrator.');
  issue(res, user);
  send(res, { message: 'Login successful', data: { user } });
});

exports.logout = (_req, res) => {
  res.clearCookie(env.cookieName, { ...cookieOpts(), maxAge: undefined });
  send(res, { message: 'Logged out' });
};

exports.me = (req, res) => send(res, { data: { user: req.user } });
