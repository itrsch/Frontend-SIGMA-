
import { Badge } from './Badge';
import { normalizeSeverity } from '../../utils/alarmState';

export const SensorCard = ({
  title,
  value,
  unit,
  status = 'NORMAL',
  threshold,
  lastUpdated,
  icon,
  className = '',
}) => {
  const isCritical = normalizeSeverity(status) === 'CRITICAL';
  const isMaintenance = status.toUpperCase() === 'MAINTENANCE';
  const valueLength = String(value ?? '').length;
  const valueFontSize =
    valueLength > 12
      ? 'text-ui-body sm:text-xs'
      : valueLength > 7
      ? 'text-xs sm:text-sm'
      : valueLength > 4
      ? 'text-sm sm:text-base'
      : 'text-base sm:text-lg';

  return (
    <div
      className={`p-2 min-[380px]:p-2.5 sm:p-3 max-lg:shadow-sm rounded-xl border transition-all flex flex-col justify-between min-w-0 overflow-hidden ${
        isCritical ? 'bg-red-50 border-red-300 dark:bg-red-950/35 dark:border-red-800' : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800'
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-1 mb-1.5 min-w-0">
        {icon ? (
          <div className={`size-6 sm:size-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
            isCritical ? 'border border-red-300 bg-red-100/60 text-red-600 dark:border-red-800 dark:bg-red-900/35 dark:text-red-300' : 'bg-indigo-500/10 text-indigo-600 lg:bg-blue-500/10 lg:text-blue-600 dark:text-blue-400'
          }`}>
            {icon}
          </div>
        ) : (
          <div />
        )}
        <Badge status={status} className="min-w-0 max-w-full text-[8px] leading-tight px-1 lg:shrink-0 lg:text-[9.5px] lg:px-1.5 lg:min-w-[56px]" title={status}>
          {isMaintenance ? 'Maintenance' : isCritical ? 'Kritis' : status.toLowerCase().replace(/^./, (letter) => letter.toUpperCase())}
        </Badge>
      </div>

      <div className="mb-1 min-w-0">
        <h3 className="text-[10.5px] sm:text-xs font-bold text-slate-800 dark:text-slate-200 break-words lg:truncate leading-tight max-lg:text-ui-body" title={title}>
          {title}
        </h3>
        {threshold && (
          <p className="text-[9.5px] sm:text-[10px] text-slate-400 dark:text-slate-500 truncate leading-none mt-0.5" title={`Batas Nilai Aman: ${threshold}`}>
            Batas Aman: <span className="font-sans tabular-nums text-slate-500 dark:text-slate-400">{threshold}</span>
          </p>
        )}
      </div>

      <div className="my-0.5 pb-0.5 min-w-0">
        <div className="flex items-baseline gap-0.5 lg:gap-1">
          <span className={`dashboard-sensor-value ${valueFontSize} font-extrabold tabular-nums text-slate-900 dark:text-slate-100 tracking-tight leading-tight break-words min-w-0 lg:truncate`}>
            {value}
          </span>
          {unit && (
            <span className="text-[9.5px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              {unit}
            </span>
          )}
        </div>
      </div>

      {lastUpdated && (
        <div className="mt-1.5 pt-1 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[8.5px] sm:text-[9px] text-slate-400 dark:text-slate-500">
          <span>Diperbarui</span>
          <span className="font-sans tabular-nums">{lastUpdated}</span>
        </div>
      )}
    </div>
  );
};
