import { readServerExport } from '../utils/serverExport.js';
/**
 * @file auditLogService.js
 * @description Layer Layanan Domain Riwayat Sesi Audit Log
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * Terintegrasi ke REST API Backend Go (`/api/secure/audit`).
 */

import { apiClient } from './apiClient';
import { storage } from '../utils/storage';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
const BASE_URL = rawBaseUrl && rawBaseUrl.trim() !== '' ? rawBaseUrl.trim().replace(/\/+$/, '') : '';

export const auditLogService = {
  /**
   * Mengambil riwayat audit log aktivitas sesi dengan filter pencarian, role, rentang waktu, dan paginasi.
   * Path: GET /api/secure/audit/logs
   * Hak Akses: Super Admin, IT Support
   *
   * @param {Object} [params={}] - Parameter pencarian dan filter
   * @param {string} [params.search=''] - Keyword pencarian nama pengguna
   * @param {string} [params.role=''] - Filter role pengguna
   * @param {string} [params.start_date=''] - Tanggal awal filter
   * @param {string} [params.end_date=''] - Tanggal akhir filter
   * @param {number} [params.page=1] - Halaman data (default: 1)
   * @param {number} [params.limit=8] - Limit data per halaman (default: 8 sesuai desain UI)
   * @returns {Promise<{ data: Array, pagination: Object }>}
   */
  getAuditLogs: async (params = {}) => {
    const query = new URLSearchParams();

    if (params.search) {
      query.append('search', params.search.trim());
    }
    if (params.role && params.role !== 'ALL' && params.role !== 'Semua Role') {
      query.append('role', params.role.trim());
    }
    if (params.start_date) {
      query.append('start_date', params.start_date.trim());
    }
    if (params.end_date) {
      query.append('end_date', params.end_date.trim());
    }
    if (params.page) {
      query.append('page', params.page);
    }
    if (params.limit) {
      query.append('limit', params.limit);
    }

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const response = await apiClient(`/api/secure/audit/logs${queryString}`, {
      method: 'GET',
    });

    return {
      data: Array.isArray(response.data) ? response.data : [],
      pagination: response.pagination || {
        current_page: 1,
        per_page: 8,
        total_records: 0,
        total_pages: 1,
      },
    };
  },

  /**
   * Mengunduh berkas ekspor resmi riwayat audit log dari backend Go (.xlsx atau .pdf).
   * Path: GET /api/secure/audit/export
   * Hak Akses: Khusus Super Admin
   *
   * @param {Object} [params={}] - Parameter ekspor { format: 'xlsx'|'pdf', role, start_date, end_date, search }
   * @returns {Promise<boolean>}
   */
  exportAuditLogs: async (params = {}) => {
    const query = new URLSearchParams();

    const format = (params.format || 'xlsx').toLowerCase().includes('pdf') ? 'pdf' : 'xlsx';
    query.append('format', format);

    if (params.role && params.role !== 'ALL' && params.role !== 'Semua Role') {
      query.append('role', params.role.trim());
    }
    if (params.start_date) {
      query.append('start_date', params.start_date.trim());
    }
    if (params.end_date) {
      query.append('end_date', params.end_date.trim());
    }
    if (params.search) {
      query.append('search', params.search.trim());
    }

    const url = `${BASE_URL}/api/secure/audit/export?${query.toString()}`;
    const token = storage.getToken();

    const headers = {};
    if (token && token !== 'guest-demo-token') {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, { method: 'GET', headers });

    if (!response.ok) {
      let errText = `Gagal mengunduh berkas ekspor audit log (Status: ${response.status})`;
      try {
        const errJson = await response.json();
        if (errJson?.error || errJson?.message) errText = errJson.error || errJson.message;
      } catch {
        // Fallback jika bukan respons JSON
      }
      throw new Error(errText);
    }

    const { blob, filename } = await readServerExport(response, format, `Riwayat_Audit_Log.${format}`);
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);

    return true;
  },

  /**
   * Mengunggah berkas Excel (.xlsx) atau PDF (.pdf) untuk mengimpor riwayat audit log.
   * Path: POST /api/secure/audit/import
   * Hak Akses: Khusus Super Admin
   *
   * @param {File} file - Berkas .xlsx atau .pdf yang akan diimpor
   * @returns {Promise<Object>} Response status impor dari server
   */
  importAuditLogs: async (file) => {
    if (!file) throw new Error('Berkas wajib dipilih sebelum mengimpor.');

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'xlsx' && ext !== 'pdf') {
      throw new Error('Format berkas tidak didukung. Format yang didukung: .xlsx, .pdf');
    }

    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient('/api/secure/audit/import', {
      method: 'POST',
      body: formData,
    });

    return response;
  },
};
