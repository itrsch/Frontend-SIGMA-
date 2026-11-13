import { readServerExport } from '../utils/serverExport.js';
import { getExportFileName } from '../utils/sensorExportName.js';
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



    const hasTotal = result.total != null && !isNaN(Number(result.total)) && Number(result.total) >= 0;
    const totalCount = hasTotal ? Number(result.total) : result.data.length;
    const rows = result.data;



    return {

      ...result,

      data: rows,

      total: totalCount,

      pagination: result.pagination,

      sensor: result.sensor,

      limited: !hasTotal,

    };

  },



  /**

   * Mengunduh file ekspor resmi langsung yang digenerate oleh Backend Go (format .xlsx multi-sheet atau .pdf A4).

   * Endpoint: GET /api/secure/sensor/export?format=xlsx|pdf

   * 

   * @param {Object} [params={}] - Parameter ekspor { sensor_code, sensor_id, start_date, end_date, format }

   * @returns {Promise<boolean>}

   */

  downloadServerExport: async (params = {}) => {

    const query = new URLSearchParams();



    // Backend membaca satu nilai sensor_code berisi daftar kode dipisahkan koma.
    const sensorCodes = Array.isArray(params.sensor_ids) && params.sensor_ids.length
      ? params.sensor_ids
      : String(params.sensor_code || params.sensor_id || '').split(',');
    const selectedCodes = sensorCodes.map((id) => String(id).trim())
      .filter((id) => id && id.toUpperCase() !== 'ALL');
    if (selectedCodes.length) query.set('sensor_code', selectedCodes.join(','));

    if (params.start_date) query.append('start_date', params.start_date);

    if (params.end_date) query.append('end_date', params.end_date);

    

    const format = (params.format || 'xlsx').toLowerCase().includes('pdf') ? 'pdf' : 'xlsx';
    query.append('format', format);



    const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
    const BASE_URL = (rawBaseUrl && rawBaseUrl.trim() !== '') ? rawBaseUrl.trim().replace(/\/+$/, '') : '';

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

    const { blob, filename } = await readServerExport(response, format, defaultFilename);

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

    const list = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : null);
    if (!list) throw new Error('Respons data sensor tidak valid.');

    return list;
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


  /**
   * Mengonversi array threshold resmi dari backend menjadi array threshold_info
   * yang 100% presisi dan identik sesuai desain acuan Figma UI/UX RS Citra Husada.
   * 
   * @param {Array} rawThresholds - Array thresholds dari backend
   * @param {string} sensorIdentifier - Kode sensor (misal SHU-01, VBR-01) atau nama sensor
   * @param {string} [unit=''] - Satuan sensor (°C, %, dsb)
   * @returns {Array<{label: string, color: string}>}
   */
  mapThresholdsToInfo: (rawThresholds, sensorIdentifier = '', unit = '') => {
    const id = String(sensorIdentifier || '').toUpperCase();
    const isTemp = id.includes('SHU') || id.includes('TEMP') || id.includes('SUHU');
    const isHum = id.includes('HUM') || id.includes('LEMBAP') || id.includes('LEMBAB');
    const isSmoke = id.includes('SMK') || id.includes('ASAP') || id.includes('SMOKE');
    const isDoor = id.includes('DOOR') || id.includes('PINTU');
    const isVib = id.includes('VBR') || id.includes('GETAR') || id.includes('VIB');
    const isLeak = id.includes('LEAK') || id.includes('BOCOR') || id.includes('WATER');
    const isMotion = id.includes('MOV') || id.includes('GERAK') || id.includes('MOTION');

    // 1. Deteksi Asap (SMK-01): 2 baris statis
    if (isSmoke) {
      return [
        { label: 'Normal: Tidak Terdeteksi', color: 'emerald' },
        { label: 'Kritis: Terdeteksi', color: 'rose' },
      ];
    }

    // 2. Deteksi Kebocoran Air (LEAK-01): 2 baris statis
    if (isLeak) {
      return [
        { label: 'Normal: Tidak Terdeteksi', color: 'emerald' },
        { label: 'Kritis: Terdeteksi', color: 'rose' },
      ];
    }

    // 3. Deteksi Gerakan (MOV-01): 2 baris statis
    if (isMotion) {
      return [
        { label: 'Normal: Tidak terdeteksi', color: 'emerald' },
        { label: 'Kritis: Terdeteksi', color: 'rose' },
      ];
    }

    // 4. Pintu Ruang Server (DOOR-01): Normal: Tertutup, Peringatan: Terbuka ≥ X Menit
    if (isDoor) {
      let warnMinutes = 5;
      if (Array.isArray(rawThresholds) && rawThresholds.length > 0) {
        const warnItem = rawThresholds.find((t) => (t.severity_level || t.level) === 'Peringatan');
        if (warnItem) {
          const val = warnItem.value ?? warnItem.min_threshold;
          if (val !== undefined && val !== null && !isNaN(Number(val))) warnMinutes = Number(val);
        }
      }
      return [
        { label: 'Normal: Tertutup', color: 'emerald' },
        { label: `Peringatan: Terbuka ≥ ${warnMinutes} Menit`, color: 'amber' },
      ];
    }

    // 5. Deteksi Getaran (VBR-01): Normal: Tidak terdeteksi, Kritis: Terdeteksi ≥ X detik
    if (isVib) {
      let critSeconds = 5;
      if (Array.isArray(rawThresholds) && rawThresholds.length > 0) {
        const critItem = rawThresholds.find((t) => (t.severity_level || t.level) === 'Kritis');
        if (critItem) {
          const val = critItem.value ?? critItem.min_threshold;
          if (val !== undefined && val !== null && !isNaN(Number(val))) critSeconds = Number(val);
        }
      }
      return [
        { label: 'Normal: Tidak terdeteksi', color: 'emerald' },
        { label: `Kritis: Terdeteksi ≥ ${critSeconds} detik`, color: 'rose' },
      ];
    }

    // 6. Kelembapan (HUM-01, HUM-02): 3 baris terkonsolidasi
    if (isHum) {
      let cL = 29, wL = 30, norm = 40, wH = 61, cH = 71;
      if (Array.isArray(rawThresholds) && rawThresholds.length >= 3) {
        const critItems = rawThresholds.filter((t) => (t.severity_level || t.level) === 'Kritis');
        const warnItems = rawThresholds.filter((t) => (t.severity_level || t.level) === 'Peringatan');
        const normItem = rawThresholds.find((t) => (t.severity_level || t.level) === 'Normal');

        if (critItems[0]) cL = critItems[0].value ?? critItems[0].max_threshold ?? 29;
        if (warnItems[0]) wL = warnItems[0].value ?? warnItems[0].min_threshold ?? 30;
        if (normItem) norm = normItem.value ?? normItem.min_threshold ?? 40;
        if (warnItems[1]) wH = warnItems[1].value ?? warnItems[1].min_threshold ?? 61;
        if (critItems[1]) cH = critItems[1].value ?? critItems[1].min_threshold ?? 71;
      }
      return [
        { label: `Normal: ≥ ${norm} %`, color: 'emerald' },
        { label: `Peringatan: ≥ ${wL} % & ≥ ${wH} %`, color: 'amber' },
        { label: `Kritis: ≤ ${cL} & ≥ ${cH} %`, color: 'rose' },
      ];
    }

    // 7. Suhu (SHU-01, SHU-02): 3 baris standar
    if (isTemp) {
      let normMin = 0, warnMin = 27, critMin = 30;
      if (Array.isArray(rawThresholds) && rawThresholds.length >= 3) {
        const normItem = rawThresholds.find((t) => (t.severity_level || t.level) === 'Normal');
        const warnItem = rawThresholds.find((t) => (t.severity_level || t.level) === 'Peringatan');
        const critItem = rawThresholds.find((t) => (t.severity_level || t.level) === 'Kritis');

        if (normItem) normMin = normItem.value ?? normItem.min_threshold ?? 0;
        if (warnItem) warnMin = warnItem.value ?? warnItem.min_threshold ?? 27;
        if (critItem) critMin = critItem.value ?? critItem.min_threshold ?? 30;
      }
      return [
        { label: `Normal: ≥ ${normMin} °C`, color: 'emerald' },
        { label: `Peringatan: ≥ ${warnMin} °C`, color: 'amber' },
        { label: `Kritis: ≥ ${critMin} °C`, color: 'rose' },
      ];
    }

    // 8. Default fallback bila sensor kustom lainnya
    if (!Array.isArray(rawThresholds) || rawThresholds.length === 0) return [];
    return rawThresholds.map((t) => {
      const level = (t.severity_level || t.level || '').toLowerCase();
      let color = 'slate';
      if (level === 'normal') color = 'emerald';
      else if (level === 'peringatan' || level === 'warning') color = 'amber';
      else if (level === 'kritis' || level === 'critical') color = 'rose';

      let label = t.label;
      if (!label) {
        const op = t.operator ? `${t.operator} ` : '';
        const valStr = t.value !== undefined && t.value !== null ? `${t.value}` : '';
        const unitStr = unit && unit !== 'Boolean' ? ` ${unit}` : '';
        label = `${t.severity_level || t.level || 'Batas'}: ${op}${valStr}${unitStr}`.trim();
      }

      return { label, color };
    });
  },

  /**
   * Mengonversi data sensor hasil edit dari UI ke format payload resmi Backend Go
   * POST / PUT /api/secure/sensor/threshold
   * 
   * @param {Object} sensor - Objek sensor dari form
   * @returns {Object} Payload siap kirim ke API backend
   */
  buildThresholdPayload: (sensor) => {
    const sensorCode = (sensor.sensor_code || '').toUpperCase();
    const sensorName = (sensor.sensor_name || '').toLowerCase();
    const sensorType = sensor.sensor_type || '';

    const isTemp = sensorCode.startsWith('SHU') || sensorCode.startsWith('TEMP') || sensorName.includes('suhu') || sensorType === 'Suhu';
    const isHum = sensorCode.startsWith('HUM') || sensorName.includes('kelembap') || sensorName.includes('kelembab') || sensorType === 'Kelembapan';
    const isDoor = sensorCode.startsWith('DOOR') || sensorName.includes('pintu') || sensorType === 'Pintu';
    const isVib = sensorCode.startsWith('VBR') || sensorName.includes('getar') || sensorType === 'Getaran';

    const extractNum = (str, fallback = 0) => {
      if (str === null || str === undefined) return fallback;
      if (typeof str === 'number') return isNaN(str) ? fallback : str;
      const clean = String(str).replace(',', '.');
      const matches = clean.match(/[-+]?[0-9]*\.?[0-9]+/);
      return matches ? parseFloat(matches[0]) : fallback;
    };

    let thresholds = [];

    if (isHum) {
      const cL = extractNum(sensor.humCritLow, 29);
      const wL = extractNum(sensor.humWarnLow, 30);
      const n = extractNum(sensor.humNormal, 40);
      const wH = extractNum(sensor.humWarnHigh, 61);
      const cH = extractNum(sensor.humCritHigh, 71);

      thresholds = [
        { severity_level: 'Kritis', value: cL, min_threshold: 0, max_threshold: cL },
        { severity_level: 'Peringatan', value: wL, min_threshold: wL, max_threshold: Math.max(wL, n - 1) },
        { severity_level: 'Normal', value: n, min_threshold: n, max_threshold: Math.max(n, wH - 1) },
        { severity_level: 'Peringatan', value: wH, min_threshold: wH, max_threshold: Math.max(wH, cH - 1) },
        { severity_level: 'Kritis', value: cH, min_threshold: cH, max_threshold: 100 },
      ];
    } else if (isDoor) {
      const warnMinutes = extractNum(sensor.doorWarningVal || sensor.warningRange, 5);
      thresholds = [
        { severity_level: 'Normal', value: 0, min_threshold: 0, max_threshold: Math.max(0, warnMinutes - 1) },
        { severity_level: 'Peringatan', value: warnMinutes, min_threshold: warnMinutes, max_threshold: 1440 },
      ];
    } else if (isVib) {
      const critSeconds = extractNum(sensor.vibCriticalVal || sensor.criticalRange, 5);
      thresholds = [
        { severity_level: 'Normal', value: 0, min_threshold: 0, max_threshold: Math.max(0, critSeconds - 1) },
        { severity_level: 'Kritis', value: critSeconds, min_threshold: critSeconds, max_threshold: 3600 },
      ];
    } else if (isTemp) {
      const normMin = extractNum(sensor.tempNormalMin, 18);
      const warnMin = extractNum(sensor.tempWarnVal || sensor.warningRange, 28);
      const critMin = extractNum(sensor.tempCritVal || sensor.criticalRange, 30);

      thresholds = [
        { severity_level: 'Normal', value: normMin, min_threshold: normMin, max_threshold: Math.max(normMin, warnMin - 1) },
        { severity_level: 'Peringatan', value: warnMin, min_threshold: warnMin, max_threshold: Math.max(warnMin, critMin - 1) },
        { severity_level: 'Kritis', value: critMin, min_threshold: critMin, max_threshold: 100 },
      ];
    }

    const resolvedCode = String(sensor.sensor_code || '').trim().toUpperCase();
    const resolvedId = String(sensor.sensor_id || resolvedCode || (sensor.id !== undefined ? `SENSOR-${sensor.id}` : '')).trim();

    return {
      sensor_id: resolvedCode || resolvedId, // Wajib string (misal: "VBR-01", "SHU-01", "HUM-02") agar Go ShouldBindJSON tidak gagal
      sensor_name: String(sensor.sensor_name || '').trim(),
      sensor_code: resolvedCode || resolvedId,
      thresholds,
    };
  },

  /**
   * Mengirim pembaharuan threshold sensor ke API Backend Go
   * Endpoint: POST /api/secure/sensor/threshold
   * 
   * @param {Object} sensorData - Data sensor yang telah diedit
   * @returns {Promise<Object>} Respon dari backend
   */
  updateSensorThreshold: async (sensorData) => {
    const payload = sensorService.buildThresholdPayload(sensorData);
    if (!payload.thresholds || payload.thresholds.length === 0) {
      return { success: true, message: 'Sensor bersifat statis / tidak memerlukan update backend.' };
    }

    return apiClient('/api/secure/sensor/threshold', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

