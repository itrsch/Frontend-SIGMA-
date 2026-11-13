/**
 * @file navigation.jsx
 * @description Konfigurasi Tunggal Item Navigasi Sidebar (Single Source of Truth)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Dipisahkan di bawah folder `src/config/` untuk memisahkan konfigurasi UI dari konstanta logika bisnis.
 */

export const NAVIGATION_ITEMS = [
  {
    key: 'dashboard',
    permission: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    // Logo Nomor 1: Outline House dengan pintu melengkung (Arched Doorway)
    icon: (
      <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
  },
  {
    key: 'sensors',
    permission: 'sensors',
    label: 'Manajemen Sensor',
    path: '/sensors',
    // Logo Nomor 2: IoT Chip / Microprocessor dengan Gear Pengaturan
    icon: (
      <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
    key: 'users',
    permission: 'users',
    label: 'Manajemen User',
    path: '/users',
    // Logo Nomor 3: Folder dengan Siluet User
    icon: (
      <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3 7v12a2 2 0 0 0 2 2h6m-8-14a2 2 0 0 1 2-2h4l2 2.5h6a2 2 0 0 1 2 2v3M3 7h15"
        />
        <circle cx="18" cy="13" r="2" fill="currentColor" stroke="none" />
        <path
          d="M14.5 21c0-1.9 1.6-3.2 3.5-3.2s3.5 1.3 3.5 3.2z"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    ),
  },
  {
    key: 'reports',
    permission: 'reports',
    label: 'Report',
    path: '/reports',
    // Logo Nomor 4: Dokumen Berkas dengan Bar Chart 3 Kolom
    icon: (
      <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
  },
  {
    key: 'helpdesk',
    permission: 'helpdesk',
    label: 'Helpdesk',
    path: '/helpdesk',
    // Logo Nomor 5: Headset Customer Service / Operator dengan Mikrofon
    icon: (
      <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
  {
    key: 'auditLog',
    permission: 'auditLog',
    label: 'Audit Log',
    path: '/audit-log',
    icon: (
      <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1.707.293l5.414 5.414a1 1 0 0 1.293.707V19a2 2 0 0 1-2 2z" />
      </svg>
    ),
  },
  {
    key: 'restore',
    permission: 'restore',
    label: 'Restore',
    path: '/restore',
    // Logo Nomor 7: Tabung Database dengan Panah Pemulihan Melingkar di Kanan Bawah
    icon: (
      <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="10.5" cy="5.5" rx="6.5" ry="2.5" />
        <path d="M4 5.5v4c0 1.38 2.91 2.5 6.5 2.5.9 0 1.76-.07 2.54-.2" />
        <path d="M4 9.5v4c0 1.38 2.91 2.5 6.5 2.5.35 0 .69-.01 1.02-.04" />
        <path d="M4 13.5v4c0 1.38 2.91 2.5 6.5 2.5.75 0 1.47-.05 2.14-.14" />
        <path d="M17 5.5v4.5" />
        <path d="M15.2 18.2a3.3 3.3 0 1 0 .6-4.1L14.5 15.3" />
        <path d="M14.5 12.6v2.7h2.7" />
      </svg>
    ),
  },
  {
    key: 'fingerAccess',
    permission: 'fingerAccess',
    label: 'Finger Access',
    path: '/finger-access',
    // Logo Nomor 8: Jendela Aplikasi 3 Titik dengan Sidik Jari di Kanan Bawah
    icon: (
      <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.5 18.5H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v4" />
        <path d="M3 8.5h15" />
        <circle cx="5.75" cy="6.25" r="0.65" fill="currentColor" stroke="none" />
        <circle cx="8" cy="6.25" r="0.65" fill="currentColor" stroke="none" />
        <circle cx="10.25" cy="6.25" r="0.65" fill="currentColor" stroke="none" />
        <path d="M13.8 19.5c0-2.6 1.4-4.7 3.2-4.7s3.2 2.1 3.2 4.7" />
        <path d="M15.5 20.5c0-1.9.7-3.2 1.5-3.2s1.5 1.3 1.5 3.2" />
        <path d="M17 20.5v-1.2" />
        <path d="M12.3 17.2c.4-2.5 2.2-4.3 4.7-4.3 2.2 0 4 1.5 4.5 3.8" />
      </svg>
    ),
  },
];
