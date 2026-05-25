const express = require('express');
const controller = require('../controllers/reporters.controller');
const { validateRequest } = require('../middlewares/validateRequest');
const { validateReporterQuery } = require('../validators/reporters.validator');

const router = express.Router();

router.get('/', validateRequest(validateReporterQuery), controller.list);

module.exports = router;
