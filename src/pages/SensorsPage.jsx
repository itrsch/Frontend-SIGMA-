/**

 * @file SensorsPage.jsx

 * @description Halaman Manajemen dan Pengaturan Sensor Ruang Server

 * Disesuaikan presisi dengan desain UI/UX SIGMA IoT RS Citra Husada.

 */



import { useState, useEffect, useCallback } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';

import { SensorDetailModal } from '../components/sensors/SensorDetailModal';

import { SensorEditModal } from '../components/sensors/SensorEditModal';

import { SensorHistoryModal } from '../components/sensors/SensorHistoryModal';

import { useAuth } from '../hooks/useAuth';

import { sensorService } from '../services/sensorService';

import { showSuccessToast, showErrorToast } from '../utils/toast';

import { matchSensorItem } from '../utils/sensorValidation';

import { CustomSelect } from '../components/ui/CustomSelect';
import { storage } from '../utils/storage';



// 9 Sensor Resmi Standar Ruang Server RS Citra Husada (Threshold Sesuai Desain UI/UX Figma)

const BASE_SENSORS_CONFIG = [

  {

    id: 1,

    sensor_code: 'SHU-01',

    sensor_name: 'Suhu Ruang Server',

    current_value: 21.5,

    unit: '°C',

    status: 'NORMAL',

    kondisi_label: 'Peringatan',

    threshold_info: [

      { label: 'Normal: ≥ 0 °C', color: 'emerald' },

      { label: 'Peringatan: ≥ 27 °C', color: 'amber' },

      { label: 'Kritis: ≥ 30 °C', color: 'rose' },

    ],

  },

  {

    id: 2,

    sensor_code: 'SHU-02',

    sensor_name: 'Suhu Rak Server',

    current_value: null,

    unit: '°C',

    status: 'OFFLINE',

    threshold_info: [

      { label: 'Normal: ≥ 0 °C', color: 'emerald' },

      { label: 'Peringatan: ≥ 27 °C', color: 'amber' },

      { label: 'Kritis: ≥ 30 °C', color: 'rose' },

    ],

  },

  {

    id: 3,

    sensor_code: 'HUM-01',

    sensor_name: 'Kelembapan Ruang Server',

    current_value: 21.5,

    unit: '°C',

    status: 'NORMAL',

    kondisi_label: 'Kritis',

    threshold_info: [

      { label: 'Normal: ≥ 40 %', color: 'emerald' },

      { label: 'Peringatan: ≥ 30 % & ≥ 61 %', color: 'amber' },

      { label: 'Kritis: ≤29 & ≥71 %', color: 'rose' },

    ],

  },

  {

    id: 4,

    sensor_code: 'HUM-02',

    sensor_name: 'Kelembapan Rak Server',

    current_value: null,

    unit: '%',

    status: 'OFFLINE',

    threshold_info: [

      { label: 'Normal: ≥ 40 %', color: 'emerald' },

      { label: 'Peringatan: ≥ 30 % & ≥ 61 %', color: 'amber' },

      { label: 'Kritis: ≤ 29 & ≥ 71 %', color: 'rose' },

    ],

  },

  {

    id: 5,

    sensor_code: 'SMK-01',

    sensor_name: 'Deteksi Asap',

    current_value: 1,

    unit: 'Boolean',

    status: 'NORMAL',

    kondisi_val: 'Terdeteksi',

    kondisi_label: 'Kritis',

    threshold_info: [

      { label: 'Normal: Tidak Terdeteksi', color: 'emerald' },

      { label: 'Kritis: Terdeteksi', color: 'rose' },

    ],

  },

  {

    id: 6,

    sensor_code: 'DOOR-01',

    sensor_name: 'Pintu Ruang Server',

    current_value: 0,

    unit: 'Boolean',

    status: 'NORMAL',

    kondisi_val: 'Tertutup',

    kondisi_label: 'Normal',

    threshold_info: [

      { label: 'Normal: Tertutup', color: 'emerald' },

      { label: 'Peringatan: Terbuka ≥ 5 Menit', color: 'amber' },

    ],

  },

  {

    id: 7,

    sensor_code: 'VBR-01',

    sensor_name: 'Deteksi Getaran',

    current_value: 0,

    unit: 'Boolean',

    status: 'NORMAL',

    kondisi_val: 'Tidak Terdeteksi',

    kondisi_label: 'Normal',

    threshold_info: [

      { label: 'Normal: Tidak terdeteksi', color: 'emerald' },

      { label: 'Kritis: Terdeteksi ≥5 detik', color: 'rose' },

    ],

  },

  {

    id: 8,

    sensor_code: 'LEAK-01',

    sensor_name: 'Deteksi Kebocoran Air',

    current_value: 0,

    unit: 'Boolean',

    status: 'NORMAL',

    kondisi_val: 'Tidak Terdeteksi',

    kondisi_label: 'Normal',

    threshold_info: [

      { label: 'Normal: Tidak Terdeteksi', color: 'emerald' },

      { label: 'Kritis: Terdeteksi', color: 'rose' },

    ],

  },

  {

    id: 9,

    sensor_code: 'MOV-01',

    sensor_name: 'Deteksi Gerakan',

    current_value: 0,

    unit: 'Boolean',

    status: 'NORMAL',

    kondisi_val: 'Tidak Terdeteksi',

    kondisi_label: 'Normal',

    threshold_info: [

      { label: 'Normal: Tidak terdeteksi', color: 'emerald' },

      { label: 'Kritis: Terdeteksi', color: 'rose' },

    ],

  },

];



export const SensorsPage = () => {

  const { role } = useAuth();

  const canImport = ['Super Admin', 'IT Support'].includes(role);

  const canExport = ['Super Admin', 'IT Support', 'Guest'].includes(role);

  const [historyMode, setHistoryMode] = useState(null);

  const [apiSensors, setApiSensors] = useState([]);

  const [syncError, setSyncError] = useState('');

  const [sensorsList, setSensorsList] = useState(() => {
    try {
      localStorage.removeItem('sigma_sensor_thresholds_v1');
    } catch {
      // ignore
    }

    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem('sigma_sensor_thresholds_v2') || '{}');
    } catch {
      // ignore
    }
    return BASE_SENSORS_CONFIG.map((sensor) => {
      const custom = saved[sensor.sensor_code] || saved[String(sensor.id)];
      return {
        ...sensor,
        status: sensor.status || 'OFFLINE',
        threshold_info: custom?.threshold_info || sensor.threshold_info,
        normalRange: custom?.normalRange,
        warningRange: custom?.warningRange,
        criticalRange: custom?.criticalRange,
      };
    });
  });

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');

  const [serverSummary, setServerSummary] = useState(null);



  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [highlightedSensorCode, setHighlightedSensorCode] = useState(null);

  // State modal Detail & Edit
  const [selectedSensor, setSelectedSensor] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const currentUser = storage.getUser();
  const canEditThreshold = currentUser?.role === 'Super Admin' || currentUser?.role === 'IT Support';

  // Tangani navigasi langsung dari panel notifikasi ke sensor yang dituju
  useEffect(() => {
    const targetParam = searchParams.get('sensor') || location.state?.targetSensor;
    if (!targetParam || sensorsList.length === 0) return;

    const lowerTarget = targetParam.toLowerCase();
    const matched = sensorsList.find((s) => {
      const code = (s.sensor_code || '').toLowerCase();
      const name = (s.sensor_name || '').toLowerCase();
      const id = String(s.id || s.sensor_id || '').toLowerCase();
      return code === lowerTarget || name.includes(lowerTarget) || id === lowerTarget;
    });

    if (matched) {
      setHighlightedSensorCode(matched.sensor_code);
      setSelectedSensor(matched);
      setDetailModalOpen(true);

      setTimeout(() => {
        const row = document.getElementById(`sensor-row-${matched.sensor_code}`);
        if (row) {
          row.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 350);

      const timer = setTimeout(() => {
        setHighlightedSensorCode(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [searchParams, location.state, sensorsList]);



  const handleOpenDetail = (sensor) => {

    setSelectedSensor(sensor);

    setDetailModalOpen(true);

  };



  const handleOpenEdit = (sensor) => {

    setSelectedSensor(sensor);

    setEditModalOpen(true);

  };



  const handleSaveSensor = async (updatedSensor) => {
    // Simpan snapshot data sebelumnya untuk rollback jika request ke server gagal
    const previousSensors = [...sensorsList];

    // 1. Optimistic Update: Perbarui state lokal tabel secara instan
    setSensorsList((prev) =>
      prev.map((s) =>
        s.id === updatedSensor.id || s.sensor_code === updatedSensor.sensor_code
          ? { ...s, ...updatedSensor }
          : s
      )
    );

    // 2. Simpan ke local cache sebagai fallback
    try {
      const stored = JSON.parse(localStorage.getItem('sigma_sensor_thresholds_v2') || '{}');
      const code = updatedSensor.sensor_code || String(updatedSensor.id);
      stored[code] = {
        ...updatedSensor,
        threshold_info: updatedSensor.threshold_info,
        normalRange: updatedSensor.normalRange,
        warningRange: updatedSensor.warningRange,
        criticalRange: updatedSensor.criticalRange,
      };
      localStorage.setItem('sigma_sensor_thresholds_v2', JSON.stringify(stored));
    } catch (e) {
      console.warn('Gagal menyimpan threshold ke localStorage:', e);
    }

    // 3. Simpan ke API Backend PostgreSQL SIGMA menggunakan adapter mapper resmi
    try {
      const res = await sensorService.updateSensorThreshold(updatedSensor);
      showSuccessToast(
        res?.message || `Threshold sensor ${updatedSensor.sensor_name} berhasil diperbarui di server.`,
        'Perubahan Berhasil'
      );
      // PENTING: Refresh data dari server agar seluruh state tersinkronisasi sempurna dengan database
      await fetchSensors();
    } catch (err) {
      console.error('Gagal memperbarui threshold di backend:', err);
      // Revert optimistic update agar tampilan tabel tetap sinkron dan akurat dengan kondisi server
      setSensorsList(previousSensors);
      showErrorToast(
        err?.message || 'Gagal menyimpan perubahan threshold ke server.',
        'Operasi Terkendala'
      );
      throw err;
    }
  };



  /**

   * Ikon Sensor rounded sesuai desain Figma

   */

  const getSensorSvgIcon = (name = '') => {

    const nameLower = name.toLowerCase();

    if (nameLower.includes('suhu') || nameLower.includes('temp')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">

            <path

              strokeLinecap="round"

              strokeLinejoin="round"

              strokeWidth="2"

              d="M14.8 5.5v7.5a4.5 4.5 0 1 1-5.6 0V5.5a2.8 2.8 0 0 1 5.6 0Z"

            />

            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 7.5v6" />

            <circle cx="12" cy="16.5" r="2" fill="currentColor" stroke="none" />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('kelembapan') || nameLower.includes('kelembaban') || nameLower.includes('hum')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="currentColor">

            <path

              fillRule="evenodd"

              clipRule="evenodd"

              d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48zm-3.39 8.85l6.78 6.78a4.8 4.8 0 0 1-6.78-6.78z"

            />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('asap') || nameLower.includes('smoke')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" viewBox="0 -960 960 960" fill="currentColor">

            <path d="m520-68-76-24 16-52q6-24 4-46.5T448-236q-25-38-31.5-78.5T424-400l16-52 76 24-16 52q-8 23-5 47.5t17 44.5q23 38 30.5 80t-6.5 84l-16 52Zm-176 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 23-5 48t17 44q24 36 31 79.5t-7 84.5l-16 52Zm348 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 24-5 47.5t17 44.5q24 38 30.5 80t-6.5 84l-16 52ZM200-760v40h560v-40H200Zm124 120 12 40h288l12-40H324Zm12 120q-26 0-47-15.5T260-576l-20-64h-40q-33 0-56.5-23.5T120-720v-120h720v120q0 33-23.5 56.5T760-640h-40l-26 68q-9 23-29 37.5T620-520H336ZM200-760v40-40Z" />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('pintu') || nameLower.includes('door')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" viewBox="0 -960 960 960" fill="currentColor">

            <path d="M160-80v-720q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v720H160Zm80-80h480v-640H240v640Zm380-260q25 0 42.5-17.5T680-480q0-25-17.5-42.5T620-540q-25 0-42.5 17.5T560-480q0 25 17.5 42.5T620-420ZM240-160v-640 640Z" />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('getaran') || nameLower.includes('vib')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">

            <path

              strokeLinecap="round"

              strokeLinejoin="round"

              strokeWidth="2"

              d="M12 3v18M9 6v12M15 6v12M6 8.5v7M18 8.5v7M3 10.5v3M21 10.5v3"

            />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('kebocoran') || nameLower.includes('bocor') || nameLower.includes('water')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">

            <path

              strokeLinecap="round"

              strokeLinejoin="round"

              strokeWidth="2"

              d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48z"

            />

          </svg>

        </div>

      );

    }

    if (nameLower.includes('gerakan') || nameLower.includes('motion')) {

      return (

        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

          <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="currentColor">

            <path d="M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z" />

          </svg>

        </div>

      );

    }

    return (

      <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">

        <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">

          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />

        </svg>

      </div>

    );

  };



  /**

   * Helper penggabungan data live dari REST API Backend

   */

  const mergeApiSensors = useCallback((apiData) => {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem('sigma_sensor_thresholds_v2') || '{}');
    } catch {
      // ignore
    }

    if (!apiData || !Array.isArray(apiData) || apiData.length === 0) {
      return BASE_SENSORS_CONFIG.map((sensor) => {
        const custom = saved[sensor.sensor_code] || saved[String(sensor.id)];
        return {
          ...sensor,
          status: 'OFFLINE',
          current_value: null,
          threshold_info: custom?.threshold_info || sensor.threshold_info,
          normalRange: custom?.normalRange,
          warningRange: custom?.warningRange,
          criticalRange: custom?.criticalRange,
        };
      });
    }

    const usedIndices = new Set();
    return BASE_SENSORS_CONFIG.map((baseItem) => {
      const match = matchSensorItem(baseItem, apiData, usedIndices);
      const custom = saved[baseItem.sensor_code] || saved[String(baseItem.id)];
      if (match) {
        const dbThresholdInfo = sensorService.mapThresholdsToInfo(
          match.thresholds || match.threshold_list,
          match.sensor_code || baseItem.sensor_code,
          match.unit || baseItem.unit
        );
        const activeThresholdInfo =
          (dbThresholdInfo && dbThresholdInfo.length > 0)
            ? dbThresholdInfo
            : (custom?.threshold_info || baseItem.threshold_info);

        return {
          ...baseItem,
          sensor_id: match.sensor_id || baseItem.id,
          sensor_name: baseItem.sensor_name,
          current_value: match.current_value !== undefined ? match.current_value : baseItem.current_value,
          unit: match.unit || baseItem.unit,
          status: match.status ? match.status.toUpperCase() : baseItem.status,
          thresholds: match.thresholds,
          threshold_info: activeThresholdInfo,
          normalRange: custom?.normalRange,
          warningRange: custom?.warningRange,
          criticalRange: custom?.criticalRange,
        };
      }
      return {
        ...baseItem,
        status: 'OFFLINE',
        current_value: null,
        threshold_info: custom?.threshold_info || baseItem.threshold_info,
        normalRange: custom?.normalRange,
        warningRange: custom?.warningRange,
        criticalRange: custom?.criticalRange,
      };
    });
  }, []);



  /**

   * Mengambil data sensor dari server backend

   */

  const fetchSensors = useCallback(async () => {

    try {

      try {

        const mgmt = await sensorService.getSensorManagement();

        if (mgmt?.data && Array.isArray(mgmt.data) && mgmt.data.length > 0) {

          setServerSummary(mgmt.summary || null);

          setSyncError('');

          let savedThresholds = {};
          try {
            savedThresholds = JSON.parse(localStorage.getItem('sigma_sensor_thresholds_v2') || '{}');
          } catch {
            // ignore
          }

          setSensorsList(
            mgmt.data.map((item, idx) => {
              const baseFallback =
                BASE_SENSORS_CONFIG.find((b) => matchSensorItem(b, [item]) !== null) ||
                BASE_SENSORS_CONFIG[idx];
              const resolvedCode =
                item.sensor_code && item.sensor_code !== '-'
                  ? item.sensor_code
                  : baseFallback?.sensor_code || item.sensor_id;
              const isOffline = item.status?.toLowerCase() === 'offline' || item.current_value === null;
              const custom = savedThresholds[resolvedCode] || savedThresholds[String(item.id || idx + 1)];

              return {
                id: item.id || idx + 1,
                sensor_id: item.sensor_id || resolvedCode,
                sensor_code: resolvedCode,
                sensor_name: baseFallback?.sensor_name || item.sensor_name,
                sensor_type: item.sensor_type,
                unit: item.unit || baseFallback?.unit || '',
                current_value:
                  item.raw_value !== undefined && item.raw_value !== null ? item.raw_value : item.current_value,
                kondisi: isOffline ? '-' : item.kondisi,
                kondisi_label: isOffline ? '' : (item.status && item.status !== 'Normal' ? item.status : ''),
                status: isOffline ? 'OFFLINE' : 'NORMAL',
                display_status: isOffline ? 'Offline' : 'Online',
                is_online: !isOffline,
                threshold_saat_ini: item.threshold_saat_ini,
                ...(custom ? custom : {}),
                thresholds: item.thresholds,
                threshold_info: (() => {
                  const dbInfo = sensorService.mapThresholdsToInfo(
                    item.thresholds || item.threshold_list,
                    resolvedCode || item.sensor_name,
                    item.unit || baseFallback?.unit
                  );
                  return (dbInfo && dbInfo.length > 0)
                    ? dbInfo
                    : (custom?.threshold_info || baseFallback?.threshold_info || []);
                })(),
                normalRange: custom?.normalRange,
                warningRange: custom?.warningRange,
                criticalRange: custom?.criticalRange,
              };
            })
          );

          return true;

        }

      } catch {

        // Fallback

      }



      const data = await sensorService.getDashboardSensors();

      if (data && Array.isArray(data)) {

        setApiSensors(data);

        setSyncError('');

        const merged = mergeApiSensors(data);

        setSensorsList((previous) =>

          merged.map((item) => {

            const existing = previous.find((entry) => entry.sensor_code === item.sensor_code);

            return existing

              ? {

                  ...existing,

                  sensor_id: item.sensor_id,

                  current_value: item.current_value,

                  status: item.status,

                }

              : item;

          })

        );

        return true;

      }

      return false;

    } catch (error) {

      setSyncError('Koneksi ke server terputus. Data yang ditampilkan adalah konfigurasi tersimpan.');

      console.warn('Backend sensor service standby, menggunakan konfigurasi sensor terdaftar.', error);

      return false;

    }

  }, [mergeApiSensors]);



  useEffect(() => {

    const initial = setTimeout(() => {

      fetchSensors();

    }, 0);

    const interval = setInterval(() => {

      fetchSensors();

    }, 15000);

    return () => {

      clearTimeout(initial);

      clearInterval(interval);

    };

  }, [fetchSensors]);



  const handleExport = () => {

    setHistoryMode('export');

  };



  const handleImport = () => {

    setHistoryMode('import');

  };



  // Jumlah sensor terdaftar dan kondisi koneksinya (sesuai UI: Total 9, Online 6, Offline 3)

  const totalSensors = serverSummary?.total_sensor ?? sensorsList.length;

  const onlineCount = serverSummary?.online ?? sensorsList.filter((s) => s.status !== 'OFFLINE').length;

  const offlineCount = serverSummary?.offline ?? sensorsList.filter((s) => s.status === 'OFFLINE').length;



  // Filter pencarian teks dan dropdown status

  const filteredSensors = sensorsList.filter((item) => {

    const matchesSearch =

      item.sensor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||

      item.sensor_code.toLowerCase().includes(searchQuery.toLowerCase());



    const isOnline = item.status !== 'OFFLINE';

    const matchesStatus =

      selectedStatusFilter === 'ALL' ||

      (selectedStatusFilter === 'ONLINE' && isOnline) ||

      (selectedStatusFilter === 'OFFLINE' && !isOnline);



    return matchesSearch && matchesStatus;

  });



  return (

    <AppLayout>

      <div className="space-y-6">

        {syncError && (

          <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">

            {syncError}

          </p>

        )}



            {/* 3 KARTU KPI STATISTIK SENSOR (Sesuai Desain UI/UX Figma) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Card 1: TOTAL SENSOR */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                  </svg>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Sensor</div>
                  <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">
                    {totalSensors}
                  </div>
                </div>
              </div>

              {/* Card 2: SENSOR ONLINE */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728m-9.9-2.829a5 5 0 010-7.07m7.072 0a5 5 0 010 7.07M13 12a1 1 0 11-2 0 1 1 0 012 0z" />
                  </svg>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Sensor Online</div>
                  <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">
                    {onlineCount}
                  </div>
                </div>
              </div>

              {/* Card 3: SENSOR OFFLINE (Shield Logo Sesuai Gambar) */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Sensor Offline</div>
                  <div className="text-2xl font-bold text-slate-800 dark:text-white mt-0.5">
                    {offlineCount}
                  </div>
                </div>
              </div>
            </div>

            {/* FILTER BAR & TOMBOL AKSI IMPORT/EXPORT */}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">

              {/* Kolom Pencarian & Dropdown Status */}

              <div className="flex items-center gap-3 flex-1 max-w-lg">

                <div className="relative flex-1">

                  <input

                    type="search"

                    value={searchQuery}

                    onChange={(e) => setSearchQuery(e.target.value)}

                    placeholder="Cari nama sensor atau sensor ID"

                    className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"

                  />

                  <svg

                    className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none"

                    fill="none"

                    viewBox="0 0 24 24"

                    stroke="currentColor"

                  >

                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />

                  </svg>

                </div>



                {/* Filter Status (Besar Border, Rounded, & Tinggi Seragam dengan Pencarian) */}
                <div className="w-40 shrink-0">
                  <CustomSelect
                    value={selectedStatusFilter}
                    onChange={setSelectedStatusFilter}
                    menuWidth="w-full"
                    rounded="rounded-xl"
                    className="shadow-sm"
                    options={[
                      { value: 'ALL', label: 'Semua Status' },
                      { value: 'ONLINE', label: 'Online' },
                      { value: 'OFFLINE', label: 'Offline' },
                    ]}
                  />
                </div>

                {(searchQuery || selectedStatusFilter !== 'ALL') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedStatusFilter('ALL');
                    }}
                    className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 shadow-2xs"
                  >
                    Reset
                  </button>
                )}

              </div>



              {/* Tombol Import & Export Riwayat (Hanya Ditampilkan Jika Role Diizinkan) */}
              <div className="flex items-center gap-3">
                {canImport && (
                  <button
                    type="button"
                    onClick={handleImport}
                    className="px-4 py-2 text-xs font-semibold rounded-xl border border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors inline-flex items-center gap-2 cursor-pointer shadow-2xs"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v10m0 0l-3.5-3.5M12 14l3.5-3.5" />
                    </svg>
                    <span>Import Riwayat</span>
                  </button>
                )}

                {canExport && (
                  <button
                    type="button"
                    onClick={handleExport}
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors inline-flex items-center gap-2 cursor-pointer shadow-sm shadow-blue-500/20"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 14V4m0 0l-3.5 3.5M12 4l3.5 3.5" />
                    </svg>
                    <span>Export Riwayat</span>
                  </button>
                )}
              </div>

            </div>



            {/* TABEL MANAJEMEN SENSOR (DESAIN MINIMALIS SESUAI FIGMA) */}

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">

              <div className="overflow-x-auto">

                <table className="w-full text-left text-xs">

                  <thead className="bg-slate-50/70 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 whitespace-nowrap">

                    <tr>

                      <th scope="col" className="px-5 py-4 text-center w-12">NO</th>

                      <th scope="col" className="px-5 py-4">SENSOR</th>

                      <th scope="col" className="px-5 py-4">SENSOR ID</th>

                      <th scope="col" className="px-5 py-4 text-center">STATUS</th>

                      <th scope="col" className="px-5 py-4 text-center">KONDISI</th>

                      <th scope="col" className="px-5 py-4">THRESHOLD</th>

                      <th scope="col" className="px-5 py-4 text-center">TINDAKAN</th>

                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">

                    {filteredSensors.length > 0 ? (

                      filteredSensors.map((item, idx) => {

                        const nameLower = (item.sensor_name || '').toLowerCase();

                        const isBoolean =

                          item.unit === 'Boolean' ||

                          item.unit === 'boolean' ||

                          nameLower.includes('asap') ||

                          nameLower.includes('pintu') ||

                          nameLower.includes('getaran') ||

                          nameLower.includes('bocor') ||

                          nameLower.includes('air') ||

                          nameLower.includes('gerak');



                        const isOffline = item.status === 'OFFLINE';



                        // Format Nilai Kondisi & Label Kondisi

                        let kondisiText = '-';

                        let kondisiSubLabel = '';

                        let subLabelColor = 'text-emerald-500';



                        if (!isOffline) {

                          if (item.kondisi) {

                            kondisiText = item.kondisi;

                          } else if (isBoolean) {

                            const valNum = Number(item.current_value);

                            if (nameLower.includes('pintu')) {

                              kondisiText = valNum === 1 || item.current_value === 'Terbuka' ? 'Terbuka' : 'Tertutup';

                              kondisiSubLabel = kondisiText === 'Terbuka' ? 'Warning' : 'Normal';

                              subLabelColor = kondisiText === 'Terbuka' ? 'text-amber-500' : 'text-emerald-500';

                            } else {

                              const isDetected =

                                valNum === 1 ||

                                item.current_value === 'Terdeteksi' ||

                                item.status === 'CRITICAL' ||

                                item.status === 'EMERGENCY';

                              kondisiText = isDetected ? 'Terdeteksi' : 'Tidak Terdeteksi';



                              if (nameLower.includes('asap') || nameLower.includes('kebocoran')) {

                                kondisiSubLabel = isDetected ? 'Kritis' : 'Normal';

                                subLabelColor = isDetected ? 'text-rose-500' : 'text-emerald-500';

                              } else {

                                kondisiSubLabel = isDetected ? 'Kritis' : 'Normal';

                                subLabelColor = isDetected ? 'text-rose-500' : 'text-emerald-500';

                              }

                            }

                          } else if (item.current_value != null) {

                            kondisiText = `${item.current_value} ${item.unit || (nameLower.includes('suhu') ? '°C' : '%')}`;

                            if (nameLower.includes('suhu')) {

                              kondisiSubLabel = item.current_value >= 30 ? 'Kritis' : item.current_value >= 27 ? 'Peringatan' : 'Normal';

                              subLabelColor = kondisiSubLabel === 'Kritis' ? 'text-rose-500' : kondisiSubLabel === 'Peringatan' ? 'text-amber-500' : 'text-emerald-500';

                            } else if (nameLower.includes('kelembap') || nameLower.includes('kelembab')) {

                              kondisiSubLabel = item.current_value <= 29 || item.current_value >= 71 ? 'Kritis' : (item.current_value < 40 || item.current_value > 60) ? 'Peringatan' : 'Normal';

                              subLabelColor = kondisiSubLabel === 'Kritis' ? 'text-rose-500' : kondisiSubLabel === 'Peringatan' ? 'text-amber-500' : 'text-emerald-500';

                            }

                          }

                        }



                        // Override sublabel default jika ada di item konfigurasi awal

                        if (item.kondisi_val && !isOffline) kondisiText = item.kondisi_val;

                        if (item.kondisi_label && !isOffline) {

                          kondisiSubLabel = item.kondisi_label;

                          subLabelColor =

                            kondisiSubLabel === 'Kritis'

                              ? 'text-rose-500'

                              : kondisiSubLabel === 'Peringatan' || kondisiSubLabel === 'Warning'

                              ? 'text-amber-500'

                              : kondisiSubLabel === 'Darurat'

                              ? 'text-slate-800 dark:text-slate-200 font-bold'

                              : 'text-emerald-500';

                        }



                        const isHighlighted = highlightedSensorCode === item.sensor_code;

                        return (

                          <tr

                            id={`sensor-row-${item.sensor_code}`}

                            key={item.id || item.sensor_code}

                            className={`transition-all duration-300 ${
                              isHighlighted
                                ? 'bg-blue-50/80 dark:bg-blue-950/60 ring-2 ring-blue-500 shadow-sm'
                                : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                            }`}

                          >

                            {/* 1. NO */}

                            <td className="px-5 py-4 text-center font-medium text-slate-400 whitespace-nowrap">

                              {idx + 1}

                            </td>



                            {/* 2. SENSOR */}

                            <td className="px-5 py-4 whitespace-nowrap">

                              <div className="flex items-center gap-3">

                                {getSensorSvgIcon(item.sensor_name)}

                                <span className="font-bold text-slate-800 dark:text-white text-xs">

                                  {item.sensor_name}

                                </span>

                              </div>

                            </td>



                            {/* 3. SENSOR ID */}

                            <td className="px-5 py-4 font-normal text-slate-500 dark:text-slate-400 whitespace-nowrap">

                              {item.sensor_code}

                            </td>



                            {/* 4. STATUS (Pill Oval Sesuai Desain Figma) */}

                            <td className="px-5 py-4 text-center whitespace-nowrap">

                              {!isOffline ? (

                                <span className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/50">

                                  Online

                                </span>

                              ) : (

                                <span className="inline-block px-3 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-400 border border-slate-200 dark:border-slate-700">

                                  Offline

                                </span>

                              )}

                            </td>



                            {/* 5. KONDISI */}

                            <td className="px-5 py-4 text-center whitespace-nowrap">

                              <div className="flex flex-col items-center">

                                <span className="font-bold text-slate-900 dark:text-white text-xs">

                                  {kondisiText}

                                </span>

                                {kondisiSubLabel && (

                                  <span className={`text-[10px] font-medium mt-0.5 ${subLabelColor}`}>

                                    {kondisiSubLabel}

                                  </span>

                                )}

                              </div>

                            </td>



                            {/* 6. THRESHOLD (Titik Warna Sesuai Desain) */}

                            <td className="px-5 py-4 whitespace-nowrap">

                              <div className="space-y-1">

                                {item.threshold_info && item.threshold_info.length > 0 ? (

                                  item.threshold_info.map((t, tIdx) => (

                                    <div key={tIdx} className="flex items-center gap-2 text-[11px] whitespace-nowrap">

                                      <span

                                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${

                                          t.color === 'emerald'

                                            ? 'bg-emerald-500'

                                            : t.color === 'amber'

                                            ? 'bg-amber-400'

                                            : t.color === 'rose'

                                            ? 'bg-rose-500'

                                            : 'bg-slate-900 dark:bg-slate-300'

                                        }`}

                                      />

                                      <span className="text-slate-600 dark:text-slate-400 font-medium">

                                        {t.label}

                                      </span>

                                    </div>

                                  ))

                                ) : (

                                  <span className="text-slate-400 italic">Standar Sistem Aktif</span>

                                )}

                              </div>

                            </td>



                            {/* 7. TINDAKAN (Ikon Mata & Edit Persegi Biru Sesuai Desain) */}

                            <td className="px-5 py-4 text-center whitespace-nowrap">

                              <div className="flex items-center justify-center gap-2">

                                {/* Tombol Mata (Detail) */}

                                <button

                                  type="button"

                                  onClick={() => handleOpenDetail(item)}

                                  className="w-7 h-7 rounded-lg border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 flex items-center justify-center transition-colors cursor-pointer"

                                  title="Lihat Detail Sensor"

                                >

                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">

                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />

                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />

                                  </svg>

                                </button>



                                {/* Tombol Pensil (Edit) - Hanya Ditampilkan Jika Role Diizinkan */}
                                {canEditThreshold && (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEdit(item)}
                                    className="w-7 h-7 rounded-lg border border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 flex items-center justify-center transition-colors cursor-pointer"
                                    title="Ubah Konfigurasi Sensor"
                                  >
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                  </button>
                                )}

                              </div>

                            </td>

                          </tr>

                        );

                      })

                    ) : (

                      <tr>

                        <td colSpan="7" className="px-5 py-8 text-center text-slate-400">

                          Tidak ada sensor yang cocok dengan pencarian Anda.

                        </td>

                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

            </div>



        {/* Modal Riwayat Ekspor & Impor */}

        {historyMode && (

          <SensorHistoryModal

            mode={historyMode}

            sensors={sensorsList && sensorsList.length > 0 ? sensorsList : (apiSensors && apiSensors.length > 0 ? apiSensors : BASE_SENSORS_CONFIG)}

            onClose={() => setHistoryMode(null)}

            onImported={fetchSensors}

          />

        )}



        {/* Modal Pop-up Rincian Sensor */}

        {detailModalOpen && selectedSensor && (

          <SensorDetailModal

            key={selectedSensor.sensor_code || selectedSensor.id}

            isOpen={detailModalOpen}

            onClose={() => setDetailModalOpen(false)}

            sensor={selectedSensor}

            onOpenImport={() => {

              setDetailModalOpen(false);

              setHistoryMode('import');

            }}

            onOpenExport={() => {

              setDetailModalOpen(false);

              setHistoryMode('export');

            }}

          />

        )}



        {/* Modal Pop-up Ubah Pengaturan Sensor */}

        {editModalOpen && selectedSensor && (

          <SensorEditModal

            key={selectedSensor.sensor_code}

            isOpen={editModalOpen}

            onClose={() => setEditModalOpen(false)}

            sensor={selectedSensor}

            onSave={handleSaveSensor}

            sensors={sensorsList}

            getSensorSvgIcon={getSensorSvgIcon}

          />

        )}

      </div>

    </AppLayout>

  );

};



export default SensorsPage;

