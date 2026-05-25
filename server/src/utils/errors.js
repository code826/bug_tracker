class AppError extends Error {
  constructor(statusCode, code, message, details = []) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

class ValidationAppError extends AppError {
  constructor(message, details = []) {
    super(400, 'VALIDATION_ERROR', message, details);
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Resource not found', details = []) {
    super(404, 'NOT_FOUND', message, details);
  }
}

class ConflictError extends AppError {
  constructor(message = 'Conflict detected', details = []) {
    super(409, 'CONFLICT', message, details);
  }
}

class BadRequestError extends AppError {
  constructor(message = 'Bad request', details = []) {
    super(400, 'BAD_REQUEST', message, details);
  }
}

function isTransactionUnsupportedError(error) {
  if (!error || !error.message) {
    return false;
  }

  return /transaction/i.test(error.message) && (
    /not supported/i.test(error.message) ||
    /only allowed on a replica set/i.test(error.message) ||
    /transactions are not supported/i.test(error.message) ||
    /sessions are not supported/i.test(error.message) ||
    /single topology/i.test(error.message)
  );
}

module.exports = {
  AppError,
  BadRequestError,
  ConflictError,
  NotFoundError,
  ValidationAppError,
  isTransactionUnsupportedError,
};
