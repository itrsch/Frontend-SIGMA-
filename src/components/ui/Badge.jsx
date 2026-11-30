
import { cn } from '../../utils/cn';

const normalizeStatusKey = (status) => {
  if (!status) return 'NORMAL';
  const str = String(status).toUpperCase().replace(/\s+/g, '_');
  
  if (str === 'IN_PROGRESS' || str === 'INPROGRESS' || str === 'OPEN' || str === 'PROSES') return 'IN_PROGRESS';
  if (str === 'PENDING' || str === 'WARNING' || str === 'HIGH' || str === 'PERINGATAN' || str === 'WASPADA') return 'WARNING';
  if (str === 'CRITICAL' || str === 'DANGER' || str === 'ERROR' || str === 'EMERGENCY' || str === 'KRITIS' || str === 'DARURAT' || str === 'BAHAYA') return 'CRITICAL';
  if (str === 'NORMAL' || str === 'RESOLVED' || str === 'SUCCESS' || str === 'OK' || str === 'SELESAI' || str === 'AMAN') return 'NORMAL';
  if (str === 'OFFLINE' || str === 'CLOSED' || str === 'DISCONNECTED' || str === 'TERPUTUS') return 'OFFLINE';
  if (str === 'MAINTENANCE') return 'MAINTENANCE';

  return 'NORMAL';
};

export const Badge = ({ children, status = 'NORMAL', showDot = false, className = '', title }) => {
  const styles = {
    NORMAL: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    WARNING: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    CRITICAL: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
    IN_PROGRESS: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    OFFLINE: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
    MAINTENANCE: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/20',
  };

  const key = normalizeStatusKey(status);
  const currentStyle = styles[key] || styles.NORMAL;

  return (
    <span
      title={title}
      className={cn(`inline-flex items-center justify-center min-w-[64px] px-2 py-0.5 rounded-md text-[10px] font-bold border whitespace-nowrap transition-all ${currentStyle}`, className)}
    >
      {showDot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current mr-1 flex-shrink-0" />
      )}
      <span className="truncate">{children || status}</span>
    </span>
  );
};
