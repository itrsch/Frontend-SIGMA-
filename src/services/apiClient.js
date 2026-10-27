/**
 * @file apiClient.js
 * @description Modul Klien HTTP Terpusat (API Client Abstraction)
 */

import { storage } from '../utils/storage';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

let onUnauthorizedCallback = null;

/**
 * Mendaftarkan fungsi callback yang dipanggil saat terjadi HTTP 401 (Unauthorized).
 * 
 * @param {Function} callback - Fungsi callback logout
 */
export const setUnauthorizedCallback = (callback) => {
  onUnauthorizedCallback = callback;
};

export class ApiError extends Error {
  /**
   * @param {string} message - Pesan kesalahan
   * @param {number} status - Kode HTTP status (contoh: 400, 401, 429, 500)
   * @param {Object|null} data - Payload response JSON backend
   */
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Fungsi pembungkus HTTP fetch untuk berkomunikasi dengan REST API Backend.
 * 
 * @param {string} endpoint - Path API endpoint
 * @param {Object} [options={}] - Opsi request fetch (method, body, headers, dll.)
 * @returns {Promise<Object>} Response data JSON backend
 * @throws {ApiError} Jika response HTTP tidak sukses
 */
export const apiClient = async (endpoint, options = {}) => {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;

  const token = storage.getToken();

  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  if (token && token !== 'guest-demo-token') {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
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

      if (response.status === 401) {
        if (onUnauthorizedCallback) {
          onUnauthorizedCallback();
        }
      }

      throw new ApiError(errorMessage, response.status, data);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      'Server tidak dapat dihubungi. Silakan periksa koneksi atau coba kembali nanti.',
      0
    );
  }
};
