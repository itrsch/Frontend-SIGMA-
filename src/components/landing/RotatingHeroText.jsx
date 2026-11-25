
import { useState, useEffect } from 'react';

const DYNAMIC_SUPPORTING_TEXTS = [
  'Pemantauan kondisi ruang server secara real-time',
  'Pemantauan sensor secara terintegrasi',
  'Informasi kondisi dan alarm secara terpusat',
  'Pencatatan data monitoring secara terstruktur',
  'Riwayat kondisi ruang server yang terdokumentasi',
];

export const RotatingHeroText = ({ className = '', align = 'center', active = true }) => {
  const [index, setIndex] = useState(0);
  const [prefersReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [displayedText, setDisplayedText] = useState('');
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (!active) return;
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

    const typingInterval = setInterval(() => {
      charIndex++;
      setDisplayedText(currentFullText.slice(0, charIndex));

      if (charIndex >= currentFullText.length) {
        clearInterval(typingInterval);

        // Beri waktu membaca kalimat sebelum beralih ke kalimat berikutnya.
        holdTimeout = setTimeout(() => {
          setIsExiting(true);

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
      {/* Sisakan tinggi teks lengkap agar tata letak tidak bergeser saat huruf muncul. */}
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
        className={`col-start-1 row-start-1 text-xs sm:text-sm md:text-base text-blue-600 dark:text-blue-400 font-extrabold leading-relaxed ${
          isLeft ? 'text-left' : 'text-center'
        } transform transition-all duration-300 ${
          isExiting ? 'opacity-0 -translate-x-8' : 'opacity-100 translate-x-0'
        }`}
      >
        <span>{prefersReducedMotion ? DYNAMIC_SUPPORTING_TEXTS[index] : displayedText}</span>
        {!prefersReducedMotion && displayedText.length < DYNAMIC_SUPPORTING_TEXTS[index].length && !isExiting && (
          <span className="inline-block w-[2px] h-4 bg-blue-600 dark:bg-blue-400 ml-1 animate-pulse align-middle" />
        )}
      </p>
    </div>
  );
};

export default RotatingHeroText;
