/**
 * @file Dashboard.jsx
 * @description Halaman Utama Monitoring Kondisi Ruang Server (Real-Time Telemetry Dashboard)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Menampilkan telemetri 6 parameter utama sensor (Suhu, Kelembapan, Smoke, Pintu, Getaran, Kebocoran Air),
 * status gateway IoT, indikator waktu pembaruan otomatis, serta dukungan tampilan khusus Mode Guest.
 */

import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { AppLayout } from '../../components/layout/AppLayout';
import { SensorCard } from '../../components/ui/SensorCard';
import { Badge } from '../../components/ui/Badge';
// import { Button } from '../../components/ui/Button';

export const Dashboard = () => {
  const { role, isGuest } = useAuth();
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());
  // const [isRefreshing, setIsRefreshing] = useState(false);

  // Data telemetri simulasi 6 parameter utama sensor
  const [sensorData] = useState({
    temperature: { value: '21.5', unit: '°C', status: 'NORMAL', threshold: '18 - 24 °C' },
    humidity: { value: '48.2', unit: '%', status: 'NORMAL', threshold: '40 - 60 %' },
    smoke: { value: '0', unit: 'ppm (Aman)', status: 'NORMAL', threshold: '0 ppm' },
    door: { value: 'Tertutup', unit: 'Locked', status: 'NORMAL', threshold: 'Closed' },
    vibration: { value: '0.02', unit: 'g', status: 'NORMAL', threshold: '< 0.05 g' },
    waterLeak: { value: 'Kering', unit: 'No Leak', status: 'NORMAL', threshold: 'Dry' },
  });

  // Effect pembaruan otomatis timestamp setiap 5 detik
  useEffect(() => {
    const timer = setInterval(() => {
      setLastUpdated(new Date().toLocaleTimeString());
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  /**
   * Handler pembaruan data telemetri secara manual oleh pengguna.
   */
  // const handleManualRefresh = () => {
  //   setIsRefreshing(true);
  //   setTimeout(() => {
  //     setLastUpdated(new Date().toLocaleTimeString());
  //     setIsRefreshing(false);
  //   }, 600);
  // };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Guest Mode Restricted View Notice */}
        {isGuest && (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs leading-relaxed flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 9 0 0118 0z" />
              </svg>
              <div>
                <span className="font-bold">Mode Guest / Tamu Aktif:</span>
                <span> Menampilkan informasi umum pemantauan kondisi ruang server yang telah dibatasi.</span>
              </div>
            </div>
            <Badge status="WARNING">Restricted View</Badge>
          </div>
        )}

        {/* Dashboard Header & Overall Status Banner */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-600 to-blue-700 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold backdrop-blur-md">
                Kondisi Ruang Server
              </span>
              <span className="text-xs text-indigo-200 font-mono">
                Role: {role}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              SISTEM MONITORING NORMAL
            </h1>
            <p className="text-sm text-indigo-100 mt-1 max-w-xl">
              Seluruh 6 parameter sensor IoT beroperasi dalam batas aman dan stabil.
            </p>
          </div>
        </div>

        {/* 6 MAIN PARAMETER SENSOR CARDS GRID */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              6 Parameter Utama Ruang Server
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Real-time IoT Telemetry
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* 1. Suhu (Temperature) */}
            <SensorCard
              title="1. Suhu"
              value={sensorData.temperature.value}
              unit={sensorData.temperature.unit}
              status={sensorData.temperature.status}
              threshold={sensorData.temperature.threshold}
              lastUpdated={lastUpdated}
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              }
            />

            {/* 2. Kelembapan (Humidity) */}
            <SensorCard
              title="2. Kelembapan"
              value={sensorData.humidity.value}
              unit={sensorData.humidity.unit}
              status={sensorData.humidity.status}
              threshold={sensorData.humidity.threshold}
              lastUpdated={lastUpdated}
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L5.6 15.12a2 2 0 00-1.022.547l-1.3 1.3a2 2 0 001.414 3.414h14.616a2 2 0 001.414-3.414l-1.3-1.3z" />
                </svg>
              }
            />

            {/* 3. Smoke / Asap */}
            <SensorCard
              title="3. Smoke/Asap"
              value={sensorData.smoke.value}
              unit={sensorData.smoke.unit}
              status={sensorData.smoke.status}
              threshold={sensorData.smoke.threshold}
              lastUpdated={lastUpdated}
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 1-4 4-4 3 3 2 5 2 5l1.657 1.657a8 8 0 011 5.657z" />
                </svg>
              }
            />

            {/* 4. Status Pintu */}
            <SensorCard
              title="4. Status Pintu"
              value={sensorData.door.value}
              unit={sensorData.door.unit}
              status={sensorData.door.status}
              threshold={sensorData.door.threshold}
              lastUpdated={lastUpdated}
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                </svg>
              }
            />

            {/* 5. Getaran (Vibration) */}
            <SensorCard
              title="5. Getaran"
              value={sensorData.vibration.value}
              unit={sensorData.vibration.unit}
              status={sensorData.vibration.status}
              threshold={sensorData.vibration.threshold}
              lastUpdated={lastUpdated}
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
            />

            {/* 6. Kebocoran Air (Water Leakage) */}
            <SensorCard
              title="6. Kebocoran Air"
              value={sensorData.waterLeak.value}
              unit={sensorData.waterLeak.unit}
              status={sensorData.waterLeak.status}
              threshold={sensorData.waterLeak.threshold}
              lastUpdated={lastUpdated}
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
              }
            />
          </div>
        </div>

        {/* SYSTEM STATUS SUMMARY & IOT GATEWAY */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
              Status Gateway & Modul IoT
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Gateway Utama RS Citra Husada</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">● Online (Latency 14ms)</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Protokol Komunikasi</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">MQTT / REST Telemetry</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">
              Ringkasan Alert & Kejadian
            </h3>
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs">
              <span className="font-bold block mb-1">Tidak Ada Warning / Critical Alert</span>
              <span>Seluruh batas ambang (threshold) 6 sensor dalam kondisi optimal.</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
