const BUG_SEVERITIES = ['Critical', 'High', 'Medium', 'Low', 'Trivial'];
const BUG_PROGRESS_STATES = [
  'Not Started',
  'In Development',
  'In Code Review',
  'In QA',
  'Ready for Release',
  'Live',
];

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;
const DEFAULT_SORT_BY = 'dateReported';
const DEFAULT_SORT_ORDER = 'desc';
const DEFAULT_RECENT_ACTIVITY_LIMIT = 10;
const DEFAULT_RECENT_DAYS = 7;
const DEFAULT_WEEKLY_RANGE_WEEKS = 12;

const BUG_SORT_FIELDS = new Set([
  'title',
  'severity',
  'progress',
  'reporterName',
  'estimatedFixHours',
  'dateReported',
  'createdAt',
  'updatedAt',
]);

const PROGRESS_INDEX = BUG_PROGRESS_STATES.reduce((index, value, position) => {
  index[value] = position;
  return index;
}, {});

module.exports = {
  BUG_SEVERITIES,
  BUG_PROGRESS_STATES,
  BUG_SORT_FIELDS,
  PROGRESS_INDEX,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
  DEFAULT_SORT_BY,
  DEFAULT_SORT_ORDER,
  DEFAULT_RECENT_ACTIVITY_LIMIT,
  DEFAULT_RECENT_DAYS,
  DEFAULT_WEEKLY_RANGE_WEEKS,
};
