/**
 * @file UserDeleteModal.jsx
 * @description Modal Pop-up Konfirmasi Hapus Pengguna Sesuai Desain Figma (Gambar 2)
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 */

import { useEffect } from 'react';
import { createPortal } from 'react-dom';

/**
 * Ekstraksi inisial nama (hingga 3 huruf untuk nama panjang seperti "Angga Prahanian Syah" -> "APS")
 */
const getInitials = (name) => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 3) {
    return (parts[0][0] + parts[1][0] + parts[2][0]).toUpperCase();
  }
  if (parts.length === 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].slice(0, 3).toUpperCase();
};

export const UserDeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  user,
  isSubmitting = false,
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, isSubmitting]);

  if (!isOpen || !user) return null;

  const name = user.nama_lengkap || user.nama || '-';
  const nik = user.nik || '-';
  const role = user.role || '-';
  const jabatan = user.jabatan || '-';
  const initials = getInitials(name);

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl p-6 sm:p-7 text-slate-900 dark:text-slate-100 animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tombol Tutup X di Kanan Atas */}
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-5 right-5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
          title="Tutup (Esc)"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Judul & Deskripsi Tengah */}
        <div className="text-center pt-1 pb-4">
          <h2 className="text-xl sm:text-[22px] font-bold text-slate-900 dark:text-white tracking-tight">
            Hapus Pengguna
          </h2>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-2">
            Apakah Anda yakin ingin menghapus pengguna ini?
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Data pengguna yang dihapus tidak dapat dikembalikan.
          </p>
        </div>

        {/* Box Kartu Rincian Pengguna (Background Biru Muda) */}
        <div className="rounded-2xl bg-[#f0f6ff] dark:bg-slate-800/60 border border-blue-100/80 dark:border-slate-700/60 p-4 sm:p-5 flex items-center gap-4">
          {/* Avatar Bulat Inisial Biru */}
          <div className="w-16 h-16 rounded-full bg-[#dbeafe] dark:bg-blue-950/70 text-[#1d4ed8] dark:text-blue-400 font-bold text-lg flex items-center justify-center shrink-0 tracking-wider shadow-2xs">
            {initials}
          </div>

          {/* Tabel Key-Value Sesuai Gambar 2 */}
          <div className="text-xs space-y-1.5 min-w-0 flex-1">
            <div className="grid grid-cols-[60px_10px_1fr] items-center">
              <span className="text-slate-500 dark:text-slate-400">Nama</span>
              <span className="text-slate-400">:</span>
              <span className="font-bold text-slate-900 dark:text-white truncate" title={name}>{name}</span>
            </div>
            <div className="grid grid-cols-[60px_10px_1fr] items-center">
              <span className="text-slate-500 dark:text-slate-400">NIK</span>
              <span className="text-slate-400">:</span>
              <span className="font-medium text-slate-700 dark:text-slate-200 font-mono truncate">{nik}</span>
            </div>
            <div className="grid grid-cols-[60px_10px_1fr] items-center">
              <span className="text-slate-500 dark:text-slate-400">Role</span>
              <span className="text-slate-400">:</span>
              <span className="font-bold text-slate-900 dark:text-white truncate">{role}</span>
            </div>
            <div className="grid grid-cols-[60px_10px_1fr] items-center">
              <span className="text-slate-500 dark:text-slate-400">Jabatan</span>
              <span className="text-slate-400">:</span>
              <span className="font-bold text-slate-900 dark:text-white truncate" title={jabatan}>{jabatan}</span>
            </div>
          </div>
        </div>

        {/* Tombol Aksi Bawah */}
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-1/2 py-2.5 px-4 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span>Batal</span>
          </button>

          <button
            type="button"
            onClick={() => onConfirm(user)}
            disabled={isSubmitting}
            className="w-1/2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#e11d48] hover:bg-[#be123c] text-white shadow-sm hover:shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <span>{isSubmitting ? 'Menghapus...' : 'Hapus Pengguna'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};

export default UserDeleteModal;
