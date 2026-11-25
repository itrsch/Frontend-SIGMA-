// Konfigurasi cadangan dipakai sebelum data sensor dari API tersedia.
export const BASE_SENSORS_CONFIG = [
  {
    id: 1,
    sensor_code: 'SHU-01',
    sensor_name: 'Suhu Ruang Server',
    unit: '°C',
    threshold_info: [
      { label: 'Normal: ≥ 0 °C', color: 'emerald' },
      { label: 'Peringatan: ≥ 27 °C', color: 'amber' },
      { label: 'Kritis: ≥ 30 °C', color: 'rose' },
    ],
  },
  {
    id: 2,
    sensor_code: 'SHU-02',
    sensor_name: 'Suhu Rak Server',
    unit: '°C',
    threshold_info: [
      { label: 'Normal: ≥ 0 °C', color: 'emerald' },
      { label: 'Peringatan: ≥ 27 °C', color: 'amber' },
      { label: 'Kritis: ≥ 30 °C', color: 'rose' },
    ],
  },
  {
    id: 3,
    sensor_code: 'HUM-01',
    sensor_name: 'Kelembapan Ruang Server',
    unit: '%',
    threshold_info: [
      { label: 'Normal: ≥ 40 %', color: 'emerald' },
      { label: 'Peringatan: ≥ 30 % & ≥ 61 %', color: 'amber' },
      { label: 'Kritis: ≤29 & ≥71 %', color: 'rose' },
    ],
  },
  {
    id: 4,
    sensor_code: 'HUM-02',
    sensor_name: 'Kelembapan Rak Server',
    unit: '%',
    threshold_info: [
      { label: 'Normal: ≥ 40 %', color: 'emerald' },
      { label: 'Peringatan: ≥ 30 % & ≥ 61 %', color: 'amber' },
      { label: 'Kritis: ≤ 29 & ≥ 71 %', color: 'rose' },
    ],
  },
  {
    id: 5,
    sensor_code: 'SMK-01',
    sensor_name: 'Deteksi Asap',
    unit: 'Boolean',
    threshold_info: [
      { label: 'Normal: Tidak Terdeteksi', color: 'emerald' },
      { label: 'Kritis: Terdeteksi', color: 'rose' },
    ],
  },
  {
    id: 6,
    sensor_code: 'DOOR-01',
    sensor_name: 'Pintu Ruang Server',
    unit: 'Boolean',
    threshold_info: [
      { label: 'Normal: Tertutup', color: 'emerald' },
      { label: 'Peringatan: Terbuka ≥ 5 Menit', color: 'amber' },
    ],
  },
  {
    id: 7,
    sensor_code: 'VBR-01',
    sensor_name: 'Deteksi Getaran',
    unit: 'Boolean',
    threshold_info: [
      { label: 'Normal: Tidak terdeteksi', color: 'emerald' },
      { label: 'Kritis: Terdeteksi ≥5 detik', color: 'rose' },
    ],
  },
  {
    id: 8,
    sensor_code: 'LEAK-01',
    sensor_name: 'Deteksi Kebocoran Air',
    unit: 'Boolean',
    threshold_info: [
      { label: 'Normal: Tidak Terdeteksi', color: 'emerald' },
      { label: 'Kritis: Terdeteksi', color: 'rose' },
    ],
  },
  {
    id: 9,
    sensor_code: 'MOV-01',
    sensor_name: 'Deteksi Gerakan',
    unit: 'Boolean',
    threshold_info: [
      { label: 'Normal: Tidak terdeteksi', color: 'emerald' },
      { label: 'Kritis: Terdeteksi', color: 'rose' },
    ],
  },
];
