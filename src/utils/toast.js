/**
 * @file toast.js
 * @description Modul Notifikasi Pop-up (Sonner Integration)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Modul ini menyediakan fungsi bantuan agar kita bisa menampilkan pesan pop-up (toast)
 * dengan mudah di mana saja: saat operasi berhasil, gagal, ada peringatan,
 * atau meminta konfirmasi ke pengguna (misal sebelum keluar dari aplikasi).
 */

import { toast } from 'sonner';

/**
 * Menampilkan pesan pop-up sukses (warna hijau ramah).
 * Cocok dipakai setelah simpan data, unduh file, atau ubah konfigurasi berhasil.
 * 
 * @param {string} message - Kalimat pesan yang ingin disampaikan ke pengguna
 * @param {string} [title='Berhasil'] - Judul singkat di bagian atas pop-up
 */
export const showSuccessToast = (message, title = 'Berhasil') => {
  toast.success(title, {
    description: message,
    duration: 3000,
  });
};

/**
 * Menampilkan pesan pop-up kesalahan (warna merah).
 * Dipakai saat jaringan putus, form salah isi, atau server menolak permintaan.
 * 
 * @param {string} message - Penjelasan ramah mengenai apa yang salah
 * @param {string} [title='Terjadi Kendala'] - Judul peringatan kesalahan
 */
export const showErrorToast = (message, title = 'Terjadi Kendala') => {
  toast.error(title, {
    description: message,
    duration: 4000,
  });
};

/**
 * Menampilkan pesan pop-up peringatan/waspada (warna kuning/oranye).
 * Dipakai saat ada hal penting yang perlu diperhatikan pengguna.
 * 
 * @param {string} message - Pesan pengingat atau peringatan
 * @param {string} [title='Perhatian'] - Judul pop-up peringatan
 */
export const showWarningToast = (message, title = 'Perhatian') => {
  toast.warning(title, {
    description: message,
    duration: 4000,
  });
};

/**
 * Menampilkan pop-up konfirmasi interaktif yang memiliki tombol tindakan.
 * Sangat berguna untuk konfirmasi keluar akun (logout) atau tindakan penting lainnya.
 * 
 * @param {string} title - Pertanyaan atau judul konfirmasi (misal: "Keluar dari Akun?")
 * @param {string} message - Penjelasan detail tindakan yang akan terjadi
 * @param {Function} onConfirm - Fungsi yang akan dijalankan jika pengguna menekan tombol persetujuan
 * @param {string} [confirmText='Ya, Lanjutkan'] - Teks label tombol aksi (misal: "Ya, Keluar")
 */
export const showConfirmToast = (title, message, onConfirm, confirmText = 'Ya, Lanjutkan') => {
  toast(title, {
    description: message,
    action: {
      label: confirmText,
      onClick: onConfirm,
    },
    duration: 6000,
  });
};

export { toast };
