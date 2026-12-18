const multer = require('multer');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const storage = require('../storage');

const ALLOWED = ['image/jpeg', 'image/png', 'application/pdf'];
const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (_req, file, cb) => (ALLOWED.includes(file.mimetype) ? cb(null, true) : cb(new ApiError(400, 'Only JPG, PNG and PDF files are allowed'))),
});

exports.parseUploads = parser.array('attachments', 5);

// Runs AFTER body validation so rejected requests never leave orphan files behind.
exports.saveUploads = asyncHandler(async (req, _res, next) => {
  req.attachments = [];
  for (const file of req.files || []) req.attachments.push(await storage.save(file));
  next();
});
