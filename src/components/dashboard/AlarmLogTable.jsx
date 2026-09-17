/**
 * @file AlarmLogTable.jsx
 * @description Panel Tabel 10–20 Alarm Log Terakhir & Fitur Acknowledgement
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Menampilkan histori alarm real-time dengan status indikator Hijau (Normal),
 * Kuning (Warning), dan Merah (Critical), serta tombol aksi konfirmasi Acknowledgement.
 */

import { useState } from 'react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { showSuccessToast } from '../../utils/toast';

/**
 * Data simulasi 12 alarm log terbaru
 */
const initialAlarmLogs = [
  {
    id: 'ALM-1012',
    timestamp: '15 Sep 2026 23:15:04',
    sensor: 'SUHU-01 (Rak Server Utama)',
    severity: 'WARNING',
    message: 'Suhu ruangan mencapai 24.5 °C (Melebihi ambang batas 24.0 °C)',
    acknowledged: false,
    ackBy: null,
  },
  {
    id: 'ALM-1011',
    timestamp: '15 Sep 2026 21:40:12',
    sensor: 'RH-02 (Cold Aisle Zona B)',
    severity: 'NORMAL',
    message: 'Kelembapan relatif kembali stabil pada 48.2%',
    acknowledged: true,
    ackBy: 'Dimas Rofi (IT Support)',
  },
  {
    id: 'ALM-1010',
    timestamp: '15 Sep 2026 19:22:50',
    sensor: 'DOOR-01 (Pintu Utama Server)',
    severity: 'WARNING',
    message: 'Pintu utama ruang server terbuka melebihi 60 detik',
    acknowledged: true,
    ackBy: 'Budi Santoso (Security)',
  },
  {
    id: 'ALM-1009',
    timestamp: '15 Sep 2026 16:05:18',
    sensor: 'WATER-01 (Raised Floor Under-AC)',
    severity: 'NORMAL',
    message: 'Pemeriksaan otomatis detektor air: Kondisi Kering (Bebas Genangan)',
    acknowledged: true,
    ackBy: 'Pemeriksaan Otomatis Sistem',
  },
  {
    id: 'ALM-1008',
    timestamp: '15 Sep 2026 14:10:00',
    sensor: 'SMOKE-01 (Detektor Asap Optik Atap)',
    severity: 'NORMAL',
    message: 'Pengujian berkala detektor asap optik: Normal (0 PPM)',
    acknowledged: true,
    ackBy: 'Pemeriksaan Otomatis Sistem',
  },
  {
    id: 'ALM-1007',
    timestamp: '15 Sep 2026 11:30:22',
    sensor: 'VIB-01 (Rak Server A3)',
    severity: 'WARNING',
    message: 'Getaran terdeteksi 0.06 g (Mendekati ambang batas 0.08 g)',
    acknowledged: true,
    ackBy: 'Dimas Rofi (IT Support)',
  },
  {
    id: 'ALM-1006',
    timestamp: '15 Sep 2026 09:15:00',
    sensor: 'GATEWAY-01 (IoT Gateway Utama)',
    severity: 'NORMAL',
    message: 'Konektivitas IoT Gateway pulih stabil (Latensi 14 ms)',
    acknowledged: true,
    ackBy: 'Pemeriksaan Otomatis Sistem',
  },
  {
    id: 'ALM-1005',
    timestamp: '14 Sep 2026 23:55:10',
    sensor: 'SUHU-02 (Unit AC Cadangan)',
    severity: 'CRITICAL',
    message: 'Kompresor AC-2 nonaktif otomatis, suhu meningkat ke 26.2 °C',
    acknowledged: true,
    ackBy: 'Eko Prasetyo (Engineering)',
  },
  {
    id: 'ALM-1004',
    timestamp: '14 Sep 2026 22:12:44',
    sensor: 'RH-01 (Warm Aisle Zona A)',
    severity: 'WARNING',
    message: 'Kelembapan udara di bawah batas minimum 40% (Aktual 38%)',
    acknowledged: true,
    ackBy: 'Dimas Rofi (IT Support)',
  },
  {
    id: 'ALM-1003',
    timestamp: '14 Sep 2026 18:30:00',
    sensor: 'DOOR-01 (Pintu Utama Server)',
    severity: 'NORMAL',
    message: 'Pintu utama ruang server tertutup dan terkunci aman',
    acknowledged: true,
    ackBy: 'Pemeriksaan Otomatis Sistem',
  },
];

export const AlarmLogTable = () => {
  const [alarmLogs, setAlarmLogs] = useState(initialAlarmLogs);

  /**
   * Handler konfirmasi Acknowledgement alarm
   * @param {string} id - ID Alarm
   */
  const handleAcknowledge = (id) => {
    setAlarmLogs((prev) =>
      prev.map((log) =>
        log.id === id
          ? { ...log, acknowledged: true, ackBy: 'Dimas Rofi (Petugas)' }
          : log
      )
    );
    showSuccessToast(`Alarm ${id} berhasil dikonfirmasi (Acknowledged).`, 'Konfirmasi Alarm');
  };

  return (
    <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
      {/* Panel Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Riwayat Alarm & Konfirmasi Petugas
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Catatan peristiwa alarm telemetri dan riwayat tindakan konfirmasi (Acknowledgement) oleh petugas operasional.
          </p>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
          Total: <span className="font-bold text-slate-900 dark:text-slate-100">{alarmLogs.length} Log Peristiwa</span>
        </div>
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
              <th className="py-3 px-3.5 whitespace-nowrap">Konfirmasi Petugas (Ack)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 bg-white dark:bg-slate-900">
            {alarmLogs.map((log) => (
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
                  <Badge status={log.severity} className="h-7 px-2.5 text-xs font-semibold rounded-md">
                    {log.severity}
                  </Badge>
                </td>

                {/* Pesan Telemetri */}
                <td className="py-3 px-3.5 text-slate-700 dark:text-slate-300 text-xs">
                  <span className="block truncate max-w-md" title={log.message}>
                    {log.message}
                  </span>
                </td>

                {/* Action / Ack Status */}
                <td className="py-3 px-3.5 whitespace-nowrap">
                  <div className="flex items-center justify-start">
                    {log.acknowledged ? (
                      <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-semibold">
                        <svg className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Di-ack ({log.ackBy || 'Sistem'})</span>
                      </span>
                    ) : (
                      <Button
                        variant="primary"
                        onClick={() => handleAcknowledge(log.id)}
                        className="h-7 px-3 text-xs font-semibold !rounded-md shadow-sm flex items-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 9 0 0118 0z" />
                        </svg>
                        <span>Konfirmasi Ack</span>
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
