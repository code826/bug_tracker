import { apiFetch, unwrapApiData } from './http';
import { PROGRESS_STAGES, SEVERITIES } from '../lib/constants';

function buildQuery(filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (Array.isArray(filters.severity)) {
    filters.severity.forEach((value) => params.append('severity', value));
  } else if (filters.severity) {
    params.set('severity', filters.severity);
  }
  if (Array.isArray(filters.progress)) {
    filters.progress.forEach((value) => params.append('progress', value));
  } else if (filters.progress) {
    params.set('progress', filters.progress);
  }
  if (filters.dateRange && filters.dateRange !== 'allTime') params.set('dateRange', filters.dateRange);
  if (filters.reporterName) params.set('reporterName', filters.reporterName);
  if (filters.sortBy) params.set('sortBy', filters.sortBy);
  if (filters.sortOrder) params.set('sortOrder', filters.sortOrder);
  if (filters.page) params.set('page', String(filters.page));
  if (filters.limit) params.set('limit', String(filters.limit));
  return params.toString();
}

export function normalizeBugRecord(raw = {}) {
  const bug = raw?.bug ? raw.bug : raw?.data ? raw.data : raw;
  return {
    id: String(bug.id || bug._id || ''),
    title: bug.title || '',
    severity: SEVERITIES.includes(bug.severity) ? bug.severity : 'Medium',
    progress: PROGRESS_STAGES.includes(bug.progress) ? bug.progress : 'Not Started',
    reporterName: bug.reporterName || '',
    estimatedFixHours: Number(bug.estimatedFixHours ?? 0),
    dateReported: bug.dateReported || bug.createdAt || new Date().toISOString(),
    createdAt: bug.createdAt || null,
    updatedAt: bug.updatedAt || null,
    deletedAt: bug.deletedAt || null,
    transitions: Array.isArray(bug.transitions) ? bug.transitions.map(normalizeTransitionRecord) : [],
  };
}

export function normalizeTransitionRecord(raw = {}) {
  return {
    id: String(raw.id || raw._id || ''),
    bugId: String(raw.bugId || raw.bug || ''),
    fromProgress: raw.fromProgress ?? null,
    toProgress: raw.toProgress || 'Not Started',
    note: raw.note || '',
    changedAt: raw.changedAt || raw.createdAt || new Date().toISOString(),
  };
}

function normalizeListResponse(payload) {
  const data = unwrapApiData(payload);

  if (Array.isArray(data)) {
    return { items: data.map(normalizeBugRecord), meta: payload?.meta || {} };
  }

  if (Array.isArray(data?.items)) {
    return { items: data.items.map(normalizeBugRecord), meta: payload?.meta || data.meta || {} };
  }

  if (Array.isArray(data?.bugs)) {
    return { items: data.bugs.map(normalizeBugRecord), meta: payload?.meta || data.meta || {} };
  }

  if (Array.isArray(data?.data)) {
    return { items: data.data.map(normalizeBugRecord), meta: payload?.meta || data.meta || {} };
  }

  return { items: [], meta: payload?.meta || data?.meta || {} };
}

export async function fetchBugs(filters = {}) {
  const query = buildQuery(filters);
  const payload = await apiFetch(`/bugs${query ? `?${query}` : ''}`);
  return normalizeListResponse(payload);
}

export async function fetchBug(id) {
  const payload = await apiFetch(`/bugs/${id}`);
  return normalizeBugRecord(unwrapApiData(payload));
}

export async function createBug(values) {
  const payload = await apiFetch('/bugs', {
    method: 'POST',
    body: JSON.stringify(values),
  });
  return normalizeBugRecord(unwrapApiData(payload));
}

export async function updateBug(id, values) {
  const payload = await apiFetch(`/bugs/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(values),
  });
  return normalizeBugRecord(unwrapApiData(payload));
}

export async function deleteBug(id) {
  await apiFetch(`/bugs/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchBugTransitions(id) {
  const payload = await apiFetch(`/bugs/${id}/progress-transitions`);
  const data = unwrapApiData(payload);
  if (Array.isArray(data)) {
    return data.map(normalizeTransitionRecord);
  }
  if (Array.isArray(data?.data)) {
    return data.data.map(normalizeTransitionRecord);
  }
  if (Array.isArray(data?.items)) {
    return data.items.map(normalizeTransitionRecord);
  }
  return [];
}

export async function createBugTransition(id, values) {
  const payload = await apiFetch(`/bugs/${id}/progress-transitions`, {
    method: 'POST',
    body: JSON.stringify(values),
  });
  return normalizeBugRecord(unwrapApiData(payload));
}
