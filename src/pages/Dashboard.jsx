
import { useState } from 'react';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { LoadError } from '../components/ui/LoadError';

import { SensorCard } from '../components/ui/SensorCard';
import { EnvironmentTrendChart } from '../components/dashboard/EnvironmentTrendChart';
import { AlarmLogTable } from '../components/dashboard/AlarmLogTable';
import { sensorService } from '../services/sensorService';
import { formatAnalogSensorValue, normalizeSensorReading } from '../utils/sensorIdentity';
import { PageLoading } from '../components/ui/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { hasFeaturePermission, hasMenuPermission } from '../constants/permissions';

const getSensorIcon = (code = '', name = '') => {
  const codeUpper = (code || '').toUpperCase();
  const nameUpper = (name || '').toUpperCase();

  if (codeUpper.includes('TEMP') || codeUpper.includes('SHU') || nameUpper.includes('SUHU')) {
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

  if (codeUpper.includes('HUM') || nameUpper.includes('KELEMBAPAN') || nameUpper.includes('KELEMBABAN')) {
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

  if (codeUpper.includes('SMK') || codeUpper.includes('SMOKE') || nameUpper.includes('ASAP')) {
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

  if (codeUpper.includes('VBR') || codeUpper.includes('VIB') || nameUpper.includes('GETARAN')) {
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

  if (codeUpper.includes('LEAK') || codeUpper.includes('WATER') || codeUpper.includes('LKD') || nameUpper.includes('AIR') || nameUpper.includes('BOCOR')) {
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

  if (codeUpper.includes('MOV') || codeUpper.includes('MOT') || codeUpper.includes('MOTION') || nameUpper.includes('GERAK')) {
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

const MOBILE_SENSOR_ORDER = {
  'SHU-01': 'max-lg:order-1',
  'SHU-02': 'max-lg:order-2',
  'HUM-01': 'max-lg:order-3',
  'HUM-02': 'max-lg:order-4',
  'LEAK-01': 'max-lg:order-5',
  'VBR-01': 'max-lg:order-6',
  'VBR-02': 'max-lg:order-7',
  'SMK-01': 'max-lg:order-8',
  'DOOR-01': 'max-lg:order-9',
  'MOV-01': 'max-lg:order-10',
};

export const Dashboard = () => {
  const { role, user } = useAuth();
  const [sensorsList, setSensorsList] = useState([]);
  const [sensorError, setSensorError] = useState('');
  const [sensorRevision, setSensorRevision] = useState(0);
  const [isLoadingSensors, setIsLoadingSensors] = useState(true);
  const [isLoadingTrend, setIsLoadingTrend] = useState(true);
  const [isLoadingTickets, setIsLoadingTickets] = useState(true);
  const showTickets = hasMenuPermission(role, 'helpdesk');
  const assignedTicketsOnly = hasFeaturePermission(role, 'ticketWork');
  const loading = isLoadingSensors || isLoadingTrend || (showTickets && isLoadingTickets);

  useAutoRefresh(async (signal) => {
    try {
      const data = await sensorService.getDashboardSensors();
      if (signal.aborted) return;
      setSensorsList(data.map((sensor) => normalizeSensorReading(sensor)));
      setSensorError('');
    } catch (error) {
      if (signal.aborted) return;
      console.warn('Gagal memuat pembacaan sensor.', error);
      setSensorError(error?.message || 'Silakan coba lagi beberapa saat lagi.');
    } finally {
      if (!signal.aborted) setIsLoadingSensors(false);
    }
  }, 5_000, true, sensorRevision);

  return (
    <>
      {loading && <PageLoading label="Memuat dashboard" />}
      <div hidden={loading} className={loading ? 'hidden' : 'space-y-3 lg:space-y-6'}>
        <div>
          <div className="mb-3 lg:hidden">
            <h1 className="text-sm font-bold max-lg:text-ui-title">Dashboard Monitoring</h1>
            <p className="text-ui-body text-slate-500 dark:text-slate-400">Sistem Monitoring Ruang Server - RS Citra Husada</p>
          </div>
          {sensorError && <LoadError title="Pembacaan sensor gagal diperbarui" message={sensorError} onRetry={() => setSensorRevision((value) => value + 1)} />}
          {!sensorError && sensorsList.length === 0 && <p className="text-xs text-slate-500 dark:text-slate-400">Belum ada sensor terdaftar.</p>}
          <div className="dashboard-sensors grid grid-cols-3 xl:grid-cols-6 gap-1 sm:gap-3">
            {sensorsList.map((item) => {
              const isBoolean = item.unit === 'Boolean' || item.unit === 'boolean' || item.unit === '';
              const valNum = Number(item.current_value);
              const nameLower = (item.sensor_name || '').toLowerCase();

              let displayValue;
              let displayUnit;

              // Sembunyikan pembacaan ketika sensor tidak dapat menyediakan nilai yang berlaku.
              if (item.status === 'OFFLINE' || item.status === 'MAINTENANCE' || item.current_value == null || item.current_value === '') {
                displayValue = '—';
                displayUnit = '';
              } else if (isBoolean) {
                displayUnit = '';
                if (nameLower.includes('pintu')) {
                  displayValue = valNum === 1 ? 'Terbuka' : 'Tertutup';
                } else {
                  displayValue = valNum === 1 ? 'Terdeteksi' : 'Tidak Terdeteksi';
                }
              } else {
                displayValue = formatAnalogSensorValue(item.current_value);
                displayUnit = displayValue === '—' ? '' : (item.unit || '');
              }

              return (
                <SensorCard
                  key={item.sensor_id || item.sensor_code || item.sensor_name}
                  title={item.sensor_name}
                  value={displayValue}
                  unit={displayUnit}
                  status={item.status || 'NORMAL'}
                  className={MOBILE_SENSOR_ORDER[item.sensor_code] || 'max-lg:order-10'}
                  icon={getSensorIcon(item.sensor_code || '', item.sensor_name || '')}
                />
              );
            })}
          </div>
        </div>

        <EnvironmentTrendChart onInitialLoad={setIsLoadingTrend} visible={!loading} />
        {showTickets && (
          <AlarmLogTable
            key={`${role}:${user?.id ?? user?.nik ?? ''}`}
            assignedOnly={assignedTicketsOnly}
            onInitialLoad={setIsLoadingTickets}
          />
        )}
      </div>
    </>
  );
};

export default Dashboard;
