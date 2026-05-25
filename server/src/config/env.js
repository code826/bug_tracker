const path = require('node:path');
const dotenv = require('dotenv');

function loadEnv() {
  const candidates = [
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '../.env'),
    path.resolve(__dirname, '../../../.env'),
  ];

  for (const candidate of candidates) {
    dotenv.config({ path: candidate, override: false });
  }

  const nodeEnv = process.env.NODE_ENV || 'development';
  const port = Number.parseInt(process.env.PORT || '4000', 10);
  const mongodbUri = process.env.MONGODB_URI;
  const corsOrigin = process.env.CORS_ORIGIN || process.env.CLIENT_URL || '*';

  if (!mongodbUri) {
    throw new Error('MONGODB_URI is required');
  }

  return {
    nodeEnv,
    port: Number.isFinite(port) ? port : 4000,
    mongodbUri,
    corsOrigin,
    isProduction: nodeEnv === 'production',
  };
}

module.exports = {
  loadEnv,
};
