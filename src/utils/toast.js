import { toast } from 'sonner';

export const showSuccessToast = (message, title = 'Berhasil') => {
  toast.success(title, {
    description: message,
    duration: 3000,
  });
};

export const showErrorToast = (message, title = 'Terjadi Kesalahan') => {
  toast.error(title, {
    description: message,
    duration: 4000,
  });
};

export const showWarningToast = (message, title = 'Peringatan') => {
  toast.warning(title, {
    description: message,
    duration: 4000,
  });
};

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
