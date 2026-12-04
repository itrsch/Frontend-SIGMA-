import { apiClient, apiDownload } from './apiClient';
import { readServerExport, saveServerExport } from '../utils/serverExport';

const base = '/api/secure/server-access';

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

export const serverAccessService = {
  history: (filters, signal) => apiClient(`${base}/history?${query(filters)}`, { signal, cache: 'no-store' }),
  async active(signal) {
    const timeout = AbortSignal.timeout(5_000);
    const response = await apiClient(`${base}/active?_=${Date.now()}`, {
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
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
};
