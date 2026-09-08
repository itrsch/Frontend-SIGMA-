import { apiClient } from '../api/apiClient';
import { storage } from '../../utils/storage';

export const authService = {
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

  logout: () => {
    storage.clearAll();
  },

  getCurrentUser: () => {
    return storage.getUser();
  },

  getToken: () => {
    return storage.getToken();
  },

  isAuthenticated: () => {
    const token = storage.getToken();
    return Boolean(token);
  },

  testProtectedStatus: async () => {
    return await apiClient('/api/secure/dashboard/status', {
      method: 'GET',
    });
  },
};
