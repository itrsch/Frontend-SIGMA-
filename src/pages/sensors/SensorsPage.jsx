/**
 * @file SensorsPage.jsx
 * @description Halaman Pengaturan & Manajemen Sensor SuperAdmin (Refactored & Modern)
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 */

import { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { SensorDetailModal } from '../../components/sensors/SensorDetailModal';
import { SensorEditModal } from '../../components/sensors/SensorEditModal';
import { SensorHistoryModal } from '../../components/sensors/SensorHistoryModal';
import { useAuth } from '../../hooks/useAuth';
import { sensorService } from '../../services/sensor/sensorService';
import { showSuccessToast } from '../../utils/toast';

// Master data 9 parameter sensor terintegrasi dengan ambang batas backend Go
const BASE_SENSORS_CONFIG = [
  {
    id: 1,
    sensor_code: 'TEMP-01',
    sensor_name: 'Suhu 1',
    location: 'Server Room 1',
    current_value: 21.5,
    unit: '°C',
    status: 'NORMAL',
    last_updated: 'Baru saja',
    threshold_info: [
      { label: 'Normal: 0 – 26 °C', color: 'emerald' },
      { label: 'Warning: 27 – 29 °C', color: 'amber' },
      { label: 'Kritis: ≥ 30 °C', color: 'rose' },
    ],
  },
  {
    id: 2,
    sensor_code: 'TEMP-02',
    sensor_name: 'Suhu 2',
    location: 'Server Room 2',
    current_value: 22.1,
    unit: '°C',
    status: 'NORMAL',
    last_updated: 'Baru saja',
    threshold_info: [
      { label: 'Normal: 0 – 26 °C', color: 'emerald' },
      { label: 'Warning: 27 – 29 °C', color: 'amber' },
      { label: 'Kritis: ≥ 30 °C', color: 'rose' },
    ],
  },
  {
    id: 3,
    sensor_code: 'HUM-01',
    sensor_name: 'Kelembaban 1',
    location: 'Server Room 1',
    current_value: 48.2,
    unit: '%RH',
    status: 'NORMAL',
    last_updated: 'Baru saja',
    threshold_info: [
      { label: 'Normal: 40 – 60 %RH', color: 'emerald' },
      { label: 'Warning: 30 – 39 % & 61 – 70 %RH', color: 'amber' },
      { label: 'Kritis: ≤ 29 % & ≥ 71 %RH', color: 'rose' },
    ],
  },
  {
    id: 4,
    sensor_code: 'HUM-02',
    sensor_name: 'Kelembaban 2',
    location: 'Server Room 2',
    current_value: 49.0,
    unit: '%RH',
    status: 'NORMAL',
    last_updated: 'Baru saja',
    threshold_info: [
      { label: 'Normal: 40 – 60 %RH', color: 'emerald' },
      { label: 'Warning: 30 – 39 % & 61 – 70 %RH', color: 'amber' },
      { label: 'Kritis: ≤ 29 % & ≥ 71 %RH', color: 'rose' },
    ],
  },
  {
    id: 5,
    sensor_code: 'SMK-01',
    sensor_name: 'Deteksi Asap',
    location: 'Server Room 1',
    current_value: 'Tidak Terdeteksi',
    unit: 'Boolean',
    status: 'NORMAL',
    display_status: 'Aman',
    last_updated: 'Baru saja',
    threshold_info: [
      { label: 'Normal: Tidak Terdeteksi (0)', color: 'emerald' },
      { label: 'Emergency: Terdeteksi Asap (1)', color: 'rose' },
    ],
  },
  {
    id: 6,
    sensor_code: 'DR-01',
    sensor_name: 'Keamanan Pintu',
    location: 'Server Room 1',
    current_value: 'Tertutup',
    unit: 'Boolean',
    status: 'NORMAL',
    display_status: 'Aman',
    last_updated: 'Baru saja',
    threshold_info: [
      { label: 'Normal: Tertutup (0)', color: 'emerald' },
      { label: 'Warning: Terbuka (1)', color: 'amber' },
    ],
  },
  {
    id: 7,
    sensor_code: 'VBR-01',
    sensor_name: 'Sensor Getaran',
    location: 'Server Room 1',
    current_value: 'Normal',
    unit: 'Boolean',
    status: 'NORMAL',
    display_status: 'Normal',
    last_updated: 'Baru saja',
    threshold_info: [
      { label: 'Normal: Durasi ≤ 2 detik', color: 'emerald' },
      { label: 'Warning: Durasi 3 – 4 detik', color: 'amber' },
      { label: 'Kritis: Durasi ≥ 5 detik', color: 'rose' },
    ],
  },
  {
    id: 8,
    sensor_code: 'LKD-01',
    sensor_name: 'Kebocoran Air',
    location: 'Server Room 1',
    current_value: 'Kering',
    unit: 'Boolean',
    status: 'NORMAL',
    display_status: 'Aman',
    last_updated: 'Baru saja',
    threshold_info: [
      { label: 'Normal: Kering / Aman (0)', color: 'emerald' },
      { label: 'Kritis: Terdeteksi Air (1)', color: 'rose' },
    ],
  },
  {
    id: 9,
    sensor_code: 'MOT-01',
    sensor_name: 'Sensor Gerakan',
    location: 'Server Room 1',
    current_value: 'Tidak Ada',
    unit: 'Boolean',
    status: 'NORMAL',
    display_status: 'Aman',
    last_updated: 'Baru saja',
    threshold_info: [
      { label: 'Normal: Durasi ≤ 2 detik', color: 'emerald' },
      { label: 'Warning: Durasi 3 – 4 detik', color: 'amber' },
      { label: 'Kritis: Durasi ≥ 5 detik', color: 'rose' },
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
  const [activeTab, setActiveTab] = useState('management');
  const [sensorsList, setSensorsList] = useState(() => BASE_SENSORS_CONFIG.map((sensor) => ({ ...sensor, status: 'OFFLINE', current_value: null, last_updated: 'Belum ada data' })));
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [lastSyncText, setLastSyncText] = useState('Belum tersinkron');
  const [lastSyncTimeFull, setLastSyncTimeFull] = useState('Belum tersinkron');

  // State kontrol Modal Detail & Edit Sensor
  const [selectedSensor, setSelectedSensor] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const handleOpenDetail = (sensor) => {
    setSelectedSensor(sensor);
    setDetailModalOpen(true);
  };

  const handleOpenEdit = (sensor) => {
    setSelectedSensor(sensor);
    setEditModalOpen(true);
  };

  const handleSaveSensor = (updatedSensor) => {
    setSensorsList((prev) =>
      prev.map((s) =>
        s.id === updatedSensor.id || s.sensor_code === updatedSensor.sensor_code
          ? { ...s, ...updatedSensor }
          : s
      )
    );
    showSuccessToast(
      `Konfigurasi ${updatedSensor.sensor_name} diperbarui sementara di halaman ini, belum disimpan ke server.`,
      'Perubahan Lokal'
    );
  };

  /**
   * Helper pemeta ikon SVG berdasarkan jenis sensor
   */
  const getSensorSvgIcon = (name = '') => {
    const nameLower = name.toLowerCase();
    if (nameLower.includes('suhu') || nameLower.includes('temp')) {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M14.8 5.5v7.5a4.5 4.5 0 1 1-5.6 0V5.5a2.8 2.8 0 0 1 5.6 0Z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            d="M12 7.5v6"
          />
          <circle cx="12" cy="16.5" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    }
    if (nameLower.includes('kelembapan') || nameLower.includes('kelembaban') || nameLower.includes('hum')) {
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48zm-3.39 8.85l6.78 6.78a4.8 4.8 0 0 1-6.78-6.78z"
          />
        </svg>
      );
    }
    if (nameLower.includes('asap') || nameLower.includes('smoke')) {
      return (
        <svg className="w-5 h-5" viewBox="0 -960 960 960" fill="currentColor">
          <path d="m520-68-76-24 16-52q6-24 4-46.5T448-236q-25-38-31.5-78.5T424-400l16-52 76 24-16 52q-8 23-5 47.5t17 44.5q23 38 30.5 80t-6.5 84l-16 52Zm-176 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 23-5 48t17 44q24 36 31 79.5t-7 84.5l-16 52Zm348 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 24-5 47.5t17 44.5q24 38 30.5 80t-6.5 84l-16 52ZM200-760v40h560v-40H200Zm124 120 12 40h288l12-40H324Zm12 120q-26 0-47-15.5T260-576l-20-64h-40q-33 0-56.5-23.5T120-720v-120h720v120q0 33-23.5 56.5T760-640h-40l-26 68q-9 23-29 37.5T620-520H336ZM200-760v40-40Z" />
        </svg>
      );
    }
    if (nameLower.includes('pintu') || nameLower.includes('door')) {
      return (
        <svg className="w-5 h-5" viewBox="0 -960 960 960" fill="currentColor">
          <path d="M160-80v-720q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v720H160Zm80-80h480v-640H240v640Zm380-260q25 0 42.5-17.5T680-480q0-25-17.5-42.5T620-540q-25 0-42.5 17.5T560-480q0 25 17.5 42.5T620-420ZM240-160v-640 640Z" />
        </svg>
      );
    }
    if (nameLower.includes('getaran') || nameLower.includes('vib')) {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 3v18M9 6v12M15 6v12M6 8.5v7M18 8.5v7M3 10.5v3M21 10.5v3"
          />
        </svg>
      );
    }
    if (nameLower.includes('kebocoran') || nameLower.includes('bocor') || nameLower.includes('water')) {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48z"
          />
        </svg>
      );
    }
    if (nameLower.includes('gerakan') || nameLower.includes('motion')) {
      return (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z" />
        </svg>
      );
    }
    return (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
      </svg>
    );
  };

  /**
   * Helper penggabungan data live dari REST API Backend
   */
  const mergeApiSensors = useCallback((apiData) => {
    if (!apiData || !Array.isArray(apiData) || apiData.length === 0) {
      return BASE_SENSORS_CONFIG.map((sensor) => ({ ...sensor, status: 'OFFLINE', current_value: null, last_updated: 'Belum ada data' }));
    }

    const cleanName = (name = '') =>
      String(name)
        .toLowerCase()
        .replace(/kelembaban/g, 'kelembapan')
        .replace(/ruangan|sensor|deteksi/g, '')
        .replace(/0(?=\d)/g, '')
        .replace(/[^a-z0-9]/g, '');

    return BASE_SENSORS_CONFIG.map((baseItem) => {
      const baseClean = cleanName(baseItem.sensor_name);
      const match = apiData.find((apiItem) => {
        const apiClean = cleanName(apiItem.sensor_name || '');
        return apiClean && (apiClean === baseClean || apiClean.includes(baseClean) || baseClean.includes(apiClean));
      });

      if (match) {
        return {
          ...baseItem,
          sensor_id: match.sensor_id || baseItem.id,
          sensor_name: baseItem.sensor_name,
          current_value: match.current_value !== undefined ? match.current_value : baseItem.current_value,
          unit: match.unit || baseItem.unit,
          status: match.status || baseItem.status,
          threshold_info: baseItem.threshold_info,
          last_updated: match.last_updated ? new Date(match.last_updated).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : 'Belum ada data',
        };
      }
      return { ...baseItem, status: 'OFFLINE', current_value: null, last_updated: 'Belum ada data' };
    });
  }, []);

  /**
   * Ambil data dari API Backend (`GET /api/secure/dashboard/sensors`)
   */
  const fetchSensors = useCallback(async () => {
    try {
      const data = await sensorService.getDashboardSensors();
      if (data && Array.isArray(data)) {
        setApiSensors(data);
        setSyncError('');
        const merged = mergeApiSensors(data);
        setSensorsList((previous) => merged.map((item) => {
          const existing = previous.find((entry) => entry.sensor_code === item.sensor_code);
          return existing ? { ...existing, sensor_id: item.sensor_id, current_value: item.current_value, status: item.status, last_updated: item.last_updated } : item;
        }));
        setLastSyncText('Baru saja');
        setLastSyncTimeFull(new Date().toLocaleString('id-ID'));
        return true;
      }
      return false;
    } catch (error) {
      setSyncError('Sinkronisasi gagal. Data yang ditampilkan belum diperbarui.');
      console.warn('Backend sensor service standby, menggunakan konfigurasi sensor terdaftar.', error);
      return false;
    }
  }, [mergeApiSensors]);

  useEffect(() => {
    const initial = setTimeout(() => { fetchSensors(); }, 0);
    const interval = setInterval(() => {
      fetchSensors();
    }, 15000);
    return () => { clearTimeout(initial); clearInterval(interval); };
  }, [fetchSensors]);


  const handleExport = () => {
    setHistoryMode('export');
  };

  const handleImport = () => {
    setHistoryMode('import');
  };

  // Perhitungan statistik sensor aktif
  const totalSensors = sensorsList.length;
  const onlineCount = sensorsList.filter((s) => s.status !== 'OFFLINE').length;
  const offlineCount = sensorsList.filter((s) => s.status === 'OFFLINE').length;

  // Filter pencarian dan dropdown
  const filteredSensors = sensorsList.filter((item) => {
    const matchesSearch =
      item.sensor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sensor_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      selectedStatusFilter === 'ALL' || item.status === selectedStatusFilter;

    const matchesType =
      selectedType === 'ALL' ||
      (selectedType === 'TEMP' && item.sensor_name.toLowerCase().includes('suhu')) ||
      (selectedType === 'HUM' &&
        (item.sensor_name.toLowerCase().includes('kelembaban') ||
          item.sensor_name.toLowerCase().includes('kelembapan'))) ||
      (selectedType === 'SMOKE' && item.sensor_name.toLowerCase().includes('asap')) ||
      (selectedType === 'DOOR' && item.sensor_name.toLowerCase().includes('pintu')) ||
      (selectedType === 'VIB' && item.sensor_name.toLowerCase().includes('getaran')) ||
      (selectedType === 'WATER' && item.sensor_name.toLowerCase().includes('bocor')) ||
      (selectedType === 'MOTION' && item.sensor_name.toLowerCase().includes('gerak'));

    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <AppLayout>
      <div className="space-y-6 text-slate-900 dark:text-slate-100">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Pengaturan Sensor
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Manajemen perangkat sensor IoT, monitoring nilai telemetri real-time, dan ambang batas operasional.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-nowrap shrink-0 overflow-x-auto pb-1 sm:pb-0">
            <Button
              onClick={handleImport}
              disabled={!canImport}
              title={!canImport ? 'Import hanya untuk Super Admin dan IT Support' : undefined}
              variant="secondary"
              className="text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span className="whitespace-nowrap">Import Riwayat</span>
            </Button>
            <Button
              onClick={handleExport}
              disabled={!canExport}
              title={!canExport ? 'Role ini tidak memiliki izin export' : undefined}
              variant="primary"
              className="text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span className="whitespace-nowrap">Export Riwayat</span>
            </Button>
          </div>
        </div>

        {syncError && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">{syncError}</p>}

        {/* Sub-Navigation Tabs */}
        <div className="border-b border-slate-200 dark:border-slate-800 flex gap-6 text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setActiveTab('management')}
            className={`pb-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'management'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Manajemen Sensor
          </button>
          <button
            onClick={() => setActiveTab('telegram')}
            className={`pb-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'telegram'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Notifikasi Telegram
          </button>
          <button
            onClick={() => setActiveTab('config')}
            className={`pb-3 border-b-2 transition-all cursor-pointer ${
              activeTab === 'config'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Konfigurasi Sensor
          </button>
        </div>

        {/* Tab 1: Manajemen Sensor (Main View) */}
        {activeTab === 'management' && (
          <div className="space-y-6">
            {/* 4 Summary Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Total Sensor */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    TOTAL SENSOR
                  </span>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {totalSensors}
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Perangkat terdaftar
                  </span>
                </div>
                <div className="w-10 h-10 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                  </svg>
                </div>
              </div>

              {/* Card 2: Online */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    ONLINE
                  </span>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {onlineCount}
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Koneksi stabil
                  </span>
                </div>
                <div className="w-10 h-10 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>

              {/* Card 3: Offline */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    OFFLINE
                  </span>
                  <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {offlineCount}
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Butuh pengecekan
                  </span>
                </div>
                <div className="w-10 h-10 rounded-md bg-slate-500/10 text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 5.636a9 9 0 010 12.728m-12.728 0a9 9 0 010-12.728m12.728 0L5.636 18.364" />
                  </svg>
                </div>
              </div>

              {/* Card 4: Last Sync */}
              <div className="bg-white dark:bg-slate-900 p-5 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    LAST SYNC
                  </span>
                  <div className="text-base font-extrabold text-slate-900 dark:text-white mt-1">
                    {lastSyncText}
                  </div>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 block truncate">
                    {lastSyncTimeFull}
                  </span>
                </div>
                <div className="w-10 h-10 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Filter Controls & Search Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
              <div className="flex flex-1 items-center gap-2 max-w-md">
                <div className="relative w-full">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari sensor, lokasi, atau device ID..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="ALL">Semua Jenis Sensor</option>
                  <option value="TEMP">Suhu</option>
                  <option value="HUM">Kelembapan</option>
                  <option value="SMOKE">Asap</option>
                  <option value="DOOR">Pintu</option>
                  <option value="VIB">Getaran</option>
                  <option value="WATER">Kebocoran</option>
                  <option value="MOTION">Gerakan</option>
                </select>

                <select
                  value={selectedStatusFilter}
                  onChange={(e) => setSelectedStatusFilter(e.target.value)}
                  className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="NORMAL">Normal</option>
                  <option value="WARNING">Warning</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="OFFLINE">Offline</option>
                </select>
              </div>
            </div>

            {/* Dynamic Sensor Table */}
            <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    <tr>
                      <th scope="col" className="px-4 py-3.5 text-center w-12 whitespace-nowrap">NO</th>
                      <th scope="col" className="px-4 py-3.5 whitespace-nowrap">SENSOR</th>
                      <th scope="col" className="px-4 py-3.5 whitespace-nowrap">DEVICE ID</th>
                      <th scope="col" className="px-4 py-3.5 whitespace-nowrap">LOKASI</th>
                      <th scope="col" className="px-4 py-3.5 whitespace-nowrap">LAST UPDATE</th>
                      <th scope="col" className="px-4 py-3.5 text-center whitespace-nowrap">KONDISI</th>
                      <th scope="col" className="px-4 py-3.5 whitespace-nowrap">THRESHOLD SAAT INI</th>
                      <th scope="col" className="px-4 py-3.5 text-center whitespace-nowrap">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredSensors.length > 0 ? (
                      filteredSensors.map((item, idx) => {
                        const nameLower = (item.sensor_name || '').toLowerCase();
                        const isBoolean =
                          item.unit === 'Boolean' ||
                          item.unit === 'boolean' ||
                          item.unit === '' ||
                          nameLower.includes('asap') ||
                          nameLower.includes('pintu') ||
                          nameLower.includes('getaran') ||
                          nameLower.includes('bocor') ||
                          nameLower.includes('air') ||
                          nameLower.includes('gerak');

                        let displayVal;
                        let displayStatus = item.display_status || item.status || 'Normal';

                        if (isBoolean) {
                          const valNum = Number(item.current_value);
                          if (nameLower.includes('pintu')) {
                            displayVal = valNum === 1 || item.current_value === 'Terbuka' ? 'Terbuka' : 'Tertutup';
                            displayStatus = displayVal === 'Terbuka' ? 'Warning' : 'Aman';
                          } else if (nameLower.includes('asap')) {
                            displayVal = valNum === 1 || item.current_value === 'Terdeteksi' ? 'Terdeteksi Asap' : 'Tidak Terdeteksi';
                            displayStatus = displayVal === 'Terdeteksi Asap' ? 'Emergency' : 'Aman';
                          } else if (nameLower.includes('getaran')) {
                            displayVal = valNum === 1 || item.current_value === 'Terdeteksi' ? 'Terdeteksi' : 'Normal';
                            displayStatus = displayVal === 'Terdeteksi' ? 'Warning' : 'Normal';
                          } else if (nameLower.includes('bocor') || nameLower.includes('air')) {
                            displayVal = valNum === 1 || item.current_value === 'Bocor' ? 'Terdeteksi Air' : 'Kering';
                            displayStatus = displayVal === 'Terdeteksi Air' ? 'Critical' : 'Aman';
                          } else if (nameLower.includes('gerak')) {
                            displayVal = valNum === 1 || item.current_value === 'Ada Gerakan' ? 'Ada Gerakan' : 'Tidak Ada';
                            displayStatus = displayVal === 'Ada Gerakan' ? 'Warning' : 'Aman';
                          } else {
                            displayVal = valNum === 1 ? 'Aktif' : 'Normal';
                          }
                        } else {
                          const isValString =
                            typeof item.current_value === 'string' &&
                            item.current_value.includes(item.unit || '');
                          displayVal = isValString
                            ? item.current_value
                            : `${item.current_value} ${item.unit || (nameLower.includes('suhu') ? '°C' : '%RH')}`;
                        }

                        if (item.current_value == null) displayVal = '—';
                        if (item.status === 'OFFLINE') displayStatus = 'Offline';

                        return (
                          <tr
                            key={item.id || item.sensor_code}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="px-4 py-3.5 text-center font-semibold text-slate-400 whitespace-nowrap">
                              {idx + 1}
                            </td>

                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                                  {getSensorSvgIcon(item.sensor_name)}
                                </div>
                                <div>
                                  <span className="font-bold text-slate-900 dark:text-white block">
                                    {item.sensor_name}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3.5 font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                              {item.sensor_code}
                            </td>

                            <td className="px-4 py-3.5 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                              {item.location || 'Server Room 1'}
                            </td>

                            <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                              {item.last_updated || 'Baru saja'}
                            </td>

                            <td className="px-4 py-3.5 text-center whitespace-nowrap">
                              <div className="flex flex-col items-center gap-1">
                                <span className="font-extrabold text-slate-900 dark:text-white text-xs">
                                  {displayVal}
                                </span>
                                <Badge status={item.status || 'NORMAL'}>
                                  {displayStatus}
                                </Badge>
                              </div>
                            </td>

                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <div className="space-y-1">
                                {item.threshold_info && item.threshold_info.length > 0 ? (
                                  item.threshold_info.map((t, tIdx) => (
                                    <div key={tIdx} className="flex items-center gap-1.5 text-[11px] whitespace-nowrap">
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                          t.color === 'emerald'
                                            ? 'bg-emerald-500'
                                            : t.color === 'amber'
                                            ? 'bg-amber-500'
                                            : 'bg-rose-500'
                                        }`}
                                      />
                                      <span className="text-slate-600 dark:text-slate-400 font-medium">
                                        {t.label}
                                      </span>
                                    </div>
                                  ))
                                ) : (
                                  <span className="text-slate-400 italic">Standar Backend</span>
                                )}
                              </div>
                            </td>

                            <td className="px-4 py-3.5 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => handleOpenDetail(item)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                >
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                                  <span>Detail</span>
                                </button>

                                <span className="text-slate-300 dark:text-slate-700">|</span>

                                <button
                                  type="button"
                                  onClick={() => handleOpenEdit(item)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors"
                                >
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                  <span>Edit</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="8" className="px-4 py-8 text-center text-slate-400">
                          Tidak ada sensor yang sesuai dengan kriteria pencarian.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer / Pagination Info */}
              <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>
                  Menampilkan <strong>{filteredSensors.length}</strong> dari <strong>{totalSensors}</strong> sensor terdaftar
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  Status Gateway: Online (MQTT Protocol)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Notifikasi Telegram Placeholder View */}
        {activeTab === 'telegram' && (
          <div className="p-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center max-w-2xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div>
              <Badge status="IN_PROGRESS" className="mb-2">Konfigurasi Bot Telegram</Badge>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Integrasi Telegram Bot & Broadcast Alarm
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
                Pengaturan Telegram Chat ID, Bot Token, serta pengelompokan grup penerima notifikasi insiden darurat ruang server.
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Konfigurasi Sensor Placeholder View */}
        {activeTab === 'config' && (
          <div className="p-8 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center max-w-2xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mx-auto flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <Badge status="NORMAL" className="mb-2">Pengaturan Parameter Kalibrasi</Badge>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Kalibrasi & Ambang Batas Sensor IoT
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
                Kelola interval pengiriman telemetri (sampling rate), kalibrasi offset sensor, serta hysteresis batas peringatan.
              </p>
            </div>
          </div>
        )}

        {historyMode && <SensorHistoryModal mode={historyMode} sensors={apiSensors} onClose={() => setHistoryMode(null)} onImported={fetchSensors} />}

        {/* Modal Pop-up Detail Sensor */}
        <SensorDetailModal
          isOpen={detailModalOpen}
          onClose={() => setDetailModalOpen(false)}
          sensor={selectedSensor}
          onEdit={(sensor) => handleOpenEdit(sensor)}
          getSensorSvgIcon={getSensorSvgIcon}
        />

        {/* Modal Pop-up Edit Konfigurasi Sensor */}
        {editModalOpen && selectedSensor && <SensorEditModal
          key={selectedSensor.sensor_code}
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          sensor={selectedSensor}
          onSave={handleSaveSensor}
          sensors={sensorsList}
          getSensorSvgIcon={getSensorSvgIcon}
        />}
      </div>
    </AppLayout>
  );
};

export default SensorsPage;
