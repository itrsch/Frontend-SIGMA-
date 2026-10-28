/**
 * @file UserDetailModal.jsx
 * @description Modal Pop-up Informasi Detail Data Pengguna
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 */

import { useEffect } from 'react';

/**
 * Helper menghasilkan inisial nama
 */
export const getInitials = (name = '') => {
  if (!name) return 'U';
  const cleanName = name.replace(/,\s*[A-Za-z.\s]+$/, '').trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return 'U';
};

export const UserDetailModal = ({
  isOpen,
  onClose,
  user,
}) => {
  // Tutup modal jika tombol ESC ditekan
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  const isActive =
    user.is_active === true ||
    user.status === 'Aktif' ||
    user.status === 'active';

  const name = user.nama_lengkap || user.nama || 'Agung Sunaryo';
  const roleName = user.role || 'Super Admin';
  const jabatan = user.jabatan || 'Penanggung Jawab Informasi dan Teknologi';
  const unit = user.unit || 'IT';
  const tipePegawai = user.tipe_pegawai
    ? (user.tipe_pegawai.toLowerCase() === 'internal' ? 'Internal' : 'Eksternal')
    : 'Internal';
  const nik = user.nik || '0715.02124';
  const noHp = user.nomor_telepon || user.no_hp || '0812 3456 7890';
  const passwordText = user.password_hint || user.password || 'rsch123';
  const idTelegram = user.id_telegram || '@Wicwiky';
  const telegramConnected = user.telegram_connected !== false;
  const createdAtFormatted = user.created_at_formatted || '12 Jan 2024, 08:15 WIB';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-sm sm:max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl p-5 sm:p-6 text-slate-900 dark:text-slate-100 max-h-[92vh] overflow-y-auto space-y-4 sm:space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100 font-bold text-base sm:text-lg">
            <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h2>Detail Data Pengguna</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 -mr-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            title="Tutup (Esc)"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Profil Singkat (Avatar, Nama, Badge Role, Badge Status) */}
        <div className="flex items-center gap-3.5 pt-1">
          <div className="w-13 h-13 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 font-bold text-base flex items-center justify-center shrink-0">
            {getInitials(name)}
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight">
              {name}
            </h3>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/60">
                {roleName}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                isActive
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-800/60'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
              }`}>
                {isActive ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
          </div>
        </div>

        {/* Rincian Baris Data Sesuai Desain Figma */}
        <div className="space-y-3 text-xs sm:text-[13px] pt-2 divide-y divide-slate-100/60 dark:divide-slate-800/40">
          <div className="flex items-start justify-between gap-4 pt-2.5 first:pt-0">
            <span className="text-slate-500 dark:text-slate-400">Nama Lengkap</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right">{name}</span>
          </div>

          <div className="flex items-start justify-between gap-4 pt-2.5">
            <span className="text-slate-500 dark:text-slate-400">Jabatan</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right max-w-[62%] leading-snug">{jabatan}</span>
          </div>

          <div className="flex items-start justify-between gap-4 pt-2.5">
            <span className="text-slate-500 dark:text-slate-400">Unit</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right">{unit}</span>
          </div>

          <div className="flex items-start justify-between gap-4 pt-2.5">
            <span className="text-slate-500 dark:text-slate-400">Tipe Pegawai</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right">{tipePegawai}</span>
          </div>

          <div className="flex items-start justify-between gap-4 pt-2.5">
            <span className="text-slate-500 dark:text-slate-400">NIK</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right font-mono">{nik}</span>
          </div>

          <div className="flex items-start justify-between gap-4 pt-2.5">
            <span className="text-slate-500 dark:text-slate-400">Nomor HP</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right font-mono">{noHp}</span>
          </div>

          <div className="flex items-start justify-between gap-4 pt-2.5">
            <span className="text-slate-500 dark:text-slate-400">Password</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right font-mono">{passwordText}</span>
          </div>

          <div className="flex items-start justify-between gap-4 pt-2.5">
            <span className="text-slate-500 dark:text-slate-400">ID Telegram</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right font-mono">{idTelegram}</span>
          </div>

          <div className="flex items-start justify-between gap-4 pt-2.5">
            <span className="text-slate-500 dark:text-slate-400">Status Notifikasi Telegram</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400 text-right flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {telegramConnected ? 'Tersambung' : 'Terputus'}
            </span>
          </div>

          <div className="flex items-start justify-between gap-4 pt-2.5">
            <span className="text-slate-500 dark:text-slate-400">Tanggal Dibuat</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right">{createdAtFormatted}</span>
          </div>
        </div>

        {/* Kartu Informasi di Bawah Sesuai Desain Figma */}
        <div className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 flex items-start gap-2.5">
          <svg className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-xs">
            <span className="font-bold text-blue-700 dark:text-blue-300 block mb-0.5">Informasi</span>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Data pengguna dapat dilihat oleh Super Admin dan IT Support sesuai dengan hak akses masing-masing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetailModal;
