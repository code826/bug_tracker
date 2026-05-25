import { apiFetch, unwrapApiData } from './http';

export async function fetchReporters() {
  const payload = unwrapApiData(await apiFetch('/reporters'));

  if (Array.isArray(payload)) {
    return payload
      .map((item) => (typeof item === 'string' ? item : item?.reporterName || item?.name || ''))
      .filter(Boolean);
  }

  if (Array.isArray(payload?.reporters)) {
    return payload.reporters
      .map((item) => (typeof item === 'string' ? item : item?.reporterName || item?.name || ''))
      .filter(Boolean);
  }

  if (Array.isArray(payload?.items)) {
    return payload.items
      .map((item) => (typeof item === 'string' ? item : item?.reporterName || item?.name || ''))
      .filter(Boolean);
  }

  if (Array.isArray(payload?.data)) {
    return payload.data
      .map((item) => (typeof item === 'string' ? item : item?.reporterName || item?.name || ''))
      .filter(Boolean);
  }

  return [];
}
