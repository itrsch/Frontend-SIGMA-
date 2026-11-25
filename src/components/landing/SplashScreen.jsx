
import { useState, useEffect, useCallback, useRef } from 'react';
import logoImg from '../../assets/images/media_1789701912967.png';
import firstBackground from '../../assets/images/depan-rs.png';
import { LiquidGlassLogoReveal } from '../ui/liquid-glass-logo-reveal';
import { SplitTextReveal } from '../ui/SplitTextReveal';
import { useTheme } from '../../hooks/useTheme';

export const SplashScreen = ({ onFinish }) => {
  const [fading, setFading] = useState(false);
  const [textStart, setTextStart] = useState(false);
  const textTriggered = useRef(false);
  const finishTriggered = useRef(false);

  const handleFinish = useCallback(() => {
    if (finishTriggered.current) return;
    finishTriggered.current = true;
    setFading(true);
  }, []);

  const handleLogoComplete = useCallback(() => {
    if (textTriggered.current) return;
    textTriggered.current = true;
    setTextStart(true);
  }, []);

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

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active = true;

    const image = new Image();
    image.src = firstBackground;
    Promise.allSettled([image.decode ? image.decode() : Promise.resolve(), document.fonts?.ready]).catch(() => {});

    // Lanjutkan ke teks jika animasi WebGL tidak memberi sinyal selesai.
    const logoFallback = setTimeout(() => {
      if (active) handleLogoComplete();
    }, reduced ? 400 : 4200);

    return () => {
      active = false;
      clearTimeout(logoFallback);
    };
  }, [handleLogoComplete]);

  // Beri waktu membaca teks sebelum splash memudar.
  useEffect(() => {
    if (!textStart) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const holdTimer = setTimeout(() => {
      handleFinish();
    }, reduced ? 500 : 3250);

    return () => clearTimeout(holdTimer);
  }, [textStart, handleFinish]);

  // Lepas overlay setelah transisi pudar selesai agar perpindahan halaman tidak terputus.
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
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[28rem] h-[28rem] bg-blue-600/15 dark:bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col items-center text-center relative z-10 max-w-sm w-full">
        <div
          className={`relative w-64 h-64 sm:w-72 sm:h-72 -mb-5 sm:-mb-7 flex items-center justify-center transition-all duration-500 ease-in-out ${
            fading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
          }`}
          onClick={(e) => {
            // Cegah klik logo memicu penutupan splash dua kali.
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
