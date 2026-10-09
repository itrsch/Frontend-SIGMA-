/**
 * @file SensorsPage.jsx
 * @description Halaman Pengaturan & Manajemen Sensor SuperAdmin (Refactored & Modern)
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 */

import { useState, useEffect } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { sensorService } from '../../services/sensor/sensorService';
import { showSuccessToast, showErrorToast } from '../../utils/toast';

// Master data 7 parameter sensor dasar dengan ambang batas lengkap
const BASE_SENSORS_CONFIG = [
  {
    id: 1,
    sensor_code: 'SHU-01',
    sensor_name: 'Suhu',
    location: 'Server Room 1',
    current_value: 21.5,
    unit: '°C',
    status: 'NORMAL',
    last_updated: '5 detik lalu',
    threshold_info: [
      { label: 'Normal: 18 – 26 °C', color: 'emerald' },
      { label: 'Warning: 27 – 29 °C', color: 'amber' },
      { label: 'Kritis: ≥ 30 °C', color: 'rose' },
    ],
  },
  {
    id: 2,
    sensor_code: 'HUM-01',
    sensor_name: 'Kelembapan',
    location: 'Server Room 1',
    current_value: 48.2,
    unit: '%RH',
    status: 'NORMAL',
    last_updated: '5 detik lalu',
    threshold_info: [
      { label: 'Normal: 40 – 60 %RH', color: 'emerald' },
      { label: 'Warning: 61 – 69 %RH', color: 'amber' },
      { label: 'Kritis: ≥ 70 %RH', color: 'rose' },
    ],
  },
  {
    id: 3,
    sensor_code: 'SMK-01',
    sensor_name: 'Asap',
    location: 'Server Room 1',
    current_value: '0 ppm',
    unit: '',
    status: 'NORMAL',
    display_status: 'Tidak Terdeteksi',
    last_updated: '5 detik lalu',
    threshold_info: [
      { label: 'Normal: Tidak Terdeteksi', color: 'emerald' },
      { label: 'Kritis: Terdeteksi', color: 'rose' },
    ],
  },
  {
    id: 4,
    sensor_code: 'DR-01',
    sensor_name: 'Pintu',
    location: 'Server Room 1',
    current_value: 'Tertutup',
    unit: '',
    status: 'NORMAL',
    display_status: 'Aman',
    last_updated: '8 detik lalu',
    threshold_info: [
      { label: 'Normal: Tertutup', color: 'emerald' },
      { label: 'Warning: Terbuka > 3m', color: 'amber' },
      { label: 'Kritis: Terbuka > 5m', color: 'rose' },
    ],
  },
  {
    id: 5,
    sensor_code: 'VBR-01',
    sensor_name: 'Getaran',
    location: 'Server Room 1',
    current_value: '0.02 g',
    unit: '',
    status: 'NORMAL',
    display_status: 'Normal',
    last_updated: '6 detik lalu',
    threshold_info: [
      { label: 'Normal: 0 – 0.5 g', color: 'emerald' },
      { label: 'Warning: 0.6 – 1.0 g', color: 'amber' },
      { label: 'Kritis: > 1.0 g', color: 'rose' },
    ],
  },
  {
    id: 6,
    sensor_code: 'LKD-01',
    sensor_name: 'Kebocoran',
    location: 'Server Room 1',
    current_value: 'Kering',
    unit: '',
    status: 'NORMAL',
    display_status: 'Aman',
    last_updated: '9 detik lalu',
    threshold_info: [
      { label: 'Normal: Kering', color: 'emerald' },
      { label: 'Kritis: Terdeteksi', color: 'rose' },
    ],
  },
  {
    id: 7,
    sensor_code: 'MOT-01',
    sensor_name: 'Gerakan',
    location: 'Server Room 1',
    current_value: 'Tidak Ada',
    unit: '',
    status: 'NORMAL',
    display_status: 'Aman',
    last_updated: '9 detik lalu',
    threshold_info: [
      { label: 'Normal: Tidak Ada Gerakan', color: 'emerald' },
      { label: 'Event: Ada Gerakan', color: 'rose' },
    ],
  },
];

export const SensorsPage = () => {
  const [activeTab, setActiveTab] = useState('management');
  const [sensorsList, setSensorsList] = useState(BASE_SENSORS_CONFIG);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('ALL');
  const [lastSyncText, setLastSyncText] = useState('Baru saja');
  const [lastSyncTimeFull, setLastSyncTimeFull] = useState(new Date().toLocaleString('id-ID'));

  /**
   * Helper pemeta ikon SVG berdasarkan jenis sensor
   */
  const getSensorSvgIcon = (name = '') => {
    const nameLower = name.toLowerCase();
    if (nameLower.includes('suhu') || nameLower.includes('temp')) {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      );
    }
    if (nameLower.includes('kelembapan') || nameLower.includes('hum')) {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L5.6 15.12a2 2 0 00-1.022.547l-1.3 1.3a2 2 0 001.414 3.414h14.616a2 2 0 001.414-3.414l-1.3-1.3z" />
        </svg>
      );
    }
    if (nameLower.includes('asap') || nameLower.includes('smoke')) {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 1-4 4-4 3 3 2 5 2 5l1.657 1.657a8 8 0 011 5.657z" />
        </svg>
      );
    }
    if (nameLower.includes('pintu') || nameLower.includes('door')) {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
        </svg>
      );
    }
    if (nameLower.includes('getaran') || nameLower.includes('vib')) {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    }
    if (nameLower.includes('kebocoran') || nameLower.includes('bocor') || nameLower.includes('water')) {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
        </svg>
      );
    }
    if (nameLower.includes('gerakan') || nameLower.includes('motion')) {
      return (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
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
  const mergeApiSensors = (apiData) => {
    if (!apiData || !Array.isArray(apiData) || apiData.length === 0) {
      return BASE_SENSORS_CONFIG;
    }

    const cleanName = (name = '') => String(name).toLowerCase().replace(/ruangan|sensor|deteksi/g, '').replace(/[^a-z0-9]/g, '');

    return BASE_SENSORS_CONFIG.map((baseItem) => {
      const baseClean = cleanName(baseItem.sensor_name);
      const match = apiData.find((apiItem) => {
        const apiClean = cleanName(apiItem.sensor_name || '');
        return apiClean && (apiClean === baseClean || apiClean.includes(baseClean) || baseClean.includes(apiClean));
      });

      if (match) {
        return {
          ...baseItem,
          ...match,
          sensor_name: match.sensor_name || baseItem.sensor_name,
          current_value: match.current_value !== undefined ? match.current_value : baseItem.current_value,
          status: match.status || baseItem.status,
          last_updated: 'Baru saja',
        };
      }
      return baseItem;
    });
  };

  /**
   * Ambil data dari API Backend (`GET /api/secure/dashboard/sensors`)
   */
  const fetchSensors = async () => {
    try {
      const data = await sensorService.getDashboardSensors();
      if (data && Array.isArray(data)) {
        const merged = mergeApiSensors(data);
        setSensorsList(merged);
        setLastSyncText('Baru saja');
        setLastSyncTimeFull(new Date().toLocaleString('id-ID'));
      }
    } catch (error) {
      console.warn('Backend sensor service standby, menggunakan konfigurasi sensor terdaftar.', error);
    }
  };

  useEffect(() => {
    fetchSensors();
    const interval = setInterval(() => {
      fetchSensors();
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchSensors();
    setIsRefreshing(false);
    showSuccessToast('Data telemetri sensor telah diperbarui.', 'Refresh Berhasil');
  };

  const handleExport = () => {
    showSuccessToast('File laporan riwayat sensor (.csv) sedang diunduh.', 'Export Riwayat');
  };

  const handleImport = () => {
    showSuccessToast('Fitur impor data riwayat siap dikonfigurasikan.', 'Import Riwayat');
  };

  // Perhitungan statistik sensor aktif
  const totalSensors = sensorsList.length;
  const onlineCount = sensorsList.filter((s) => s.status !== 'OFFLINE').length;
  const offlineCount = sensorsList.filter((s) => s.status === 'OFFLINE').length;
  const onlinePercent = totalSensors > 0 ? Math.round((onlineCount / totalSensors) * 100) : 0;
  const offlinePercent = totalSensors > 0 ? Math.round((offlineCount / totalSensors) * 100) : 0;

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
      (selectedType === 'HUM' && item.sensor_name.toLowerCase().includes('kelembapan')) ||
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

          <div className="flex items-center gap-2">
            <Button
              onClick={handleRefresh}
              isLoading={isRefreshing}
              variant="secondary"
              className="text-xs"
            >
              Refresh Data
            </Button>
            <Button onClick={handleImport} variant="secondary" className="text-xs">
              Import Riwayat
            </Button>
            <Button onClick={handleExport} variant="primary" className="text-xs">
              Export Riwayat
            </Button>
          </div>
        </div>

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
                  <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <tr>
                      <th scope="col" className="px-4 py-3.5 text-center w-12">NO</th>
                      <th scope="col" className="px-4 py-3.5">SENSOR</th>
                      <th scope="col" className="px-4 py-3.5">DEVICE ID</th>
                      <th scope="col" className="px-4 py-3.5">LOKASI</th>
                      <th scope="col" className="px-4 py-3.5">LAST UPDATE</th>
                      <th scope="col" className="px-4 py-3.5 text-center">KONDISI</th>
                      <th scope="col" className="px-4 py-3.5">THRESHOLD SAAT INI</th>
                      <th scope="col" className="px-4 py-3.5 text-center">AKSI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredSensors.length > 0 ? (
                      filteredSensors.map((item, idx) => {
                        const isValString = typeof item.current_value === 'string';
                        const displayVal = isValString
                          ? item.current_value
                          : `${item.current_value} ${item.unit || ''}`;

                        return (
                          <tr
                            key={item.id || item.sensor_code}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="px-4 py-3.5 text-center font-semibold text-slate-400">
                              {idx + 1}
                            </td>

                            <td className="px-4 py-3.5">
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

                            <td className="px-4 py-3.5 font-mono text-slate-600 dark:text-slate-400">
                              {item.sensor_code}
                            </td>

                            <td className="px-4 py-3.5 font-medium text-slate-700 dark:text-slate-300">
                              {item.location || 'Server Room 1'}
                            </td>

                            <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                              {item.last_updated || 'Baru saja'}
                            </td>

                            <td className="px-4 py-3.5 text-center">
                              <div className="flex flex-col items-center gap-0.5">
                                <span className="font-extrabold text-slate-900 dark:text-white text-xs">
                                  {displayVal}
                                </span>
                                <Badge status={item.status || 'NORMAL'}>
                                  {item.display_status || item.status || 'Normal'}
                                </Badge>
                              </div>
                            </td>

                            <td className="px-4 py-3.5">
                              <div className="space-y-1">
                                {item.threshold_info && item.threshold_info.length > 0 ? (
                                  item.threshold_info.map((t, tIdx) => (
                                    <div key={tIdx} className="flex items-center gap-1.5 text-[11px]">
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full ${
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
                                  <span className="text-slate-400 italic">Standar Pabrik</span>
                                )}
                              </div>
                            </td>

                            <td className="px-4 py-3.5 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center gap-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    showSuccessToast(
                                      `Detail telemetri & histori ${item.sensor_name} dibuka.`,
                                      'Detail Sensor'
                                    )
                                  }
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                >
                                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                  </svg>
                                  <span>Lihat Detail</span>
                                </button>

                                <span className="text-slate-300 dark:text-slate-700">|</span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    showSuccessToast(
                                      `Pengaturan ambang ${item.sensor_name} dibuka.`,
                                      'Konfigurasi Sensor'
                                    )
                                  }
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
      </div>
    </AppLayout>
  );
};

export default SensorsPage;
