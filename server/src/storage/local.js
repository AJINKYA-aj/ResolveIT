const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { EXT } = require('./index');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
exports.UPLOAD_DIR = UPLOAD_DIR;
exports.save = async (file) => {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = crypto.randomBytes(16).toString('hex') + (EXT[file.mimetype] || '');
  await fs.writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return { url: `/uploads/${name}`, storage: 'local' };
};
