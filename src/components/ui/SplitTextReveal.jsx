/**
 * @file SplitTextReveal.jsx
 * @description Komponen teks interaktif dengan animasi kemunculan per huruf (kiri ke kanan) serta interaksi hover Glow Lift & Letter Spacing
 */

import { useState } from 'react';

/**
 * SplitTextReveal Component
 * 
 * @param {Object} props
 * @param {string} props.text - Teks yang akan ditampilkan
 * @param {boolean} [props.start=true] - Pemicu dimulainya animasi per huruf
 * @param {number} [props.baseDelay=0] - Delay awal sebelum huruf pertama mulai muncul (ms)
 * @param {number} [props.stagger=30] - Jeda antar karakter berurutan (ms)
 * @param {string} [props.className=''] - Kelas Tailwind untuk wrapper container
 * @param {string} [props.letterClassName=''] - Kelas Tailwind untuk tiap huruf
 * @param {boolean} [props.enableHover=true] - Mengaktifkan interaksi hover Glow Lift & Letter Spacing
 */
export const SplitTextReveal = ({
  text,
  start = true,
  baseDelay = 0,
  stagger = 30,
  className = '',
  letterClassName = '',
  enableHover = true,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const characters = Array.from(text);

  return (
    <span
      className={`inline-flex flex-wrap items-center justify-center transition-all duration-300 ease-out select-none ${
        enableHover
          ? isHovered
            ? '-translate-y-0.5 scale-[1.03] tracking-wider drop-shadow-[0_0_14px_rgba(37,99,235,0.65)] dark:drop-shadow-[0_0_18px_rgba(96,165,250,0.75)] cursor-pointer'
            : 'translate-y-0 scale-100 tracking-normal cursor-pointer'
          : ''
      } ${className}`}
      onMouseEnter={() => enableHover && setIsHovered(true)}
      onMouseLeave={() => enableHover && setIsHovered(false)}
      aria-label={text}
    >
      {characters.map((char, index) => {
        const isSpace = char === ' ';
        const delay = baseDelay + index * stagger;

        return (
          <span
            key={index}
            aria-hidden="true"
            className={`inline-block transition-all duration-500 ease-out transform ${
              start
                ? 'opacity-100 translate-y-0 blur-0'
                : 'opacity-0 translate-y-3 blur-[5px] pointer-events-none'
            } ${letterClassName}`}
            style={{
              transitionDelay: start ? `${delay}ms` : '0ms',
            }}
          >
            {isSpace ? '\u00A0' : char}
          </span>
        );
      })}
    </span>
  );
};

export default SplitTextReveal;
