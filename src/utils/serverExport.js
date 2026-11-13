// Validate the response before saving it: a successful JSON/HTML response is not an export.
export async function readServerExport(response, format, fallbackFilename) {
  const expectedType = format === 'pdf'
    ? 'application/pdf'
    : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const contentType = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (contentType !== expectedType && contentType !== 'application/octet-stream') {
    throw new Error('Server belum mengirimkan berkas ekspor yang valid. Silakan coba lagi.');
  }
  const blob = await response.blob();
  const signature = new Uint8Array(await blob.slice(0, 5).arrayBuffer());
  const valid = format === 'pdf'
    ? String.fromCharCode(...signature) === '%PDF-'
    : signature[0] === 0x50 && signature[1] === 0x4b && signature[2] === 0x03 && signature[3] === 0x04;
  if (!valid) throw new Error('Isi berkas ekspor dari server tidak sesuai format yang dipilih.');

  const disposition = response.headers.get('content-disposition') || '';
  const encoded = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  const plain = disposition.match(/filename="([^"]+)"|filename=([^;]+)/i);
  let filename = plain ? (plain[1] || plain[2]).trim() : fallbackFilename;
  if (encoded) {
    try { filename = decodeURIComponent(encoded[1].trim()); } catch { /* Use plain filename. */ }
  }
  return { blob, filename };
}
