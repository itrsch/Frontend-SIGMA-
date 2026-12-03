import { apiDownload } from '../services/apiClient';
import { readServerExport, saveServerExport } from './serverExport';
import { helpdeskTicketQuery } from './helpdeskFilters';

async function fetchHelpdeskPDF({ sensor_id, status, search, start_date, end_date }) {
  const query = helpdeskTicketQuery({ sensor_id, status, search, start_date, end_date });
  query.set('format', 'pdf');
  const response = await apiDownload(`/api/secure/helpdesk/export?${query}`);
  return readServerExport(response, 'pdf', 'Riwayat Helpdesk (Semua Periode).pdf');
}

export async function exportHelpdeskPDF({ sensorIds, ...filters }) {
  if (!sensorIds || sensorIds.length === 1) {
    saveServerExport(await fetchHelpdeskPDF({ ...filters, sensor_id: sensorIds?.[0] }));
    return;
  }

  if (sensorIds.length === 0) throw new Error('Pilih setidaknya satu sensor.');

  const { default: JSZip } = await import('jszip');
  const archive = new JSZip();
  const usedNames = new Map();
  for (const sensorId of sensorIds) {
    const { blob, filename } = await fetchHelpdeskPDF({ ...filters, sensor_id: sensorId });
    const count = (usedNames.get(filename) || 0) + 1;
    usedNames.set(filename, count);
    const entryName = count === 1
      ? filename
      : filename.replace(/\.pdf$/i, ` (${sensorId}).pdf`);
    archive.file(entryName, await blob.arrayBuffer());
  }
  saveServerExport({
    blob: await archive.generateAsync({ type: 'blob' }),
    filename: 'Riwayat Helpdesk.zip',
  });
}
