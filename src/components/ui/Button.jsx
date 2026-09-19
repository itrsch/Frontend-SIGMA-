/**
 * @file Button.jsx
 * @description Komponen UI Kit Button Reusable
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Mendukung varian ('primary', 'secondary', 'danger'), state loading (spinner), dan state disabled.
 */

/**
 * Komponen Reusable Button.
 * 
 * @param {Object} props - React props
 * @param {React.ReactNode} props.children - Teks atau ikon dalam tombol
 * @param {('button'|'submit'|'reset')} [props.type='button'] - Tipe elemen tombol
 * @param {('primary'|'secondary'|'danger')} [props.variant='primary'] - Varian gaya warna
 * @param {boolean} [props.isLoading=false] - Indikator pemrosesan (spinner)
 * @param {boolean} [props.disabled=false] - State nonaktifkan tombol
 * @param {string} [props.className=''] - Custom Tailwind CSS classes
 * @param {Function} [props.onClick] - Event handler saat tombol diklik
 */
export const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  isLoading = false,
  disabled = false,
  className = '',
  onClick,
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center justify-center px-4 py-2.5 rounded-lg font-semibold text-xs transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none disabled:transform-none';

  const variants = {
    primary:
      'bg-slate-800 hover:bg-slate-900 active:bg-slate-950 text-white shadow-md border border-slate-700/60 focus:ring-slate-500',
    danger:
      'bg-rose-700 hover:bg-rose-800 active:bg-rose-900 text-white shadow-sm focus:ring-rose-500',
    secondary:
      'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 focus:ring-slate-400',
  };

  return (
    <button
      type={type}
      className={`${baseClasses} ${variants[variant] || variants.primary} ${className}`}
      disabled={disabled || isLoading}
      onClick={onClick}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          <span>Memproses...</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
};
