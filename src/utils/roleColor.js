/**
 * @file roleColor.js
 * @description Helper terpusat pemetaan warna dan gaya visual berdasarkan Role Pengguna
 * Digunakan di Header (Top Bar), Tabel Manajemen User, Modal Pengguna, dsb.
 *
 * Pemetaan Warna Inisial (Warna Lembut / Pastel):
 * - Super Admin: Kuning Amber Lembut (bg-amber-100 text-amber-700)
 * - IT Support: Hijau Emerald Lembut (bg-emerald-100 text-emerald-700)
 * - Engineering / IPSRS: Biru Lembut (bg-blue-100 text-blue-700)
 * - Security: Ungu Lembut (bg-purple-100 text-purple-700)
 * - Manajemen / Direksi: Merah Rose Lembut (bg-rose-100 text-rose-700)
 * - Guest: Abu-abu Slate Lembut (bg-slate-100 text-slate-700)
 */

export const ROLE_COLOR_MAP = {
  'super admin': {
    badge: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60',
    avatar: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60',
    headerAvatar: 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60',
    headerText: 'text-amber-600 dark:text-amber-400',
    pill: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  'it support': {
    badge: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60',
    avatar: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60',
    headerAvatar: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60',
    headerText: 'text-emerald-600 dark:text-emerald-400',
    pill: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },
  'engineering': {
    badge: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800/60',
    avatar: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60',
    headerAvatar: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60',
    headerText: 'text-blue-600 dark:text-blue-400',
    pill: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  },
  'ipsrs': {
    badge: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800/60',
    avatar: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60',
    headerAvatar: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60',
    headerText: 'text-blue-600 dark:text-blue-400',
    pill: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  },
  'security': {
    badge: 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200/80 dark:border-purple-800/60',
    avatar: 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/60',
    headerAvatar: 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/60',
    headerText: 'text-purple-600 dark:text-purple-400',
    pill: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  },
  'manajemen': {
    badge: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60',
    avatar: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60',
    headerAvatar: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60',
    headerText: 'text-rose-600 dark:text-rose-400',
    pill: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
  'direksi': {
    badge: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60',
    avatar: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60',
    headerAvatar: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60',
    headerText: 'text-rose-600 dark:text-rose-400',
    pill: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
  'guest': {
    badge: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    avatar: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
    headerAvatar: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
    headerText: 'text-slate-500 dark:text-slate-400',
    pill: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  },
};

const DEFAULT_STYLE = {
  badge: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  avatar: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60',
  headerAvatar: 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60',
  headerText: 'text-blue-600 dark:text-blue-400',
  pill: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
};

/**
 * Mengambil styling warna avatar dan teks berdasarkan role
 * @param {string} role - Nama role
 * @returns {{ badge: string, avatar: string, headerAvatar: string, headerText: string, pill: string }}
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

/**
 * Helper menghasilkan inisial nama (maksimal 2 huruf)
 * @param {string} name - Nama pengguna
 * @returns {string} Inisial nama (contoh: "AS" untuk Agung Sunaryo)
 */
export const getInitials = (name = '') => {
  if (!name) return 'U';
  const cleanName = name.replace(/,\s*[A-Za-z.\s]+$/, '').trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return 'U';
};
