import { normalizeSensorReading, resolveSensorCode } from './sensorIdentity.js';

export function mergeSensorReadings(defaults, readings = []) {
  const byCode = new Map(readings.map((sensor) => [
    resolveSensorCode(sensor.sensor_name, sensor.sensor_code), sensor,
  ]));
  const knownCodes = new Set(defaults.map((sensor) => sensor.sensor_code));

  return [
    ...defaults.map((sensor) => {
      const reading = byCode.get(sensor.sensor_code);
      return reading ? normalizeSensorReading(reading, sensor) : sensor;
    }),
    ...readings.map((sensor) => normalizeSensorReading(sensor))
      .filter((sensor) => !knownCodes.has(sensor.sensor_code)),
  ];
}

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

export function mapManagedSensors(readings, defaults, mapThresholds) {
  const defaultsByCode = new Map(defaults.map((sensor) => [sensor.sensor_code, sensor]));

  return readings.map((item) => {
    const code = resolveSensorCode(item.sensor_name, item.sensor_code);
    const fallback = defaultsByCode.get(code);
    const sensor = normalizeSensorReading(item, fallback);
    const isUnavailable = ['OFFLINE', 'MAINTENANCE'].includes(sensor.status);
    const thresholdInfo = mapThresholds(item.thresholds, code || sensor.sensor_name, sensor.unit);

    return {
      ...sensor,
      kondisi_label: !isUnavailable && sensor.status !== 'NORMAL' ? item.status : '',
      status: isUnavailable ? sensor.status : 'NORMAL',
      threshold_info: thresholdInfo?.length ? thresholdInfo : fallback?.threshold_info ?? [],
      normalRange: undefined,
      warningRange: undefined,
      criticalRange: undefined,
    };
  });
}
