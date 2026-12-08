const legacyCodes = {
  'TEMP-01': 'SHU-01',
  'TEMP-02': 'SHU-02',
  'DOR-01': 'DOOR-01',
  'VIB-01': 'VBR-01',
  'VIB-02': 'VBR-02',
  'WTR-01': 'LEAK-01',
  'PIR-01': 'MOV-01',
};

const sensorNames = [
  [/suhu.*(?:rak|rack)/i, 'SHU-02'],
  [/suhu.*ruang/i, 'SHU-01'],
  [/kelemb(?:ap|ab).*(?:rak|rack)/i, 'HUM-02'],
  [/kelemb(?:ap|ab).*ruang/i, 'HUM-01'],
  [/asap|smoke/i, 'SMK-01'],
  [/pintu|door/i, 'DOOR-01'],
  [/(?:getar|vibr).*(?:rak|rack)/i, 'VBR-02'],
  [/getar|vibr/i, 'VBR-01'],
  [/bocor|\bair\b|water/i, 'LEAK-01'],
  [/gerak|\bpir\b|motion/i, 'MOV-01'],
];

export function resolveSensorCode(name, code, fallback = '') {
  const supplied = typeof code === 'string' ? code.trim() : '';
  if (supplied && supplied !== '-') return legacyCodes[supplied.toUpperCase()] ?? supplied;
  return sensorNames.find(([pattern]) => pattern.test(name ?? ''))?.[1] ?? fallback;
}

export function normalizeSensorReading(sensor, fallback = {}) {
  return {
    ...fallback,
    ...sensor,
    sensor_id: sensor.id || sensor.sensor_id || fallback.sensor_id,
    sensor_name: sensor.sensor_name || fallback.sensor_name,
    sensor_code: resolveSensorCode(sensor.sensor_name, sensor.sensor_code, fallback.sensor_code),
    unit: sensor.unit || fallback.unit,
    status: sensor.status?.trim().toUpperCase() || fallback.status || 'OFFLINE',
  };
}

export function formatAnalogSensorValue(value, emptyFallback = '—') {
  if (value === null || value === undefined || value === '' || !Number.isFinite(Number(value))) {
    return emptyFallback;
  }
  return Number(value).toFixed(2);
}

export function isBooleanSensor(sensorName = '', unit = '') {
  const nameLower = String(sensorName || '').toLowerCase();
  const unitLower = String(unit || '').trim().toLowerCase();
  return (
    unitLower === 'boolean' ||
    unitLower === '' ||
    nameLower.includes('asap') ||
    nameLower.includes('pintu') ||
    nameLower.includes('getaran') ||
    nameLower.includes('bocor') ||
    nameLower.includes('air') ||
    nameLower.includes('gerak')
  );
}

export function formatBooleanSensorValue(value, sensorName = '') {
  const nameLower = String(sensorName || '').toLowerCase();
  const valNum = Number(value);
  const valLower = String(value ?? '').toLowerCase();
  const active = valNum >= 1 || value === true || ['true', 'terbuka', 'terdeteksi'].includes(valLower);

  if (nameLower.includes('pintu')) {
    return active ? 'Terbuka' : 'Tertutup';
  }
  return active ? 'Terdeteksi' : 'Tidak Terdeteksi';
}
