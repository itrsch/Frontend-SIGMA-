import { apiClient, apiDownload } from './apiClient';
import { readServerExport, saveServerExport } from '../utils/serverExport';

const base = '/api/secure/restore';

export const restoreService = {
  async history(page, limit, signal) {
    const query = new URLSearchParams({ page, limit });
    const response = await apiClient(`${base}/history?${query}`, { signal, cache: 'no-store' });
    if (!response.success || !Array.isArray(response.data) || !response.pagination) {
      throw new Error('Respons riwayat Restore tidak valid.');
    }
    return response;
  },
  async exportDatabase() {
    const response = await apiDownload(`${base}/export`);
    saveServerExport(await readServerExport(response, 'sql', 'Cadangan_Database_SIGMA.sql'));
  },
  async importDatabase(file) {
    const body = new FormData();
    body.append('file', file);
    const response = await apiClient(`${base}/import`, { method: 'POST', body });
    if (!response.success) throw new Error(response.message || 'Gagal memulihkan database.');
  },
};
