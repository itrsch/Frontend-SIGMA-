
import { toast } from 'sonner';

export const showSuccessToast = (message, title = 'Berhasil') => {
  toast.success(title, {
    description: message,
    duration: 3000,
  });
};

export const showErrorToast = (message, title = 'Terjadi Kendala') => {
  toast.error(title, {
    description: message,
    duration: 4000,
  });
};

export const showWarningToast = (message, title = 'Perhatian') => {
  toast.warning(title, {
    description: message,
    duration: 4000,
  });
};

export { toast };
