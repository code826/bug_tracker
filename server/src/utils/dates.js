const { BadRequestError } = require('./errors');

function parseDateInput(value, fieldName = 'date') {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new BadRequestError(`Invalid ${fieldName}`);
  }

  return date;
}

function parseDateRange(value) {
  if (!value) {
    return null;
  }

  if (typeof value === 'object' && !Array.isArray(value)) {
    const start = parseDateInput(value.start, 'dateRange.start');
    const end = parseDateInput(value.end, 'dateRange.end');
    if (!start && !end) {
      return null;
    }

    return { start, end };
  }

  const raw = String(value).trim();
  if (!raw) {
    return null;
  }

  const now = new Date();
  if (raw === 'allTime') {
    return null;
  }

  if (raw === 'thisWeek') {
    const start = toStartOfDay(now);
    const day = start.getDay();
    const diff = (day + 6) % 7;
    start.setDate(start.getDate() - diff);
    return {
      start,
      end: toEndOfDay(now),
    };
  }

  if (raw === 'last2Weeks') {
    const start = toStartOfDay(now);
    const day = start.getDay();
    const diff = (day + 6) % 7;
    start.setDate(start.getDate() - diff - 7);
    return {
      start,
      end: toEndOfDay(now),
    };
  }

  if (raw === 'thisMonth') {
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1),
      end: toEndOfDay(now),
    };
  }

  const separators = ['..', ',', ' to '];
  for (const separator of separators) {
    if (raw.includes(separator)) {
      const [startRaw, endRaw] = raw.split(separator).map((part) => part.trim());
      return {
        start: parseDateInput(startRaw, 'dateRange.start'),
        end: parseDateInput(endRaw, 'dateRange.end'),
      };
    }
  }

  throw new BadRequestError('Invalid dateRange format');
}

function toStartOfDay(date) {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
}

function toEndOfDay(date) {
  const normalized = new Date(date);
  normalized.setHours(23, 59, 59, 999);
  return normalized;
}

function daysBetween(start, end) {
  return (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
}

module.exports = {
  parseDateInput,
  parseDateRange,
  toStartOfDay,
  toEndOfDay,
  daysBetween,
};
