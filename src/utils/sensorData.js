import { normalizeSensorReading, resolveSensorCode } from './sensorIdentity.js';

const environmentSeries = [
  ['tempRuang', 'SHU-01'],
  ['tempRak', 'SHU-02'],
  ['rhRuang', 'HUM-01'],
  ['rhRak', 'HUM-02'],
];

export function getEnvironmentSeries(readings) {
  const byCode = new Map(readings.map((sensor) => [sensor.sensor_code, sensor]));
  return environmentSeries.map(([key, code]) => {
    const sensor = byCode.get(code);
    return { key, sensor, code: sensor?.sensor_id || code };
  });
}

export function mapManagedSensors(readings, mapThresholds) {
  return readings.map((item) => {
    const code = resolveSensorCode(item.sensor_name, item.sensor_code);
    const sensor = normalizeSensorReading(item);
    const isUnavailable = ['OFFLINE', 'MAINTENANCE'].includes(sensor.status);
    const thresholdInfo = mapThresholds(item.thresholds, code || sensor.sensor_name, sensor.unit);

    return {
      ...sensor,
      kondisi_label: !isUnavailable && sensor.status !== 'NORMAL' ? item.status : '',
      status: isUnavailable ? sensor.status : 'NORMAL',
      threshold_info: thresholdInfo ?? [],
      normalRange: undefined,
      warningRange: undefined,
      criticalRange: undefined,
    };
  });
}
