const {
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  MAX_LIMIT,
  DEFAULT_SORT_BY,
  DEFAULT_SORT_ORDER,
  BUG_SORT_FIELDS,
} = require('./constants');
const { BadRequestError } = require('./errors');

function parsePositiveInteger(value, fallback) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return fallback;
  }

  return parsed;
}

function parsePagination(query = {}) {
  const page = parsePositiveInteger(query.page, DEFAULT_PAGE);
  const rawLimit = parsePositiveInteger(query.limit, DEFAULT_LIMIT);
  const limit = Math.min(rawLimit, MAX_LIMIT);
  const skip = (page - 1) * limit;

  return {
    page,
    limit,
    skip,
  };
}

function buildPaginationMeta({ page, limit, total }) {
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
  };
}

function parseSort(query = {}) {
  const sortBy = query.sortBy || DEFAULT_SORT_BY;
  const sortOrder = String(query.sortOrder || DEFAULT_SORT_ORDER).toLowerCase();

  if (!BUG_SORT_FIELDS.has(sortBy)) {
    throw new BadRequestError(`Unsupported sort field: ${sortBy}`);
  }

  const direction = sortOrder === 'asc' ? 1 : -1;
  return {
    sortBy,
    sortOrder: direction === 1 ? 'asc' : 'desc',
    sort: {
      [sortBy]: direction,
    },
  };
}

module.exports = {
  parsePagination,
  buildPaginationMeta,
  parseSort,
  parsePositiveInteger,
};
