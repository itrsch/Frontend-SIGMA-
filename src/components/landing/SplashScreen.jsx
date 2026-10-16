/**
 * @file SplashScreen.jsx
 * @description Preloader / Splash Screen minimalis dengan animasi horizontal beam (3x putaran) di bagian bawah sebelum Landing Page
 */

import { useState, useEffect } from 'react';
import logoImg from '../../assets/images/media_1789701912967.png';
import firstBackground from '../../assets/images/depan-rs.png';

/**
 * SplashScreen Component
 * 
 * @param {Object} props
 * @param {Function} [props.onFinish] 
 */
export const SplashScreen = ({ onFinish }) => {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active = true;
    let minimumTimer;
    let fallbackTimer;
    const image = new Image();
    image.src = firstBackground;
    const assetsReady = Promise.allSettled([image.decode(), document.fonts.ready]);
    const minimumDuration = new Promise(resolve => {
      minimumTimer = setTimeout(resolve, reduced ? 300 : 3300);
    });
    const boundedAssets = Promise.race([
      assetsReady,
      new Promise(resolve => { fallbackTimer = setTimeout(resolve, 8000); }),
    ]);
    Promise.all([minimumDuration, boundedAssets]).then(() => {
      if (active) setFading(true);
    });
    return () => {
      active = false;
      clearTimeout(minimumTimer);
      clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    if (!fading) return;
    const timer = setTimeout(onFinish, 400);
    return () => clearTimeout(timer);
  }, [fading, onFinish]);

  return (
    <>
      <style>{`
        @keyframes beamSweep {
          0% {
            left: 0%;
            transform: translateX(-100%);
          }
          100% {
            left: 100%;
            transform: translateX(0%);
          }
        }

        @keyframes logoFadeScale {
          0% {
            opacity: 0;
            transform: scale(0.92);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .splash-beam-anim {
          animation: beamSweep 1100ms cubic-bezier(0.4, 0, 0.2, 1) 3 forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .splash-beam-anim {
            animation: none !important;
          }
        }
      `}</style>

      <div
        className={`fixed inset-0 z-[100] flex flex-col justify-center items-center bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-opacity duration-[400ms] ease-in-out select-none px-4 ${
          fading ? 'opacity-0' : 'opacity-100'
        }`}
      >

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/10 dark:bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col items-center text-center space-y-4 relative z-10 max-w-sm w-full">
          <img
            src={logoImg}
            alt="Logo RS Citra Husada"
            className="h-16 sm:h-20 w-auto object-contain"
            style={{ animation: 'logoFadeScale 500ms ease-out forwards' }}
          />

          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-wider flex items-center justify-center gap-1.5">
              <span className="text-slate-900 dark:text-white">SIGMA</span>
              <span className="text-indigo-600 dark:text-indigo-400">IoT</span>
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
              Sistem Monitoring Ruang Server
            </p>
            <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              RS Citra Husada Jember
            </p>
          </div>

          <div className="pt-3 w-full flex justify-center">
            <div className="relative overflow-hidden w-64 sm:w-80 h-2 sm:h-2.5 bg-slate-200 dark:bg-slate-800/80 rounded-full shadow-inner">
              <div
                className="absolute top-0 bottom-0 w-1/3 bg-indigo-600 dark:bg-indigo-500 rounded-full splash-beam-anim"
                
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SplashScreen;
