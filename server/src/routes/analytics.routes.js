const express = require('express');
const controller = require('../controllers/analytics.controller');

const router = express.Router();

router.get('/summary', controller.summary);
router.get('/severity-distribution', controller.severityDistribution);
router.get('/progress-distribution', controller.progressDistribution);
router.get('/aging', controller.aging);
router.get('/recent-activity', controller.recentActivity);
router.get('/weekly-severity', controller.weeklySeverity);
router.get('/funnel', controller.funnel);

module.exports = router;
