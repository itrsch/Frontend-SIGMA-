/**
 * @file TextRoll.jsx
 * @description Komponen Animasi Teks Rolling 3D (TextRoll) berbasis Motion React.
 * Sistem Monitoring Ruang Server RS Citra Husada.
 */

import { motion } from 'motion/react';

const defaultVariants = {
  enter: {
    initial: { rotateX: 0 },
    animate: { rotateX: 90 },
  },
  exit: {
    initial: { rotateX: 90 },
    animate: { rotateX: 0 },
  },
};

/**
 * Komponen Animasi 3D TextRoll.
 * 
 * @param {Object} props
 * @param {string} props.children - Teks yang akan dianimasikan
 * @param {number} [props.duration=0.5] - Durasi animasi per karakter
 * @param {Function} [props.getEnterDelay] - Fungsi penentu delay huruf masuk
 * @param {Function} [props.getExitDelay] - Fungsi penentu delay huruf keluar
 * @param {string} [props.className] - Class Tailwind tambahan
 * @param {Object} [props.transition] - Konfigurasi transisi Motion
 * @param {Object} [props.variants] - Custom variants animasi
 * @param {Function} [props.onAnimationComplete] - Callback saat animasi selesai
 */
export function TextRoll({
  children,
  duration = 0.5,
  getEnterDelay = (i) => i * 0.04,
  getExitDelay = (i) => i * 0.04 + 0.2,
  className = '',
  transition = { ease: 'easeInOut' },
  variants,
  onAnimationComplete,
}) {
  if (typeof children !== 'string') {
    return <span className={className}>{children}</span>;
  }

  const letters = children.split('');

  return (
    <span className={`inline-block ${className}`}>
      {letters.map((letter, i) => (
        <span
          aria-hidden="true"
          className="perspective-[1000px] transform-3d relative inline-block w-auto"
          key={i}
        >
          <motion.span
            animate={variants?.enter?.animate ?? defaultVariants.enter.animate}
            className="backface-hidden absolute inline-block origin-[50%_25%]"
            initial={variants?.enter?.initial ?? defaultVariants.enter.initial}
            transition={{ ...transition, delay: getEnterDelay(i), duration }}
          >
            {letter === ' ' ? '\u00A0' : letter}
          </motion.span>
          <motion.span
            animate={variants?.exit?.animate ?? defaultVariants.exit.animate}
            className="backface-hidden absolute inline-block origin-[50%_100%]"
            initial={variants?.exit?.initial ?? defaultVariants.exit.initial}
            onAnimationComplete={
              letters.length === i + 1 ? onAnimationComplete : undefined
            }
            transition={{ ...transition, delay: getExitDelay(i), duration }}
          >
            {letter === ' ' ? '\u00A0' : letter}
          </motion.span>
          <span className="invisible">{letter === ' ' ? '\u00A0' : letter}</span>
        </span>
      ))}
      <span className="sr-only">{children}</span>
    </span>
  );
}

export default TextRoll;
