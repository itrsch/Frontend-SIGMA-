/**
 * @file SensorCard.jsx
 * @description Komponen UI Kit Sensor Card Generic Reusable (Ultra-Compact & Responsive)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Didesain ultra-kompak & seragam, tetap rapi saat sidebar dibuka maupun ditutup.
 */

import { Badge } from './Badge';

/**
 * Komponen Reusable Card Sensor Ultra-Kompak & Responsif.
 * 
 * @param {Object} props - React props
 * @param {string} props.title - Judul parameter sensor (contoh: "Suhu Ruangan 01")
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
  // Penyesuaian ukuran font dinamis berdasarkan panjang karakter teks nilai telemetri
  const valueLength = String(value ?? '').length;
  const valueFontSize =
    valueLength > 6
      ? 'text-xs sm:text-sm'
      : valueLength > 4
      ? 'text-sm sm:text-base'
      : 'text-base sm:text-lg';

  return (
    <div
      className={`p-2.5 sm:p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-w-0 overflow-hidden ${className}`}
    >
      {/* Top Header: Icon + Badge Status */}
      <div className="flex items-center justify-between gap-1 mb-1.5 min-w-0">
        {icon ? (
          <div className="w-6.5 h-6.5 sm:w-7 sm:h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
            {icon}
          </div>
        ) : (
          <div />
        )}
        <Badge status={status} className="flex-shrink-0 text-[9px] sm:text-[9.5px] px-1.5 py-0.5 min-w-[50px] sm:min-w-[56px]" />
      </div>

      {/* Middle Section: Title & Threshold */}
      <div className="mb-1 min-w-0">
        <h3 className="text-[10.5px] sm:text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-snug" title={title}>
          {title}
        </h3>
        {threshold && (
          <p className="text-[9.5px] sm:text-[10px] text-slate-400 dark:text-slate-500 truncate leading-none mt-0.5" title={`Ambang: ${threshold}`}>
            Ambang: <span className="font-mono text-slate-500 dark:text-slate-400">{threshold}</span>
          </p>
        )}
      </div>

      {/* Main Value & Unit (dengan padding bawah agar karakter descender seperti 'g', 'y' tidak terpotong) */}
      <div className="my-0.5 pb-0.5 min-w-0">
        <div className="flex items-baseline gap-1 truncate">
          <span className={`${valueFontSize} font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-tight truncate`}>
            {value}
          </span>
          {unit && (
            <span className="text-[9.5px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              {unit}
            </span>
          )}
        </div>
      </div>

      {/* Footer: Last Updated */}
      {lastUpdated && (
        <div className="mt-1.5 pt-1 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[8.5px] sm:text-[9px] text-slate-400 dark:text-slate-500">
          <span>Diperbarui</span>
          <span className="font-mono">{lastUpdated}</span>
        </div>
      )}
    </div>
  );
};
