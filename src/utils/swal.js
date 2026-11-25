
import Swal from 'sweetalert2';

// Baca tema tiap dialog dibuka agar pengaturan baru langsung berlaku.
const isDarkTheme = () => {
  return (
    document.documentElement.getAttribute('data-theme') === 'dark' ||
    document.documentElement.classList.contains('dark')
  );
};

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
        'rounded-3xl border border-slate-200 dark:border-slate-800  font-sans p-6 text-center max-w-md w-full',
      icon: 'm-0 mx-auto mb-3',
      title: 'text-base font-bold text-slate-900 dark:text-white',
      htmlContainer: 'text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed',
      actions: 'flex items-center justify-center gap-3 mt-6 w-full',
      confirmButton:
        'px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-blue-600 hover:bg-blue-700  transition-all focus:outline-none cursor-pointer',
      cancelButton:
        'px-5 py-2.5 rounded-xl font-semibold text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-all focus:outline-none cursor-pointer',
    },
  };
};

export const showLogoutConfirmation = async () => {
  const config = getSwalConfig();
  const logoutIcon = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 6V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-1M7 12h15m-5-5 5 5-5 5"/></svg>`;
  const result = await Swal.fire({
    ...config,
    width: 350,
    padding: '26px 23px 23px',
    title: 'Yakin ingin keluar?',
    text: 'Anda akan keluar dari sistem dan perlu login kembali untuk mengaksesnya.',
    iconHtml: logoutIcon(32),
    showCloseButton: true,
    closeButtonAriaLabel: 'Tutup konfirmasi keluar',
    showCancelButton: true,
    reverseButtons: true,
    focusCancel: true,
    cancelButtonText: 'Batal',
    confirmButtonText: `${logoutIcon(14)}<span>Keluar</span>`,
    customClass: {
      popup: 'rounded-[18px] border border-slate-200 dark:border-slate-800 font-sans text-center',
      icon: '!mx-auto !mt-0 !mb-[18px] !h-[70px] !w-[70px] !rounded-[14px] !border-0 bg-red-100/75 text-red-600 dark:bg-red-950/60 dark:text-red-400',
      closeButton: '!absolute !top-2 !right-2 !h-7 !w-7 !text-xl !text-slate-400 hover:!text-slate-600 dark:hover:!text-slate-200',
      title: '!p-0 !text-[18px] !leading-6 !font-bold',
      htmlContainer: '!mx-auto !mt-1 !mb-0 !max-w-[235px] !p-0 !text-[11px] !leading-[17px] text-slate-500 dark:text-slate-400',
      actions: '!mt-6 !grid !w-full grid-cols-2 gap-3',
      cancelButton: '!mx-0 !flex h-[34px] min-w-0 items-center justify-center rounded-xl border border-slate-300 text-[11px] leading-none font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer',
      confirmButton: '!mx-0 !flex h-[34px] min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[#ed0008] hover:bg-red-700 text-[11px] leading-none font-semibold text-white cursor-pointer',
    },
  });
  return result.isConfirmed;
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
        'px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-slate-800 hover:bg-slate-900  transition-all cursor-pointer',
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
    reverseButtons: true,  
    customClass: {
      ...config.customClass,
      confirmButton: isDanger
        ? 'px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-red-600 hover:bg-red-700  transition-all focus:outline-none focus:ring-4 focus:ring-red-500/20 cursor-pointer order-2'
        : 'px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-blue-600 hover:bg-blue-700  transition-all focus:outline-none focus:ring-4 focus:ring-blue-500/20 cursor-pointer order-2',
      cancelButton:
        'px-5 py-2.5 rounded-xl font-semibold text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-all focus:outline-none cursor-pointer order-1',
    },
  });

  return result.isConfirmed;
};
