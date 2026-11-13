import test from 'node:test';
import assert from 'node:assert/strict';
import { readServerExport } from './serverExport.js';

test('preserves backend PDF bytes and filename', async () => {
  const bytes = '%PDF-1.4\nbackend report';
  const result = await readServerExport(new Response(bytes, { headers: {
    'content-type': 'application/pdf',
    'content-disposition': 'attachment; filename="Riwayat Sensor (Semua Periode).pdf"',
  } }), 'pdf', 'fallback.pdf');
  assert.equal(result.filename, 'Riwayat Sensor (Semua Periode).pdf');
  assert.equal(await result.blob.text(), bytes);
});

test('reads UTF-8 filenames and Excel binary responses', async () => {
  const bytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0]);
  const result = await readServerExport(new Response(bytes, { headers: {
    'content-type': 'application/octet-stream',
    'content-disposition': "attachment; filename*=UTF-8''Riwayat%20Sensor.xlsx",
  } }), 'xlsx', 'fallback.xlsx');
  assert.equal(result.filename, 'Riwayat Sensor.xlsx');
  assert.deepEqual(new Uint8Array(await result.blob.arrayBuffer()), bytes);
});

test('rejects successful JSON/HTML responses instead of downloading fake documents', async () => {
  for (const type of ['application/json', 'text/html']) {
    await assert.rejects(readServerExport(new Response('{}', { headers: {
      'content-type': type,
    } }), 'xlsx', 'fallback.xlsx'), /belum mengirimkan/);
  }
});

test('rejects corrupt or mismatched file signatures', async () => {
  for (const format of ['pdf', 'xlsx']) {
    await assert.rejects(readServerExport(new Response('invalid', { headers: {
      'content-type': 'application/octet-stream',
    } }), format, `fallback.${format}`), /tidak sesuai format/);
  }
});
