/**
 * @file CriticalAlarmModal.jsx
 * @description Modal Pop-up Alarm Terdeteksi Sesuai Desain UI/UX Figma (Gambar 1).
 * Dapat muncul di menu mana pun saat ada insiden kritis baru.
 * Tombol "Tangani" hanya tersedia untuk Super Admin dan IT Support,
 * yang akan me-redirect pengguna ke halaman Helpdesk dan membuka pop-up penugasan PIC.
 */

import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';

/**
 * Format tanggal dan waktu WIB presisi sesuai desain Figma:
 * Contoh: "23 Mei 2026, 01:00:00 WIB"
 */
const formatWIBDateTime = (timeStr) => {
  if (!timeStr) {
    const now = new Date();
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')} WIB`;
  }
  try {
    const d = new Date(timeStr);
    if (isNaN(d.getTime())) return timeStr;
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const day = d.getDate();
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${minutes}:${seconds} WIB`;
  } catch {
    return 'Baru saja';
  }
};

/**
 * Ekstraksi kode sensor standar dari nama sensor jika sensor_code tidak tersedia
 */
const resolveSensorCode = (name = '', code = '') => {
  if (code && typeof code === 'string' && code.trim() && code !== '-') return code.trim();
  const n = String(name).toLowerCase();
  if (n.includes('suhu') && n.includes('ruang')) return 'SHU-01';
  if (n.includes('suhu') && n.includes('rak')) return 'SHU-02';
  if ((n.includes('kelembap') || n.includes('kelembab')) && n.includes('ruang')) return 'HUM-01';
  if ((n.includes('kelembap') || n.includes('kelembab')) && n.includes('rak')) return 'HUM-02';
  if (n.includes('asap') || n.includes('smoke')) return 'SMK-01';
  if (n.includes('pintu') || n.includes('door')) return 'DOOR-01';
  if (n.includes('getaran') || n.includes('vibrasi') || n.includes('vibration')) return 'VBR-01';
  if (n.includes('bocor') || n.includes('air') || n.includes('water')) return 'LEAK-01';
  if (n.includes('gerak') || n.includes('pir') || n.includes('motion')) return 'MOV-01';
  return 'SHU-01';
};

export const CriticalAlarmModal = ({
  isOpen,
  alarm,
  currentUserRole = 'Guest',
  onClose,
  onDismissSiren,
  onAssign,
}) => {
  const navigate = useNavigate();

  if (!isOpen || !alarm) return null;

  const isSuperAdminOrIT = currentUserRole === 'Super Admin' || currentUserRole === 'IT Support';

  const sensorName = alarm.sensor?.sensor_name || alarm.sensor_name || 'Suhu Ruang Server';
  const sensorCode = resolveSensorCode(sensorName, alarm.sensor?.sensor_code || alarm.sensor_code);
  const rawValue = alarm.alarm_trigger_value ?? alarm.sensor_telemetry?.sensor_value ?? alarm.value ?? alarm.current_value;
  const unit = alarm.sensor?.unit || alarm.unit || (sensorName.toLowerCase().includes('suhu') ? '°C' : sensorName.toLowerCase().includes('kelembap') ? '%' : '');
  const alarmLevel = alarm.alarm_level || alarm.severity || 'Kritis';
  
  // Format nilai terkini (contoh: "30 °C")
  let formattedValue = '30 °C';
  if (rawValue !== undefined && rawValue !== null) {
    if (unit === 'Boolean' || unit === 'boolean' || unit === '') {
      formattedValue = Number(rawValue) >= 1 ? 'Terdeteksi (1)' : 'Normal (0)';
    } else {
      formattedValue = `${rawValue} ${unit}`.trim();
    }
  }

  // Pesan peringatan (contoh: "Suhu pada ruang server mencapai 30 °C.")
  let message = alarm.message || alarm.keterangan || '';
  if (!message || message.trim() === '') {
    message = `${sensorName} mencapai ambang batas kritis.`;
  }

  const formattedTime = formatWIBDateTime(alarm.triggered_at || alarm.created_at || alarm.recorded_at);

  const handleAssignClick = () => {
    if (onDismissSiren) onDismissSiren();
    if (onClose) onClose();
    if (onAssign) {
      onAssign(alarm);
    } else {
      navigate('/helpdesk');
    }
  };

  const handleClose = () => {
    if (onDismissSiren) onDismissSiren();
    if (onClose) onClose();
  };

  if (typeof document === 'undefined') return null;

  const modalElement = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      aria-modal="true"
      role="alertdialog"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-[500px] bg-white dark:bg-slate-900 rounded-[28px] border border-slate-100 dark:border-slate-800 shadow-2xl p-6 sm:p-7 text-slate-900 dark:text-slate-100 space-y-5 m-auto animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tombol Tutup X di Kanan Atas */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-6 right-6 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
          title="Tutup (Esc)"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header: Ikon Segitiga Merah + Judul & Subtitle Sesuai Desain Figma Gambar 1 */}
        <div className="flex items-start gap-4 pr-6">
          <div className="w-13 h-13 rounded-2xl bg-[#fee2e2] dark:bg-rose-950/60 flex items-center justify-center text-[#ef4444] shrink-0">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z"
                clipRule="evenodd"
              />
            </svg>
          </div>

          <div className="pt-0.5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Alarm Terdeteksi
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Terdapat anomali pada salah satu sensor. Segera lakukan tindakan penanganan.
            </p>
          </div>
        </div>

        {/* Box Kartu Rincian Anomali (Background Merah Muda Halus Sesuai Gambar 1) */}
        <div className="rounded-2xl border border-rose-100/90 dark:border-rose-900/40 bg-[#fff8f8] dark:bg-rose-950/20 p-4 sm:p-5 text-xs">
          <div className="grid grid-cols-[115px_10px_1fr] items-center gap-y-3.5">
            {/* 1. SENSOR */}
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span>Sensor</span>
            </div>
            <span className="text-slate-400">:</span>
            <span className="font-bold text-slate-900 dark:text-white truncate">
              {sensorName}
            </span>

            {/* 2. SENSOR ID */}
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
              <span>Sensor ID</span>
            </div>
            <span className="text-slate-400">:</span>
            <span className="font-medium text-slate-800 dark:text-slate-200 font-mono">
              {sensorCode}
            </span>

            {/* 3. NILAI TERKINI (MERAH TEBAL) */}
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Nilai Terkini</span>
            </div>
            <span className="text-slate-400">:</span>
            <span className="font-bold text-[#dc2626] dark:text-rose-400 text-sm">
              {formattedValue}
            </span>

            {/* 4. STATUS / KONDISI (BADGE PILL) */}
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Status/Kondisi</span>
            </div>
            <span className="text-slate-400">:</span>
            <div>
              <span className="inline-block px-3 py-0.5 rounded-full bg-[#fee2e2] dark:bg-rose-950/80 text-[#dc2626] dark:text-rose-400 font-semibold text-xs border border-rose-200/60 dark:border-rose-900/40">
                {alarmLevel}
              </span>
            </div>

            {/* 5. WAKTU */}
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Waktu</span>
            </div>
            <span className="text-slate-400">:</span>
            <span className="text-slate-800 dark:text-slate-200 font-medium">
              {formattedTime}
            </span>

            {/* 6. PESAN */}
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span>Pesan</span>
            </div>
            <span className="text-slate-400">:</span>
            <span className="text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
              {message}
            </span>
          </div>
        </div>

        {/* Tombol Aksi Sesuai Gambar 1 Figma: Tutup (Kiri) dan Tangani (Kanan) */}
        <div className="flex items-center justify-end gap-3 pt-1">
          {/* Tombol Tutup */}
          <button
            type="button"
            onClick={handleClose}
            className="px-6 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            Tutup
          </button>

          {/* Tombol Tangani (HANYA untuk Super Admin dan IT Support) */}
          {isSuperAdminOrIT && (
            <button
              type="button"
              onClick={handleAssignClick}
              className="px-6 py-2.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold shadow-xs hover:shadow-sm transition-all cursor-pointer flex items-center gap-2"
            >
              {/* Ikon Tiket Helpdesk */}
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                />
              </svg>
              <span>Tangani</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalElement, document.body);
};

export default CriticalAlarmModal;
