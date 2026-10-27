import { getExportFileName } from '../utils/sensorExportName';
/**

 * @file sensorService.js

 * @description Layer Layanan Domain Sensor & Telemetri (Sensor API Client Integration)

 * Terintegrasi ke REST API Backend Go RS Citra Husada SIGMA.

 */



import { apiClient } from './apiClient';

import { storage } from '../utils/storage';



export const sensorService = {

  /**

   * Mengambil data tabel manajemen sensor dan ringkasan status perangkat IoT.

   * Endpoint: GET /api/secure/sensor/management

   * 

   * @param {Object} [params={}] - Parameter filter pencarian

   * @param {string} [params.search=''] - Keyword pencarian (nama, kode sensor, kondisi)

   * @param {string} [params.sensor_type=''] - Filter tipe sensor

   * @param {string} [params.status=''] - Filter status

   * @returns {Promise<{ data: Array, summary: { total_sensor: number, online: number, offline: number } }>}

   */

  getSensorManagement: async (params = {}) => {

    const query = new URLSearchParams();

    if (params.search) query.append('search', params.search.trim());

    if (params.sensor_type && params.sensor_type !== 'ALL') query.append('sensor_type', params.sensor_type.trim());

    if (params.status && params.status !== 'ALL') query.append('status', params.status.trim());



    const queryString = query.toString() ? `?${query.toString()}` : '';

    const result = await apiClient(`/api/secure/sensor/management${queryString}`, {

      method: 'GET',

    });



    return {

      data: Array.isArray(result?.data) ? result.data : [],

      summary: result?.summary || {

        total_sensor: Array.isArray(result?.data) ? result.data.length : 0,

        online: 0,

        offline: 0,

      },

    };

  },



  /**

   * Mengambil daftar riwayat telemetri data sensor (dengan filter tanggal & paginasi).

   * Endpoint: GET /api/secure/sensor/history

   * 

   * @param {Object} [filters={}] - Filter parameter { sensor_id, sensor_code, start_date, end_date, limit, page }

   * @param {boolean} [exporting=false] - True jika request untuk keperluan data ekspor

   * @returns {Promise<{ data: Array, total: number, pagination?: Object, sensor?: Object, limited: boolean }>}

   */

  listHistory: async (filters = {}, exporting = false) => {

    const query = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {

      if (value !== '' && value != null) {

        query.append(key, value);

      }

    });



    // Backend menerima query param sensor_id dan sensor_code secara interchangeable
    if (filters.sensor_code) {
      query.set('sensor_code', filters.sensor_code);
      query.set('sensor_id', filters.sensor_code);
    } else if (filters.sensor_id) {
      query.set('sensor_code', filters.sensor_id);
      query.set('sensor_id', filters.sensor_id);
    }



    const endpoint = `/api/secure/sensor/${exporting ? 'export' : 'history'}?${query.toString()}`;

    const result = await apiClient(endpoint);



    if (!Array.isArray(result?.data)) {

      throw new Error(exporting

        ? 'Ekspor belum tersedia: server belum mengirimkan data riwayat untuk diunduh.'

        : 'Respons riwayat sensor tidak valid. Silakan coba lagi.');

    }



    const hasTotal = Number.isInteger(result.total) && result.total >= 0;

    let rows = result.data;

    if (!hasTotal) {

      rows = rows.filter((row) => {

        const at = Date.parse(row.recorded_at);

        const sid = filters.sensor_id || filters.sensor_code;

        return (!sid || row.sensor_id === sid) &&

          (!filters.start_date || at >= Date.parse(`${filters.start_date}T00:00:00+07:00`)) &&

          (!filters.end_date || at < Date.parse(`${filters.end_date}T00:00:00+07:00`) + 86400000);

      });

    }



    return {

      ...result,

      data: rows,

      total: hasTotal ? result.total : rows.length,

      pagination: result.pagination,

      sensor: result.sensor,

      limited: !hasTotal,

    };

  },



  /**

   * Mengunduh file ekspor resmi langsung yang digenerate oleh Backend Go (format .xlsx multi-sheet atau .pdf A4).

   * Endpoint: GET /api/secure/sensor/export?format=excel|pdf

   * 

   * @param {Object} [params={}] - Parameter ekspor { sensor_code, sensor_id, start_date, end_date, format }

   * @returns {Promise<boolean>}

   */

  downloadServerExport: async (params = {}) => {

    const query = new URLSearchParams();



    // Dukungan multi-sensor (bisa pilih beberapa sensor atau semua)

    if (Array.isArray(params.sensor_ids) && params.sensor_ids.length > 0) {

      params.sensor_ids.forEach((id) => {

        if (id && id !== 'ALL') {

          query.append('sensor_id', id);

          query.append('sensor_code', id);

        }

      });

      const validIds = params.sensor_ids.filter((id) => id && id !== 'ALL');

      if (validIds.length > 0) {

        query.set('sensors', validIds.join(','));

      }

    } else {

      const sensorCode = params.sensor_code || params.sensor_id;

      if (sensorCode && sensorCode !== 'ALL' && sensorCode !== 'all') {

        query.append('sensor_code', sensorCode);

        query.append('sensor_id', sensorCode);

      }

    }



    if (params.start_date) query.append('start_date', params.start_date);

    if (params.end_date) query.append('end_date', params.end_date);

    

    const format = (params.format || 'excel').toLowerCase().includes('pdf') ? 'pdf' : 'excel';

    query.append('format', format);



    const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

    const url = `${BASE_URL}/api/secure/sensor/export?${query.toString()}`;

    const token = storage.getToken();



    const headers = {};

    if (token && token !== 'guest-demo-token') {

      headers['Authorization'] = `Bearer ${token}`;

    }



    const response = await fetch(url, { method: 'GET', headers });

    if (!response.ok) {

      let errText = `Gagal mengunduh file ekspor dari server (Status: ${response.status})`;

      try {

        const errJson = await response.json();

        if (errJson?.error || errJson?.message) errText = errJson.error || errJson.message;

      } catch {

        // Gunakan default message jika respons bukan format JSON

      }

      throw new Error(errText);

    }



    // Hitung nama default sesuai format resmi backend jika Content-Disposition tidak dapat dibaca di header
    const defaultFilename = params.filename || getExportFileName({
      sensorCodes: params.sensor_codes || params.sensor_ids || params.sensor_id,
      isAll: params.is_all || (!params.sensor_id || params.sensor_id === 'ALL'),
      startDate: params.start_date,
      endDate: params.end_date,
      format: format,
    });

    let filename = defaultFilename;
    const disposition = response.headers.get('content-disposition');
    if (disposition && disposition.includes('filename=')) {
      const match = disposition.match(/filename=["']?([^"';]+)["']?/i);
      if (match && match[1]) filename = match[1].trim();
    }



    const blob = await response.blob();

    const downloadUrl = window.URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = downloadUrl;

    link.download = filename;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000);

    return true;

  },



  /**

   * Mengimpor kumpulan riwayat rekaman sensor (batch insert) ke server.

   * Endpoint: POST /api/secure/sensor/import

   * 

   * @param {Array<Object>} rows - Array data { sensor_id, sensor_value, recorded_at }

   * @returns {Promise<{ success: boolean, inserted: number, skipped: number }>}

   */

  importHistory: (fileOrRows) => {
    if (fileOrRows instanceof File || fileOrRows instanceof Blob) {
      const formData = new FormData();
      formData.append('file', fileOrRows);
      return apiClient('/api/secure/sensor/import', {
        method: 'POST',
        body: formData,
      });
    }
    return apiClient('/api/secure/sensor/import', {
      method: 'POST',
      body: JSON.stringify({ rows: fileOrRows }),
    });
  },



  /**

   * Mengambil data telemetri snapshot live 9 sensor dashboard.

   * Endpoint: GET /api/secure/dashboard/sensors

   * 

   * @returns {Promise<Array>} Array data sensor

   */

  getDashboardSensors: async () => {

    const data = await apiClient('/api/secure/dashboard/sensors', {

      method: 'GET',

    });



    if (!Array.isArray(data?.data)) throw new Error('Respons data sensor tidak valid.');

    return data.data;

  },



  /**

   * Mengambil riwayat telemetri data sensor berdasarkan sensor_id atau sensor_code.

   * Endpoint: GET /api/secure/sensor/history

   * 

   * @param {string} [sensorId=''] - Kode sensor (misal SHU-01) atau UUID

   * @param {number} [limit=100] - Batas jumlah data

   * @returns {Promise<Array>} Array data riwayat

   */

  getSensorHistory: async (sensorId = '', limit = 100) => {

    const query = new URLSearchParams();

    if (sensorId) {

      query.append('sensor_id', sensorId);

      query.append('sensor_code', sensorId);

    }

    if (limit) query.append('limit', limit);



    const queryString = query.toString() ? `?${query.toString()}` : '';

    const data = await apiClient(`/api/secure/sensor/history${queryString}`, {

      method: 'GET',

    });



    return data?.data || [];

  },

};

