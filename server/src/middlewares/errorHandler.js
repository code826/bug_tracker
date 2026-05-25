const mongoose = require('mongoose');
const {
  AppError,
  ValidationAppError,
  ConflictError,
} = require('../utils/errors');
const { buildErrorEnvelope } = require('../utils/apiResponse');

function mapError(error) {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return new ValidationAppError('Invalid request', Object.values(error.errors).map((entry) => ({
      field: entry.path,
      message: entry.message,
    })));
  }

  if (error instanceof mongoose.Error.CastError) {
    return new ValidationAppError('Invalid request', [
      { field: error.path, message: `Invalid ${error.path}` },
    ]);
  }

  if (error?.code === 11000) {
    return new ConflictError('Duplicate record', [
      { field: Object.keys(error.keyPattern || {})[0], message: 'Duplicate value' },
    ]);
  }

  if (error?.name === 'BSONError') {
    return new ValidationAppError('Invalid request', [
      { field: 'id', message: 'Invalid identifier' },
    ]);
  }

  if (error?.statusCode && error?.code) {
    return new AppError(error.statusCode, error.code, error.message, error.details || []);
  }

  return new AppError(500, 'INTERNAL_SERVER_ERROR', 'Internal server error');
}

function errorHandler(error, req, res, next) {
  const mapped = mapError(error);
  const statusCode = mapped.statusCode || 500;

  if (statusCode >= 500) {
    console.error('[server:error]', error);
  }

  return res.status(statusCode).json(buildErrorEnvelope(mapped));
}

module.exports = {
  errorHandler,
  mapError,
};
