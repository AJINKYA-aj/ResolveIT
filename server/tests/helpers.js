// Must be required FIRST in every test file: it sets env vars before the app loads.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret';
process.env.MONGODB_URI = 'mongodb://placeholder/test';

const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryReplSet } = require('mongodb-memory-server');
let rs;

exports.start = async () => {
  rs = await MongoMemoryReplSet.create({ replSet: { count: 1 } }); // replica set so real transactions are exercised
  await mongoose.connect(rs.getUri());
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
};
exports.stop = async () => { await mongoose.disconnect(); if (rs) await rs.stop(); };
exports.reset = async () => { for (const c of Object.values(mongoose.connection.collections)) await c.deleteMany({}); };

exports.app = () => require('../src/app');
exports.agent = () => request.agent(exports.app()).set('X-Requested-With', 'XMLHttpRequest');

exports.makeUser = async (over = {}) => {
  const User = require('../src/models/User');
  return User.create({ name: 'Test User', email: `u${Math.random().toString(36).slice(2)}@example.com`, password: 'Passw0rd!', role: 'user', ...over });
};
exports.loginAs = async (user, password = 'Passw0rd!') => {
  const a = exports.agent();
  const res = await a.post('/api/auth/login').send({ email: user.email, password });
  if (res.status !== 200) throw new Error(`login failed: ${res.status} ${res.body.message}`);
  return a;
};
exports.makeCategory = (over = {}) => require('../src/models/Category').create({ name: `Cat ${Math.random().toString(36).slice(2)}`, ...over });
