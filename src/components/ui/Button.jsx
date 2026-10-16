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
    'inline-flex items-center justify-center whitespace-nowrap px-4 py-2.5 rounded-lg font-semibold text-xs transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none disabled:transform-none';

  const variants = {
    primary:
      'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white border border-indigo-600 shadow-sm shadow-indigo-600/30 focus:ring-indigo-500 dark:bg-indigo-600 dark:hover:bg-indigo-500 dark:text-white dark:border-indigo-600 dark:focus:ring-indigo-400',
    secondary:
      'bg-slate-200 hover:bg-slate-300 active:bg-slate-400 text-slate-800 border border-slate-300/80 focus:ring-slate-400 dark:bg-slate-800 dark:hover:bg-slate-700 dark:active:bg-slate-900 dark:text-slate-100 dark:border-slate-700/80 dark:focus:ring-slate-500',
    danger:
      'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white shadow-sm focus:ring-rose-500 dark:bg-rose-600 dark:hover:bg-rose-500 dark:text-white dark:focus:ring-rose-400',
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
          <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          <span>Memproses...</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
};
