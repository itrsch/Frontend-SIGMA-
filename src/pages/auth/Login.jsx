/**
 * @file Login.jsx
 * @description Halaman Autentikasi Pengguna (Login Page)
 */

import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { Button } from '../../components/ui/Button';
import { FormField } from '../../components/ui/FormField';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { BackgroundSlider } from '../../components/auth/BackgroundSlider';
import { ApiError } from '../../services/api/apiClient';
import { showErrorToast, showSuccessToast } from '../../utils/toast';
import { Footer } from '../../components/layout/Footer';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import logoImg from '../../assets/images/media_1789701912967.png';

/**
 * Helper pengubah format detik menjadi string Menit:Detik (MM:SS)
 * @param {number} totalSeconds - Total sisa detik
 * @returns {string} String waktu terformat (contoh: "04:59")
 */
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

  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  // Alihkan pengguna jika sudah terautentikasi
  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Effect hitung mundur live untuk HTTP 429 Rate Limiting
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

  /**
   * Validasi client-side untuk input NIK Karyawan & Password.
   * @returns {boolean} True jika validasi sukses
   */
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

  /**
   * Handler submit form login NIK Karyawan & Password.
   * 
   * @param {React.FormEvent} e - Form event
   */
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
          // Ambil sisa detik terkunci dari response backend Go rate limiter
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

  if (loading) return <LoadingSpinner label="Memeriksa sesi pengguna..." />;

  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between py-6 md:py-8 overflow-hidden text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Full Screen Auto-Slideshow Background */}
      <BackgroundSlider />

      {/* Gradien halus dari sisi kiri ke kanan: memberi kontras maksimal bagi teks tanpa kotak kaku */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-full lg:w-3/5 bg-gradient-to-r from-white/95 via-white/80 to-transparent dark:from-slate-950/95 dark:via-slate-950/80 dark:to-transparent pointer-events-none transition-colors duration-300 z-0"
      />

      {/* 1. TOP HEADER */}
      <header className="relative z-20 shrink-0 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <img
            src={logoImg}
            alt="RS Citra Husada Logo"
            className="h-9 sm:h-11 w-auto object-contain drop-shadow-sm"
          />

          <div className="flex flex-col text-left">
            {/* SIGMA IoT */}
            <p className="text-base font-extrabold leading-5 tracking-wide flex items-center gap-1.5">
              <span className="text-black dark:text-white transition-colors duration-300">
                SIGMA
              </span>
              <span className="text-indigo-600 dark:text-indigo-400">
                IoT
              </span>
            </p>

            {/* RS Citra Husada */}
            <span className="text-xs font-semibold leading-[15px] tracking-normal text-slate-600 dark:text-slate-400 transition-colors duration-300">
              RS Citra Husada Jember
            </span>
          </div>
        </div>

        <ThemeToggle />
      </header>

      {/* 2. MAIN CONTENT GRID */}
      <main className="relative z-10 shrink-0 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 lg:gap-12 items-center my-auto py-8 md:py-10">
        <div className="md:col-span-7 flex flex-col items-start justify-center text-left py-3 md:py-4 space-y-4 sm:space-y-5">
          {/* Eyebrow / Kicker */}
          <span className="inline-block text-xs sm:text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Kenali Sistem Monitoring
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-black dark:text-white tracking-tight leading-tight transition-colors duration-300">
            Sistem Monitoring <br />
            <span className="text-indigo-600 dark:text-indigo-400">
              Ruang Server
            </span>
          </h1>

          {/* Accent Line */}
          <div className="w-16 h-1 bg-indigo-600 dark:bg-indigo-500 rounded-full" />

          <p className="text-xs sm:text-sm md:text-base text-black dark:text-slate-200 font-medium sm:font-semibold max-w-xl leading-relaxed pt-1">
            Sistem ini membantu memantau kondisi ruang server melalui sensor yang memeriksa suhu, kelembapan, asap, pintu, gerakan, getaran, dan kebocoran air.
          </p>
        </div>

        {/* Login form stays in document flow below the theme toggle header. */}
        <div className="md:col-span-5 flex justify-center md:justify-end w-full">
          <div className="w-full max-w-[420px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 shadow-md transition-colors duration-300">
            <div className="mb-6 text-left">
              <h2 className="text-2xl font-extrabold text-black dark:text-white tracking-tight mb-2">
                MASUK
              </h2>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Silakan masukkan NIK Karyawan Anda
              </p>
            </div>

            {/* Live Lockout Countdown Banner */}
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
                className="w-full mt-1 py-3"
              >
                {lockoutSeconds > 0
                  ? `Terkunci (${formatTime(lockoutSeconds)})`
                  : 'MASUK'}
              </Button>
            </form>
          </div>
        </div>
      </main>

      {/* 3. FOOTER COPYRIGHT */}
      <Footer className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:text-left pt-4 text-slate-700 dark:text-slate-400 font-semibold" />
    </div>
  );
};
