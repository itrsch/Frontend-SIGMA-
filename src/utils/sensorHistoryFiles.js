import Papa from 'papaparse';

export const HISTORY_COLUMNS = ['sensor_id', 'sensor_value', 'recorded_at'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;

export function validateHistoryRows(rows) {
  if (!rows.length || rows.length > 5000) throw new Error('Import harus berisi 1–5000 baris.');
  return rows.map((row, index) => {
    const fail = (message) => { throw new Error(`Baris ${index + 2}: ${message}`); };
    const sensor_id = String(row.sensor_id ?? '').trim();
    const rawValue = String(row.sensor_value ?? '').trim();
    const recorded_at = row.recorded_at instanceof Date ? row.recorded_at.toISOString() : String(row.recorded_at ?? '').trim();
    if (!UUID.test(sensor_id)) fail('sensor_id harus UUID sensor yang terdaftar.');
    if (!/^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(rawValue) || !Number.isFinite(Number(rawValue))) fail('sensor_value harus angka, gunakan titik untuk desimal.');
    if (!ISO_DATE.test(recorded_at) || !Number.isFinite(Date.parse(recorded_at))) fail('recorded_at harus ISO 8601 dengan zona waktu, contoh 2026-10-13T09:00:00+07:00.');
    return { sensor_id, sensor_value: Number(rawValue), recorded_at };
  });
}

export function parseHistoryCSV(text) {
  const result = Papa.parse(text.replace(/^\uFEFF/, ''), { header: true, skipEmptyLines: 'greedy', transformHeader: (header) => header.trim() });
  if (result.errors.length) throw new Error(`CSV tidak valid: ${result.errors[0].message}`);
  if (!HISTORY_COLUMNS.every((key) => result.meta.fields?.includes(key))) throw new Error(`Kolom wajib: ${HISTORY_COLUMNS.join(', ')}.`);
  return validateHistoryRows(result.data);
}

// A count marker prevents partial imports when text extraction loses any row.
export function parseHistoryPDFText(text) {
  const count = text.match(/SIGMA_ROWS:\s*(\d+)/);
  if (!count) throw new Error('Gunakan PDF tabel SIGMA (unduh template atau hasil ekspor). PDF scan tidak didukung.');
  const pattern = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\s+(-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)\s+(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))/gi;
  const rows = Array.from(text.matchAll(pattern), ([, sensor_id, sensor_value, recorded_at]) => ({ sensor_id, sensor_value, recorded_at }));
  if (rows.length !== Number(count[1])) throw new Error('Tabel PDF tidak terbaca lengkap. Tidak ada data yang diimpor.');
  return validateHistoryRows(rows);
}

export async function readHistoryFile(file) {
  if (file.size > 10 * 1024 * 1024) throw new Error('Ukuran file maksimal 10 MB.');
  const extension = file.name.split('.').pop().toLowerCase();
  if (extension === 'csv') return parseHistoryCSV(await file.text());
  if (extension === 'xlsx') {
    const { default: ExcelJS } = await import('exceljs');
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(await file.arrayBuffer());
    const sheet = book.worksheets[0];
    if (!sheet || sheet.rowCount > 5001) throw new Error('Excel harus berisi satu tabel maksimal 5000 baris pada sheet pertama.');
    const headers = sheet.getRow(1).values.slice(1).map((v) => String(v).trim());
    if (!HISTORY_COLUMNS.every((key) => headers.includes(key))) throw new Error(`Kolom wajib: ${HISTORY_COLUMNS.join(', ')}.`);
    const rows = [];
    sheet.eachRow((row, number) => {
      if (number === 1) return;
      const item = {};
      headers.forEach((key, index) => { item[key] = row.getCell(index + 1).value; });
      rows.push(item);
    });
    return validateHistoryRows(rows);
  }
  if (extension === 'pdf') {
    const pdfjs = await import('pdfjs-dist');
    const { default: worker } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = worker;
    const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false });
    try {
      const pdf = await task.promise;
      if (pdf.numPages > 200) throw new Error('PDF maksimal 200 halaman.');
      const pages = [];
      for (let page = 1; page <= pdf.numPages; page++) {
        const content = await (await pdf.getPage(page)).getTextContent();
        pages.push(content.items.map((item) => item.str || '').join(' '));
      }
      return parseHistoryPDFText(pages.join('\n'));
    } finally { await task.destroy(); }
  }
  throw new Error('Pilih file CSV, Excel (.xlsx), atau PDF.');
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function createHistoryFile(rows, format, caption = 'Semua sensor | Semua tanggal') {
  if (!Array.isArray(rows)) throw new Error('Data riwayat untuk membuat file belum tersedia.');
  const data = rows.map((row) => ({ sensor_id: row.sensor_id, sensor_value: row.sensor_value, recorded_at: row.recorded_at }));
  if (format === 'csv') return new Blob(['\uFEFF', Papa.unparse(data, { columns: HISTORY_COLUMNS, escapeFormulae: true })], { type: 'text/csv;charset=utf-8' });
  if (format === 'xlsx') {
    const { default: ExcelJS } = await import('exceljs');
    const book = new ExcelJS.Workbook();
    const sheet = book.addWorksheet('Riwayat Sensor');
    sheet.columns = HISTORY_COLUMNS.map((key) => ({ header: key, key, width: key === 'sensor_value' ? 20 : 42 }));
    sheet.addRows(data);
    sheet.getRow(1).font = { bold: true };
    sheet.views = [{ state: 'frozen', ySplit: 1 }];
    sheet.autoFilter = 'A1:C1';
    return new Blob([await book.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  if (format === 'pdf') {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    const pageSize = 32;
    const pageCount = Math.max(1, Math.ceil(data.length / pageSize));
    for (let page = 0; page < pageCount; page++) {
      if (page) doc.addPage();
      doc.setFont('helvetica', 'bold'); doc.setFontSize(16);
      doc.text('SIGMA - Riwayat Sensor', 35, 35);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
      doc.text(doc.splitTextToSize(caption, 760).slice(0, 2), 35, 52);
      doc.text(`Waktu data: ISO 8601 | Filter tanggal: WIB | Halaman ${page + 1}/${pageCount}`, 35, 78);
      if (!page) doc.text(`SIGMA_ROWS: ${data.length}`, 35, 92);
      doc.setFont('courier', 'bold');
      doc.text('sensor_id', 35, 112); doc.text('sensor_value', 320, 112); doc.text('recorded_at', 480, 112);
      doc.line(35, 118, 800, 118);
      doc.setFont('courier', 'normal'); doc.setFontSize(8);
      data.slice(page * pageSize, (page + 1) * pageSize).forEach((row, index) => {
        const y = 133 + index * 13;
        doc.text(String(row.sensor_id), 35, y);
        doc.text(String(row.sensor_value), 320, y);
        doc.text(String(row.recorded_at), 480, y);
      });
    }
    return doc.output('blob');
  }
  throw new Error('Format ekspor tidak didukung.');
}

export async function exportHistoryFile(rows, format, caption, prefix = 'riwayat-sensor') {
  if (!Array.isArray(rows)) throw new Error('Data riwayat untuk diunduh belum tersedia.');
  if (!rows.length) throw new Error('Tidak ada data yang sesuai filter.');
  const blob = await createHistoryFile(rows, format, caption);
  download(blob, `${prefix}.${format}`);
}
