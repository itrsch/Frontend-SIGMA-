import { apiDownload } from '../services/apiClient';
import { readServerExport, saveServerExport } from './serverExport';
import { helpdeskTicketQuery } from './helpdeskFilters';

async function fetchHelpdeskPDF({ sensor_id, status, search, start_date, end_date }) {
  const query = helpdeskTicketQuery({ sensor_id, status, search, start_date, end_date });
  query.set('format', 'pdf');
  const response = await apiDownload(`/api/secure/helpdesk/export?${query}`);
  return readServerExport(response, 'pdf', 'Riwayat_Tiket_Helpdesk.pdf');
}

export async function exportHelpdeskPDF({ sensorIds, ...filters }) {
  if (!sensorIds || sensorIds.length === 1) {
    saveServerExport(await fetchHelpdeskPDF({ ...filters, sensor_id: sensorIds?.[0] }));
    return;
  }

  if (sensorIds.length === 0) throw new Error('Pilih setidaknya satu sensor.');

  const { default: JSZip } = await import('jszip');
  const archive = new JSZip();
  for (const sensorId of sensorIds) {
    const { blob } = await fetchHelpdeskPDF({ ...filters, sensor_id: sensorId });
    archive.file(`Riwayat_Tiket_Helpdesk_${sensorId}.pdf`, await blob.arrayBuffer());
  }
  saveServerExport({
    blob: await archive.generateAsync({ type: 'blob' }),
    filename: 'Riwayat_Tiket_Helpdesk.zip',
  });
}
