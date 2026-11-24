/**
 * @file authService.js
 * @description Layer Layanan Autentikasi (Auth Service Domain Abstraction)
 */

import { apiClient, BASE_URL } from './apiClient';
import { readSession } from '../utils/authSession';
import { storage } from '../utils/storage';

export const authService = {
  sendSessionEvent: (event, { token, tabId, keepalive = false }) => fetch(
    `${BASE_URL}/api/secure/${event}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ tab_id: tabId }),
      keepalive,
      signal: AbortSignal.timeout(10_000),
    },
  ),
  /**
   * 
   * @param {string} nik - NIK Karyawan
   * @param {string} password - Password akun
   * @returns {Promise<Object>} Object berisi (token, user, message)
   */
  login: async (nik, password) => {
    const data = await apiClient('/api/login', {
      method: 'POST',
      body: JSON.stringify({ nik, password }),
    });

    const token = data?.data?.token || data?.token;
    const user = data?.data?.user || data?.user;

    const session = readSession(token, user);
    if (!session) {
      storage.clearAll();
      throw new Error('Sesi login tidak valid. Pastikan jam pada perangkat Anda dan server tersinkronisasi.');
    }
    storage.setToken(session.token);
    storage.setUser(session.user);

    return {
      token: session.token,
      user: session.user,
      message: data?.message || 'Login berhasil',
    };
  },

  /**
   * Mengakhiri sesi pengguna:
   * Mengirim request ke endpoint backend (`POST /api/secure/logout`) untuk pencatatan audit log,
   * serta membersihkan seluruh data sesi pengguna dari storage lokal.
   * 
   * @returns {Promise<void>}
   */
  logout: async () => {
    const token = storage.getToken();
    storage.clearAll();
    if (token && token !== 'guest-demo-token') {
      await apiClient('/api/secure/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(10_000),
      }).catch((err) => {
        // Log warning jika offline/expired, namun jangan blokir proses logout lokal
        console.warn('Pemberitahuan logout ke backend dilewati:', err.message);
      });
    }
  },

  /**
   * Mengambil data pengguna aktif saat ini dari storage lokal.
   * @returns {Object|null} Data pengguna
   */
  getCurrentUser: () => {
    return storage.getUser();
  },

  /**
   * Mengambil token JWT aktif dari storage lokal.
   * @returns {string|null} Token JWT
   */
  getToken: () => {
    return storage.getToken();
  },

  /**
   * Memeriksa apakah pengguna memiliki token aktif di storage.
   * @returns {boolean} True jika memiliki token
   */
  isAuthenticated: () => {
    const token = storage.getToken();
    return Boolean(readSession(token, storage.getUser()));
  },

  /**
   * Menguji verifikasi token terproteksi ke endpoint backend (`GET /api/secure/dashboard/status`).
   * @returns {Promise<Object>} Response status backend
   */
  testProtectedStatus: async () => {
    return await apiClient('/api/secure/dashboard/status', {
      method: 'GET',
      signal: AbortSignal.timeout(10_000),
      // AuthContext handles a rejected stored session during startup.
      notifyOnUnauthorized: false,
    });
  },
};
