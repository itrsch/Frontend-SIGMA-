import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { Button } from '../../components/ui/Button';
import { FormField } from '../../components/ui/FormField';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { ApiError } from '../../services/api/apiClient';
import { showErrorToast, showSuccessToast } from '../../utils/toast';

// Helper function to format seconds into MM:SS
const formatTime = (totalSeconds) => {
  if (totalSeconds <= 0) return '00:00';
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const pad = (num) => String(num).padStart(2, '0');
  return `${pad(minutes)}:${pad(seconds)}`;
};

export const Login = () => {
  const [nik, setNik] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Live countdown timer effect for HTTP 429 Rate Limiting
  useEffect(() => {
    if (lockoutSeconds <= 0) return;

    const interval = setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [lockoutSeconds]);

  const validate = () => {
    const errors = {};
    if (!nik.trim()) {
      errors.nik = 'NIK Karyawan wajib diisi.';
    }
    if (!password) {
      errors.password = 'Password wajib diisi.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (lockoutSeconds > 0) {
      showErrorToast(
        `Akses login terkunci. Silakan tunggu ${formatTime(lockoutSeconds)} sebelum mencoba kembali.`,
        'Batas Percobaan Terlampaui'
      );
      return;
    }

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await login(nik.trim(), password);
      showSuccessToast('Selamat datang kembali!', 'Login Berhasil');
      navigate(from, { replace: true });
    } catch (err) {
      let errorMessage;
      let errorTitle = 'Login Gagal';

      if (err instanceof ApiError) {
        if (err.status === 400) {
          errorMessage =
            err.message ||
            'Format request tidak valid (NIK Karyawan dan password wajib diisi).';
          errorTitle = 'Format Tidak Valid';
        } else if (err.status === 401) {
          errorMessage =
            err.message ||
            'NIK Karyawan atau password yang Anda masukkan salah.';
          errorTitle = 'Credential Salah';
        } else if (err.status === 403) {
          errorMessage = 'Akun Anda tidak memiliki hak akses.';
          errorTitle = 'Akses Ditolak';
        } else if (err.status === 429) {
          // Extract exact remaining seconds returned by Go backend rate limiter
          const retrySeconds = err.data?.retry_after_seconds || 300;
          setLockoutSeconds(retrySeconds);

          const formattedTime = formatTime(retrySeconds);
          const minutesNum = Math.ceil(retrySeconds / 60);

          errorMessage = `Terlalu banyak percobaan login gagal. Seluruh akses login dikunci sementara selama ${formattedTime} (${minutesNum} menit).`;
          errorTitle = 'Batas Percobaan Terlampaui';
        } else if (err.status >= 500) {
          errorMessage =
            'Terjadi kesalahan internal pada server. Silakan coba kembali nanti.';
          errorTitle = 'Kesalahan Server';
        } else if (err.status === 0) {
          errorMessage =
            'Server tidak dapat dihubungi. Silakan periksa koneksi backend.';
          errorTitle = 'Koneksi Terputus';
        } else {
          errorMessage = err.message || 'Gagal melakukan otentikasi.';
        }
      } else {
        errorMessage = 'Terjadi kesalahan yang tidak terduga.';
      }

      showErrorToast(errorMessage, errorTitle);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormDisabled = isSubmitting || lockoutSeconds > 0;

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 md:p-12 relative bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Theme Switcher Toggle */}
      <div className="absolute top-6 right-6 z-10">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
        {/* LEFT SECTION — Visual & Information */}
        <div className="md:col-span-7 flex flex-col justify-between min-h-[320px] md:min-h-[420px] pr-0 md:pr-6">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              RS Citra Husada
            </span>
          </div>

          <div className="mt-8 md:mt-16 mb-4">
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-tight mb-22">
              Server Monitoring System
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-lg leading-relaxed">
              Monitoring kondisi ruang server secara real-time.
            </p>
          </div>
        </div>

        {/* RIGHT SECTION — Login Card */}
        <div className="md:col-span-5 flex justify-center md:justify-end w-full">
          <div className="w-full max-w-md bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-xl dark:shadow-slate-950/80 backdrop-blur-xl transition-colors duration-300">
            <div className="mb-6 text-left">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight mb-1">
                MASUK
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Silakan masukkan NIK Karyawan Anda
              </p>
            </div>

            {/* Live Lockout Countdown Banner */}
            {lockoutSeconds > 0 && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs leading-relaxed flex items-center gap-3 mb-5 animate-pulse">
                <div>
                  <div className="font-bold text-amber-700 dark:text-amber-300">
                    Akses Login Terkunci
                  </div>
                  <div>
                    Silakan tunggu{' '}
                    <span className="font-mono font-bold text-amber-800 dark:text-amber-200">
                      {formatTime(lockoutSeconds)}
                    </span>{' '}
                    sebelum mencoba lagi.
                  </div>
                </div>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
              <FormField label="NIK Karyawan" htmlFor="nik" required error={fieldErrors.nik}>
                <Input
                  id="nik"
                  name="nik"
                  type="text"
                  value={nik}
                  onChange={(e) => {
                    setNik(e.target.value);
                    if (fieldErrors.nik) {
                      setFieldErrors((prev) => ({ ...prev, nik: null }));
                    }
                  }}
                  placeholder="Masukkan NIK Karyawan"
                  disabled={isFormDisabled}
                  error={fieldErrors.nik}
                  autoComplete="username"
                  autoFocus
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  }
                />
              </FormField>

              <FormField label="Password" htmlFor="password" required error={fieldErrors.password}>
                <PasswordInput
                  id="password"
                  name="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: null }));
                    }
                  }}
                  placeholder="Masukkan password"
                  disabled={isFormDisabled}
                  error={fieldErrors.password}
                  autoComplete="current-password"
                  icon={
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  }
                />
              </FormField>

              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmitting}
                disabled={isFormDisabled}
                className="w-full mt-2 py-3.5"
              >
                {lockoutSeconds > 0
                  ? `Terkunci (${formatTime(lockoutSeconds)})`
                  : 'MASUK'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
