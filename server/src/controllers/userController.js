const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { send } = require('../utils/ApiResponse');
const { issue } = require('./authController');

exports.updateMe = asyncHandler(async (req, res) => {
  req.user.name = req.body.name;
  req.user.phone = req.body.phone || '';
  await req.user.save();
  send(res, { message: 'Profile updated', data: { user: req.user } });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  user.password = req.body.newPassword;
  await user.save();
  issue(res, user);
  send(res, { message: 'Password changed' });
});
