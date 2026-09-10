/**
 * @file toast.js
 * @description Modul Utility Helper Notifikasi Toast (Sonner Integration)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Menyediakan fungsi helper terpusat untuk memunculkan notifikasi toast
 * sukses, error, warning, dan konfirmasi interaktif.
 */

import { toast } from 'sonner';

/**
 * Memunculkan notifikasi toast sukses (hijau).
 * 
 * @param {string} message - Pesan notifikasi
 * @param {string} [title='Berhasil'] - Judul notifikasi
 */
export const showSuccessToast = (message, title = 'Berhasil') => {
  toast.success(title, {
    description: message,
    duration: 3000,
  });
};

/**
 * Memunculkan notifikasi toast error (merah).
 * 
 * @param {string} message - Pesan kesalahan
 * @param {string} [title='Terjadi Kesalahan'] - Judul notifikasi
 */
export const showErrorToast = (message, title = 'Terjadi Kesalahan') => {
  toast.error(title, {
    description: message,
    duration: 4000,
  });
};

/**
 * Memunculkan notifikasi toast warning (kuning).
 * 
 * @param {string} message - Pesan peringatan
 * @param {string} [title='Peringatan'] - Judul notifikasi
 */
export const showWarningToast = (message, title = 'Peringatan') => {
  toast.warning(title, {
    description: message,
    duration: 4000,
  });
};

/**
 * Memunculkan notifikasi toast konfirmasi interaktif dengan tombol aksi.
 * 
 * @param {string} title - Judul konfirmasi
 * @param {string} message - Pesan detail konfirmasi
 * @param {Function} onConfirm - Callback fungsi yang dijalankan saat tombol aksi diklik
 */
export const showConfirmToast = (title, message, onConfirm) => {
  toast(title, {
    description: message,
    action: {
      label: 'Ya, Logout',
      onClick: onConfirm,
    },
    duration: 6000,
  });
};

export { toast };
