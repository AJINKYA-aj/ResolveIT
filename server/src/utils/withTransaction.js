const mongoose = require('mongoose');

/**
 * Runs fn(session) inside a MongoDB transaction so related writes succeed or fail together.
 * Transactions need a replica set (Atlas always is one). On a standalone local mongod the
 * server rejects them; in that case we fall back to running without a session.
 */
module.exports = async function withTransaction(fn) {
  const session = await mongoose.startSession();
  try {
    let result;
    try {
      await session.withTransaction(async () => { result = await fn(session); });
      return result;
    } catch (err) {
      if (err && (err.code === 20 || /replica set|Transaction numbers/i.test(err.message || ''))) {
        return await fn(null);
      }
      throw err;
    }
  } finally {
    session.endSession();
  }
};
