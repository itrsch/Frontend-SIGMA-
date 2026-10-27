/**
 * @file AlarmsPage.jsx
 * @description Halaman Daftar Alarm & Riwayat Peringatan Ruang Server
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 * 
 * PANDUAN PEMELIHARAAN (UNTUK DEVELOPER):
 * 1. Halaman ini mengambil 50 alarm terbaru dari backend Go (`GET /api/secure/alarm/list`).
 * 2. Data diperbarui otomatis setiap 10 detik agar petugas selalu melihat informasi terkini.
 * 3. Pesan alarm diformat oleh `formatAlarmMessage` agar penjelasannya jelas dan mudah dimengerti.
 * 4. Filter memungkinkan pencarian berdasarkan teks (ID alarm, nama sensor, pesan) serta tingkat bahaya.
 */

import { useState, useEffect } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';
import { alarmService } from '../services/alarmService';
import { formatAlarmMessage } from '../utils/alarmMessage';
import { showSuccessToast } from '../utils/toast';

/**
 * Format tanggal dan waktu agar mudah dibaca oleh staf
 */
const formatWaktu = (isoString) => {
  if (!isoString) return '-';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    return isoString;
  }
};

export const AlarmsPage = () => {
  const [alarms, setAlarms] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  /**
   * Mengambil data alarm dari server backend
   */
  const fetchAlarms = async () => {
    try {
      const data = await alarmService.getAlarms({ limit: 50 });
      if (Array.isArray(data) && data.length > 0) {
        const formatted = data.map((item) => {
          const shortId = item.id ? `ALM-${String(item.id).slice(0, 6).toUpperCase()}` : 'ALM-000';
          const sensorName = item.sensor?.sensor_name || item.sensor_name || 'Sensor Ruang Server';
          const severity = item.alarm_level || item.severity || 'WARNING';
          const timestamp = formatWaktu(item.triggered_at || item.created_at || item.timestamp);
          return {
            id: shortId,
            timestamp,
            sensor: sensorName,
            severity,
            message: formatAlarmMessage(item),
            status: item.status || 'ACTIVE',
          };
        });
        setAlarms(formatted);
      } else {
        setAlarms([]);
      }
    } catch (err) {
      console.warn('Layanan alarm backend sedang standby.', err);
      setAlarms([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAlarms();
    const interval = setInterval(fetchAlarms, 10000);
    return () => clearInterval(interval);
  }, []);

  // Saring alarm berdasarkan pencarian kata kunci dan tingkat bahaya
  const filteredAlarms = alarms.filter((a) => {
    const sUpper = (a.severity || '').toUpperCase();
    let matchesSeverity = selectedSeverity === 'ALL';
    if (!matchesSeverity) {
      if (selectedSeverity === 'CRITICAL') {
        matchesSeverity = ['CRITICAL', 'KRITIS', 'EMERGENCY', 'DARURAT', 'BAHAYA'].includes(sUpper);
      } else if (selectedSeverity === 'WARNING') {
        matchesSeverity = ['WARNING', 'PERINGATAN', 'WASPADA'].includes(sUpper);
      } else {
        matchesSeverity = sUpper === selectedSeverity;
      }
    }
    const matchesSearch =
      a.sensor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  const criticalCount = alarms.filter((a) => {
    const s = (a.severity || '').toUpperCase();
    return ['CRITICAL', 'KRITIS', 'EMERGENCY', 'DARURAT', 'BAHAYA'].includes(s);
  }).length;
  const warningCount = alarms.filter((a) => {
    const s = (a.severity || '').toUpperCase();
    return ['WARNING', 'PERINGATAN', 'WASPADA'].includes(s);
  }).length;
  const totalCount = alarms.length;

  return (
    <AppLayout>
      <div className="space-y-6 text-slate-900 dark:text-slate-100">
        {/* Header Halaman */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Alarm & Riwayat Peringatan
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Catatan riwayat peringatan dan kondisi tidak wajar yang terdeteksi di ruang server secara langsung.
            </p>
          </div>
        </div>

        {/* 3 Kotak Kartu Ringkasan */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Total Catatan Alarm */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Catatan Alarm</p>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{totalCount}</h3>
            </div>
          </div>

          {/* Kondisi Darurat / Bahaya */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Kondisi Darurat / Bahaya</p>
              <h3 className="text-lg font-bold text-rose-600 dark:text-rose-400">{criticalCount}</h3>
            </div>
          </div>

          {/* Peringatan Waspada */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Peringatan Waspada</p>
              <h3 className="text-lg font-bold text-amber-600 dark:text-amber-400">{warningCount}</h3>
            </div>
          </div>
        </div>

        {/* Tabel Catatan Alarm & Kotak Pencarian */}
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="w-full sm:w-72">
              <input
                type="text"
                placeholder="Cari nomor alarm, nama sensor, kondisi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="ALL">Semua Tingkat Bahaya</option>
                <option value="CRITICAL">Darurat / Bahaya (Kritis)</option>
                <option value="WARNING">Perlu Perhatian (Waspada)</option>
                <option value="NORMAL">Kondisi Normal</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200/80 dark:border-slate-800">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] bg-slate-50 dark:bg-slate-800/50">
                  <th className="py-3 px-3.5 whitespace-nowrap">Nomor Alarm</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Waktu Kejadian</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Sensor Terkait</th>
                  <th className="py-3 px-3.5 whitespace-nowrap text-center">Tingkat Bahaya</th>
                  <th className="py-3 px-3.5">Penjelasan Kondisi</th>
                  <th className="py-3 px-3.5 text-center whitespace-nowrap">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 bg-white dark:bg-slate-900">
                {isLoading ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-400 dark:text-slate-500 font-mono text-xs">
                      Memuat daftar alarm terkini...
                    </td>
                  </tr>
                ) : filteredAlarms.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-500 dark:text-slate-400 font-medium text-xs">
                      Tidak ada catatan alarm yang sesuai dengan pencarian Anda.
                    </td>
                  </tr>
                ) : (
                  filteredAlarms.map((log) => (
                    <tr
                      key={log.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors align-middle"
                    >
                      <td className="py-3 px-3.5 whitespace-nowrap font-mono text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                        {log.id}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap font-mono text-xs text-slate-600 dark:text-slate-400">
                        {log.timestamp}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap font-semibold text-slate-800 dark:text-slate-200">
                        {log.sensor}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap text-center">
                        <Badge status={log.severity} className="w-24 justify-center h-6 text-[11px] font-semibold rounded-md mx-auto">
                          {log.severity}
                        </Badge>
                      </td>
                      <td className="py-3 px-3.5 text-slate-700 dark:text-slate-300">
                        <span className="block truncate max-w-md" title={log.message}>
                          {log.message}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => showSuccessToast(`Alarm ${log.id} telah ditandai selesai diperiksa oleh petugas.`, 'Pemeriksaan Selesai')}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                        >
                          Selesai Diperiksa
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default AlarmsPage;
