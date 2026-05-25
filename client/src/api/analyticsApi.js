import { apiFetch, unwrapApiData } from './http';
import { PROGRESS_STAGES, SEVERITIES, progressMeta, severityMeta } from '../lib/constants';

function normalizeCountMap(payload, order, metaMap) {
  const base = Object.fromEntries(order.map((key) => [key, 0]));
  const source = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload?.data)
        ? payload.data
        : payload;

  if (Array.isArray(source)) {
    source.forEach((item) => {
      const key = item?.label || item?.name || item?.severity || item?.progress || item?.bucket;
      const count = Number(item?.count ?? item?.value ?? 0);
      if (key in base) {
        base[key] = count;
      }
    });
  } else if (source && typeof source === 'object') {
    order.forEach((key) => {
      const value = source[key] ?? source[key.replace(/\s+/g, '')];
      if (typeof value === 'number') {
        base[key] = value;
      } else if (value && typeof value === 'object') {
        base[key] = Number(value.count ?? value.value ?? 0);
      }
    });
  }

  return order.map((key) => ({
    label: key,
    count: base[key],
    color: metaMap[key].color,
  }));
}

function normalizeSummary(payload = {}) {
  return {
    totalBugs: Number(payload.totalBugs ?? payload.total ?? 0),
    totalLiveBugs: Number(payload.totalLiveBugs ?? payload.liveBugs ?? 0),
    criticalCount: Number(payload.criticalCount ?? payload.critical ?? 0),
    averageEstimatedFixHours: Number(payload.averageEstimatedFixHours ?? payload.averageFixHours ?? 0),
    recentTransitionCount: Number(payload.recentTransitionCount ?? payload.recentTransitions ?? 0),
    averageInDevelopmentToLiveHours: Number(
      payload.averageInDevelopmentToLiveHours ??
        payload.averageTimeFromInDevelopmentToLiveHours ??
        payload.averageTimeToLiveHours ??
        0,
    ),
  };
}

function normalizeRecentActivity(payload) {
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

  return items.map((item) => ({
    bugId: String(item.bugId || item._id || item.id || ''),
    bugTitle: item.bugTitle || item.title || '',
    reporterName: item.reporterName || '',
    fromProgress: item.fromProgress ?? null,
    toProgress: item.toProgress || '',
    changedAt: item.changedAt || item.createdAt || new Date().toISOString(),
  }));
}

function normalizeWeeklySeverity(payload) {
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

  return items.map((item, index) => {
    const weekStart = item.weekStart || item.start || item.week || item.bucket || '';
    const weekEnd = item.weekEnd || item.end || '';
    const startDate = weekStart ? new Date(weekStart) : null;
    const endDate = weekEnd ? new Date(weekEnd) : null;
    const monthLabel = startDate && !Number.isNaN(startDate.getTime())
      ? startDate.toLocaleString(undefined, { month: 'short', year: 'numeric' })
      : '';
    const rangeLabel =
      startDate && endDate && !Number.isNaN(startDate.getTime()) && !Number.isNaN(endDate.getTime())
        ? `${startDate.toLocaleString(undefined, { month: 'short', day: 'numeric' })}-${endDate.toLocaleString(undefined, { month: 'short', day: 'numeric' })}`
        : item.label || item.weekLabel || String(weekStart);
    const row = {
      label: item.label || item.weekLabel || `Week ${index + 1}`,
      weekLabel: `Week ${index + 1}`,
      monthLabel,
      rangeLabel,
      total: Number(item.total ?? 0),
    };
    SEVERITIES.forEach((severity) => {
      row[severity] = Number(
        item[severity] ??
          item.severityCounts?.[severity] ??
          item[severity.toLowerCase()] ??
          item[severity.replace(/\s+/g, '')] ??
          0,
      );
    });
    if (!row.total) {
      row.total = SEVERITIES.reduce((sum, severity) => sum + row[severity], 0);
    }
    return row;
  });
}

function normalizeFunnel(payload) {
  return normalizeCountMap(payload, PROGRESS_STAGES, progressMeta);
}

export async function fetchAnalyticsSummary() {
  const payload = unwrapApiData(await apiFetch('/analytics/summary'));
  return normalizeSummary(payload);
}

export async function fetchAnalyticsSeverityDistribution() {
  const payload = unwrapApiData(await apiFetch('/analytics/severity-distribution'));
  return normalizeCountMap(payload, SEVERITIES, severityMeta);
}

export async function fetchAnalyticsProgressDistribution() {
  const payload = unwrapApiData(await apiFetch('/analytics/progress-distribution'));
  return normalizeCountMap(payload, PROGRESS_STAGES, progressMeta);
}

export async function fetchAnalyticsWeeklySeverity(dateRange = 'allTime') {
  const payload = unwrapApiData(
    await apiFetch(`/analytics/weekly-severity?dateRange=${encodeURIComponent(dateRange)}`),
  );
  return normalizeWeeklySeverity(payload);
}

export async function fetchAnalyticsFunnel() {
  const payload = unwrapApiData(await apiFetch('/analytics/funnel'));
  return normalizeFunnel(payload);
}

export async function fetchAnalyticsRecentActivity(limit = 8) {
  const payload = unwrapApiData(await apiFetch(`/analytics/recent-activity?limit=${encodeURIComponent(limit)}`));
  return normalizeRecentActivity(payload);
}

export async function fetchAnalyticsAging(bucket = 'progress') {
  const payload = unwrapApiData(
    await apiFetch(`/analytics/aging?bucket=${encodeURIComponent(bucket)}`),
  );
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.items)
      ? payload.items
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

  return items.map((item) => ({
    label: item.bucket || item.label || '',
    averageAgeDays: Number(item.averageAgeDays ?? 0),
    maxAgeDays: Number(item.maxAgeDays ?? 0),
    count: Number(item.count ?? 0),
  }));
}
