const multer = require('multer');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

exports.notFound = (req, _res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, _req, res, _next) => {
  let status = err.status || 500;
  let message = err.message;
  if (err.name === 'CastError') { status = 400; message = 'Invalid identifier'; }
  else if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map((e) => e.message).join(', '); }
  else if (err.code === 11000) { status = 409; message = 'A record with that value already exists'; }
  else if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 5 MB per file)' : err.code === 'LIMIT_FILE_COUNT' ? 'Too many files (max 5)' : err.message;
  } else if (err.type === 'entity.parse.failed') { status = 400; message = 'Malformed JSON body'; }

  if (status >= 500) {
    console.error(err); // full detail only in server logs
    if (env.isProd || !err.isOperational) message = 'Something went wrong on our side. Please try again.';
  }
  const body = { success: false, message };
  if (err.errors) body.errors = err.errors;
  if (!env.isProd && status >= 500) body.stack = err.stack;
  res.status(status).json(body);
};
