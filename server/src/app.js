const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const bugsRoutes = require('./routes/bugs.routes');
const reportersRoutes = require('./routes/reporters.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const healthRoutes = require('./routes/health.routes');
const { notFound } = require('./middlewares/notFound');
const { errorHandler } = require('./middlewares/errorHandler');

function createCorsMiddleware(corsOrigin) {
  return (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', corsOrigin || '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    res.setHeader('Vary', 'Origin');

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    return next();
  };
}

function createApp({ corsOrigin = '*', isProduction = false } = {}) {
  const app = express();
  const clientDistPath = path.resolve(__dirname, '../../../client/dist');
  const clientIndexPath = path.join(clientDistPath, 'index.html');
  const clientDistExists = fs.existsSync(clientIndexPath);

  app.use(createCorsMiddleware(corsOrigin));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/api/health', healthRoutes);
  app.use('/api/bugs', bugsRoutes);
  app.use('/api/reporters', reportersRoutes);
  app.use('/api/analytics', analyticsRoutes);

  if (isProduction && clientDistExists) {
    app.use(express.static(clientDistPath));
    app.get(/^(?!\/api).*/, (req, res, next) => {
      if (req.method !== 'GET') {
        return next();
      }

      return res.sendFile(clientIndexPath);
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = {
  createApp,
};
