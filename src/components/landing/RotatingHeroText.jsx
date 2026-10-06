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
export const RotatingHeroText = ({ className = '' }) => {
  const [index, setIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Memeriksa preferensi reduced motion dari OS pengguna
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const currentFullText = DYNAMIC_SUPPORTING_TEXTS[index];

    if (prefersReducedMotion) {
      setDisplayedText(currentFullText);
      const timer = setTimeout(() => {
        setIndex((prev) => (prev + 1) % DYNAMIC_SUPPORTING_TEXTS.length);
      }, 2800);
      return () => clearTimeout(timer);
    }

    let charIndex = 0;
    setDisplayedText('');
    setIsExiting(false);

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
  }, [index]);

  return (
    <div
      className={`relative min-h-[44px] sm:min-h-[36px] flex items-center justify-center overflow-hidden max-w-xl mx-auto px-2 ${className}`}
      aria-live="polite"
    >
      <p
        className={`text-xs sm:text-sm md:text-base text-indigo-600 dark:text-indigo-400 font-extrabold leading-relaxed text-center transform transition-all duration-300 ${
          isExiting ? 'opacity-0 -translate-x-8' : 'opacity-100 translate-x-0'
        }`}
      >
        <span>{displayedText}</span>
        {/* Subtle typing cursor indicator */}
        {displayedText.length < DYNAMIC_SUPPORTING_TEXTS[index].length && !isExiting && (
          <span className="inline-block w-[2px] h-4 bg-indigo-600 dark:bg-indigo-400 ml-1 animate-pulse align-middle" />
        )}
      </p>
    </div>
  );
};

export default RotatingHeroText;
