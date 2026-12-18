const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

(async () => {
  await connectDB();
  const server = app.listen(env.port, () => console.log(`ResolveIT API on :${env.port} (${env.nodeEnv}, uploads: ${env.uploadDriver})`));
  const shutdown = () => server.close(() => require('mongoose').disconnect().then(() => process.exit(0)));
  process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
})().catch((e) => { console.error(e.message); process.exit(1); });
