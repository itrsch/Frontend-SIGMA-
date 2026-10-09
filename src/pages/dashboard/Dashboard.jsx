/**
 * @file Dashboard.jsx
 * @description Blueprint Dashboard Utama Pemantauan Kondisi Ruang Server (Single-Screen Telemetry Dashboard)
 * Sistem Monitoring Ruang Server RS Citra Husada. Terintegrasi ke REST API Backend Go (`GET /api/secure/dashboard/sensors`).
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
import { sensorService } from '../../services/sensor/sensorService';
import { showSuccessToast } from '../../utils/toast';

/**
 * Helper pemeta ikon sensor berdasarkan kode / nama sensor
 */
const getSensorIcon = (code = '', name = '') => {
  const codeUpper = (code || '').toUpperCase();
  const nameUpper = (name || '').toUpperCase();

  if (codeUpper.includes('TEMP') || nameUpper.includes('SUHU')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    );
  }
  if (codeUpper.includes('HUM') || nameUpper.includes('KELEMBAPAN')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L5.6 15.12a2 2 0 00-1.022.547l-1.3 1.3a2 2 0 001.414 3.414h14.616a2 2 0 001.414-3.414l-1.3-1.3z" />
      </svg>
    );
  }
  if (codeUpper.includes('SMOKE') || nameUpper.includes('ASAP')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 1-4 4-4 3 3 2 5 2 5l1.657 1.657a8 8 0 011 5.657z" />
      </svg>
    );
  }
  if (codeUpper.includes('DOOR') || nameUpper.includes('PINTU')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
      </svg>
    );
  }
  if (codeUpper.includes('VIB') || nameUpper.includes('GETARAN')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    );
  }
  if (codeUpper.includes('WATER') || nameUpper.includes('AIR') || nameUpper.includes('BOCOR')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
      </svg>
    );
  }
  if (codeUpper.includes('MOTION') || nameUpper.includes('GERAK')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
};

// 9 Spesifikasi Parameter Sensor Utama Ruang Server RS Citra Husada
const DEFAULT_9_SENSORS = [
  {
    sensor_code: 'TEMP-01',
    sensor_name: 'Suhu 01',
    current_value: 0,
    unit: '°C',
    status: 'NORMAL',
    min_threshold: 0,
    max_threshold: 26,
  },
  {
    sensor_code: 'TEMP-02',
    sensor_name: 'Suhu 02',
    current_value: 0,
    unit: '°C',
    status: 'NORMAL',
    min_threshold: 0,
    max_threshold: 26,
  },
  {
    sensor_code: 'HUM-01',
    sensor_name: 'Kelembapan 01',
    current_value: 0,
    unit: '%',
    status: 'NORMAL',
    min_threshold: 40,
    max_threshold: 60,
  },
  {
    sensor_code: 'HUM-02',
    sensor_name: 'Kelembapan 02',
    current_value: 0,
    unit: '%',
    status: 'NORMAL',
    min_threshold: 40,
    max_threshold: 60,
  },
  {
    sensor_code: 'SMOKE-01',
    sensor_name: 'Deteksi Asap',
    current_value: 0,
    unit: 'Boolean',
    status: 'NORMAL',
    min_threshold: 0,
    max_threshold: 0,
  },
  {
    sensor_code: 'DOOR-01',
    sensor_name: 'Keamanan Pintu',
    current_value: 0,
    unit: 'Boolean',
    status: 'NORMAL',
    min_threshold: 0,
    max_threshold: 0,
  },
  {
    sensor_code: 'VIB-01',
    sensor_name: 'Sensor Getaran',
    current_value: 0,
    unit: 'Boolean',
    status: 'NORMAL',
    min_threshold: 0,
    max_threshold: 2,
  },
  {
    sensor_code: 'WATER-01',
    sensor_name: 'Kebocoran Air',
    current_value: 0,
    unit: 'Boolean',
    status: 'NORMAL',
    min_threshold: 0,
    max_threshold: 0,
  },
  {
    sensor_code: 'MOTION-01',
    sensor_name: 'Deteksi Gerak',
    current_value: 0,
    unit: 'Boolean',
    status: 'NORMAL',
    min_threshold: 0,
    max_threshold: 2,
  },
];

export const Dashboard = () => {
  const { isGuest } = useAuth();
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sensorsList, setSensorsList] = useState(DEFAULT_9_SENSORS);
  const [isLiveApi, setIsLiveApi] = useState(false);
  const [overallStatus, setOverallStatus] = useState('NORMAL');

  /**
   * Helper menggabungkan data sensor dari API Backend Go dengan 9 parameter standar FE
   */
  const mergeSensorsData = (apiSensors) => {
    if (!apiSensors || !Array.isArray(apiSensors) || apiSensors.length === 0) {
      return DEFAULT_9_SENSORS;
    }

    const cleanName = (name = '') =>
      String(name)
        .toLowerCase()
        .replace(/ruangan|sensor|deteksi/g, '')
        .replace(/0(?=\d)/g, '')
        .replace(/[^a-z0-9]/g, '');

    return DEFAULT_9_SENSORS.map((defItem, idx) => {
      const defCleanName = cleanName(defItem.sensor_name);

      // 1. Cari berdasarkan pencocokan nama
      let match = apiSensors.find((s) => {
        const apiCleanName = cleanName(s.sensor_name);
        return (
          apiCleanName &&
          (apiCleanName === defCleanName ||
            apiCleanName.includes(defCleanName) ||
            defCleanName.includes(apiCleanName))
        );
      });

      // 2. Fallback pencocokan berdasarkan urutan index jika nama tidak match
      if (!match && apiSensors[idx]) {
        match = apiSensors[idx];
      }

      if (match) {
        return {
          ...defItem,
          sensor_id: match.sensor_id || defItem.sensor_id,
          sensor_name: match.sensor_name || defItem.sensor_name,
          current_value:
            match.current_value !== undefined && match.current_value !== null
              ? match.current_value
              : defItem.current_value,
          unit: match.unit || defItem.unit,
          status: match.status || defItem.status,
          min_threshold: match.min_threshold !== undefined ? match.min_threshold : defItem.min_threshold,
          max_threshold: match.max_threshold !== undefined ? match.max_threshold : defItem.max_threshold,
        };
      }
      return defItem;
    });
  };

  /**
   * Fungsi mengambil data telemetri sensor dari API backend Go (`GET /api/secure/dashboard/sensors`)
   */
  const fetchDashboardSensors = async () => {
    try {
      const data = await sensorService.getDashboardSensors();
      if (data && Array.isArray(data) && data.length > 0) {
        const mergedList = mergeSensorsData(data);
        setSensorsList(mergedList);
        setIsLiveApi(true);
        setLastUpdated(new Date().toLocaleTimeString());

        // Hitung status keseluruhan berdasarkan keparahan tertinggi
        let highestStatus = 'NORMAL';
        for (const item of mergedList) {
          if (item.status === 'EMERGENCY') {
            highestStatus = 'EMERGENCY';
            break;
          }
          if (item.status === 'CRITICAL') {
            highestStatus = 'CRITICAL';
          } else if (item.status === 'WARNING' && highestStatus !== 'CRITICAL') {
            highestStatus = 'WARNING';
          }
        }
        setOverallStatus(highestStatus);
      } else {
        setSensorsList(DEFAULT_9_SENSORS);
        setIsLiveApi(false);
      }
    } catch (error) {
      console.warn('Backend API GET /api/secure/dashboard/sensors gagal dihubungi.', error);
      setIsLiveApi(false);
      setSensorsList(DEFAULT_9_SENSORS);
    }
  };

  // Fetch pertama saat komponen di-mount & auto-polling setiap 5 detik (Real-Time MQTT Sync)
  useEffect(() => {
    fetchDashboardSensors();

    const timer = setInterval(() => {
      fetchDashboardSensors();
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  /**
   * Handler Refresh Manual Data Telemetri
   */
  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await fetchDashboardSensors();
    setIsRefreshing(false);
    showSuccessToast('Data telemetri ruang server diperbarui dari backend.', 'Refresh Telemetri');
  };

  const activeSensorsToRender = sensorsList.length > 0 ? sensorsList : DEFAULT_9_SENSORS;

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



        {/* 2. DYNAMIC SENSOR CARDS GRID TERHUBUNG DENGAN ENDPOINT BACKEND GO */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Kondisi Ruang Server
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Memantau kondisi ruang server secara langsung melalui berbagai sensor yang terpasang.
              </p>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
              Total {activeSensorsToRender.length} Sensor
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
            {activeSensorsToRender.map((item) => {
              const isBoolean = item.unit === 'Boolean' || item.unit === 'boolean' || item.unit === '';
              const valNum = Number(item.current_value);
              const nameLower = (item.sensor_name || '').toLowerCase();

              let displayValue = String(item.current_value);
              let displayUnit = item.unit || '';

              if (isBoolean) {
                displayUnit = '';
                if (nameLower.includes('pintu')) {
                  displayValue = valNum === 1 ? 'Terbuka' : 'Terkunci';
                } else if (nameLower.includes('asap')) {
                  displayValue = valNum === 1 ? 'TERDETEKSI!' : 'Normal';
                } else if (nameLower.includes('getaran')) {
                  displayValue = valNum === 1 ? 'Terdeteksi' : 'Normal';
                } else if (nameLower.includes('bocor') || nameLower.includes('air')) {
                  displayValue = valNum === 1 ? 'BOCOR!' : 'Aman (Kering)';
                } else if (nameLower.includes('gerak')) {
                  displayValue = valNum === 1 ? 'Ada Gerakan' : 'Tidak Ada';
                } else {
                  displayValue = valNum === 1 ? 'Aktif' : 'Normal';
                }
              }

              const thresholdStr = isBoolean
                ? 'Normal'
                : item.min_threshold !== undefined && item.max_threshold !== undefined && (item.min_threshold !== 0 || item.max_threshold !== 0)
                ? `${item.min_threshold} - ${item.max_threshold} ${item.unit || ''}`
                : item.threshold || 'Normal';

              return (
                <SensorCard
                  key={item.sensor_id || item.sensor_code || item.sensor_name}
                  title={item.sensor_name}
                  value={displayValue}
                  unit={displayUnit}
                  status={item.status || 'NORMAL'}
                  threshold={thresholdStr}
                  icon={getSensorIcon(item.sensor_code || '', item.sensor_name || '')}
                />
              );
            })}
          </div>
        </div>

        {/* 3. ENVIRONMENT PANEL & TICKET SUMMARY */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          <div className="lg:col-span-2 h-full">
            <TrendChart24h />
          </div>

          <div className="lg:col-span-1 h-full">
            <TicketSummaryCard />
          </div>
        </div>

        {/* 4. ALARM LOG PANEL */}
        <div>
          <AlarmLogTable />
        </div>
      </div>
    </AppLayout>
  );
};
