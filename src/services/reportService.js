import { apiClient, apiDownload } from './apiClient';
import { readServerExport, saveServerExport } from '../utils/serverExport';

function queryFor({ sensor = '', start_date = '', end_date = '', format } = {}) {
  const query = new URLSearchParams();
  if (sensor) query.set('sensor', sensor);
  if (start_date) query.set('start_date', start_date);
  if (end_date) query.set('end_date', end_date);
  if (format) query.set('format', format);
  return query;
}

export const reportService = {
  getStatistics: async (params, signal) => {
    const response = await apiClient(`/api/secure/report/statistics?${queryFor(params)}`, { signal });
    if (!Array.isArray(response.data?.ticket_distribution?.items) ||
        !Array.isArray(response.data?.condition_distribution?.items)) {
      throw new Error('Respons statistik laporan tidak valid.');
    }
    return response.data;
  },
  exportReport: async ({ format = 'png', ...params } = {}) => {
    const response = await apiDownload(`/api/secure/report/export?${queryFor({ ...params, format })}`);
    saveServerExport(await readServerExport(response, format, `Laporan SIGMA (Semua Periode).${format}`));
  },
};
