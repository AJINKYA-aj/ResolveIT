const env = require('../config/env');
const ApiError = require('../utils/ApiError');

// Verifies the real file signature, not just the client-supplied MIME type.
const SIGNATURES = {
  'image/jpeg': [0xff, 0xd8, 0xff],
  'image/png': [0x89, 0x50, 0x4e, 0x47],
  'application/pdf': [0x25, 0x50, 0x44, 0x46],
};
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'application/pdf': '.pdf' };

function verify(file) {
  const sig = SIGNATURES[file.mimetype];
  if (!sig || !sig.every((b, i) => file.buffer[i] === b)) {
    throw new ApiError(400, `"${file.originalname}" is not a valid ${file.mimetype} file`);
  }
}
const safeName = (n) => String(n).replace(/[^\w.\- ]+/g, '_').slice(0, 100);

exports.EXT = EXT;
exports.save = async (file) => {
  verify(file);
  const driver = env.uploadDriver === 'cloudinary' ? require('./cloudinary') : require('./local');
  const stored = await driver.save(file); // throws if the file could not be stored - never pretends success
  return { ...stored, filename: safeName(file.originalname), mimeType: file.mimetype, size: file.size };
};
