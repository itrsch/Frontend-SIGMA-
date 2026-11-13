/**
 * @file SplashScreen.jsx
 * @description Preloader / Splash Screen modern dengan sekuens animasi berurutan:
 * 1. Liquid Glass Logo Reveal (WebGL2) berjalan tuntas terlebih dahulu
 * 2. Teks identitas muncul per huruf dari kiri ke kanan (Smooth Slide-Up + Fade & Blur)
 * 3. Efek interaktif Hover masuk & keluar (Glow Lift & Letter Spacing)
 * 4. Jeda penahanan 2 detik sebelum transisi mulus ke Landing Page
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import logoImg from '../../assets/images/media_1789701912967.png';
import firstBackground from '../../assets/images/depan-rs.png';
import { LiquidGlassLogoReveal } from '../ui/liquid-glass-logo-reveal';
import { SplitTextReveal } from '../ui/SplitTextReveal';
import { useTheme } from '../../hooks/useTheme';

/**
 * SplashScreen Component
 * 
 * @param {Object} props
 * @param {Function} [props.onFinish] - Callback saat animasi selesai dan splash screen ditutup
 */
export const SplashScreen = ({ onFinish }) => {
  const [fading, setFading] = useState(false);
  const [textStart, setTextStart] = useState(false);
  const textTriggered = useRef(false);
  const finishTriggered = useRef(false);

  // Trigger transisi penutupan (fade-out) splash screen
  const handleFinish = useCallback(() => {
    if (finishTriggered.current) return;
    finishTriggered.current = true;
    setFading(true);
  }, []);

  // Animasi logo selesai -> baru mulai animasi teks
  const handleLogoComplete = useCallback(() => {
    if (textTriggered.current) return;
    textTriggered.current = true;
    setTextStart(true);
  }, []);

  // Baca tema aktif agar tampilan kaca liquid serasi (light / dark)
  let activeTheme = 'light';
  try {
    const themeContext = useTheme();
    if (themeContext?.theme) {
      activeTheme = themeContext.theme;
    }
  } catch {
    activeTheme = typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light';
  }

  // Preload aset latar belakang dan fallback timer untuk animasi logo
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active = true;

    // Preload background gambar utama landing page di latar belakang
    const image = new Image();
    image.src = firstBackground;
    Promise.allSettled([image.decode ? image.decode() : Promise.resolve(), document.fonts?.ready]).catch(() => {});

    // Fallback timer jika WebGL2 tidak tersedia atau terjadi delay tak terduga pada logo
    const logoFallback = setTimeout(() => {
      if (active) handleLogoComplete();
    }, reduced ? 400 : 4200);

    return () => {
      active = false;
      clearTimeout(logoFallback);
    };
  }, [handleLogoComplete]);

  // Jeda penahanan (hold) setelah teks mulai muncul:
  // ~1250ms (durasi kemunculan seluruh huruf) + 2000ms (hold interaktif 2 detik) = 3250ms
  useEffect(() => {
    if (!textStart) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const holdTimer = setTimeout(() => {
      handleFinish();
    }, reduced ? 500 : 3250);

    return () => clearTimeout(holdTimer);
  }, [textStart, handleFinish]);

  // Eksekusi onFinish setelah transisi fade-out (450ms) selesai
  useEffect(() => {
    if (!fading) return;
    const timer = setTimeout(() => {
      onFinish?.();
    }, 450);
    return () => clearTimeout(timer);
  }, [fading, onFinish]);

  const isDark = activeTheme === 'dark';

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col justify-center items-center bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-opacity duration-[450ms] ease-in-out select-none px-4 cursor-default ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      onClick={handleFinish}
      role="region"
      aria-label="Splash Screen SIGMA IoT"
    >
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[28rem] h-[28rem] bg-blue-600/15 dark:bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col items-center text-center relative z-10 max-w-sm w-full">
        {/* Container Liquid Glass Logo Reveal (Animasi berjalan tuntas sebelum teks muncul) */}
        <div
          className={`relative w-64 h-64 sm:w-72 sm:h-72 -mb-5 sm:-mb-7 flex items-center justify-center transition-all duration-500 ease-in-out ${
            fading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
          }`}
          onClick={(e) => {
            // Hindari bubbling jika logo diklik untuk skip langsung
            e.stopPropagation();
            handleFinish();
          }}
        >
          <LiquidGlassLogoReveal
            logo={logoImg}
            look={isDark ? 'dark' : 'light'}
            transparent={true}
            originalColors={true}
            iconPlate={false}
            background={isDark ? '#020617' : '#ffffff'}
            plateColor={isDark ? '#020617' : '#ffffff'}
            loop={false}
            speed={1.0}
            tileSize={256}
            logoScale={0.75}
            finalScale={0.78}
            onComplete={handleLogoComplete}
            onClick={handleFinish}
            className="w-full h-full"
            label="Logo RS Citra Husada"
          />
        </div>

        {/* Teks Identitas Branding SIGMA (Animasi per huruf dari kiri ke kanan + Hover Glow Lift) */}
        <div
          className={`space-y-1 transition-all duration-500 ease-in-out transform ${
            fading
              ? 'opacity-0 -translate-y-2 scale-95 duration-400'
              : textStart
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-3 scale-95 pointer-events-none'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Judul: SIGMA IoT */}
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-wider flex items-center justify-center gap-1.5 cursor-pointer group transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.03] hover:tracking-wider hover:drop-shadow-[0_0_16px_rgba(37,99,235,0.65)] dark:hover:drop-shadow-[0_0_20px_rgba(96,165,250,0.75)]">
            <SplitTextReveal
              text="SIGMA"
              start={textStart}
              baseDelay={0}
              stagger={32}
              className="text-slate-900 dark:text-white"
              enableHover={false}
            />
            <SplitTextReveal
              text="IoT"
              start={textStart}
              baseDelay={180}
              stagger={32}
              className="text-blue-600 dark:text-blue-400"
              enableHover={false}
            />
          </h1>

          {/* Subtitle: Sistem Monitoring Ruang Server */}
          <div className="cursor-pointer transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.02] hover:tracking-wide hover:drop-shadow-[0_0_12px_rgba(37,99,235,0.5)]">
            <SplitTextReveal
              text="Sistem Monitoring Ruang Server"
              start={textStart}
              baseDelay={320}
              stagger={24}
              className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300"
              enableHover={false}
            />
          </div>

          {/* Instansi: RS Citra Husada Jember */}
          <div className="cursor-pointer transition-all duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.02] hover:tracking-wide hover:drop-shadow-[0_0_10px_rgba(37,99,235,0.45)]">
            <SplitTextReveal
              text="RS Citra Husada Jember"
              start={textStart}
              baseDelay={650}
              stagger={24}
              className="text-[11px] font-medium text-slate-400 dark:text-slate-500"
              enableHover={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
