import { API_BASE_URL } from '../lib/constants';

export class ApiError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status ?? 0;
    this.code = options.code ?? 'REQUEST_FAILED';
    this.details = options.details ?? [];
    this.payload = options.payload;
  }
}

function buildUrl(path) {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

async function parseResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }

  const text = await response.text();
  return text ? { data: text } : {};
}

export async function apiFetch(path, options = {}) {
  const response = await fetch(buildUrl(path), {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await parseResponse(response);

  if (!response.ok || payload?.error) {
    throw new ApiError(payload?.error?.message || response.statusText || 'Request failed', {
      status: response.status,
      code: payload?.error?.code,
      details: payload?.error?.details,
      payload,
    });
  }

  return payload;
}

apiFetch.baseUrl = API_BASE_URL;

export function unwrapApiData(payload) {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return payload.data;
  }

  return payload;
}
