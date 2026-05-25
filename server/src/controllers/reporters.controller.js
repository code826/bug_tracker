const { sendSuccess } = require('../utils/apiResponse');
const { listReporters } = require('../services/reporters.service');

async function list(req, res, next) {
  try {
    const reporters = await listReporters();
    return sendSuccess(res, { items: reporters });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  list,
};
