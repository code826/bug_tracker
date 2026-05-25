const {
  BUG_PROGRESS_STATES,
  BUG_SEVERITIES,
} = require('../utils/constants');
const { ValidationAppError, BadRequestError } = require('../utils/errors');
const { parseDateInput, parseDateRange } = require('../utils/dates');
const { parsePagination, parseSort } = require('../utils/pagination');
const { isValidObjectId } = require('../utils/objectId');

function normalizeString(value) {
  if (value === undefined || value === null) {
    return undefined;
  }

  const normalized = String(value).trim();
  return normalized.length > 0 ? normalized : undefined;
}

function normalizeNumber(value, fieldName) {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new ValidationAppError(`Invalid ${fieldName}`, [
      { field: fieldName, message: 'Must be a valid number' },
    ]);
  }

  return parsed;
}

function normalizeEnumList(value, allowedValues, fieldName) {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  const values = Array.isArray(value)
    ? value
    : String(value)
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean);

  const uniqueValues = [...new Set(values)];
  const invalidValues = uniqueValues.filter((entry) => !allowedValues.includes(entry));

  if (invalidValues.length > 0) {
    throw new ValidationAppError(`Invalid ${fieldName}`, [
      {
        field: fieldName,
        message: `Allowed values: ${allowedValues.join(', ')}`,
        invalidValues,
      },
    ]);
  }

  return uniqueValues;
}

function normalizeReporterNames(value) {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  const values = Array.isArray(value)
    ? value
    : String(value)
        .split(',')
        .map((entry) => entry.trim())
        .filter(Boolean);

  return [...new Set(values)];
}

function validateBugIdParams(req) {
  const bugId = req.params.id;
  if (!isValidObjectId(bugId)) {
    throw new ValidationAppError('Invalid bug id', [
      { field: 'id', message: 'Must be a valid MongoDB ObjectId' },
    ]);
  }

  return {
    params: {
      id: bugId,
    },
  };
}

function validateCreateBug(req) {
  const body = req.body || {};
  const errors = [];
  const title = normalizeString(body.title);
  const severity = normalizeString(body.severity);
  const progress = normalizeString(body.progress) || 'Not Started';
  const reporterName = normalizeString(body.reporterName);
  const estimatedFixHours = normalizeNumber(body.estimatedFixHours, 'estimatedFixHours');
  const dateReported = parseDateInput(body.dateReported, 'dateReported');

  if (!title) {
    errors.push({ field: 'title', message: 'Title is required' });
  } else if (title.length < 3 || title.length > 160) {
    errors.push({ field: 'title', message: 'Title must be between 3 and 160 characters' });
  }

  if (!severity) {
    errors.push({ field: 'severity', message: 'Severity is required' });
  } else if (!BUG_SEVERITIES.includes(severity)) {
    errors.push({
      field: 'severity',
      message: `Severity must be one of: ${BUG_SEVERITIES.join(', ')}`,
    });
  }

  if (progress && !BUG_PROGRESS_STATES.includes(progress)) {
    errors.push({
      field: 'progress',
      message: `Progress must be one of: ${BUG_PROGRESS_STATES.join(', ')}`,
    });
  }

  if (!reporterName) {
    errors.push({ field: 'reporterName', message: 'Reporter name is required' });
  }

  if (estimatedFixHours === undefined) {
    errors.push({ field: 'estimatedFixHours', message: 'Estimated fix hours is required' });
  } else if (estimatedFixHours < 0) {
    errors.push({ field: 'estimatedFixHours', message: 'Estimated fix hours must be non-negative' });
  }

  if (!dateReported) {
    errors.push({ field: 'dateReported', message: 'Date reported is required' });
  }

  if (errors.length > 0) {
    throw new ValidationAppError('Invalid request', errors);
  }

  return {
    body: {
      title,
      severity,
      progress,
      reporterName,
      estimatedFixHours,
      dateReported,
    },
  };
}

function validateUpdateBug(req) {
  const body = req.body || {};
  const errors = [];
  const update = {};

  if (body.title !== undefined) {
    const title = normalizeString(body.title);
    if (!title) {
      errors.push({ field: 'title', message: 'Title cannot be empty' });
    } else if (title.length < 3 || title.length > 160) {
      errors.push({ field: 'title', message: 'Title must be between 3 and 160 characters' });
    } else {
      update.title = title;
    }
  }

  if (body.severity !== undefined) {
    const severity = normalizeString(body.severity);
    if (!severity || !BUG_SEVERITIES.includes(severity)) {
      errors.push({
        field: 'severity',
        message: `Severity must be one of: ${BUG_SEVERITIES.join(', ')}`,
      });
    } else {
      update.severity = severity;
    }
  }

  if (body.progress !== undefined) {
    const progress = normalizeString(body.progress);
    if (!progress || !BUG_PROGRESS_STATES.includes(progress)) {
      errors.push({
        field: 'progress',
        message: `Progress must be one of: ${BUG_PROGRESS_STATES.join(', ')}`,
      });
    } else {
      update.progress = progress;
    }
  }

  if (body.reporterName !== undefined) {
    const reporterName = normalizeString(body.reporterName);
    if (!reporterName) {
      errors.push({ field: 'reporterName', message: 'Reporter name cannot be empty' });
    } else {
      update.reporterName = reporterName;
    }
  }

  if (body.estimatedFixHours !== undefined) {
    const estimatedFixHours = normalizeNumber(body.estimatedFixHours, 'estimatedFixHours');
    if (estimatedFixHours === undefined) {
      errors.push({ field: 'estimatedFixHours', message: 'Estimated fix hours is required' });
    } else if (estimatedFixHours < 0) {
      errors.push({ field: 'estimatedFixHours', message: 'Estimated fix hours must be non-negative' });
    } else {
      update.estimatedFixHours = estimatedFixHours;
    }
  }

  if (body.dateReported !== undefined) {
    const dateReported = parseDateInput(body.dateReported, 'dateReported');
    if (!dateReported) {
      errors.push({ field: 'dateReported', message: 'Date reported must be valid' });
    } else {
      update.dateReported = dateReported;
    }
  }

  if (errors.length > 0) {
    throw new ValidationAppError('Invalid request', errors);
  }

  if (Object.keys(update).length === 0) {
    throw new BadRequestError('At least one updatable field is required');
  }

  return {
    body: update,
  };
}

function validateListBugs(req) {
  const query = req.query || {};
  const severity = normalizeEnumList(query.severity, BUG_SEVERITIES, 'severity');
  const progress = normalizeEnumList(query.progress, BUG_PROGRESS_STATES, 'progress');
  const reporterName = normalizeReporterNames(query.reporterName);
  const search = normalizeString(query.search);
  const dateRange = parseDateRange(query.dateRange);
  const pagination = parsePagination(query);
  const sort = parseSort(query);

  return {
    query: {
      search,
      severity,
      progress,
      reporterName,
      dateRange,
      ...pagination,
      ...sort,
    },
  };
}

function validateProgressTransitionRequest(req) {
  const params = validateBugIdParams(req).params;
  const body = req.body || {};
  const toProgress = normalizeString(body.toProgress);
  const note = normalizeString(body.note);

  if (!toProgress) {
    throw new ValidationAppError('Invalid request', [
      { field: 'toProgress', message: 'toProgress is required' },
    ]);
  }

  if (!BUG_PROGRESS_STATES.includes(toProgress)) {
    throw new ValidationAppError('Invalid request', [
      {
        field: 'toProgress',
        message: `toProgress must be one of: ${BUG_PROGRESS_STATES.join(', ')}`,
      },
    ]);
  }

  if (note !== undefined && note.length > 2000) {
    throw new ValidationAppError('Invalid request', [
      { field: 'note', message: 'Note must be 2000 characters or less' },
    ]);
  }

  return {
    params,
    body: {
      toProgress,
      note,
    },
  };
}

module.exports = {
  normalizeString,
  normalizeNumber,
  normalizeEnumList,
  normalizeReporterNames,
  validateBugIdParams,
  validateCreateBug,
  validateUpdateBug,
  validateListBugs,
  validateProgressTransitionRequest,
};
