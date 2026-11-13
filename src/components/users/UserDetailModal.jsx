/**
 * @file UserDetailModal.jsx
 * @description Modal Pop-up Informasi Detail Data Pengguna Sesuai Desain Figma (Gambar 1)
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 */

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getRoleStyle, getInitials } from '../../utils/roleColor';
import { getSignatureUrl } from '../../utils/imageUrl';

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
  const roleStyle = getRoleStyle(roleName);
  const jabatan = user.jabatan || 'Penanggung Jawab Informasi dan Teknologi';
  const unit = user.unit || 'IT';
  const tipePegawai = user.tipe_pegawai
    ? (user.tipe_pegawai.toLowerCase() === 'internal' ? 'Internal' : 'Eksternal')
    : 'Internal';
  const nik = user.nik || '0715.02124';
  const noHp = user.nomor_telepon || user.no_hp || '0812 3456 7890';
  const idTelegram = user.id_telegram || (user.telegram_chat_id ? String(user.telegram_chat_id) : '@Wicwiky');
  const isTelegramConnected = Boolean(
    user.is_telegram_enabled !== false &&
    user.is_telegram_enabled !== 0 &&
    user.is_telegram_enabled !== '0' &&
    user.is_telegram_enabled !== 'false' &&
    user.telegram_connected !== false &&
    user.telegram_connected !== 0 &&
    user.telegram_connected !== '0' &&
    user.telegram_connected !== 'false' &&
    user.status_telegram !== 'Terputus' &&
    user.status_telegram !== 'terputus' &&
    idTelegram &&
    idTelegram !== '-'
  );
  
  // Format tanggal dibuat
  let createdAtFormatted = '12 Jan 2024, 08:15 WIB';
  if (user.created_at) {
    try {
      const dt = new Date(user.created_at);
      if (!isNaN(dt.getTime())) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const day = dt.getDate();
        const month = months[dt.getMonth()];
        const year = dt.getFullYear();
        const hours = String(dt.getHours()).padStart(2, '0');
        const minutes = String(dt.getMinutes()).padStart(2, '0');
        createdAtFormatted = `${day} ${month} ${year}, ${hours}:${minutes} WIB`;
      }
    } catch {
      // Abaikan parsing error jika format tanggal tidak valid
    }
  } else if (user.created_at_formatted) {
    createdAtFormatted = user.created_at_formatted;
  }

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-sm sm:max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl p-5 sm:p-6 text-slate-900 dark:text-slate-100 max-h-[92vh] overflow-y-auto custom-scrollbar space-y-4 sm:space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal Sesuai Gambar 1 */}
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100 font-bold text-base sm:text-lg">
            <svg className="w-5 h-5 text-slate-600 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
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

        {/* Profil Singkat (Avatar Sesuai Role, Nama, Badge Role, Badge Status Aktif) */}
        <div className="flex items-center gap-4 pt-1">
          <div className={`w-14 h-14 rounded-full ${roleStyle.headerAvatar} font-bold text-lg flex items-center justify-center shrink-0 shadow-sm`}>
            {getInitials(name)}
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
              {name}
            </h3>
            <div className="flex items-center gap-2 mt-1.5">
              <span className={`px-3 py-0.5 rounded-full text-xs font-semibold border ${roleStyle.badge}`}>
                {roleName}
              </span>
              <span className={`px-3 py-0.5 rounded-full text-xs font-semibold border ${
                isActive
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
              }`}>
                {isActive ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
          </div>
        </div>

        {/* Rincian Baris Data Sesuai Gambar 1 (Tanpa Baris Password) */}
        <div className="space-y-3.5 text-xs sm:text-[13px] pt-2">
          {/* 1. Nama Lengkap */}
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400">Nama Lengkap</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right">{name}</span>
          </div>

          {/* 2. Jabatan */}
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400">Jabatan</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right max-w-[62%] leading-snug">{jabatan}</span>
          </div>

          {/* 3. Unit */}
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400">Unit</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right">{unit}</span>
          </div>

          {/* 4. Tipe Pegawai */}
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400">Tipe Pegawai</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right">{tipePegawai}</span>
          </div>

          {/* 5. NIK */}
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400">NIK</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right font-mono">{nik}</span>
          </div>

          {/* 6. Nomor HP */}
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400">Nomor HP</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right font-mono">{noHp}</span>
          </div>

          {/* 7. ID Telegram */}
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400">ID Telegram</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right font-mono">{idTelegram}</span>
          </div>

          {/* 8. Status Notifikasi Telegram */}
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400">Status Notifikasi Telegram</span>
            {isTelegramConnected ? (
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 text-right flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Tersambung
              </span>
            ) : (
              <span className="font-semibold text-slate-400 dark:text-slate-500 text-right flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500" />
                Terputus
              </span>
            )}
          </div>

          {/* 9. Tanda Tangan */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400">Tanda Tangan</span>
            <div className="w-36 h-18 sm:w-40 sm:h-20 bg-slate-50/80 dark:bg-slate-800/60 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-2 flex items-center justify-center overflow-hidden shrink-0">
              {user.signature_url ? (
                <>
                  <img
                    src={getSignatureUrl(user.signature_url, true)}
                    alt={`Tanda Tangan ${name}`}
                    className="max-h-full max-w-full object-contain filter drop-shadow-2xs"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      if (e.target.nextSibling) {
                        e.target.nextSibling.classList.remove('hidden');
                      }
                    }}
                  />
                  <div className="hidden text-[11px] text-slate-400 text-center font-medium leading-tight">
                    Berkas tidak ditemukan
                  </div>
                </>
              ) : (
                <div className="text-[11px] text-slate-400 text-center font-medium leading-tight">
                  Belum ada tanda tangan
                </div>
              )}
            </div>
          </div>

          {/* 10. Tanggal Dibuat */}
          <div className="flex items-start justify-between gap-4">
            <span className="text-slate-500 dark:text-slate-400">Tanggal Dibuat</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 text-right">{createdAtFormatted}</span>
          </div>
        </div>

        {/* Kartu Informasi di Bawah Sesuai Gambar 1 */}
        <div className="p-3.5 rounded-2xl bg-[#eff6ff] dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 flex items-start gap-2.5">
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

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};

export default UserDetailModal;
