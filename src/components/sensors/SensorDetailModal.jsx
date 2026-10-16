/**
 * @file SensorDetailModal.jsx
 * @description Modal Pop-up Informasi Detail & Telemetri Sensor IoT
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 */

import { useEffect } from 'react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const SensorDetailModal = ({
  isOpen,
  onClose,
  sensor,
  onEdit,
  getSensorSvgIcon,
}) => {
  // Tutup modal jika tombol ESC ditekan
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !sensor) return null;

  const nameLower = (sensor.sensor_name || '').toLowerCase();
  const isBoolean =
    sensor.unit === 'Boolean' ||
    sensor.unit === 'boolean' ||
    sensor.unit === '' ||
    nameLower.includes('asap') ||
    nameLower.includes('pintu') ||
    nameLower.includes('getaran') ||
    nameLower.includes('bocor') ||
    nameLower.includes('air') ||
    nameLower.includes('gerak');

  let displayVal = '';
  let displayStatus = sensor.display_status || sensor.status || 'Normal';

  if (isBoolean) {
    const valNum = Number(sensor.current_value);
    if (nameLower.includes('pintu')) {
      displayVal = valNum === 1 || sensor.current_value === 'Terbuka' ? 'Terbuka' : 'Tertutup';
      displayStatus = displayVal === 'Terbuka' ? 'Warning' : 'Aman';
    } else if (nameLower.includes('asap')) {
      displayVal = valNum === 1 || sensor.current_value === 'Terdeteksi' ? 'Terdeteksi Asap' : 'Tidak Terdeteksi';
      displayStatus = displayVal === 'Terdeteksi Asap' ? 'Emergency' : 'Aman';
    } else if (nameLower.includes('getaran')) {
      displayVal = valNum === 1 || sensor.current_value === 'Terdeteksi' ? 'Terdeteksi' : 'Normal';
      displayStatus = displayVal === 'Terdeteksi' ? 'Warning' : 'Normal';
    } else if (nameLower.includes('bocor') || nameLower.includes('air')) {
      displayVal = valNum === 1 || sensor.current_value === 'Bocor' ? 'Terdeteksi Air' : 'Kering';
      displayStatus = displayVal === 'Terdeteksi Air' ? 'Critical' : 'Aman';
    } else if (nameLower.includes('gerak')) {
      displayVal = valNum === 1 || sensor.current_value === 'Ada Gerakan' ? 'Ada Gerakan' : 'Tidak Ada';
      displayStatus = displayVal === 'Ada Gerakan' ? 'Warning' : 'Aman';
    } else {
      displayVal = valNum === 1 ? 'Aktif' : 'Normal';
    }
  } else {
    const isValString =
      typeof sensor.current_value === 'string' &&
      sensor.current_value.includes(sensor.unit || '');
    displayVal = isValString
      ? sensor.current_value
      : `${sensor.current_value} ${sensor.unit || (nameLower.includes('suhu') ? '°C' : '%RH')}`;
  }

  // Riwayat telemetri singkat simulasi
  const recentLogs = [
    { time: 'Baru saja', value: displayVal, status: displayStatus },
    { time: '5 menit lalu', value: displayVal, status: 'NORMAL' },
    { time: '10 menit lalu', value: displayVal, status: 'NORMAL' },
    { time: '15 menit lalu', value: displayVal, status: 'NORMAL' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              {getSensorSvgIcon ? getSensorSvgIcon(sensor.sensor_name) : null}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {sensor.sensor_name}
                </h3>
                <Badge status={sensor.status || 'NORMAL'} className="text-[10px] px-2 py-0.5">
                  {sensor.status || 'NORMAL'}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                {sensor.sensor_code} • {sensor.location || 'Server Room 1'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
            aria-label="Tutup modal"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          {/* Card Telemetri Utama */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
            <div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">
                Nilai Telemetri Live
              </span>
              <span className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {displayVal}
              </span>
            </div>

            <div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">
                Kondisi Sensor
              </span>
              <Badge status={sensor.status || 'NORMAL'} className="text-xs px-2.5 py-1">
                {displayStatus}
              </Badge>
            </div>

            <div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">
                Pembaruan Terakhir
              </span>
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {sensor.last_updated || 'Baru saja'}
              </span>
            </div>
          </div>

          {/* Ambang Batas (Threshold Rules) */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              Aturan Ambang Batas (Operational Thresholds)
            </h4>
            <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
              {sensor.threshold_info && sensor.threshold_info.length > 0 ? (
                sensor.threshold_info.map((t, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/60 last:border-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          t.color === 'emerald'
                            ? 'bg-emerald-500'
                            : t.color === 'amber'
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                      />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {t.label}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 capitalize">
                      Tingkat {t.color === 'emerald' ? 'Aman' : t.color === 'amber' ? 'Peringatan' : 'Bahaya'}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 italic">Standar backend aktif.</p>
              )}
            </div>
          </div>

          {/* Informasi Teknis Perangkat IoT */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              Spesifikasi Perangkat & Konektivitas
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span className="text-[10px] text-slate-400 block">Protokol</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">MQTT v3.1.1</span>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span className="text-[10px] text-slate-400 block">Hardware Node</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">ESP32 IoT</span>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span className="text-[10px] text-slate-400 block">Interval Telemetri</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">5 Detik</span>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span className="text-[10px] text-slate-400 block">Sinyal Gateway</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 block">-62 dBm (Stabil)</span>
              </div>
            </div>
          </div>

          {/* Mini Riwayat Telemetri Terakhir */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              Log Telemetri Terakhir
            </h4>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-[10px] uppercase text-slate-500 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2 px-3">Waktu</th>
                    <th className="py-2 px-3">Nilai Bacaan</th>
                    <th className="py-2 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentLogs.map((log, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="py-2 px-3 text-slate-500 font-mono text-[11px]">{log.time}</td>
                      <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">{log.value}</td>
                      <td className="py-2 px-3 text-right">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
          <Button variant="secondary" onClick={onClose} className="text-xs">
            Tutup
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              if (onEdit) onEdit(sensor);
            }}
            className="text-xs inline-flex items-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            <span>Ubah Konfigurasi</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
