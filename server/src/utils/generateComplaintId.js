const crypto = require('crypto');
// Human-readable ID, e.g. RIT-20261218-K7Q2X. Uniqueness is enforced by a unique index; the service retries on collision.
module.exports = function generateComplaintId() {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(5);
  const suffix = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  return `RIT-${d}-${suffix}`;
};
