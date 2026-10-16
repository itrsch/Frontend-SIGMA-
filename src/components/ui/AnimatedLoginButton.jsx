/**
 * @file AnimatedLoginButton.jsx
 * @description Tombol utama "Masuk ke Sistem" dengan efek Outline-to-Fill Animation (Left -> Right)
 */

import { useNavigate } from 'react-router-dom';

/**
 * AnimatedLoginButton
 * 
 * @param {Object} props
 * @param {string} [props.text="Masuk ke Sistem"] - Teks tombol
 * @param {string} [props.className=""] - Class Tailwind tambahan untuk kustomisasi posisi/margin
 * @param {boolean} [props.showArrow=true] - Menampilkan ikon panah indikator
 * @param {Function} [props.onClick] - Custom click handler (default: navigate ke /login)
 * @param {string} [props.size="md"] - Ukuran preset ("sm", "md", "lg", "xl")
 */
export const AnimatedLoginButton = ({
  text = 'Masuk ke Sistem',
  className = '',
  showArrow = true,
  onClick,
  size = 'md',
}) => {
  const navigate = useNavigate();

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    } else {
      navigate('/login');
    }
  };

  // Preset padding & font size untuk konsistensi di berbagai seksi
  const sizeClasses = {
    sm: 'px-4 py-2 text-xs gap-1.5',
    md: 'px-6 py-2.5 text-xs sm:text-sm gap-2.5',
    lg: 'px-8 py-3.5 text-xs sm:text-sm gap-2.5',
    xl: 'px-8 py-4 text-xs sm:text-sm gap-2.5',
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`
        relative inline-flex items-center justify-center font-semibold rounded-full overflow-hidden group
        bg-transparent border border-indigo-600 dark:border-indigo-500
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900
        active:scale-[0.98] transition-transform duration-150 motion-reduce:transform-none cursor-pointer
        ${sizeClasses[size] || sizeClasses.md}
        ${className}
      `}
      aria-label={text}
    >
      {/* Animated background layer: Berada di belakang (z-0), dimulai dari left-0 (w-0), mengisi ke kanan (w-full) saat hover */}
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 bg-indigo-600 dark:bg-indigo-500 transition-transform duration-200 ease-out motion-reduce:transition-none pointer-events-none z-0"
      />

      {/* Content layer: Berada di depan (z-10), warna teks & ikon bertransisi secara halus ke putih saat hover */}
      <span className="relative z-10 flex items-center justify-center gap-2 text-indigo-600 dark:text-indigo-400 group-hover:text-white group-focus-visible:text-white transition-colors duration-200 motion-reduce:transition-none">
        <span>{text}</span>
        {showArrow && (
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </span>
        )}
      </span>
    </button>
  );
};

export default AnimatedLoginButton;
