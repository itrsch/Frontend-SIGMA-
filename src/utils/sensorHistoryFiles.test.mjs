import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHistoryFile, parseHistoryCSV, parseHistoryPDFText, readHistoryFile, validateHistoryRows } from './sensorHistoryFiles.js';

const rows = [{ sensor_id: '550e8400-e29b-41d4-a716-446655440000', sensor_value: 23.5, recorded_at: '2026-10-13T09:00:00+07:00' }];

test('CSV export/import preserves values, timestamps and IDs', async () => {
  const file = await createHistoryFile(rows, 'csv');
  assert.deepEqual(parseHistoryCSV(await file.text()), rows);
  assert.deepEqual(parseHistoryCSV('sensor_id;sensor_value;recorded_at\n550e8400-e29b-41d4-a716-446655440000;23.5;2026-10-13T09:00:00+07:00'), rows);
});

test('Excel export/import produces a real XLSX and roundtrips readings', async () => {
  const blob = await createHistoryFile(rows, 'xlsx');
  const file = new File([blob], 'history.xlsx');
  assert.deepEqual(await readHistoryFile(file), rows);
});

test('PDF is readable across pages and imports every exported row', async () => {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const many = Array.from({ length: 70 }, (_, index) => ({ ...rows[0], sensor_value: index / 10 }));
  const blob = await createHistoryFile(many, 'pdf', 'Semua sensor | Semua tanggal');
  const task = getDocument({ data: new Uint8Array(await blob.arrayBuffer()), useSystemFonts: true });
  try {
    const pdf = await task.promise;
    assert.equal(pdf.numPages, 3);
    const pages = [];
    for (let page = 1; page <= pdf.numPages; page++) {
      const content = await (await pdf.getPage(page)).getTextContent();
      pages.push(content.items.map((item) => item.str || '').join(' '));
    }
    assert.deepEqual(parseHistoryPDFText(pages.join('\n')), many);
  } finally { await task.destroy(); }
});

test('rejects invalid files and avoids partial PDF imports', async () => {
  assert.throws(() => parseHistoryCSV('wrong,value\na,b'));
  assert.throws(() => validateHistoryRows([{ ...rows[0], sensor_value: '' }]));
  assert.throws(() => validateHistoryRows([{ ...rows[0], sensor_value: '=1+1' }]));
  assert.throws(() => validateHistoryRows([{ ...rows[0], recorded_at: '2026-10-13' }]));
  assert.throws(() => parseHistoryPDFText(`SIGMA_ROWS: 2 ${rows[0].sensor_id} 23.5 ${rows[0].recorded_at}`));
  assert.throws(() => parseHistoryPDFText('Scanned image'));
  await assert.rejects(readHistoryFile(new File(['data'], 'wrong.txt')));
});

 test('missing export data produces a readable error instead of a TypeError', async () => {
  await assert.rejects(createHistoryFile(undefined, 'csv'), /Data riwayat.*belum tersedia/);
});
