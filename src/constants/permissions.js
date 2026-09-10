/**
 * @file permissions.js
 * @description Master Matriks Hak Akses (Role-Based Access Control / RBAC)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Mendefinisikan 8 Role pengguna beserta hak akses navigasi menu aplikasi.
 */

/**
 * Daftar 8 Role Pengguna Sistem Monitoring
 * @type {Object.<string, string>}
 */
export const ROLES = {
  SUPER_ADMIN: 'Super Admin',
  IT_SUPPORT: 'IT Support',
  SECURITY: 'Security / Petugas Jaga',
  FACILITY: 'Facility / Engineering',
  MANAGEMENT_ADMIN: 'Manajemen Admin',
  AUDITOR: 'Auditor / Internal Control',
  VIEWER: 'Viewer',
  GUEST: 'Guest / Tamu',
};

/**
 * Matriks Izin Navigasi Menu berdasarkan Role
 * Kunci mewakili nama menu, nilai berisi array role yang diizinkan mengakses menu tersebut.
 * @type {Object.<string, Array<string>>}
 */
export const MENU_PERMISSIONS = {
  // Dashboard: Dapat diakses oleh semua 8 role (termasuk Guest dalam mode terbatas)
  dashboard: [
    ROLES.SUPER_ADMIN,
    ROLES.IT_SUPPORT,
    ROLES.SECURITY,
    ROLES.FACILITY,
    ROLES.MANAGEMENT_ADMIN,
    ROLES.AUDITOR,
    ROLES.VIEWER,
    ROLES.GUEST,
  ],
  // Sensor & Konfigurasi: Khusus role teknis & audit
  sensors: [
    ROLES.SUPER_ADMIN,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.AUDITOR,
  ],
  // Alarm & Peringatan: Akses monitoring alarm (Guest tidak diizinkan)
  alarms: [
    ROLES.SUPER_ADMIN,
    ROLES.IT_SUPPORT,
    ROLES.SECURITY,
    ROLES.FACILITY,
    ROLES.MANAGEMENT_ADMIN,
    ROLES.AUDITOR,
    ROLES.VIEWER,
  ],
  // Manajemen User / RBAC: Khusus Super Admin & Auditor
  users: [
    ROLES.SUPER_ADMIN,
    ROLES.AUDITOR,
  ],
  // Laporan & Rekapitulasi: Khusus role terautentikasi (selain Guest)
  reports: [
    ROLES.SUPER_ADMIN,
    ROLES.IT_SUPPORT,
    ROLES.SECURITY,
    ROLES.FACILITY,
    ROLES.MANAGEMENT_ADMIN,
    ROLES.AUDITOR,
    ROLES.VIEWER,
  ],
  // Helpdesk Insiden: Khusus role operasional & manajemen
  helpdesk: [
    ROLES.SUPER_ADMIN,
    ROLES.IT_SUPPORT,
    ROLES.SECURITY,
    ROLES.FACILITY,
    ROLES.MANAGEMENT_ADMIN,
    ROLES.AUDITOR,
  ],
  // Audit Log Aktivitas: Khusus role teknis & auditor
  auditLog: [
    ROLES.SUPER_ADMIN,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.AUDITOR,
  ],
};

/**
 * Memeriksa apakah role tertentu memiliki izin untuk mengakses menu tertentu.
 * 
 * @param {string} role - Role pengguna aktif saat ini
 * @param {string} menuKey - Kunci nama menu (contoh: 'dashboard', 'sensors', 'users')
 * @returns {boolean} True jika diizinkan, false jika ditolak
 */
export const hasMenuPermission = (role, menuKey) => {
  if (!role) return menuKey === 'dashboard';
  const allowedRoles = MENU_PERMISSIONS[menuKey] || [];
  return allowedRoles.includes(role);
};
