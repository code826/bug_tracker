const { createApp } = require('./app');
const { loadEnv } = require('./config/env');
const { connectDatabase } = require('./config/database');

async function start() {
  const env = loadEnv();
  await connectDatabase(env.mongodbUri);

  const app = createApp({
    corsOrigin: env.corsOrigin,
    isProduction: env.isProduction,
  });

  const server = app.listen(env.port, () => {
    console.log(`Server listening on port ${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}, shutting down`);
    server.close(async () => {
      try {
        await require('./config/database').disconnectDatabase();
      } finally {
        process.exit(0);
      }
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
