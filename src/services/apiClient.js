
import { storage } from '../utils/storage';
import { notifyUnauthorized, unauthorizedDetails } from '../utils/unauthorizedSession';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
// Gunakan URL relatif saat alamat API kosong agar proksi produksi dapat meneruskan permintaan.
export const BASE_URL = (rawBaseUrl && rawBaseUrl.trim() !== '') ? rawBaseUrl.trim().replace(/\/+$/, '') : '';

export const SERVER_UNREACHABLE_MESSAGE =
  'Tidak dapat terhubung ke server. Periksa koneksi Anda, lalu coba lagi.';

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

function isJsonResponse(response) {
  const contentType = response.headers.get('content-type') ?? '';
  return /(?:\/|\+)json\s*(?:;|$)/i.test(contentType);
}

async function readResponseError(response, fallback) {
  const { status } = response;
  if ([502, 503, 504].includes(status)) {
    return new ApiError('Layanan SIGMA sedang tidak tersedia. Silakan coba lagi beberapa saat lagi.', status);
  }
  if (status >= 500) {
    return new ApiError('Layanan SIGMA sedang mengalami kendala. Silakan coba lagi beberapa saat lagi.', status);
  }

  const data = isJsonResponse(response) ? await response.json().catch(() => null) : null;
  const message = [data?.message, data?.error].find(
    (value) => typeof value === 'string' && value.trim() && !/<\/?[a-z][^>]*>|<!/i.test(value),
  );
  const statusMessages = {
    401: 'Silakan masuk kembali untuk melanjutkan.',
    403: 'Anda tidak memiliki izin untuk melakukan tindakan ini.',
    404: 'Data yang diminta tidak ditemukan.',
    429: 'Terlalu banyak permintaan. Silakan tunggu sebentar, lalu coba lagi.',
  };
  return new ApiError(message?.trim() || statusMessages[status] || fallback, status, data);
}

export const apiClient = async (endpoint, { notifyOnUnauthorized = true, ...options } = {}) => {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;

  const token = storage.getToken();

  const headers = {
    ...(options.body == null || options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  if (token) {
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

    if (!response.ok) {
      const error = await readResponseError(response, 'Permintaan tidak dapat diproses. Silakan coba lagi.');
      if (options.signal?.aborted) throw error;
      if (response.status === 401 && notifyOnUnauthorized) {
        notifyUnauthorized(unauthorizedDetails(token, error.data), storage.getToken, onUnauthorizedCallback);
      }
      throw error;
    }

    if (isJsonResponse(response)) {
      return await response.json().catch(() => {
        throw new ApiError('Data dari server tidak dapat dibaca. Silakan coba lagi.', response.status);
      });
    }
    const body = await response.text();
    if (body && response.headers.get('content-type')?.includes('text/html')) {
      throw new ApiError('Data dari server tidak dapat dibaca. Silakan coba lagi.', response.status);
    }
    return body ? { message: body } : {};
  } catch (error) {
    if (options.signal?.aborted || error instanceof ApiError) {
      throw error;
    }

    if (notifyOnUnauthorized) {
      notifyUnauthorized({ token, status: 0, code: 'ERR_SERVER_UNREACHABLE' }, storage.getToken, onUnauthorizedCallback);
    }
    throw new ApiError(SERVER_UNREACHABLE_MESSAGE, 0);
  }
};

// Gunakan penanganan sesi yang sama untuk unduhan dan permintaan JSON.
export const apiDownload = async (endpoint) => {
  const token = storage.getToken();
  let response;
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    notifyUnauthorized({ token, status: 0, code: 'ERR_SERVER_UNREACHABLE' }, storage.getToken, onUnauthorizedCallback);
    throw new ApiError(SERVER_UNREACHABLE_MESSAGE, 0);
  }
  if (!response.ok) {
    const error = await readResponseError(response, 'Berkas tidak dapat diunduh. Silakan coba lagi.');
    if (response.status === 401) {
      notifyUnauthorized(unauthorizedDetails(token, error.data), storage.getToken, onUnauthorizedCallback);
    }
    throw error;
  }
  return response;
};
