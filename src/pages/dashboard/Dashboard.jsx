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
  if (codeUpper.includes('HUM') || nameUpper.includes('KELEMBAPAN')) {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48zm-3.39 8.85l6.78 6.78a4.8 4.8 0 0 1-6.78-6.78z"
        />
      </svg>
    );
  }
  if (codeUpper.includes('SMOKE') || nameUpper.includes('ASAP')) {
    return (
      <svg className="w-4 h-4" viewBox="0 -960 960 960" fill="currentColor">
        <path d="m520-68-76-24 16-52q6-24 4-46.5T448-236q-25-38-31.5-78.5T424-400l16-52 76 24-16 52q-8 23-5 47.5t17 44.5q23 38 30.5 80t-6.5 84l-16 52Zm-176 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 23-5 48t17 44q24 36 31 79.5t-7 84.5l-16 52Zm348 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 24-5 47.5t17 44.5q24 38 30.5 80t-6.5 84l-16 52ZM200-760v40h560v-40H200Zm124 120 12 40h288l12-40H324Zm12 120q-26 0-47-15.5T260-576l-20-64h-40q-33 0-56.5-23.5T120-720v-120h720v120q0 33-23.5 56.5T760-640h-40l-26 68q-9 23-29 37.5T620-520H336ZM200-760v40-40Z" />
      </svg>
    );
  }
  if (codeUpper.includes('DOOR') || nameUpper.includes('PINTU')) {
    return (
      <svg className="w-4 h-4" viewBox="0 -960 960 960" fill="currentColor">
        <path d="M160-80v-720q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v720H160Zm80-80h480v-640H240v640Zm380-260q25 0 42.5-17.5T680-480q0-25-17.5-42.5T620-540q-25 0-42.5 17.5T560-480q0 25 17.5 42.5T620-420ZM240-160v-640 640Z" />
      </svg>
    );
  }
  if (codeUpper.includes('VIB') || nameUpper.includes('GETARAN')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 3v18M9 6v12M15 6v12M6 8.5v7M18 8.5v7M3 10.5v3M21 10.5v3"
        />
      </svg>
    );
  }
  if (codeUpper.includes('WATER') || nameUpper.includes('AIR') || nameUpper.includes('BOCOR')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48z"
        />
      </svg>
    );
  }
  if (codeUpper.includes('MOTION') || nameUpper.includes('GERAK')) {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z" />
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
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Kondisi Ruang Server
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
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
