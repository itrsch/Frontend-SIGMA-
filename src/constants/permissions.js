
/** @type {Object.<string, string>} */
export const ROLES = {
  SUPER_ADMIN_IT: 'Super Admin',
  IT_SUPPORT: 'IT Support',
  FACILITY: 'Engineering',
  SECURITY: 'Security',
  MANAJEMEN: 'Manajemen',
  GUEST: 'Guest',
};

/** @type {Object.<string, Array<string>>} */
export const MENU_PERMISSIONS = {
  dashboard: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.SECURITY,
    ROLES.MANAJEMEN,
    ROLES.GUEST,
  ],
  sensors: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.MANAJEMEN,
    ROLES.GUEST,
  ],
  alarms: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.SECURITY,
    ROLES.MANAJEMEN,
  ],
  users: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
  ],
  reports: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
  ],
  helpdesk: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.FACILITY,
    ROLES.SECURITY,
    ROLES.MANAJEMEN,
  ],
  auditLog: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
  ],
  restore: [
    ROLES.SUPER_ADMIN_IT,
  ],
  serverAccess: [
    ROLES.SUPER_ADMIN_IT,
    ROLES.IT_SUPPORT,
    ROLES.SECURITY,
    ROLES.FACILITY,
    ROLES.MANAJEMEN,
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

export const hasMenuPermission = (role, menuKey) => {
  if (!role) return menuKey === 'dashboard';

  const allowedRoles = MENU_PERMISSIONS[menuKey] || [];
  
  // Abaikan perbedaan kapitalisasi dan spasi pada peran dari API.
  return allowedRoles.some(
    (allowed) => allowed.toLowerCase().trim() === role.toLowerCase().trim()
  );
};
