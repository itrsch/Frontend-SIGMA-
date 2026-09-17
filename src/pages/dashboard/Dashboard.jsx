/**
 * @file Dashboard.jsx
 * @description Blueprint Dashboard Utama Pemantauan Kondisi Ruang Server (Single-Screen Telemetry Dashboard)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Mencakup seluruh persyaratan Blueprint Dashboard:
 * 1. Status Ruang Server (Normal / Warning / Critical + waktu update)
 * 2. Environment (Suhu, RH, grafik 24 jam, min/max/average)
 * 3. Fire & Smoke (Status asap & event terakhir)
 * 4. Security (Status Pintu, durasi terbuka, getaran)
 * 5. Water Leakage (Status kebocoran & lokasi sensor)
 * 6. Alarm Log (10–20 alarm terakhir + acknowledgement)
 * 7. Ticket Incident (Jumlah open, critical, SLA)
 */

import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { AppLayout } from '../../components/layout/AppLayout';
import { SensorCard } from '../../components/ui/SensorCard';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { TrendChart24h } from '../../components/dashboard/TrendChart24h';
import { AlarmLogTable } from '../../components/dashboard/AlarmLogTable';
import { TicketSummaryCard } from '../../components/dashboard/TicketSummaryCard';
import { showSuccessToast } from '../../utils/toast';

export const Dashboard = () => {
  const { isGuest } = useAuth();
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Status Keseluruhan Ruang Server (NORMAL / WARNING / CRITICAL)
  const [overallStatus] = useState('NORMAL');

  // Data Telemetri 6 Sensor Utama Ruang Server
  const [sensorData] = useState({
    temperature: {
      title: 'Suhu Ruangan',
      value: '21.5',
      unit: '°C',
      status: 'NORMAL',
      threshold: '18 - 24 °C',
      min: '19.8 °C',
      max: '23.1 °C',
      avg: '21.2 °C',
    },
    humidity: {
      title: 'Kelembapan (RH)',
      value: '48.2',
      unit: '%',
      status: 'NORMAL',
      threshold: '40 - 60 %',
      min: '42.0 %',
      max: '55.4 %',
      avg: '47.8 %',
    },
    smoke: {
      title: 'Proteksi Asap',
      value: '0',
      unit: 'PPM (Aman)',
      status: 'NORMAL',
      threshold: '< 10 PPM',
      lastEvent: 'Self-Test Sensor Detektor Asap Optik OK (15 Sep 2026, 08:00 WIB)',
    },
    door: {
      title: 'Keamanan Pintu',
      value: 'Tertutup',
      unit: 'Locked',
      status: 'NORMAL',
      threshold: 'Closed',
      openDuration: '00:00:00 (Aman)',
    },
    vibration: {
      title: 'Sensor Getaran',
      value: '0.02',
      unit: 'g',
      status: 'NORMAL',
      threshold: '< 0.05 g',
    },
    waterLeak: {
      title: 'Kebocoran Air',
      value: 'Kering',
      unit: 'No Leak',
      status: 'NORMAL',
      threshold: 'Dry',
      location: 'Sens-W01: Zone A (Raised Floor Under-AC Main Unit)',
    },
  });

  // Pembaruan Timestamp otomatis setiap 5 detik
  useEffect(() => {
    const timer = setInterval(() => {
      setLastUpdated(new Date().toLocaleTimeString());
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  /**
   * Handler Refresh Manual Data Telemetri
   */
  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setLastUpdated(new Date().toLocaleTimeString());
      setIsRefreshing(false);
      showSuccessToast('Data telemetri ruang server diperbarui.', 'Refresh Telemetri');
    }, 600);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Guest Mode Notice */}
        {isGuest && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs leading-relaxed flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 9 0 0118 0z" />
              </svg>
              <div>
                <span className="font-bold">Mode Tamu Aktif:</span>
                <span> Anda sedang melihat tampilan pemantauan publik. Hak akses terbatas pada pembacaan parameter telemetri.</span>
              </div>
            </div>
            <Badge status="WARNING">Akses Terbatas</Badge>
          </div>
        )}

        {/* 1. SERVER ROOM STATUS BANNER */}
        <div
          className={`p-6 sm:p-7 rounded-xl text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all duration-300 ${
            overallStatus === 'NORMAL'
              ? 'bg-emerald-600 border border-emerald-500/30'
              : overallStatus === 'WARNING'
              ? 'bg-amber-600 border border-amber-500/30'
              : 'bg-red-600 border border-red-500/30'
          }`}
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-2.5 py-0.5 rounded bg-white/20 text-white text-[11px] font-semibold backdrop-blur-md flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                Status Ruang Server Utama
              </span>
              <span className="text-xs text-emerald-100 font-mono">
                Pembaruan Terakhir: {lastUpdated}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              SISTEM MONITORING {overallStatus}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-2xl leading-relaxed">
              Seluruh parameter lingkungan dan keamanan fisik Ruang Server Utama RS Citra Husada beroperasi dalam kondisi optimal dan aman.
            </p>
          </div>

          {/* Quick Telemetry Indicators & Refresh Controls */}
          <div className="flex flex-wrap md:flex-col items-start md:items-end justify-between gap-3 border-t md:border-t-0 md:border-l border-white/20 pt-4 md:pt-0 md:pl-6">
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-md bg-white/10 text-white font-mono">
                IoT Gateway: <strong className="text-emerald-300">Terhubung (14 ms)</strong>
              </span>
            </div>
            <Button
              onClick={handleManualRefresh}
              isLoading={isRefreshing}
              variant="secondary"
              className="px-3.5 py-2 text-xs bg-white/20 hover:bg-white/30 text-white border-none shadow-none backdrop-blur-md flex items-center gap-2 rounded-lg"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Perbarui Telemetri</span>
            </Button>
          </div>
        </div>

        {/* 2. 6 MAIN PARAMETER SENSOR CARDS GRID */}
        <div>
          <div className="mb-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Parameter Utama Ruang Server
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pemantauan parameter telemetri fisik dan lingkungan secara real-time.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {/* 1. Suhu */}
            <SensorCard
              title={sensorData.temperature.title}
              value={sensorData.temperature.value}
              unit={sensorData.temperature.unit}
              status={sensorData.temperature.status}
              threshold={sensorData.temperature.threshold}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              }
            />

            {/* 2. Kelembapan (RH) */}
            <SensorCard
              title={sensorData.humidity.title}
              value={sensorData.humidity.value}
              unit={sensorData.humidity.unit}
              status={sensorData.humidity.status}
              threshold={sensorData.humidity.threshold}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L5.6 15.12a2 2 0 00-1.022.547l-1.3 1.3a2 2 0 001.414 3.414h14.616a2 2 0 001.414-3.414l-1.3-1.3z" />
                </svg>
              }
            />

            {/* 3. Smoke / Asap */}
            <SensorCard
              title={sensorData.smoke.title}
              value={sensorData.smoke.value}
              unit={sensorData.smoke.unit}
              status={sensorData.smoke.status}
              threshold={sensorData.smoke.threshold}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 1-4 4-4 3 3 2 5 2 5l1.657 1.657a8 8 0 011 5.657z" />
                </svg>
              }
            />

            {/* 4. Status Pintu */}
            <SensorCard
              title={sensorData.door.title}
              value={sensorData.door.value}
              unit={sensorData.door.unit}
              status={sensorData.door.status}
              threshold={sensorData.door.threshold}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                </svg>
              }
            />

            {/* 5. Getaran (Vibration) */}
            <SensorCard
              title={sensorData.vibration.title}
              value={sensorData.vibration.value}
              unit={sensorData.vibration.unit}
              status={sensorData.vibration.status}
              threshold={sensorData.vibration.threshold}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
            />

            {/* 6. Kebocoran Air */}
            <SensorCard
              title={sensorData.waterLeak.title}
              value={sensorData.waterLeak.value}
              unit={sensorData.waterLeak.unit}
              status={sensorData.waterLeak.status}
              threshold={sensorData.waterLeak.threshold}
              icon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
              }
            />
          </div>
        </div>

        {/* 3. ENVIRONMENT PANEL & TICKET SUMMARY */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Environment 24-Hour Trend Chart (Col Span 2) */}
          <div className="lg:col-span-2">
            <TrendChart24h />
          </div>

          {/* Incident Ticket & SLA Summary Panel */}
          <div>
            <TicketSummaryCard />
          </div>
        </div>

        {/* 4. SUB-PANELS (FIRE/SMOKE, SECURITY, WATER LEAKAGE DETAILS) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Fire & Smoke Panel */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>Proteksi Kebakaran & Asap</span>
                </h3>
                <Badge status="NORMAL">Normal (0 PPM)</Badge>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block font-medium">Konsentrasi Asap Detektor</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{sensorData.smoke.value} {sensorData.smoke.unit}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block font-medium">Riwayat Event Terakhir</span>
                  <span className="text-[11px] text-slate-600 dark:text-slate-300 leading-tight block">{sensorData.smoke.lastEvent}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Security Panel (Pintu, Durasi, Getaran) */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>Keamanan Akses & Getaran</span>
                </h3>
                <Badge status="NORMAL">Terkunci</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block font-medium">Durasi Pintu Terbuka</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{sensorData.door.openDuration}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block font-medium">Tingkat Getaran</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{sensorData.vibration.value} {sensorData.vibration.unit}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Water Leakage Location Panel */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>Sistem Deteksi Kebocoran Air</span>
                </h3>
                <Badge status="NORMAL">Bebas Genangan</Badge>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block font-medium">Lokasi Sensor Detektor</span>
                  <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 leading-tight block">{sensorData.waterLeak.location}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5. ALARM LOG PANEL (10-20 ALARM TERAKHIR + ACKNOWLEDGEMENT) */}
        <div>
          <AlarmLogTable />
        </div>
      </div>
    </AppLayout>
  );
};
