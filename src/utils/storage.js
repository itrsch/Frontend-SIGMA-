/**
 * @file storage.js
 * @description Modul Utility Abstraksi LocalStorage
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Mengabstraksi akses membaca, menyimpan, dan menghapus token JWT & data profil pengguna.
 */

const TOKEN_KEY = 'sigma_auth_token';
const USER_KEY = 'sigma_auth_user';

export const storage = {
  /**
   * Mengambil token JWT dari localStorage.
   * @returns {string|null} Token JWT
   */
  getToken: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  /**
   * Menyimpan token JWT ke localStorage.
   * @param {string} token - Token JWT
   */
  setToken: (token) => {
    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      }
    } catch (e) {
      console.error('Gagal menyimpan token ke storage:', e);
    }
  },

  /**
   * Mengambil data pengguna tersimpan dari localStorage.
   * @returns {Object|null} Object profil user
   */
  getUser: () => {
    try {
      const userStr = localStorage.getItem(USER_KEY);
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  },

  /**
   * Menyimpan data pengguna ke localStorage.
   * @param {Object} user - Object profil user
   */
  setUser: (user) => {
    try {
      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      }
    } catch (e) {
      console.error('Gagal menyimpan user ke storage:', e);
    }
  },

  /**
   * Menghapus token JWT dari localStorage.
   */
  removeToken: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch (e) {
      console.error('Gagal menghapus token:', e);
    }
  },

  /**
   * Menghapus data pengguna dari localStorage.
   */
  removeUser: () => {
    try {
      localStorage.removeItem(USER_KEY);
    } catch (e) {
      console.error('Gagal menghapus user:', e);
    }
  },

  /**
   * Menghapus seluruh data autentikasi dari localStorage.
   */
  clearAll: () => {
    storage.removeToken();
    storage.removeUser();
  },
};
