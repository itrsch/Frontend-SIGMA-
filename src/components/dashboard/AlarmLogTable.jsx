/**
 * @file AlarmLogTable.jsx
 * @description Panel Tabel Alarm Log Terakhir (Ringkasan Pemantauan Dashboard)
 * Terintegrasi 100% ke REST API Backend Go (`GET /api/secure/alarm/list`).
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';
import { alarmService } from '../../services/alarm/alarmService';

/**
 * Format tanggal ISO ke format tampilan Indonesia
 */
const formatWaktu = (isoString) => {
  if (!isoString) return '-';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;

    const tgl = d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const jam = d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    return `${tgl} ${jam}`;
  } catch (e) {
    return isoString;
  }
};

export const AlarmLogTable = ({ limit = 5 }) => {
  const [alarmLogs, setAlarmLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Mengambil data alarm log murni dari API backend Go
   */
  const fetchAlarmLogs = async () => {
    try {
      const apiAlarms = await alarmService.getAlarms({ limit });
      if (apiAlarms && Array.isArray(apiAlarms) && apiAlarms.length > 0) {
        const formattedLogs = apiAlarms.map((item) => {
          const shortId = item.id ? `ALM-${String(item.id).slice(0, 6).toUpperCase()}` : 'ALM-000';
          const sensorName = item.sensor?.sensor_name || item.sensor_name || 'Sensor Ruang Server';
          const severity = item.alarm_level || item.severity || 'WARNING';
          const timestamp = formatWaktu(item.triggered_at || item.created_at || item.timestamp);

          const defaultMessage = `Anomali ${severity} terdeteksi pada ${sensorName} (Status: ${item.status || 'ACTIVE'})`;
          const message = item.message || defaultMessage;

          return {
            id: shortId,
            timestamp,
            sensor: sensorName,
            severity,
            message,
            rawStatus: item.status,
          };
        });

        setAlarmLogs(formattedLogs);
      } else {
        setAlarmLogs([]);
      }
    } catch (error) {
      console.warn('Endpoint GET /api/secure/alarm/list tidak dapat dihubungi.', error);
      setAlarmLogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAlarmLogs();

    // Auto refresh setiap 10 detik
    const timer = setInterval(() => {
      fetchAlarmLogs();
    }, 10000);

    return () => clearInterval(timer);
  }, [limit]);

  const displayedLogs = limit ? alarmLogs.slice(0, limit) : alarmLogs;

  return (
    <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
      {/* Panel Header Ringkas */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Riwayat Alarm Terbaru
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Menampilkan peringatan terbaru yang terdeteksi oleh sensor ruang server.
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
              <th className="py-3 px-3.5 whitespace-nowrap">Parameter Sensor</th>
              <th className="py-3 px-3.5 whitespace-nowrap">Tingkat Keparahan</th>
              <th className="py-3 px-3.5">Pesan Sistem Telemetri</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 bg-white dark:bg-slate-900">
            {isLoading ? (
              <tr>
                <td colSpan="4" className="py-6 text-center text-slate-400 dark:text-slate-500 font-mono text-xs">
                  Memuat riwayat alarm terbaru...
                </td>
              </tr>
            ) : displayedLogs.length === 0 ? (
              <tr>
                <td colSpan="4" className="py-6 text-center text-slate-500 dark:text-slate-400 font-mono text-xs">
                  Tidak ada catatan alarm aktif saat ini.
                </td>
              </tr>
            ) : (
              displayedLogs.map((log, idx) => (
                <tr
                  key={log.id || idx}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors align-middle"
                >
                  {/* Waktu */}
                  <td className="py-3 px-3.5 whitespace-nowrap font-mono text-xs text-slate-600 dark:text-slate-400">
                    {log.timestamp}
                  </td>

                  {/* Parameter Sensor */}
                  <td className="py-3 px-3.5 whitespace-nowrap">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                      {log.sensor}
                    </span>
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
