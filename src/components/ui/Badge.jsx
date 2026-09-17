/**
 * @file Badge.jsx
 * @description Komponen UI Kit Badge Indikator Status Sensor
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Mendukung status: 'NORMAL' (Emerald), 'WARNING' (Amber), 'CRITICAL' (Red), dan 'OFFLINE' (Slate).
 */

/**
 * Komponen Badge Indikator Status (Crisp Enterprise Tag).
 * 
 * @param {Object} props - React props
 * @param {React.ReactNode} [props.children] - Teks khusus dalam badge
 * @param {('NORMAL'|'WARNING'|'CRITICAL'|'OFFLINE')} [props.status='NORMAL'] - Kode status sensor
 * @param {string} [props.className=''] - Custom Tailwind CSS classes
 */
export const Badge = ({ children, status = 'NORMAL', className = '' }) => {
  const styles = {
    NORMAL: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    WARNING: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    CRITICAL: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    OFFLINE: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  };

  const currentStyle = styles[status] || styles.NORMAL;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${currentStyle} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 animate-pulse flex-shrink-0" />
      {children || status}
    </span>
  );
};
