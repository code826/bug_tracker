import { DATE_RANGES, PROGRESS_STAGES, SEVERITIES, defaultBugFormValues } from './constants';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
  minimumFractionDigits: 0,
});

export function cn(...parts) {
  return parts.filter(Boolean).join(' ');
}

export function formatHours(value) {
  const number = Number(value ?? 0);
  if (!Number.isFinite(number)) {
    return '0h';
  }
  return `${currencyFormatter.format(number)}h`;
}

export function formatDate(value) {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value) {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function toDateInputValue(value) {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatReporterList(reporters = []) {
  return reporters
    .filter(Boolean)
    .map((name) => ({ label: name, value: name }))
    .sort((left, right) => left.label.localeCompare(right.label));
}

export function getDateRangeLabel(value) {
  return DATE_RANGES.find((item) => item.value === value)?.label || 'All Time';
}

export function getEmptyBugFormValues() {
  return {
    ...defaultBugFormValues,
    dateReported: toDateInputValue(new Date()),
  };
}

export function sanitizeBugFormValues(values) {
  return {
    title: values.title.trim(),
    severity: values.severity,
    progress: values.progress,
    reporterName: values.reporterName.trim(),
    estimatedFixHours: Number(values.estimatedFixHours),
    dateReported: values.dateReported,
  };
}

export function createProgressMap(values = []) {
  return PROGRESS_STAGES.reduce((accumulator, stage) => {
    accumulator[stage] = values.includes(stage);
    return accumulator;
  }, {});
}

export function createSeverityMap(values = []) {
  return SEVERITIES.reduce((accumulator, level) => {
    accumulator[level] = values.includes(level);
    return accumulator;
  }, {});
}
