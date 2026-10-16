/**
 * @file sensorService.js
 * @description Layer Layanan Domain Sensor & Telemetri (Sensor API Client Integration)
 */

import { apiClient } from '../api/apiClient';

export const sensorService = {
  listHistory: async (filters = {}, exporting = false) => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== '' && value != null));
    const result = await apiClient(`/api/secure/sensor/${exporting ? 'export' : 'history'}?${query}`);
    if (!Array.isArray(result?.data)) {
      throw new Error(exporting
        ? 'Ekspor belum tersedia: server belum mengirimkan data riwayat untuk diunduh.'
        : 'Respons riwayat sensor tidak valid. Silakan coba lagi.');
    }
    const hasTotal = Number.isInteger(result.total) && result.total >= 0;
    // Older servers return only a limited array and do not support pagination.
    let rows = result.data;
    if (!hasTotal) {
      rows = rows.filter((row) => {
        const at = Date.parse(row.recorded_at);
        return (!filters.sensor_id || row.sensor_id === filters.sensor_id) &&
          (!filters.start_date || at >= Date.parse(`${filters.start_date}T00:00:00+07:00`)) &&
          (!filters.end_date || at < Date.parse(`${filters.end_date}T00:00:00+07:00`) + 86400000);
      });
    }
    return { ...result, data: rows, total: hasTotal ? result.total : rows.length, limited: !hasTotal };
  },
  importHistory: (rows) => apiClient('/api/secure/sensor/import', {
    method: 'POST', body: JSON.stringify({ rows }),
  }),
  /**
   * Mengambil data telemetri sensor dashboard.
   * 
   * @returns {Promise<Array>}
   */
  getDashboardSensors: async () => {
    const data = await apiClient('/api/secure/dashboard/sensors', {
      method: 'GET',
    });

    if (!Array.isArray(data.data)) throw new Error('Respons data sensor tidak valid.');
    return data.data;
  },

  /**
   * Mengambil riwayat telemetri data sensor.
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
