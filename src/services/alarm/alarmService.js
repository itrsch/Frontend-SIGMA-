/**
 * @file alarmService.js
 * @description Layer Layanan Domain Alarm & Peringatan (Alarm API Client Integration)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 */

import { apiClient } from '../api/apiClient';

export const alarmService = {
  /**
   * Mengambil daftar alarm aktif atau riwayat alarm dari backend Go.
   * Path: GET /api/secure/alarm/list
   * 
   * @param {Object} [params={}] - Filter parameter (status: 'ACTIVE' | 'RESOLVED', limit: number)
   * @returns {Promise<Array>} Array of alarm objects
   */
  getAlarms: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.limit) query.append('limit', params.limit);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const data = await apiClient(`/api/secure/alarm/list${queryString}`, {
      method: 'GET',
    });

    return data.data || [];
  },

  /**
   * Mengambil riwayat lengkap alarm dari endpoint history
   * Path: GET /api/secure/alarm/history
   * 
   * @param {number} [limit=50] - Batas jumlah data alarm yang diambil
   * @returns {Promise<Array>} Array of alarm history objects
   */
  getAlarmHistory: async (limit = 50) => {
    const data = await apiClient(`/api/secure/alarm/history?limit=${limit}`, {
      method: 'GET',
    });

    return data.data || [];
  },
};
