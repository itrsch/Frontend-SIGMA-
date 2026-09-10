/**
 * @file authService.js
 * @description Layer Layanan Autentikasi (Auth Service Domain Abstraction)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Mengisolasi logika komunikasi API autentikasi dari komponen UI.
 */

import { apiClient } from '../api/apiClient';
import { storage } from '../../utils/storage';

export const authService = {
  /**
   * Melakukan request login dengan mengirimkan NIK Karyawan & Password ke backend Go.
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

    if (data.token) {
      storage.setToken(data.token);
    }

    if (data.user) {
      storage.setUser(data.user);
    }

    return {
      token: data.token,
      user: data.user,
      message: data.message,
    };
  },

  /**
   * Menghapus seluruh data sesi pengguna dari storage lokal.
   */
  logout: () => {
    storage.clearAll();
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
    return Boolean(token);
  },

  /**
   * Menguji verifikasi token terproteksi ke endpoint backend (`GET /api/secure/dashboard/status`).
   * @returns {Promise<Object>} Response status backend
   */
  testProtectedStatus: async () => {
    return await apiClient('/api/secure/dashboard/status', {
      method: 'GET',
    });
  },
};
