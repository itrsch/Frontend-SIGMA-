/**
 * @file Badge.jsx
 * @description Komponen Standar Badge Indikator Status Terpusat
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Menyediakan ukuran border, font, padding, dan min-width seragam
 * untuk seluruh indikator status di website (tanpa titik berkedip / clean enterprise look):
 * - 'NORMAL' / 'RESOLVED' (Emerald)
 * - 'WARNING' / 'PENDING' / 'HIGH' (Amber)
 * - 'CRITICAL' / 'DANGER' (Red)
 * - 'IN_PROGRESS' / 'OPEN' (Blue)
 * - 'OFFLINE' / 'CLOSED' (Slate)
 */

/**
 * Normalisasi kode status ke key style yang valid
 */
const normalizeStatusKey = (status) => {
  if (!status) return 'NORMAL';
  const str = String(status).toUpperCase().replace(/\s+/g, '_');
  
  if (str === 'IN_PROGRESS' || str === 'INPROGRESS' || str === 'OPEN' || str === 'PROSES') return 'IN_PROGRESS';
  if (str === 'PENDING' || str === 'WARNING' || str === 'HIGH' || str === 'PERINGATAN' || str === 'WASPADA') return 'WARNING';
  if (str === 'CRITICAL' || str === 'DANGER' || str === 'ERROR' || str === 'EMERGENCY' || str === 'KRITIS' || str === 'DARURAT' || str === 'BAHAYA') return 'CRITICAL';
  if (str === 'NORMAL' || str === 'RESOLVED' || str === 'SUCCESS' || str === 'OK' || str === 'SELESAI' || str === 'AMAN') return 'NORMAL';
  if (str === 'OFFLINE' || str === 'CLOSED' || str === 'DISCONNECTED' || str === 'TERPUTUS') return 'OFFLINE';

  return 'NORMAL';
};

/**
 * Komponen Badge Indikator Status Seragam.
 * 
 * @param {Object} props - React props
 * @param {React.ReactNode} [props.children] - Teks khusus dalam badge
 * @param {string} [props.status='NORMAL'] - Kode status sensor / tiket / alarm
 * @param {boolean} [props.showDot=false] - Indikator titik (default: false)
 * @param {string} [props.className=''] - Custom Tailwind CSS classes tambahan
 */
export const Badge = ({ children, status = 'NORMAL', showDot = false, className = '' }) => {
  const styles = {
    NORMAL: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    WARNING: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    CRITICAL: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    IN_PROGRESS: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    OFFLINE: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  };

  const key = normalizeStatusKey(status);
  const currentStyle = styles[key] || styles.NORMAL;

  return (
    <span
      className={`inline-flex items-center justify-center min-w-[64px] px-2 py-0.5 rounded-md text-[10px] font-bold border whitespace-nowrap transition-all ${currentStyle} ${className}`}
    >
      {showDot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current mr-1 flex-shrink-0" />
      )}
      <span className="truncate">{children || status}</span>
    </span>
  );
};
