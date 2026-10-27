/**
 * @file SensorCard.jsx
 * @description Komponen Kartu Sensor Serbaguna (Sensor Card)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * PANDUAN PEMELIHARAAN:
 * Kartu ini menampilkan kondisi satu sensor: nama sensor, angka/status bacaan,
 * batas aman yang diperbolehkan, serta waktu pembaruan terakhir.
 * Ukuran teks bacaan akan mengecil secara otomatis jika angkanya panjang,
 * sehingga tampilannya selalu rapi di layar monitor maupun ponsel.
 */

import { Badge } from './Badge';

/**
 * Komponen Kartu Sensor
 * 
 * @param {Object} props
 * @param {string} props.title - Nama sensor (contoh: "Suhu Ruang Server")
 * @param {string|number} props.value - Nilai atau bacaan sensor saat ini (contoh: "21.5" atau "Pintu Tertutup")
 * @param {string} [props.unit] - Satuan sensor (contoh: "°C", "%", dll.)
 * @param {('NORMAL'|'WARNING'|'CRITICAL'|'OFFLINE')} [props.status='NORMAL'] - Status kondisi sensor
 * @param {string} [props.threshold] - Batas nilai yang dianggap aman (contoh: "0 - 26 °C")
 * @param {string} [props.lastUpdated] - Waktu saat data sensor terakhir diterima
 * @param {React.ReactNode} [props.icon] - Ikon penanda jenis sensor (misal: termometer untuk suhu)
 * @param {string} [props.className=''] - Tambahan kelas CSS jika diperlukan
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
  // Atur ukuran tulisan secara otomatis agar angka atau kata panjang tidak keluar garis kartu
  const valueLength = String(value ?? '').length;
  const valueFontSize =
    valueLength > 12
      ? 'text-[11px] sm:text-xs'
      : valueLength > 7
      ? 'text-xs sm:text-sm'
      : valueLength > 4
      ? 'text-sm sm:text-base'
      : 'text-base sm:text-lg';

  return (
    <div
      className={`p-2.5 sm:p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-w-0 overflow-hidden ${className}`}
    >
      {/* Bagian Atas: Ikon Sensor & Label Status (Normal / Waspada / Bahaya / Terputus) */}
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

      {/* Bagian Tengah: Nama Sensor & Batas Aman */}
      <div className="mb-1 min-w-0">
        <h3 className="text-[10.5px] sm:text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-snug" title={title}>
          {title}
        </h3>
        {threshold && (
          <p className="text-[9.5px] sm:text-[10px] text-slate-400 dark:text-slate-500 truncate leading-none mt-0.5" title={`Batas Nilai Aman: ${threshold}`}>
            Batas Aman: <span className="font-mono text-slate-500 dark:text-slate-400">{threshold}</span>
          </p>
        )}
      </div>

      {/* Bagian Nilai: Menampilkan angka bacaan atau teks kondisi */}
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

      {/* Bagian Kaki: Waktu pembaruan terakhir data */}
      {lastUpdated && (
        <div className="mt-1.5 pt-1 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[8.5px] sm:text-[9px] text-slate-400 dark:text-slate-500">
          <span>Diperbarui</span>
          <span className="font-mono">{lastUpdated}</span>
        </div>
      )}
    </div>
  );
};
