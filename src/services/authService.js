
import { requestSignal } from '../utils/requestSignal';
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
      signal: requestSignal(10_000),
    },
  ),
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

  logout: async () => {
    const token = storage.getToken();
    storage.clearAll();
    if (token) {
      await apiClient('/api/secure/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        signal: requestSignal(10_000),
      }).catch((err) => {
        // Tetap keluar secara lokal meski backend tidak menjawab atau sesi sudah berakhir.
        console.warn('Pemberitahuan logout ke backend dilewati:', err.message);
      });
    }
  },

  getCurrentUser: () => {
    return storage.getUser();
  },

  getToken: () => {
    return storage.getToken();
  },

  isAuthenticated: () => {
    const token = storage.getToken();
    return Boolean(readSession(token, storage.getUser()));
  },

  testProtectedStatus: async () => {
    return await apiClient('/api/secure/dashboard/status', {
      method: 'GET',
      signal: requestSignal(10_000),
      // Validasi awal menyerahkan respons 401 ke AuthContext agar pesan sesi ditangani sekali.
      notifyOnUnauthorized: false,
    });
  },
};
