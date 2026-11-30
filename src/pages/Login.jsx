
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Input } from '../components/ui/Input';
import { PasswordInput } from '../components/ui/PasswordInput';
import { Button } from '../components/ui/Button';
import { FormField } from '../components/ui/FormField';
import { BackgroundSlider } from '../components/auth/BackgroundSlider';
import { ApiError } from '../services/apiClient';
import { showErrorToast, showSuccessToast } from '../utils/toast';
import { Footer } from '../components/layout/Footer';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import mobileBackground from '../assets/images/patung-rs.png';
import logoImg from '../assets/images/media_1789701912967.png';

const lockoutStorageKey = 'sigma.login.lockoutUntil';

const remainingLockout = (until) => Math.max(0, Math.ceil((until - Date.now()) / 1000));

const parseLockout = (value) => {
  const until = Number(value);
  return Number.isFinite(until) && remainingLockout(until) > 0 ? until : 0;
};

const readStoredLockout = (storage) => {
  try {
    return parseLockout(window[storage].getItem(lockoutStorageKey));
  } catch {
    return 0;
  }
};

const readLockout = () => readStoredLockout('localStorage') || readStoredLockout('sessionStorage');

const writeLockout = (storage, until) => {
  try {
    if (until) window[storage].setItem(lockoutStorageKey, String(until));
    else window[storage].removeItem(lockoutStorageKey);
  } catch {
    // Gunakan penyimpanan lain jika browser membatasi akses.
  }
};

const saveLockout = (until) => {
  writeLockout('localStorage', until);
  writeLockout('sessionStorage', until);
};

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
  const [lockoutUntil, setLockoutUntil] = useState(readLockout);
  const [lockoutSeconds, setLockoutSeconds] = useState(() => remainingLockout(lockoutUntil));

  const { login, isAuthenticated, loading, sessionNotice } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!lockoutUntil) return;

    const interval = setInterval(() => {
      const seconds = remainingLockout(lockoutUntil);
      setLockoutSeconds(seconds);
      if (seconds === 0) setLockoutUntil(0);
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutUntil]);

  useEffect(() => {
    const syncLockout = (event) => {
      if (event.key !== lockoutStorageKey || event.storageArea !== window.localStorage) return;
      const until = parseLockout(event.newValue);
      writeLockout('sessionStorage', until);
      setLockoutUntil(until);
      setLockoutSeconds(remainingLockout(until));
    };
    window.addEventListener('storage', syncLockout);
    return () => window.removeEventListener('storage', syncLockout);
  }, []);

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

    const seconds = remainingLockout(lockoutUntil);
    if (seconds > 0) {
      showErrorToast(
        `Akses masuk sedang dikunci sementara. Silakan tunggu ${formatTime(seconds)} sebelum mencoba lagi.`,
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
      saveLockout(0);
      showSuccessToast('Selamat datang kembali di sistem SIGMA!', 'Berhasil Masuk');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      let errorMessage;
      let errorTitle = 'Gagal Masuk';

      if (err instanceof ApiError) {
        if (err.status === 400) {
          errorMessage =
            err.message ||
            'Mohon lengkapi NIK Karyawan dan password Anda.';
          errorTitle = 'Isian Belum Lengkap';
        } else if (err.status === 401) {
          errorMessage =
            err.message ||
            'NIK Karyawan atau password yang Anda masukkan tidak sesuai. Silakan periksa kembali.';
          errorTitle = 'Data Masuk Tidak Sesuai';
        } else if (err.status === 403) {
          errorMessage = 'Akun Anda belum memiliki izin untuk mengakses sistem ini.';
          errorTitle = 'Akses Dibatasi';
        } else if (err.status === 429) {
          const retrySeconds = Number(err.data?.retry_after_seconds);
          errorMessage = err.message || 'Terlalu banyak percobaan masuk. Silakan coba lagi nanti.';
          if (Number.isInteger(retrySeconds) && retrySeconds > 0) {
            const until = Date.now() + retrySeconds * 1000;
            saveLockout(until);
            setLockoutUntil(until);
            setLockoutSeconds(retrySeconds);
            errorMessage = `Terlalu banyak percobaan masuk yang salah. Silakan coba lagi dalam ${formatTime(retrySeconds)}.`;
          }
          errorTitle = 'Percobaan Terlalu Banyak';
        } else if (err.status >= 500) {
          errorMessage =
            'Server sedang mengalami kendala internal. Silakan coba kembali beberapa saat lagi.';
          errorTitle = 'Kendala Server';
        } else if (err.status === 0) {
          errorMessage =
            'Server belum dapat dihubungi. Pastikan koneksi internet atau jaringan rumah sakit terhubung.';
          errorTitle = 'Koneksi Terkendala';
        } else {
          errorMessage = err.message || 'Gagal melakukan verifikasi akun.';
        }
      } else {
        errorMessage = err?.message || 'Terjadi kendala yang tidak terduga. Silakan coba kembali.';
      }

      showErrorToast(errorMessage, errorTitle);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormDisabled = isSubmitting || lockoutSeconds > 0;

  if (loading) return <LoadingSpinner label="Memeriksa status akun" className="min-h-screen" />;

  return (
    <div className="relative flex min-h-svh w-full flex-col justify-between py-4 md:min-h-screen md:py-8 overflow-hidden text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <BackgroundSlider className="hidden md:block" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center md:hidden"
        style={{ backgroundImage: `url(${mobileBackground})` }}
      />

      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-full lg:w-3/5 bg-gradient-to-r from-white/80 via-white/50 to-white/10 md:from-white/95 md:via-white/80 md:to-transparent dark:from-slate-950/95 dark:via-slate-950/80 dark:to-transparent pointer-events-none transition-colors duration-300 z-0"
      />

      <header className="relative z-20 shrink-0 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 md:items-start md:gap-3">
          <img
            src={logoImg}
            alt="Logo RS Citra Husada"
            className="h-8 sm:h-11 w-auto object-contain drop-shadow-sm"
          />

          <div className="flex flex-col text-left">
            <p className="text-base font-extrabold leading-5 tracking-wide flex items-center gap-1.5">
              <span className="text-black dark:text-white transition-colors duration-300">
                SIGMA
              </span>
              <span className="text-blue-600 dark:text-blue-400">
                IoT
              </span>
            </p>

            <span className="text-xs font-semibold leading-[15px] tracking-normal text-slate-600 dark:text-slate-400 transition-colors duration-300">
              RS Citra Husada
            </span>
          </div>
        </div>

      </header>

      <main className="relative z-10 shrink-0 w-full max-w-7xl mx-auto px-7 sm:px-10 md:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-8 lg:gap-12 items-center my-auto py-7 md:py-10">
        <div className="md:col-span-7 flex flex-col items-start justify-center text-left py-3 md:py-4 space-y-5 md:space-y-5">
          <span className="inline-block text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Sistem Informasi Monitoring
          </span>

          <h1 className="text-[clamp(1.375rem,5.8vw,2rem)] uppercase md:normal-case md:text-5xl font-extrabold text-black dark:text-white tracking-tight leading-tight transition-colors duration-300">
            Pemantauan Kondisi <br />
            <span className="text-blue-600 dark:text-blue-400">
              Ruang Server
            </span>
          </h1>

          <div className="h-0.5 w-12 md:h-1 md:w-16 bg-blue-600 dark:bg-blue-500 rounded-full" />

          <p className="hidden md:block md:text-base text-black dark:text-slate-200 font-medium sm:font-semibold max-w-xl leading-relaxed pt-1">
            Sistem ini membantu memantau kondisi ruang server rumah sakit secara langsung melalui berbagai sensor: suhu, kelembapan, deteksi asap, pintu, getaran, gerakan, dan kebocoran air.
          </p>
        </div>

        <div className="md:col-span-5 flex justify-center md:justify-end w-full">
          <div className="w-full max-w-[420px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 min-[360px]:p-5 sm:p-8 shadow-sm transition-colors duration-300 md:shadow-none">
            <div className="mb-4 text-left md:mb-6">
              <h2 className="text-xl md:text-2xl font-extrabold text-black dark:text-white tracking-tight mb-2 max-md:text-ui-title">
                MASUK
              </h2>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 max-md:text-ui-body">
                Silakan masukkan NIK Karyawan dan password Anda
              </p>
            </div>

            {lockoutSeconds > 0 && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs leading-relaxed flex items-center gap-2.5 mb-4 animate-pulse">
                <svg
                  className="w-4 h-4 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <div className="font-bold text-amber-700 dark:text-amber-300">
                    Akses Masuk Terkunci Sementara
                  </div>
                  <div>
                    Silakan tunggu{' '}
                    <span className="font-sans font-bold tabular-nums text-amber-800 dark:text-amber-200">
                      {formatTime(lockoutSeconds)}
                    </span>{' '}
                    sebelum mencoba kembali.
                  </div>
                </div>
              </div>
            )}

            {sessionNotice && (
              <div role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
                {sessionNotice}
              </div>
            )}
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 md:gap-5">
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
                  autoFocus={window.matchMedia('(min-width: 48rem)').matches}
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
                className="w-full mt-1 py-2.5 md:py-3 cursor-pointer"
              >
                {lockoutSeconds > 0
                  ? `Terkunci (${formatTime(lockoutSeconds)})`
                  : 'Masuk'}
              </Button>
            </form>
          </div>
        </div>
      </main>

      <Footer className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:text-left pt-4 text-slate-700 dark:text-slate-400 font-semibold" />
    </div>
  );
};

export default Login;
