/**
 * @file SensorCard.jsx
 * @description Komponen UI Kit Sensor Card Generic Reusable (Ultra-Compact)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Didesain ultra-kompak untuk 6 sensor sejajar lurus horizontal (1 baris)
 * dengan badge status ringkas, title truncate, & layout presisi.
 */

import { Badge } from './Badge';

/**
 * Komponen Reusable Card Sensor Ultra-Kompak.
 * 
 * @param {Object} props - React props
 * @param {string} props.title - Judul parameter sensor (contoh: "1. Suhu (Temperature)")
 * @param {string|number} props.value - Nilai aktual sensor (contoh: "21.5")
 * @param {string} [props.unit] - Satuan sensor (contoh: "°C", "%", "ppm")
 * @param {('NORMAL'|'WARNING'|'CRITICAL'|'OFFLINE')} [props.status='NORMAL'] - Kode status sensor
 * @param {string} [props.threshold] - Batas ambang aman (contoh: "18 - 24 °C")
 * @param {string} [props.lastUpdated] - Waktu terakhir telemetry diterima
 * @param {React.ReactNode} [props.icon] - Ikon SVG sensor
 * @param {string} [props.className=''] - Custom Tailwind CSS classes
 */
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
  return (
    <div
      className={`p-3.5 sm:p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-w-0 ${className}`}
    >
      {/* Top Header: Icon + Badge Status */}
      <div className="flex items-center justify-between gap-1.5 mb-2.5">
        {icon ? (
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
            {icon}
          </div>
        ) : (
          <div />
        )}
        <Badge status={status} className="flex-shrink-0 text-[10px] sm:text-[11px] px-2 py-0.5" />
      </div>

      {/* Middle Section: Title & Threshold */}
      <div className="mb-2 min-w-0">
        <h3 className="text-xs xl:text-[13px] font-bold text-slate-800 dark:text-slate-200 truncate leading-snug" title={title}>
          {title}
        </h3>
        {threshold && (
          <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate leading-none mt-1" title={`Ambang: ${threshold}`}>
            Ambang: <span className="font-mono text-slate-500 dark:text-slate-400">{threshold}</span>
          </p>
        )}
      </div>

      {/* Main Value & Unit */}
      <div className="my-1">
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-xl xl:text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-none">
            {value}
          </span>
          {unit && (
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              {unit}
            </span>
          )}
        </div>
      </div>

      {/* Footer: Last Updated */}
      {lastUpdated && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500">
          <span>Diperbarui</span>
          <span className="font-mono">{lastUpdated}</span>
        </div>
      )}
    </div>
  );
};
