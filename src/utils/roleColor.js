/**
 * @file roleColor.js
 * @description Helper terpusat pemetaan warna dan gaya visual berdasarkan Role Pengguna
 * Digunakan di Header (Top Bar), Tabel Manajemen User, Modal Pengguna, dsb.
 */

export const ROLE_COLOR_MAP = {
  'super admin': {
    badge: 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200/80 dark:border-purple-800/60',
    headerAvatar: 'bg-purple-600 text-white',
    headerText: 'text-purple-600 dark:text-purple-400',
    pill: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  },
  'it support': {
    badge: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800/60',
    headerAvatar: 'bg-blue-600 text-white',
    headerText: 'text-blue-600 dark:text-blue-400',
    pill: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  },
  'engineering': {
    badge: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60',
    headerAvatar: 'bg-amber-600 text-white',
    headerText: 'text-amber-600 dark:text-amber-400',
    pill: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  'ipsrs': {
    badge: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60',
    headerAvatar: 'bg-amber-600 text-white',
    headerText: 'text-amber-600 dark:text-amber-400',
    pill: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  'security': {
    badge: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60',
    headerAvatar: 'bg-emerald-600 text-white',
    headerText: 'text-emerald-600 dark:text-emerald-400',
    pill: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },
  'manajemen': {
    badge: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60',
    headerAvatar: 'bg-rose-600 text-white',
    headerText: 'text-rose-600 dark:text-rose-400',
    pill: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
  'direksi': {
    badge: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60',
    headerAvatar: 'bg-rose-600 text-white',
    headerText: 'text-rose-600 dark:text-rose-400',
    pill: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
  'guest': {
    badge: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    headerAvatar: 'bg-slate-600 text-white',
    headerText: 'text-slate-500 dark:text-slate-400',
    pill: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  },
};

const DEFAULT_STYLE = {
  badge: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  headerAvatar: 'bg-indigo-600 text-white',
  headerText: 'text-indigo-600 dark:text-indigo-400',
  pill: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
};

/**
 * Mengambil styling warna avatar dan teks berdasarkan role
 * @param {string} role - Nama role
 * @returns {{ badge: string, headerAvatar: string, headerText: string, pill: string }}
 */
export const getRoleStyle = (role = '') => {
  const r = String(role || '').toLowerCase().trim();
  for (const [key, val] of Object.entries(ROLE_COLOR_MAP)) {
    if (r.includes(key)) {
      return val;
    }
  }
  return DEFAULT_STYLE;
};
