/**
 * @file sensorService.js
 * @description Layer Layanan Domain Sensor & Telemetri (Sensor API Client Integration)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 */

import { apiClient } from '../api/apiClient';

export const sensorService = {
  /**
   * Mengambil data telemetri sensor dashboard dari endpoint backend.
   * Path: GET /api/secure/dashboard/sensors
   * 
   * @returns {Promise<Array>} Array of sensor dashboard objects
   */
  getDashboardSensors: async () => {
    const data = await apiClient('/api/secure/dashboard/sensors', {
      method: 'GET',
    });

    return data.data || [];
  },

  /**
   * Mengambil riwayat telemetri data sensor dari backend.
   * Path: GET /api/secure/sensor/history
   * 
   * @param {string} [sensorId]
   * @param {number} [limit=100] 
   * @returns {Promise<Array>}
   */
  getSensorHistory: async (sensorId = '', limit = 100) => {
    const query = new URLSearchParams();
    if (sensorId) query.append('sensor_id', sensorId);
    if (limit) query.append('limit', limit);

    const queryString = query.toString() ? `?${query.toString()}` : '';
    const data = await apiClient(`/api/secure/sensor/history${queryString}`, {
      method: 'GET',
    });

    return data.data || [];
  },
};
