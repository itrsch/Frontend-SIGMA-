/**
 * @file UserDetailModal.jsx
 * @description Modal Pop-up Informasi Detail Profil Pengguna & RBAC
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 */

import { useEffect } from 'react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

/**
 * Helper pemeta warna badge role pengguna
 */
export const getRoleBadgeStyle = (role = '') => {
  const r = role.toLowerCase().trim();
  if (r.includes('super admin')) {
    return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
  }
  if (r.includes('it support')) {
    return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
  }
  if (r.includes('engineering') || r.includes('ipsrs')) {
    return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
  }
  if (r.includes('security')) {
    return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
  }
  if (r.includes('manajemen') || r.includes('direksi')) {
    return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
  }
  return 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20';
};

/**
 * Helper menghasilkan 2 huruf inisial nama
 */
export const getInitials = (name = '') => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export const UserDetailModal = ({
  isOpen,
  onClose,
  user,
  onEdit,
  canManage = false,
}) => {
  // Tutup modal jika tombol ESC ditekan
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  const isActive =
    user.is_active === true ||
    user.status === 'Aktif' ||
    user.status === 'active';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-extrabold flex items-center justify-center text-sm shadow-inner shrink-0">
              {getInitials(user.nama_lengkap || user.nama)}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                {user.nama_lengkap || user.nama || 'Detail Pengguna'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                NIK: <span className="font-mono font-medium">{user.nik || '-'}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Tutup (Esc)"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Status & Role Pill Banner */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Hak Akses / Role
              </span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold border mt-1 ${getRoleBadgeStyle(
                  user.role
                )}`}
              >
                {user.role || 'Guest'}
              </span>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Status Akun
              </span>
              <Badge status={isActive ? 'NORMAL' : 'OFFLINE'} className="mt-1">
                {isActive ? 'Aktif' : 'Nonaktif'}
              </Badge>
            </div>
          </div>

          {/* User Information Grid */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Data Pribadi & Kredensial
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Username Login</span>
                <span className="text-xs font-semibold font-mono text-slate-800 dark:text-slate-200 mt-0.5 block">
                  {user.username || '-'}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Email Institusi</span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                  {user.email || '-'}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Nomor Telepon / WA</span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block font-mono">
                  {user.nomor_telepon || user.no_hp || '-'}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 block">ID / Username Telegram</span>
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5 block font-mono">
                  {user.id_telegram || '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Unit Kerja & Penugasan */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Penugasan & Departemen
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Jabatan</span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">
                  {user.jabatan || '-'}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Unit Kerja</span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">
                  {user.unit || '-'}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50/70 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 block">Tipe Pegawai</span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block capitalize">
                  {user.tipe_pegawai || 'internal'}
                </span>
              </div>
            </div>
          </div>

          {/* Audit Timestamp */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/70">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Aktivitas Terakhir Login:</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {user.terakhir_login || user.last_login_text || '-'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Terdaftar Pada:</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {user.created_at_text || (user.created_at ? new Date(user.created_at).toLocaleString('id-ID') : '-')}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
          <Button variant="secondary" onClick={onClose}>
            Tutup
          </Button>

          {canManage && onEdit && (
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                onEdit(user);
              }}
              className="inline-flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>Ubah Data Pengguna</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
