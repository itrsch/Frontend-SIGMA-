/**
 * @file permissions.js
 * @description Master Matriks Hak Akses (Role-Based Access Control / RBAC)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Mendefinisikan 6 Role pengguna resmi yang selaras 100% dengan backend Go & database PostgreSQL.
 */

/**
 * 6 Role Resmi Pengguna Sistem Monitoring RS Citra Husada (Selaras 100% dengan Database PostgreSQL & Backend Go)
 * @type {Object.<string, string>}
 */
export const ROLES = {
  SUPER_ADMIN_IT: 'Super Admin',
  IT_SUPPORT: 'IT Support',
  FACILITY: 'Engineering',
  SECURITY: 'Security',
  MANAJEMEN: 'Manajemen',
  GUEST: 'Guest',
};

/**
 * Matriks Izin Navigasi Menu berdasarkan Role (Sesuai dengan router backend Go)
 * @type {Object.<string, Array<string>>}
 */
export const MENU_PERMISSIONS = {
  // 1. Dashboard: Semua 6 role diizinkan
  dashboard: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.SECURITY,
    ROLES.MANAJEMEN,
    ROLES.GUEST,
  ],
  // 2. Sensor & Konfigurasi: Super Admin, IT Support, Engineering
  sensors: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
  ],
  // 3. Alarm & Peringatan: Semua 6 role diizinkan
  alarms: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.SECURITY,
    ROLES.MANAJEMEN,
    ROLES.GUEST,
  ],
  // 4. Manajemen User / RBAC: Khusus Super Admin
  users: [
    ROLES.SUPER_ADMIN_IT,
  ],
  // 5. Laporan & Rekapitulasi: Semua 6 role diizinkan
  reports: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.SECURITY,
    ROLES.MANAJEMEN,
    ROLES.GUEST,
  ],
  // 6. Helpdesk Insiden: Super Admin, IT Support, Engineering, Security
  helpdesk: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.SECURITY,
  ],
  // 7. Audit Log Aktivitas: Super Admin, IT Support
  auditLog: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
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
  
  // Normalisasi pengecekan role agar kompatibel jika ada variasi string
  return allowedRoles.some(
    (allowed) => allowed.toLowerCase().trim() === role.toLowerCase().trim()
  );
};
