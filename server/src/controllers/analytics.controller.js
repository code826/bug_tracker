const { sendSuccess } = require('../utils/apiResponse');
const {
  getSummary,
  getSeverityDistribution,
  getProgressDistribution,
  getAging,
  getRecentActivity,
  getWeeklySeverity,
  getFunnel,
} = require('../services/analytics.service');

async function summary(req, res, next) {
  try {
    const data = await getSummary();
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

async function severityDistribution(req, res, next) {
  try {
    const items = await getSeverityDistribution();
    return sendSuccess(res, { items });
  } catch (error) {
    next(error);
  }
}

async function progressDistribution(req, res, next) {
  try {
    const items = await getProgressDistribution();
    return sendSuccess(res, { items });
  } catch (error) {
    next(error);
  }
}

async function aging(req, res, next) {
  try {
    const bucket = req.query.bucket || 'progress';
    const items = await getAging(bucket);
    return sendSuccess(res, { items });
  } catch (error) {
    next(error);
  }
}

async function recentActivity(req, res, next) {
  try {
    const items = await getRecentActivity(req.query.limit);
    return sendSuccess(res, { items });
  } catch (error) {
    next(error);
  }
}

async function weeklySeverity(req, res, next) {
  try {
    const items = await getWeeklySeverity(req.query.dateRange);
    return sendSuccess(res, { items });
  } catch (error) {
    next(error);
  }
}

async function funnel(req, res, next) {
  try {
    const items = await getFunnel();
    return sendSuccess(res, { items });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  summary,
  severityDistribution,
  progressDistribution,
  aging,
  recentActivity,
  weeklySeverity,
  funnel,
};
