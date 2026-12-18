const ApiError = require('../utils/ApiError');
module.exports = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const errors = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(new ApiError(400, errors[0] ? errors[0].message : 'Validation failed', errors));
  }
  req[source] = result.data;
  next();
};
