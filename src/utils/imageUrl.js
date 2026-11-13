/**
 * @file imageUrl.js
 * @description Helper utilitas untuk menangani URL berkas aset dan tanda tangan pengguna
 * dari backend Go (`/uploads/...`).
 */

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
const BASE_URL = (rawBaseUrl && rawBaseUrl.trim() !== '') ? rawBaseUrl.trim().replace(/\/+$/, '') : '';

/**
 * Menghasilkan URL absolut untuk berkas tanda tangan atau aset statis server.
 * 
 * @param {string|null|undefined} path - Path relatif dari backend (contoh: '/uploads/signatures/ttd_guest.png')
 * @param {boolean} [withCacheBuster=false] - Tambahkan timestamp query untuk menghindari caching browser
 * @returns {string|null} URL lengkap gambar yang dapat di-render pada elemen <img>
 */
export const getSignatureUrl = (path, withCacheBuster = false) => {
  if (!path) return null;
  
  // Jika path adalah Blob URL (pratinjau file lokal) atau Data URI atau sudah URL absolut
  if (
    path.startsWith('blob:') ||
    path.startsWith('data:') ||
    path.startsWith('http://') ||
    path.startsWith('https://')
  ) {
    return path;
  }

  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const fullUrl = `${BASE_URL}${cleanPath}`;

  if (withCacheBuster) {
    const separator = fullUrl.includes('?') ? '&' : '?';
    return `${fullUrl}${separator}t=${Date.now()}`;
  }

  return fullUrl;
};
