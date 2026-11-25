
import { apiClient } from './apiClient';

export const userService = {
  getUsers: async (params = {}, signal) => {
    const query = new URLSearchParams();

    if (params.search) {
      query.append('search', params.search.trim());
    }
    if (params.role && params.role !== 'ALL') {
      query.append('role', params.role.trim());
    }
    if (params.status && params.status !== 'ALL') {
      query.append('status', params.status.trim());
    }
    if (params.page) {
      query.append('page', params.page);
    }
    if (params.limit) {
      query.append('limit', params.limit);
    }

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const response = await apiClient(`/api/secure/users${queryString}`, { signal });

    return {
      data: Array.isArray(response.data) ? response.data : [],
      summary: response.summary || {
        total_users: 0,
        active_users: 0,
        roles_count: 0,
      },
      pagination: response.pagination || {
        current_page: 1,
        per_page: 10,
        total_records: 0,
        total_pages: 1,
      },
    };
  },

  getUserDetail: async (id) => {
    if (!id) throw new Error('ID atau NIK pengguna wajib disertakan.');

    const response = await apiClient(`/api/secure/users/${encodeURIComponent(id)}`, {
      method: 'GET',
    });

    return response.data || response;
  },

  getUserOptions: async () => {
    const response = await apiClient('/api/secure/users/options', {
      method: 'GET',
    });

    return response.data || response;
  },

  createUser: async (userData) => {
    const response = await apiClient('/api/secure/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    return response.data || response;
  },

  updateUser: async (id, userData) => {
    if (!id) throw new Error('ID pengguna wajib disertakan untuk pembaruan.');

    const response = await apiClient(`/api/secure/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });

    return response.data || response;
  },

  deleteUser: async (id) => {
    if (!id) throw new Error('ID pengguna wajib disertakan untuk penghapusan.');

    const response = await apiClient(`/api/secure/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });

    return response;
  },

  uploadSignature: async (id, file) => {
    if (!id) throw new Error('ID pengguna wajib disertakan untuk unggah tanda tangan.');
    if (!file) throw new Error('Berkas tanda tangan wajib disertakan.');

    const formData = new FormData();
    formData.append('signature', file);

    const response = await apiClient(`/api/secure/users/${encodeURIComponent(id)}/signature`, {
      method: 'POST',
      body: formData,
    });

    return response.data || response;
  },
};
