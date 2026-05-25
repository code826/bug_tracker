function buildSuccessEnvelope(data, meta = {}) {
  return {
    data,
    meta,
    error: null,
  };
}

function buildErrorEnvelope(error) {
  return {
    data: null,
    meta: {},
    error: {
      code: error.code || 'INTERNAL_SERVER_ERROR',
      message: error.message || 'Unexpected error',
      details: Array.isArray(error.details) ? error.details : [],
    },
  };
}

function sendSuccess(res, data, meta = {}, statusCode = 200) {
  return res.status(statusCode).json(buildSuccessEnvelope(data, meta));
}

function sendError(res, error, statusCode = 500) {
  return res.status(statusCode).json(buildErrorEnvelope(error));
}

module.exports = {
  buildSuccessEnvelope,
  buildErrorEnvelope,
  sendSuccess,
  sendError,
};
