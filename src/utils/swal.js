import Swal from 'sweetalert2';

// Modern SweetAlert2 instance matching app theme
const isDarkTheme = () => {
  return document.documentElement.getAttribute('data-theme') === 'dark';
};

const getSwalConfig = () => {
  const isDark = isDarkTheme();
  return {
    position: 'top-end',
    background: isDark ? '#1e293b' : '#ffffff',
    color: isDark ? '#f8fafc' : '#0f172a',
    confirmButtonColor: '#1e293b',
    cancelButtonColor: '#ef4444',
    customClass: {
      popup: 'rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl font-sans',
      title: 'text-xl font-bold',
      htmlContainer: 'text-sm text-slate-600 dark:text-slate-300',
      confirmButton: 'px-5 py-2.5 rounded-xl font-medium text-white bg-slate-800 hover:bg-slate-900 shadow-lg focus:outline-none focus:ring-2 focus:ring-slate-500',
      cancelButton: 'px-5 py-2.5 rounded-xl font-medium text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500',
    },
  };
};

export const showErrorAlert = (message, title = 'Terjadi Kesalahan') => {
  return Swal.fire({
    ...getSwalConfig(),
    icon: 'error',
    title,
    text: message,
    confirmButtonText: 'Tutup',
  });
};

export const showSuccessAlert = (message, title = 'Berhasil!') => {
  return Swal.fire({
    ...getSwalConfig(),
    icon: 'success',
    title,
    text: message,
    timer: 2000,
    showConfirmButton: false,
  });
};

export const showWarningAlert = (message, title = 'Peringatan') => {
  return Swal.fire({
    ...getSwalConfig(),
    icon: 'warning',
    title,
    text: message,
    confirmButtonText: 'Mengerti',
  });
};

export const showConfirmAlert = async ({
  title = 'Apakah Anda yakin?',
  text = 'Tindakan ini tidak dapat dibatalkan.',
  confirmText = 'Ya, Lanjutkan',
  cancelText = 'Batal',
}) => {
  const result = await Swal.fire({
    ...getSwalConfig(),
    icon: 'question',
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
  });

  return result.isConfirmed;
};
