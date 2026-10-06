/**
 * @file landingData.jsx
 * @description Master Konfigurasi Data Script Final Landing Page RS Citra Husada Jember
 */

export const MONITORING_PARAMETERS = [
  {
    id: 'suhu',
    name: 'Suhu',
    tag: 'SUHU',
    actionText: 'Pantau Suhu →',
    description: 'Memantau temperatur ruang server secara terus-menerus untuk mengetahui apakah kondisi suhu tetap dalam batas yang ditentukan.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    id: 'kelembapan',
    name: 'Kelembapan',
    tag: 'KELEMBAPAN',
    actionText: 'Pantau Kelembapan →',
    description: 'Memantau tingkat kelembapan udara di ruang server untuk membantu menjaga kondisi lingkungan tetap sesuai.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L5.6 15.12a2 2 0 00-1.022.547l-1.3 1.3a2 2 0 001.414 3.414h14.616a2 2 0 001.414-3.414l-1.3-1.3z" />
      </svg>
    ),
  },
  {
    id: 'asap',
    name: 'Asap',
    tag: 'DETEKSI ASAP',
    actionText: 'Deteksi Asap →',
    description: 'Mendeteksi adanya asap di ruang server sebagai tanda awal yang perlu segera diperhatikan.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 1-4 4-4 3 3 2 5 2 5l1.657 1.657a8 8 0 011 5.657z" />
      </svg>
    ),
  },
  {
    id: 'pintu',
    name: 'Pintu',
    tag: 'STATUS PINTU',
    actionText: 'Pantau Pintu →',
    description: 'Memantau apakah pintu ruang server dalam kondisi terbuka atau tertutup, termasuk durasi pintu terbuka.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    id: 'gerakan',
    name: 'Gerakan',
    tag: 'DETEKSI GERAKAN',
    actionText: 'Deteksi Gerakan →',
    description: 'Mendeteksi adanya aktivitas atau pergerakan di area ruang server sebagai bagian dari pemantauan keamanan ruang.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    id: 'getaran',
    name: 'Getaran',
    tag: 'GETARAN',
    actionText: 'Pantau Getaran →',
    description: 'Memantau adanya getaran fisik yang tidak biasa pada area atau rak server.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    id: 'kebocoran',
    name: 'Kebocoran',
    tag: 'DETEKSI KEBOCORAN',
    actionText: 'Deteksi Kebocoran →',
    description: 'Mendeteksi adanya air di area ruang server untuk membantu mengetahui potensi kebocoran lebih awal.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
      </svg>
    ),
  },
];

export const SYSTEM_BENEFITS = [
  {
    id: 1,
    title: 'Pantau Kondisi Ruang Server',
    description: 'Lihat kondisi tujuh parameter ruang server dalam satu tampilan sehingga kondisi lingkungan dapat dipantau dengan lebih mudah.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
      </svg>
    ),
    highlightsHeader: 'Informasi yang tersedia:',
    highlights: [
      'Kondisi sensor secara real-time',
      'Status setiap parameter',
      'Perubahan kondisi ruang server',
      'Informasi peringatan saat terjadi kondisi tidak normal',
    ],
  },
  {
    id: 2,
    title: 'Ketahui Status Sensor',
    description: 'Lihat apakah sensor dan perangkat yang digunakan dalam kondisi aktif dan dapat mengirimkan data.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 9 0 0118 0z" />
      </svg>
    ),
    highlightsHeader: 'Informasi yang tersedia:',
    highlights: [
      'Status sensor',
      'Kondisi Normal, Warning, atau Critical',
      'Informasi ketika nilai melewati batas yang ditentukan',
      'Status koneksi perangkat',
    ],
  },
  {
    id: 3,
    title: 'Kelola Alarm dan Peringatan',
    description: 'Ketika sistem mendeteksi kondisi yang perlu diperhatikan, informasi peringatan dapat dilihat oleh petugas untuk membantu menentukan tindakan yang diperlukan.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
    highlightsHeader: 'Informasi yang tersedia:',
    highlights: [
      'Informasi kondisi yang memicu alarm',
      'Konfirmasi bahwa alarm sudah ditangani',
      'Riwayat alarm dan kejadian',
      'Informasi untuk membantu koordinasi petugas',
    ],
  },
  {
    id: 4,
    title: 'Riwayat dan Laporan',
    description: 'Data hasil pemantauan tersimpan sehingga kondisi ruang server dapat ditinjau kembali saat dibutuhkan.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    highlightsHeader: 'Informasi yang tersedia:',
    highlights: [
      'Riwayat perubahan kondisi sensor',
      'Riwayat alarm dan kejadian',
      'Rekap data monitoring',
      'Laporan untuk membantu evaluasi',
    ],
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: 'Sensor Mengukur Kondisi',
    badge: 'TAHAP 01',
    stepLabel: 'Langkah 1 dari 5',
    description: 'Sensor memantau suhu, kelembapan, asap, pintu, gerakan, getaran, dan kebocoran air di ruang server.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
      </svg>
    ),
  },
  {
    step: 2,
    title: 'Data Dikirim ke Sistem',
    badge: 'TAHAP 02',
    stepLabel: 'Langkah 2 dari 5',
    description: 'Data dari sensor dikirim ke sistem secara berkala agar kondisi ruang server dapat dipantau.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    ),
  },
  {
    step: 3,
    title: 'Sistem Memeriksa Data',
    badge: 'TAHAP 03',
    stepLabel: 'Langkah 3 dari 5',
    description: 'Sistem memeriksa data yang diterima dan membandingkannya dengan batas yang telah ditentukan.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
      </svg>
    ),
  },
  {
    step: 4,
    title: 'Status dan Peringatan',
    badge: 'TAHAP 04',
    stepLabel: 'Langkah 4 dari 5',
    description: 'Jika ditemukan kondisi yang tidak normal, sistem memperbarui status dan memberikan peringatan.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
  },
  {
    step: 5,
    title: 'Petugas Melakukan Tindakan',
    badge: 'TAHAP 05',
    stepLabel: 'Langkah 5 dari 5',
    description: 'Petugas dapat melihat informasi tersebut dan melakukan tindakan sesuai dengan kondisi yang terjadi.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
];
