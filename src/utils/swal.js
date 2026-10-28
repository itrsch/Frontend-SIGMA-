/**
 * @file swal.js
 * @description Utilitas Dialog Konfirmasi & Alert Modern (SweetAlert2)
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 * 
 * Fitur:
 * - Muncul presisi di tengah layar (position: 'center') dengan latar backdrop blur
 * - Styling tema terang dan gelap (Light & Dark Mode)
 * - Tombol aksi simetris dan rapi sesuai desain sistem SIGMA
 */

import Swal from 'sweetalert2';

// Deteksi mode gelap
const isDarkTheme = () => {
  return (
    document.documentElement.getAttribute('data-theme') === 'dark' ||
    document.documentElement.classList.contains('dark')
  );
};

// Konfigurasi dasar SweetAlert2 yang konsisten di tengah layar
const getSwalConfig = () => {
  const isDark = isDarkTheme();
  return {
    position: 'center',
    background: isDark ? '#0f172a' : '#ffffff',
    color: isDark ? '#f8fafc' : '#0f172a',
    backdrop: `rgba(15, 23, 42, 0.65)`,
    buttonsStyling: false,
    customClass: {
      popup:
        'rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl font-sans p-6 text-center max-w-md w-full',
      icon: 'm-0 mx-auto mb-3',
      title: 'text-base font-bold text-slate-900 dark:text-white',
      htmlContainer: 'text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed',
      actions: 'flex items-center justify-center gap-3 mt-6 w-full',
      confirmButton:
        'px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-all focus:outline-none cursor-pointer',
      cancelButton:
        'px-5 py-2.5 rounded-xl font-semibold text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-all focus:outline-none cursor-pointer',
    },
  };
};

export const showErrorAlert = (message, title = 'Terjadi Kesalahan') => {
  const config = getSwalConfig();
  return Swal.fire({
    ...config,
    icon: 'error',
    title,
    text: message,
    confirmButtonText: 'Tutup',
    customClass: {
      ...config.customClass,
      confirmButton:
        'px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-slate-800 hover:bg-slate-900 shadow-sm transition-all cursor-pointer',
    },
  });
};

export const showSuccessAlert = (message, title = 'Berhasil!') => {
  const config = getSwalConfig();
  return Swal.fire({
    ...config,
    icon: 'success',
    title,
    text: message,
    timer: 2000,
    showConfirmButton: false,
  });
};

export const showWarningAlert = (message, title = 'Peringatan') => {
  const config = getSwalConfig();
  return Swal.fire({
    ...config,
    icon: 'warning',
    title,
    text: message,
    confirmButtonText: 'Mengerti',
  });
};

/**
 * Dialog Konfirmasi Aksi (misal: Hapus Akun Staf)
 * Muncul di tengah layar dengan backdrop blur dan tombol aksi rapi.
 */
export const showConfirmAlert = async ({
  title = 'Apakah Anda yakin?',
  text = 'Tindakan ini tidak dapat dibatalkan.',
  confirmText = 'Ya, Hapus Akun',
  cancelText = 'Batal',
  icon = 'warning',
  isDanger = true,
}) => {
  const config = getSwalConfig();
  const result = await Swal.fire({
    ...config,
    position: 'center',
    icon,
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true, // Tombol Batal di kiri, tombol konfirmasi di kanan
    customClass: {
      ...config.customClass,
      confirmButton: isDanger
        ? 'px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-red-600 hover:bg-red-700 shadow-sm transition-all focus:outline-none focus:ring-4 focus:ring-red-500/20 cursor-pointer order-2'
        : 'px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-all focus:outline-none focus:ring-4 focus:ring-blue-500/20 cursor-pointer order-2',
      cancelButton:
        'px-5 py-2.5 rounded-xl font-semibold text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-all focus:outline-none cursor-pointer order-1',
    },
  });

  return result.isConfirmed;
};
