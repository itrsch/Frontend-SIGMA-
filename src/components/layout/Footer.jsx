/**
 * @file Footer.jsx
 * @description Komponen Footer Terpusat Reusable (Single Source of Truth)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Teks footer konsisten dengan format penamaan identik di seluruh aplikasi:
 * "© 2026 Tim 2 SIGMA IoT RS Citra Husada v1.0"
 */

/**
 * Komponen Reusable Footer Aplikasi.
 * 
 * @param {Object} props - React props
 * @param {string} [props.className=''] - Custom Tailwind CSS classes tambahan
 */
import { cn } from '../../lib/utils';

export const Footer = ({ className = '' }) => {
  return (
    <footer
      className={cn(
        'text-[9px] sm:text-[10px] font-semibold text-slate-600 dark:text-slate-400 text-center tracking-tighter leading-none select-none whitespace-nowrap',
        className
      )}
    >
      © 2026 Tim 2 SIGMA IoT RS Citra Husada v1.0
    </footer>
  );
};
