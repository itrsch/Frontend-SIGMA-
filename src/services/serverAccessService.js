import { apiClient, apiDownload, ApiError, BASE_URL, SERVER_UNREACHABLE_MESSAGE } from './apiClient';
import { requestSignal } from '../utils/requestSignal';
import { readServerExport, saveServerExport } from '../utils/serverExport';

const base = '/api/secure/server-access';
const monitorBase = '/api/server-access/monitor';

function query({ search, startDate, endDate, page, limit, format }) {
  const params = new URLSearchParams();
  if (search?.trim()) params.set('search', search.trim());
  if (startDate) params.set('start_date', startDate);
  if (endDate) params.set('end_date', endDate);
  if (page) params.set('page', page);
  if (limit) params.set('limit', limit);
  if (format) params.set('format', format);
  return params;
}

async function monitorRequest(path, { method = 'GET', body, signal } = {}) {
  const headers = body != null ? { 'Content-Type': 'application/json' } : {};

  let response;
  try {
    response = await fetch(`${BASE_URL}${monitorBase}${path}`, {
      method,
      headers,
      body: body != null ? JSON.stringify(body) : undefined,
      signal,
      cache: 'no-store',
    });
  } catch (error) {
    if (signal?.aborted || error?.name === 'AbortError') throw error;
    throw new ApiError(SERVER_UNREACHABLE_MESSAGE, 0);
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = /(?:\/|\+)json\s*(?:;|$)/i.test(contentType);
  const data = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const message = typeof data?.message === 'string' && data.message.trim()
      ? data.message.trim()
      : response.status === 403
        ? 'Halaman monitor akses ruang server hanya dapat diakses dari perangkat yang diizinkan.'
        : 'Permintaan tidak dapat diproses. Silakan coba lagi.';
    throw new ApiError(message, response.status, data);
  }

  if (!data || data.success !== true) {
    throw new ApiError('Respons server tidak valid.', response.status, data);
  }

  return data;
}

export const serverAccessService = {
  history: (filters, signal) => apiClient(`${base}/history?${query(filters)}`, { signal, cache: 'no-store' }),
  async active(signal) {
    const response = await apiClient(`${base}/active?_=${Date.now()}`, {
      signal: requestSignal(5_000, signal),
      cache: 'no-store',
    });
    if (response.success !== true || typeof response.data?.can_submit_purpose !== 'boolean') {
      throw new Error('Respons akses aktif tidak valid. Periksa koneksi ke API SIGMA.');
    }
    return response;
  },
  options: (signal) => apiClient(`${base}/options`, { signal }),
  submitPurpose: (purpose) => apiClient(`${base}/purpose`, {
    method: 'POST',
    body: JSON.stringify({ purpose }),
  }),
  async exportHistory(filters) {
    const response = await apiDownload(`${base}/export?${query({ ...filters, format: 'xlsx' })}`);
    saveServerExport(await readServerExport(response, 'xlsx', 'Riwayat Akses Server (Semua Periode).xlsx'));
  },
  monitorOptions: (signal) => monitorRequest('/options', {
    signal: requestSignal(5_000, signal),
  }),
  monitorPending: (signal) => monitorRequest(`/pending?_=${Date.now()}`, {
    signal: requestSignal(5_000, signal),
  }),
  monitorSubmitPurpose: (accessId, purpose) => monitorRequest(`/${encodeURIComponent(accessId)}/purpose`, {
    method: 'POST',
    body: { purpose },
  }),
};
