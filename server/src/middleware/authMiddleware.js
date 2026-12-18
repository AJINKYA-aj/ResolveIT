const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies && req.cookies[env.cookieName];
  if (!token) throw new ApiError(401, 'Authentication required');
  let payload;
  try { payload = jwt.verify(token, env.jwtSecret); } catch { throw new ApiError(401, 'Session expired. Please log in again.'); }
  const user = await User.findById(payload.sub); // role always comes from the DB, never from the client
  if (!user || !user.isActive) throw new ApiError(401, 'Account not found or deactivated');
  req.user = user;
  next();
});
