// Usage: set ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD in .env, then `npm run seed`.
// Idempotent: creates default categories and the first admin only if they don't exist.
const env = require('../config/env');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const { DEFAULT_CATEGORIES } = require('../utils/constants');

(async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in .env');
  await connectDB(env.mongoUri);
  for (const name of DEFAULT_CATEGORIES) await Category.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true });
  console.log(`Categories ready (${DEFAULT_CATEGORIES.length})`);
  const email = ADMIN_EMAIL.toLowerCase().trim();
  if (await User.exists({ email })) console.log(`Admin ${email} already exists - nothing changed`);
  else { await User.create({ name: ADMIN_NAME || 'Admin', email, password: ADMIN_PASSWORD, role: 'admin' }); console.log(`Admin created: ${email}`); }
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => mongoose.disconnect());
