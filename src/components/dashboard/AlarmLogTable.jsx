/**
 * @file AlarmLogTable.jsx
 * @description Panel Tabel Alarm Log Terakhir (Ringkasan Pemantauan Dashboard)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';

/**
 * Data simulasi alarm log
 */
const initialAlarmLogs = [
  {
    id: 'ALM-1012',
    timestamp: '15 Sep 2026 23:15:04',
    sensor: 'SUHU-01 (Rak Server Utama)',
    severity: 'WARNING',
    message: 'Suhu ruangan mencapai 24.5 °C (Melebihi ambang batas 24.0 °C)',
  },
  {
    id: 'ALM-1011',
    timestamp: '15 Sep 2026 21:40:12',
    sensor: 'RH-02 (Cold Aisle Zona B)',
    severity: 'NORMAL',
    message: 'Kelembapan relatif kembali stabil pada 48.2%',
  },
  {
    id: 'ALM-1010',
    timestamp: '15 Sep 2026 19:22:50',
    sensor: 'DOOR-01 (Pintu Utama Server)',
    severity: 'WARNING',
    message: 'Pintu utama ruang server terbuka melebihi 60 detik',
  },
  {
    id: 'ALM-1009',
    timestamp: '15 Sep 2026 16:05:18',
    sensor: 'WATER-01 (Raised Floor Under-AC)',
    severity: 'NORMAL',
    message: 'Pemeriksaan otomatis detektor air: Kondisi Kering (Bebas Genangan)',
  },
  {
    id: 'ALM-1008',
    timestamp: '15 Sep 2026 14:10:00',
    sensor: 'SMOKE-01 (Detektor Asap Optik Atap)',
    severity: 'NORMAL',
    message: 'Pengujian berkala detektor asap optik: Normal (0 PPM)',
  },
  {
    id: 'ALM-1007',
    timestamp: '15 Sep 2026 11:30:22',
    sensor: 'VIB-01 (Rak Server A3)',
    severity: 'WARNING',
    message: 'Getaran terdeteksi 0.06 g (Mendekati ambang batas 0.08 g)',
  },
  {
    id: 'ALM-1006',
    timestamp: '15 Sep 2026 09:15:00',
    sensor: 'GATEWAY-01 (IoT Gateway Utama)',
    severity: 'NORMAL',
    message: 'Konektivitas IoT Gateway pulih stabil (Latensi 14 ms)',
  },
  {
    id: 'ALM-1005',
    timestamp: '14 Sep 2026 23:55:10',
    sensor: 'SUHU-02 (Unit AC Cadangan)',
    severity: 'CRITICAL',
    message: 'Kompresor AC-2 nonaktif otomatis, suhu meningkat ke 26.2 °C',
  },
];

export const AlarmLogTable = ({ limit = 5 }) => {
  const [alarmLogs] = useState(initialAlarmLogs);

  const displayedLogs = limit ? alarmLogs.slice(0, limit) : alarmLogs;

  return (
    <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
      {/* Panel Header Ringkas */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Riwayat Alarm Terakhir
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Dibatasi {displayedLogs.length} catatan peristiwa alarm terbaru di ruang server.
          </p>
        </div>

        <Link
          to="/reports"
          className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors"
        >
          <span>Lihat Selengkapnya</span>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      {/* Alarm Log Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200/80 dark:border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] bg-slate-50 dark:bg-slate-800/50">
              <th className="py-3 px-3.5 whitespace-nowrap">Waktu Kejadian</th>
              <th className="py-3 px-3.5 whitespace-nowrap">ID & Parameter Sensor</th>
              <th className="py-3 px-3.5 whitespace-nowrap">Tingkat Keparahan</th>
              <th className="py-3 px-3.5">Pesan Sistem Telemetri</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 bg-white dark:bg-slate-900">
            {displayedLogs.map((log) => (
              <tr
                key={log.id}
                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors align-middle"
              >
                {/* Waktu */}
                <td className="py-3 px-3.5 whitespace-nowrap font-mono text-xs text-slate-600 dark:text-slate-400">
                  {log.timestamp}
                </td>

                {/* Sensor ID & Name */}
                <td className="py-3 px-3.5 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px] text-slate-500 dark:text-slate-400 font-bold border border-slate-200 dark:border-slate-700">
                      {log.id}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                      {log.sensor}
                    </span>
                  </div>
                </td>

                {/* Severity Badge */}
                <td className="py-3 px-3.5 whitespace-nowrap">
                  <Badge status={log.severity} className="w-24 justify-center h-7 text-xs font-semibold rounded-md">
                    {log.severity}
                  </Badge>
                </td>

                {/* Pesan Telemetri */}
                <td className="py-3 px-3.5 text-slate-700 dark:text-slate-300 text-xs">
                  <span className="block truncate max-w-md" title={log.message}>
                    {log.message}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
