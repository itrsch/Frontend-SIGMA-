
import { useState } from 'react';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { LoadError } from '../components/ui/LoadError';

import { SensorCard } from '../components/ui/SensorCard';
import { EnvironmentTrendChart } from '../components/dashboard/EnvironmentTrendChart';
import { AlarmLogTable } from '../components/dashboard/AlarmLogTable';
import { sensorService } from '../services/sensorService';
import {
  formatAnalogSensorValue,
  formatBooleanSensorValue,
  isBooleanSensor,
  normalizeSensorReading,
} from '../utils/sensorIdentity';
import { getSensorIcon } from '../utils/sensorIcon';
import { PageLoading } from '../components/ui/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { hasFeaturePermission, hasMenuPermission } from '../constants/permissions';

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
            <h1 className="text-sm font-bold max-lg:text-ui-title">Dashboard</h1>
            <p className="text-ui-body text-slate-500 dark:text-slate-400">Sistem Monitoring Ruang Server - RS Citra Husada</p>
          </div>
          {sensorError && <LoadError title="Pembacaan sensor gagal diperbarui" message={sensorError} onRetry={() => setSensorRevision((value) => value + 1)} />}
          {!sensorError && sensorsList.length === 0 && <p className="text-xs text-slate-500 dark:text-slate-400">Belum ada sensor terdaftar.</p>}
          <div className="dashboard-sensors grid grid-cols-3 xl:grid-cols-6 gap-1 sm:gap-3">
            {sensorsList.map((item) => {
              const isBoolean = isBooleanSensor(item.sensor_name, item.unit);

              let displayValue;
              let displayUnit;

              // Sembunyikan pembacaan ketika sensor tidak dapat menyediakan nilai yang berlaku.
              if (item.status === 'OFFLINE' || item.status === 'MAINTENANCE' || item.current_value == null || item.current_value === '') {
                displayValue = '—';
                displayUnit = '';
              } else if (isBoolean) {
                displayUnit = '';
                displayValue = formatBooleanSensorValue(item.current_value, item.sensor_name);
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
                  icon={getSensorIcon(item.sensor_name || '', item.sensor_code || '')}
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
