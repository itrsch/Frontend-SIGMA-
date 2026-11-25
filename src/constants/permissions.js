/**
 * @file permissions.js
 * @description Master Matriks Hak Akses (Role-Based Access Control / RBAC)
 */

/**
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
  // 2. Sensor & Konfigurasi: Super Admin, IT Support, Engineering, Guest (Read/Export history)
  sensors: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.GUEST,
  ],
  // 3. Alarm & Peringatan: Super Admin, IT Support, Engineering, Security, Manajemen (Guest ditolak backend)
  alarms: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.SECURITY,
    ROLES.MANAJEMEN,
  ],
  // 4. Manajemen User / RBAC: Super Admin (Full CRUD), IT Support (View Only)
  users: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
  ],
  // 5. Laporan & Rekapitulasi: Semua 6 role diizinkan
  reports: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
  ],
  // 6. Helpdesk Insiden: Super Admin, IT Support, Engineering, Security, Manajemen
  helpdesk: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.SECURITY,
    ROLES.MANAJEMEN,
  ],
  // 7. Audit Log Aktivitas: Super Admin, IT Support
  auditLog: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
  ],
  // 8. Restore: Khusus Super Admin
  restore: [
    ROLES.SUPER_ADMIN_IT,
  ],
  // 9. Finger Access: Khusus Super Admin
  fingerAccess: [
    ROLES.SUPER_ADMIN_IT,
  ],
};

export const FEATURE_PERMISSIONS = {
  sensorExport: ['Super Admin', 'IT Support', 'Guest'],
  sensorThreshold: ['Super Admin', 'IT Support'],
  reportExport: ['Super Admin', 'IT Support'],
  ticketAssign: ['Super Admin', 'IT Support'],
  ticketWork: ['Security', 'Engineering'],
};

export const hasFeaturePermission = (role, feature) =>
  (FEATURE_PERMISSIONS[feature] || []).includes(role);

/**
 * Memeriksa apakah role tertentu memiliki izin untuk mengakses menu tertentu.
 * 
 * @param {string} role - Role pengguna aktif saat ini
 * @param {string} menuKey - Kunci nama menu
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
