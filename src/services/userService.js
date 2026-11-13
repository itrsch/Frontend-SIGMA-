/**
 * @file userService.js
 * @description Layer Layanan Domain Manajemen Pengguna & Otorisasi RBAC
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * Terintegrasi ke REST API Backend Go (`/api/secure/users`).
 */

import { apiClient } from './apiClient';

export const userService = {
  /**
   * Mengambil daftar pengguna dengan filter, pencarian, dan pagination.
   * Path: GET /api/secure/users
   * Hak Akses: Super Admin, IT Support
   * 
   * @param {Object} [params={}] - Parameter pencarian dan filter
   * @param {string} [params.search=''] - Keyword pencarian (nama, NIK, email, username)
   * @param {string} [params.role=''] - Filter role pengguna
   * @param {string} [params.status=''] - Filter status ('Aktif' | 'Nonaktif')
   * @param {number} [params.page=1] - Halaman data
   * @param {number} [params.limit=10] - Jumlah data per halaman
   * @returns {Promise<{ data: Array, summary: Object, pagination: Object }>}
   */
  getUsers: async (params = {}) => {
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
    const response = await apiClient(`/api/secure/users${queryString}`, {
      method: 'GET',
    });

    return {
      data: Array.isArray(response.data) ? response.data : [],
      summary: response.summary || {
        total_pengguna: 0,
        user_aktif: 0,
        total_role: 0,
      },
      pagination: response.pagination || {
        current_page: 1,
        page: 1,
        limit: 10,
        total_records: 0,
        total_pages: 1,
      },
    };
  },

  /**
   * Mengambil detail profil lengkap pengguna berdasarkan ID atau NIK.
   * Path: GET /api/secure/users/:id
   * Hak Akses: Super Admin, IT Support
   * 
   * @param {string} id - UUID atau NIK pengguna
   * @returns {Promise<Object>} Detail profil pengguna
   */
  getUserDetail: async (id) => {
    if (!id) throw new Error('ID atau NIK pengguna wajib disertakan.');

    const response = await apiClient(`/api/secure/users/${encodeURIComponent(id)}`, {
      method: 'GET',
    });

    return response.data || response;
  },

  /**
   * Mengambil daftar opsi resmi form pengguna (Roles, Units, Positions/Jabatan, Tipe Pegawai).
   * Path: GET /api/secure/users/options
   * Hak Akses: Super Admin, IT Support
   * 
   * @returns {Promise<{ roles: string[], units: string[], positions: string[], employee_types: string[] }>}
   */
  getUserOptions: async () => {
    const response = await apiClient('/api/secure/users/options', {
      method: 'GET',
    });

    return response.data || response;
  },

  /**
   * Membuat pengguna baru dalam sistem.
   * Path: POST /api/secure/users
   * Hak Akses: Super Admin ONLY
   * 
   * @param {Object} userData - Data pengguna baru
   * @returns {Promise<Object>} Pengguna yang berhasil dibuat
   */
  createUser: async (userData) => {
    const response = await apiClient('/api/secure/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    return response.data || response;
  },

  /**
   * Memperbarui data profil pengguna dan/atau password.
   * Path: PUT /api/secure/users/:id
   * Hak Akses: Super Admin ONLY
   * 
   * @param {string} id - UUID atau NIK pengguna
   * @param {Object} userData - Data perubahan pengguna
   * @returns {Promise<Object>} Data pengguna yang telah diperbarui
   */
  updateUser: async (id, userData) => {
    if (!id) throw new Error('ID pengguna wajib disertakan untuk pembaruan.');

    const response = await apiClient(`/api/secure/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });

    return response.data || response;
  },

  /**
   * Menghapus akun pengguna dari sistem.
   * Path: DELETE /api/secure/users/:id
   * Hak Akses: Super Admin ONLY
   * 
   * @param {string} id - UUID atau NIK pengguna yang akan dihapus
   * @returns {Promise<Object>} Response status berhasil
   */
  deleteUser: async (id) => {
    if (!id) throw new Error('ID pengguna wajib disertakan untuk penghapusan.');

    const response = await apiClient(`/api/secure/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });

    return response;
  },

  /**
   * Mengunggah berkas gambar tanda tangan digital pengguna.
   * Path: POST /api/secure/users/:id/signature
   * Hak Akses: Super Admin ONLY
   * 
   * @param {string} id - UUID atau NIK pengguna
   * @param {File} file - Berkas gambar (.png, .jpg, .jpeg, maks 2MB)
   * @returns {Promise<Object>} Data pengguna terbaru beserta path signature_url
   */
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
