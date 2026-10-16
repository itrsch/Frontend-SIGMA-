export const SENSOR_LOCATIONS = ['Server Room 1', 'Server Room 2', 'Server Room 3', 'Rack Server Utama'];

export function sensorKind(sensor) {
  const code = sensor.sensor_code || '';
  if (code.startsWith('TEMP-')) return 'temperature';
  if (code.startsWith('HUM-')) return 'humidity';
  return 'boolean';
}

// Each interval is inclusive; '&' separates two intervals (e.g. humidity).
function parseRanges(value, kind) {
  const number = '-?\\d+(?:[.,]\\d+)?';
  const rangePattern = new RegExp(`^(${number})\\s*[-–—]\\s*(${number})$`);
  const boundPattern = new RegExp(`^(>=|<=|≥|≤)\\s*(${number})$`);
  const numeric = (text) => Number(text.replace(',', '.'));
  if (!value.trim()) throw new Error('Wajib diisi.');
  const intervals = value.split('&').map((part) => {
    const text = part.trim();
    const range = text.match(rangePattern);
    const bound = text.match(boundPattern);
    let low, high, endpoints;
    if (range) {
      low = numeric(range[1]);
      high = numeric(range[2]);
      endpoints = [low, high];
    } else if (bound) {
      const limit = numeric(bound[2]);
      const above = bound[1] === '>=' || bound[1] === '≥';
      low = above ? limit : -Infinity;
      high = above ? Infinity : limit;
      endpoints = [limit];
    } else {
      throw new Error('Gunakan format 0–26, ≥30, atau ≤29 & ≥71.');
    }
    if (!endpoints.every(Number.isFinite)) throw new Error('Angka harus valid.');
    if (low > high) throw new Error('Batas minimum tidak boleh melebihi maksimum.');
    if (kind === 'humidity' && endpoints.some((v) => v < 0 || v > 100)) {
      throw new Error('Batas kelembapan harus berada antara 0 dan 100%.');
    }
    return [low, high];
  });
  return intervals;
}

export function validateSensorForm(data, sensor, sensors = []) {
  const errors = {};
  const name = data.sensor_name.trim();
  if (!name) errors.sensor_name = 'Nama sensor wajib diisi, bukan hanya spasi.';
  else if (name.length > 100) errors.sensor_name = 'Nama sensor maksimal 100 karakter.';
  else if (sensors.some((item) => item.sensor_code !== sensor.sensor_code &&
    item.sensor_name.trim().toLowerCase() === name.toLowerCase())) {
    errors.sensor_name = 'Nama sensor sudah digunakan.';
  }
  if (!SENSOR_LOCATIONS.includes(data.location)) errors.location = 'Pilih lokasi yang tersedia.';
  const kind = sensorKind(sensor);
  if (kind === 'boolean') {
    const duration = Number(data.toleranceSeconds);
    if (!String(data.toleranceSeconds).trim() || !Number.isInteger(duration) || duration < 1 || duration > 30) {
      errors.toleranceSeconds = 'Durasi toleransi harus berupa bilangan bulat 1–30 detik.';
    }
  } else {
    const fields = ['normalRange', 'warningRange', 'criticalRange'];
    const labels = { normalRange: 'Normal', warningRange: 'Warning', criticalRange: 'Kritis' };
    const parsed = {};
    for (const field of fields) {
      try { parsed[field] = parseRanges(data[field], kind); }
      catch (error) { errors[field] = error.message; }
    }
    const intervals = fields.flatMap((field) => (parsed[field] || []).map((range) => ({ field, range })));
    for (let i = 0; i < intervals.length; i++) {
      for (let j = i + 1; j < intervals.length; j++) {
        const a = intervals[i], b = intervals[j];
        if (Math.max(a.range[0], b.range[0]) <= Math.min(a.range[1], b.range[1])) {
          errors[a.field] = errors[b.field] = `Rentang ${labels[a.field]} dan ${labels[b.field]} bertabrakan.`;
        }
      }
    }
    if (kind === 'temperature' && fields.every((field) => parsed[field] && !errors[field])) {
      if (parsed.normalRange.length !== 1 || parsed.warningRange.length !== 1 || parsed.criticalRange.length !== 1 ||
        parsed.normalRange[0][1] >= parsed.warningRange[0][0] || parsed.warningRange[0][1] >= parsed.criticalRange[0][0]) {
        errors.criticalRange = 'Ambang suhu harus berurutan: Normal, Warning, lalu Kritis.';
      }
    }
    if (kind === 'humidity' && fields.every((field) => parsed[field] && !errors[field])) {
      const normal = parsed.normalRange;
      const warning = [...parsed.warningRange].sort((a, b) => a[0] - b[0]);
      const critical = [...parsed.criticalRange].sort((a, b) => a[0] - b[0]);
      if (normal.length !== 1 || warning.length !== 2 || critical.length !== 2 ||
        !(critical[0][1] < warning[0][0] && warning[0][1] < normal[0][0] &&
          normal[0][1] < warning[1][0] && warning[1][1] < critical[1][0])) {
        errors.criticalRange = 'Urutan kelembapan: Kritis bawah, Warning bawah, Normal, Warning atas, Kritis atas. Gunakan & untuk memisahkan rentang bawah dan atas.';
      }
    }
  }
  return errors;
}
