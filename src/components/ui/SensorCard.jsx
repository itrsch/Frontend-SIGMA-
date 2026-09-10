/**
 * @file SensorCard.jsx
 * @description Komponen UI Kit Sensor Card Generic Reusable
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Digunakan untuk menampilkan telemetri 6 parameter utama sensor ruang server
 * (Suhu, Kelembapan, Smoke/Asap, Pintu, Getaran, Kebocoran Air).
 */

import { Badge } from './Badge';

/**
 * Komponen Reusable Card Sensor.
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
      className={`p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${className}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              {icon}
            </div>
          )}
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {title}
            </h3>
            {threshold && (
              <span className="text-xs text-slate-400 dark:text-slate-500">
                Ambang: {threshold}
              </span>
            )}
          </div>
        </div>
        <Badge status={status}>{status}</Badge>
      </div>

      <div className="my-2">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            {value}
          </span>
          {unit && (
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {unit}
            </span>
          )}
        </div>
      </div>

      {lastUpdated && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
          <span>Diperbarui</span>
          <span className="font-mono">{lastUpdated}</span>
        </div>
      )}
    </div>
  );
};
