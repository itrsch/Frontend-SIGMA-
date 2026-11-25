
import { storage } from '../utils/storage';
import { notifyUnauthorized, unauthorizedDetails } from '../utils/unauthorizedSession';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
// Gunakan URL relatif saat alamat API kosong agar proksi produksi dapat meneruskan permintaan.
export const BASE_URL = (rawBaseUrl && rawBaseUrl.trim() !== '') ? rawBaseUrl.trim().replace(/\/+$/, '') : '';

let onUnauthorizedCallback = null;

export const setUnauthorizedCallback = (callback) => {
  onUnauthorizedCallback = callback;
};

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export const apiClient = async (endpoint, { notifyOnUnauthorized = true, ...options } = {}) => {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;

  const token = storage.getToken();

  const headers = {
    ...(options.body == null || options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  if (token && token !== 'guest-demo-token') {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let body = options.body;
  if (body && typeof body === 'object' && !(body instanceof FormData) && !(body instanceof Blob)) {
    body = JSON.stringify(body);
  }

  const config = {
    ...options,
    body,
    headers,
  };

  try {
    const response = await fetch(url, config);
    
    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = text ? { message: text } : {};
    }

    if (!response.ok) {
      const errorMessage =
        data.error || data.message || `Terjadi kesalahan pada server (Status: ${response.status})`;

      if (response.status === 401 && notifyOnUnauthorized) {
        notifyUnauthorized(unauthorizedDetails(token, data), storage.getToken, onUnauthorizedCallback);
      }

      throw new ApiError(errorMessage, response.status, data);
    }

    return data;
  } catch (error) {
    if (options.signal?.aborted || error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      'Server tidak dapat dihubungi. Silakan periksa koneksi atau coba kembali nanti.',
      0
    );
  }
};

// Gunakan penanganan sesi yang sama untuk unduhan dan permintaan JSON.
export const apiDownload = async (endpoint) => {
  const token = storage.getToken();
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    let data = {};
    try { data = await response.json(); } catch { /* Gunakan status HTTP sebagai pesan cadangan jika respons bukan JSON. */ }
    if (response.status === 401) {
      notifyUnauthorized(unauthorizedDetails(token, data), storage.getToken, onUnauthorizedCallback);
    }
    throw new ApiError(data.message || `Gagal mengunduh berkas (${response.status}).`, response.status, data);
  }
  return response;
};
