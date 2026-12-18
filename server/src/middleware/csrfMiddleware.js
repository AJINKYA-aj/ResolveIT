const ApiError = require('../utils/ApiError');
// Cookie auth + CORS allow-list + required custom header: a cross-site form cannot set X-Requested-With,
// and a cross-site fetch that sets it triggers a CORS preflight that we reject.
module.exports = (req, _res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('X-Requested-With') !== 'XMLHttpRequest') return next(new ApiError(403, 'Missing required request header'));
  next();
};
