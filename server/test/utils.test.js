const test = require('node:test');
const assert = require('node:assert/strict');

const { buildSuccessEnvelope, buildErrorEnvelope } = require('../src/utils/apiResponse');
const { parsePagination, buildPaginationMeta, parseSort } = require('../src/utils/pagination');
const { parseDateRange, parseDateInput } = require('../src/utils/dates');
const { BUG_SEVERITIES, BUG_PROGRESS_STATES } = require('../src/utils/constants');

test('buildSuccessEnvelope creates the API envelope shape', () => {
  const envelope = buildSuccessEnvelope({ ok: true }, { page: 1 });
  assert.deepEqual(envelope, {
    data: { ok: true },
    meta: { page: 1 },
    error: null,
  });
});

test('buildErrorEnvelope creates the API error shape', () => {
  const envelope = buildErrorEnvelope({
    code: 'VALIDATION_ERROR',
    message: 'Invalid request',
    details: [{ field: 'title' }],
  });

  assert.deepEqual(envelope, {
    data: null,
    meta: {},
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Invalid request',
      details: [{ field: 'title' }],
    },
  });
});

test('parsePagination clamps the limit and defaults page values', () => {
  assert.deepEqual(parsePagination({ page: '2', limit: '500' }), {
    page: 2,
    limit: 100,
    skip: 100,
  });
});

test('buildPaginationMeta computes page counts', () => {
  assert.deepEqual(buildPaginationMeta({ page: 2, limit: 10, total: 15 }), {
    page: 2,
    limit: 10,
    total: 15,
    totalPages: 2,
    hasNextPage: false,
    hasPreviousPage: true,
  });
});

test('parseSort validates supported fields', () => {
  assert.deepEqual(parseSort({ sortBy: 'dateReported', sortOrder: 'asc' }), {
    sortBy: 'dateReported',
    sortOrder: 'asc',
    sort: { dateReported: 1 },
  });
});

test('parseDateRange accepts comma separated ranges', () => {
  const range = parseDateRange('2026-01-01,2026-01-31');
  assert.equal(range.start.toISOString().slice(0, 10), '2026-01-01');
  assert.equal(range.end.toISOString().slice(0, 10), '2026-01-31');
});

test('parseDateRange accepts symbolic frontend ranges', () => {
  for (const rangeName of ['thisWeek', 'last2Weeks', 'thisMonth']) {
    const range = parseDateRange(rangeName);
    assert.ok(range.start instanceof Date);
    assert.ok(range.end instanceof Date);
    assert.ok(range.start.getTime() <= range.end.getTime());
  }

  assert.equal(parseDateRange('allTime'), null);
});

test('parseDateInput rejects invalid dates', () => {
  assert.throws(() => parseDateInput('not-a-date', 'dateReported'));
});

test('domain constants stay aligned with the approved contract', () => {
  assert.deepEqual(BUG_SEVERITIES, ['Critical', 'High', 'Medium', 'Low', 'Trivial']);
  assert.deepEqual(BUG_PROGRESS_STATES, [
    'Not Started',
    'In Development',
    'In Code Review',
    'In QA',
    'Ready for Release',
    'Live',
  ]);
});
