// Periksa jenis dan tanda berkas agar respons HTML atau JSON tidak tersimpan sebagai unduhan.
export async function readServerExport(response, format, fallbackFilename) {
  const expectedType = {
    pdf: 'application/pdf',
    png: 'image/png',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    sql: 'application/sql',
  }[format];
  const contentType = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (contentType !== expectedType && contentType !== 'application/octet-stream') {
    throw new Error('Server belum mengirimkan berkas ekspor yang valid. Silakan coba lagi.');
  }
  const blob = await response.blob();
  const signature = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
  const signatures = {
    pdf: [0x25, 0x50, 0x44, 0x46, 0x2d],
    png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    xlsx: [0x50, 0x4b, 0x03, 0x04],
    sql: [0x2d, 0x2d, 0x20, 0x53, 0x49, 0x47, 0x4d, 0x41],
  };
  const valid = signatures[format]?.every((byte, index) => byte === signature[index]);
  if (!valid) throw new Error('Isi berkas ekspor dari server tidak sesuai format yang dipilih.');

  const disposition = response.headers.get('content-disposition') || '';
  const encoded = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  const plain = disposition.match(/filename="([^"]+)"|filename=([^;]+)/i);
  let filename = plain ? (plain[1] || plain[2]).trim() : fallbackFilename;
  if (encoded) {
    try { filename = decodeURIComponent(encoded[1].trim()); } catch { /* Gunakan nama biasa jika nama UTF-8 tidak bisa dibaca. */ }
  }
  return { blob, filename };
}

export function saveServerExport({ blob, filename }) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
