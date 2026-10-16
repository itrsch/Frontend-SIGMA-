/**
 * @file RotatingHeroText.jsx
 * @description Dynamic rotating supporting text dengan typing effect & smooth horizontal slide transition
 */

import { useState, useEffect } from 'react';

/**
 * 5 Kalimat Dynamic Supporting Text sesuai kebutuhan
 */
const DYNAMIC_SUPPORTING_TEXTS = [
  'Pemantauan kondisi ruang server secara real-time',
  'Pemantauan sensor secara terintegrasi',
  'Informasi kondisi dan alarm secara terpusat',
  'Pencatatan data monitoring secara terstruktur',
  'Riwayat kondisi ruang server yang terdokumentasi',
];

/**
 * RotatingHeroText Component
 * 
 * @param {Object} props
 * @param {string} [props.className=""] - Class Tailwind tambahan untuk kontainer
 */
export const RotatingHeroText = ({ className = '', align = 'center', active = true }) => {
  const [index, setIndex] = useState(0);
  const [prefersReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [displayedText, setDisplayedText] = useState('');
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!active) return;
    // Memeriksa preferensi reduced motion dari OS pengguna
    const currentFullText = DYNAMIC_SUPPORTING_TEXTS[index];

    if (prefersReducedMotion) {
      const timer = setTimeout(() => {
        setIndex((prev) => (prev + 1) % DYNAMIC_SUPPORTING_TEXTS.length);
      }, 2800);
      return () => clearTimeout(timer);
    }

    let charIndex = 0;

    let holdTimeout;
    let exitTimeout;

    // Typing effect per huruf dari kiri ke kanan (kecepatan 30ms per karakter)
    const typingInterval = setInterval(() => {
      charIndex++;
      setDisplayedText(currentFullText.slice(0, charIndex));

      if (charIndex >= currentFullText.length) {
        clearInterval(typingInterval);

        // Setelah kalimat lengkap diketik, tahan selama ~1.5 detik agar nyaman dibaca
        holdTimeout = setTimeout(() => {
          // Slide out horizontal ke kiri & fade out
          setIsExiting(true);

          // Pindah ke kalimat berikutnya setelah animasi keluar selesai (300ms)
          exitTimeout = setTimeout(() => {
            setDisplayedText('');
            setIsExiting(false);
            setIndex((prev) => (prev + 1) % DYNAMIC_SUPPORTING_TEXTS.length);
          }, 300);
        }, 1500);
      }
    }, 30);

    return () => {
      clearInterval(typingInterval);
      if (holdTimeout) clearTimeout(holdTimeout);
      if (exitTimeout) clearTimeout(exitTimeout);
    };
  }, [index, active, prefersReducedMotion]);

  const isLeft = align === 'left';

  return (
    <div
      className={`relative min-h-[44px] sm:min-h-[36px] grid items-center ${
        isLeft ? 'w-full' : 'max-w-xl mx-auto px-2'
      } overflow-hidden ${className}`}
      aria-live="polite"
    >
      {/* Reserve the full text height before typing begins, including wrapping. */}
      {DYNAMIC_SUPPORTING_TEXTS.map((text) => (
        <span
          key={text}
          aria-hidden="true"
          className={`invisible col-start-1 row-start-1 text-xs sm:text-sm md:text-base font-extrabold leading-relaxed ${isLeft ? 'text-left' : 'text-center'}`}
        >
          {text}<span className="inline-block w-[2px] h-4 ml-1 align-middle" />
        </span>
      ))}
      <p
        className={`col-start-1 row-start-1 text-xs sm:text-sm md:text-base text-indigo-600 dark:text-indigo-400 font-extrabold leading-relaxed ${
          isLeft ? 'text-left' : 'text-center'
        } transform transition-all duration-300 ${
          isExiting ? 'opacity-0 -translate-x-8' : 'opacity-100 translate-x-0'
        }`}
      >
        <span>{prefersReducedMotion ? DYNAMIC_SUPPORTING_TEXTS[index] : displayedText}</span>
        {/* Subtle typing cursor indicator */}
        {!prefersReducedMotion && displayedText.length < DYNAMIC_SUPPORTING_TEXTS[index].length && !isExiting && (
          <span className="inline-block w-[2px] h-4 bg-indigo-600 dark:bg-indigo-400 ml-1 animate-pulse align-middle" />
        )}
      </p>
    </div>
  );
};

export default RotatingHeroText;
