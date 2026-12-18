const { v2: cloudinary } = require('cloudinary');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

cloudinary.config(env.cloudinary);
exports.save = (file) => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream({ folder: 'resolveit', resource_type: 'auto' }, (err, result) => {
    if (err || !result) return reject(new ApiError(502, 'File storage failed. Please try again.'));
    resolve({ url: result.secure_url, storage: 'cloudinary' });
  });
  stream.end(file.buffer);
});
