
export const MONITORING_PARAMETERS = [
  {
    id: 'suhu',
    name: 'Suhu',
    tag: 'SUHU',
    actionText: 'Pantau Suhu',
    description: 'Memantau temperatur ruang server secara terus-menerus untuk mengetahui apakah kondisi suhu tetap dalam batas yang ditentukan.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
    ),
  },
  {
    id: 'kelembapan',
    name: 'Kelembapan',
    tag: 'KELEMBAPAN',
    actionText: 'Pantau Kelembapan',
    description: 'Memantau tingkat kelembapan udara di ruang server untuk membantu menjaga kondisi lingkungan tetap sesuai.',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48zm-3.39 8.85l6.78 6.78a4.8 4.8 0 0 1-6.78-6.78z"
        />
      </svg>
    ),
  },
  {
    id: 'asap',
    name: 'Asap',
    tag: 'DETEKSI ASAP',
    actionText: 'Deteksi Asap',
    description: 'Mendeteksi adanya asap di ruang server sebagai tanda awal yang perlu segera diperhatikan.',
    icon: (
      <svg className="w-6 h-6" viewBox="0 -960 960 960" fill="currentColor">
        <path d="m520-68-76-24 16-52q6-24 4-46.5T448-236q-25-38-31.5-78.5T424-400l16-52 76 24-16 52q-8 23-5 47.5t17 44.5q23 38 30.5 80t-6.5 84l-16 52Zm-176 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 23-5 48t17 44q24 36 31 79.5t-7 84.5l-16 52Zm348 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 24-5 47.5t17 44.5q24 38 30.5 80t-6.5 84l-16 52ZM200-760v40h560v-40H200Zm124 120 12 40h288l12-40H324Zm12 120q-26 0-47-15.5T260-576l-20-64h-40q-33 0-56.5-23.5T120-720v-120h720v120q0 33-23.5 56.5T760-640h-40l-26 68q-9 23-29 37.5T620-520H336ZM200-760v40-40Z" />
      </svg>
    ),
  },
  {
    id: 'pintu',
    name: 'Pintu',
    tag: 'STATUS PINTU',
    actionText: 'Pantau Pintu',
    description: 'Memantau apakah pintu ruang server dalam kondisi terbuka atau tertutup, termasuk durasi pintu terbuka.',
    icon: (
      <svg className="w-6 h-6" viewBox="0 -960 960 960" fill="currentColor">
        <path d="M160-80v-720q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v720H160Zm80-80h480v-640H240v640Zm380-260q25 0 42.5-17.5T680-480q0-25-17.5-42.5T620-540q-25 0-42.5 17.5T560-480q0 25 17.5 42.5T620-420ZM240-160v-640 640Z" />
      </svg>
    ),
  },
  {
    id: 'gerakan',
    name: 'Gerakan',
    tag: 'DETEKSI GERAKAN',
    actionText: 'Deteksi Gerakan',
    description: 'Mendeteksi adanya aktivitas atau pergerakan di area ruang server sebagai bagian dari pemantauan keamanan ruang.',
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z" />
      </svg>
    ),
  },
  {
    id: 'getaran',
    name: 'Getaran',
    tag: 'DETEKSI GETARAN',
    actionText: 'Deteksi Getaran',
    description: 'Memantau adanya getaran fisik yang tidak biasa pada area atau rak server.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 3v18M9 6v12M15 6v12M6 8.5v7M18 8.5v7M3 10.5v3M21 10.5v3"
        />
      </svg>
    ),
  },
  {
    id: 'kebocoran',
    name: 'Kebocoran',
    tag: 'DETEKSI KEBOCORAN',
    actionText: 'Deteksi Kebocoran',
    description: 'Mendeteksi adanya air di area ruang server untuk membantu mengetahui potensi kebocoran lebih awal.',
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48z"
        />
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
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3 10.25a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10.25V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8.75z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M10 21v-6a2 2 0 0 1 4 0v6"
        />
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
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 17V6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v2" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 20H6a2 2 0 0 1-2-2" />
        <path strokeLinecap="round" strokeWidth="2" d="M8 2v2m4-2v2M2 8h2m-2 4h2m-2 4h2M8 20v2m4-2v2M20 8h2" />
        <rect x="7.5" y="7.5" width="5" height="5" rx="1.2" strokeWidth="1.8" />
        <circle cx="17" cy="16" r="2" strokeWidth="1.8" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 12.5v1m0 5v1m-3.5-3.5h1m5 0h1m-4.6-2.5l.7.7m4.2 4.2l.7.7m-5.6 0l.7-.7m4.2-4.2l.7-.7" />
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
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M6 2h7.5L19 7.5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M13.5 2v6H19"
        />
        <path strokeLinecap="round" strokeWidth="2.2" d="M8 18v-5M12 18v-8M16 18v-3" />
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
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 17V6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v2" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 20H6a2 2 0 0 1-2-2" />
        <path strokeLinecap="round" strokeWidth="2" d="M8 2v2m4-2v2M2 8h2m-2 4h2m-2 4h2M8 20v2m4-2v2M20 8h2" />
        <rect x="7.5" y="7.5" width="5" height="5" rx="1.2" strokeWidth="1.8" />
        <circle cx="17" cy="16" r="2" strokeWidth="1.8" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 12.5v1m0 5v1m-3.5-3.5h1m5 0h1m-4.6-2.5l.7.7m4.2 4.2l.7.7m-5.6 0l.7-.7m4.2-4.2l.7-.7" />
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
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3 12a9 9 0 0 1 18 0"
        />
        <rect x="2" y="11" width="3.5" height="6" rx="1.5" strokeWidth="2" />
        <rect x="18.5" y="11" width="3.5" height="6" rx="1.5" strokeWidth="2" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M20 17v1a3 3 0 0 1-3 3h-4"
        />
        <circle cx="11.5" cy="21" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];
