export const SENSOR_LOCATIONS = ['Server Room 1', 'Server Room 2', 'Server Room 3', 'Rack Server Utama'];

export function sensorKind(sensor) {
  const code = (sensor?.sensor_code || '').toUpperCase();
  const name = (sensor?.sensor_name || '').toUpperCase();
  if (code.startsWith('TEMP-') || code.startsWith('SHU-') || name.includes('SUHU')) return 'temperature';
  if (code.startsWith('HUM-') || name.includes('KELEMBAPAN') || name.includes('KELEMBABAN')) return 'humidity';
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


/**
 * Mencocokkan konfigurasi standar sensor frontend dengan data yang dikirim oleh backend.
 * Memastikan setiap data backend hanya dicocokkan ke satu sensor dan tidak menduplikasi.
 *
 * @param {Object} defItem - Objek konfigurasi sensor standar (misal dari BASE_SENSORS_CONFIG)
 * @param {Array<Object>} apiSensors - Array data sensor dari API backend
 * @param {Set<number>} [usedIndices=new Set()] - Set indeks sensor backend yang sudah terpakai
 * @returns {Object|null} Data sensor backend yang cocok, atau null jika tidak ada
 */
export function matchSensorItem(defItem, apiSensors = [], usedIndices = new Set()) {
  if (!apiSensors || !Array.isArray(apiSensors) || apiSensors.length === 0) {
    return null;
  }

  const defCode = (defItem.sensor_code || '').toUpperCase();
  const defName = (defItem.sensor_name || '').toLowerCase();

  // 1. Coba cocokkan berdasarkan sensor_code persis (jika backend mengirim sensor_code)
  for (let i = 0; i < apiSensors.length; i++) {
    if (usedIndices.has(i)) continue;
    const s = apiSensors[i];
    const sCode = (s.sensor_code || '').toUpperCase();
    if (sCode && sCode === defCode) {
      usedIndices.add(i);
      return s;
    }
  }

  // 2. Coba cocokkan berdasarkan nama persis (case-insensitive)
  for (let i = 0; i < apiSensors.length; i++) {
    if (usedIndices.has(i)) continue;
    const s = apiSensors[i];
    const sName = (s.sensor_name || '').trim().toLowerCase();
    if (sName && sName === defName) {
      usedIndices.add(i);
      return s;
    }
  }

  // 3. Coba cocokkan berdasarkan kata kunci domain spesifik (misal: "Keamanan Pintu" -> DOOR-01)
  for (let i = 0; i < apiSensors.length; i++) {
    if (usedIndices.has(i)) continue;
    const s = apiSensors[i];
    const sName = (s.sensor_name || '').toLowerCase();
    const sCode = (s.sensor_code || '').toUpperCase();
    const sType = (s.sensor_type || '').toLowerCase();

    // PINTU: "Keamanan Pintu", "Pintu Ruang Server", "Pintu", "DOOR-01"
    if (defCode === 'DOOR-01' || defName.includes('pintu')) {
      if (sCode.includes('DOOR') || sName.includes('pintu') || sType.includes('pintu') || sName.includes('door')) {
        usedIndices.add(i);
        return s;
      }
    }

    // ASAP: "Deteksi Asap", "Asap", "SMK-01"
    if (defCode === 'SMK-01' || defName.includes('asap')) {
      if (sCode.includes('SMK') || sCode.includes('SMOKE') || sName.includes('asap') || sType.includes('asap') || sName.includes('smoke')) {
        usedIndices.add(i);
        return s;
      }
    }

    // GETARAN: "Deteksi Getaran", "Sensor Getaran", "VBR-01"
    if (defCode === 'VBR-01' || defName.includes('getaran')) {
      if (sCode.includes('VBR') || sCode.includes('VIB') || sName.includes('getar') || sType.includes('getar')) {
        usedIndices.add(i);
        return s;
      }
    }

    // GERAKAN: "Deteksi Gerakan", "Sensor Gerakan", "MOV-01"
    if (defCode === 'MOV-01' || defName.includes('gerak')) {
      if (sCode.includes('MOV') || sCode.includes('MOT') || sName.includes('gerak') || sType.includes('gerak') || sName.includes('motion')) {
        usedIndices.add(i);
        return s;
      }
    }

    // KEBOCORAN AIR: "Deteksi Kebocoran Air", "Kebocoran Air", "LEAK-01"
    if (defCode === 'LEAK-01' || defName.includes('bocor')) {
      if (sCode.includes('LEAK') || sName.includes('bocor') || sName.includes('kebocoran') || sType.includes('kebocoran') || sName.includes('water')) {
        usedIndices.add(i);
        return s;
      }
    }

    // SUHU RAK: "Suhu Rak Server", "SHU-02"
    if (defCode === 'SHU-02' || (defName.includes('suhu') && defName.includes('rak'))) {
      if (
        (sCode.includes('SHU-02') || sName.includes('rak') || sName.includes('rack')) &&
        (sName.includes('suhu') || sType.includes('suhu') || sCode.includes('SHU') || sCode.includes('TEMP'))
      ) {
        usedIndices.add(i);
        return s;
      }
    }

    // SUHU RUANG: "Suhu Ruang Server", "SHU-01"
    if (defCode === 'SHU-01' || (defName.includes('suhu') && !defName.includes('rak'))) {
      if (
        !sName.includes('rak') &&
        !sName.includes('rack') &&
        (sName.includes('suhu') || sType.includes('suhu') || sCode.includes('SHU') || sCode.includes('TEMP'))
      ) {
        usedIndices.add(i);
        return s;
      }
    }

    // KELEMBAPAN RAK: "Kelembapan Rak Server", "HUM-02"
    if (defCode === 'HUM-02' || ((defName.includes('kelembap') || defName.includes('kelembab')) && defName.includes('rak'))) {
      if (
        (sCode.includes('HUM-02') || sName.includes('rak') || sName.includes('rack')) &&
        (sName.includes('kelembap') || sName.includes('kelembab') || sType.includes('kelembap') || sType.includes('kelembab') || sCode.includes('HUM'))
      ) {
        usedIndices.add(i);
        return s;
      }
    }

    // KELEMBAPAN RUANG: "Kelembapan Ruang Server", "HUM-01"
    if (defCode === 'HUM-01' || ((defName.includes('kelembap') || defName.includes('kelembab')) && !defName.includes('rak'))) {
      if (
        !sName.includes('rak') &&
        !sName.includes('rack') &&
        (sName.includes('kelembap') || sName.includes('kelembab') || sType.includes('kelembap') || sType.includes('kelembab') || sCode.includes('HUM'))
      ) {
        usedIndices.add(i);
        return s;
      }
    }
  }

  return null;
}
