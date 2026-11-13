/**
 * @file SensorDetailModal.jsx
 * @description Modal Pop-up Riwayat Sensor
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 * 
 * Presisi sesuai Desain UI/UX Figma:
 * 1. Header: Judul "Riwayat Sensor" dengan tombol close (X).
 * 2. Kartu Sensor: Ikon sensor, Nama Sensor, Kode Sensor (e.g. SHU-01), dan Badge Status "Online" (hijau) / "Offline" (abu-abu dengan border khusus).
 * 3. Sub-header: Teks "Riwayat Data Sensor" dan Pill Filter Rentang Tanggal dengan ikon kalender.
 * 4. Tabel Data Riwayat: Kolom Waktu, Nilai (format boolean: Terdeteksi/Tidak Terdeteksi, Pintu: Terbuka/Tertutup), Status, Kondisi, dan Keterangan.
 *    Langsung menampilkan 8 data per halaman dari backend.
 * 5. Paginasi: Info "Menampilkan X - Y dari Z data" dengan kontrol halaman < 1 2 3 4 >.
 * 6. Footer: Tombol "Import Riwayat" (outlined) dan "Export Riwayat" (filled blue).
 */

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { sensorService } from '../../services/sensorService';
import { CustomDatePicker } from '../ui/CustomDatePicker';

// Format tanggal & waktu WIB (Contoh: "22 Mei 2026 09:00:00")
const formatWIBDateTime = (dateVal) => {
  if (!dateVal) return '-';
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal);

  const MONTHS = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const day = d.getDate();
  const month = MONTHS[d.getMonth()];
  const year = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');

  return `${day} ${month} ${year} ${hh}:${mm}:${ss}`;
};

// Format tanggal pendek (Contoh: "22 Mei 2026")
const formatShortDate = (dateVal) => {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return String(dateVal);

  const MONTHS = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

// Format Nilai Sensor: Khusus Boolean diubah menjadi Terdeteksi / Tidak Terdeteksi (Pintu: Terbuka / Tertutup)
const formatSensorValue = (val, sensorItem) => {
  if (val === null || val === undefined) return '—';

  const nameLower = (sensorItem?.sensor_name || '').toLowerCase();
  const unit = (sensorItem?.unit || '').toLowerCase();
  const isBoolean =
    unit === 'boolean' ||
    unit === '' ||
    nameLower.includes('asap') ||
    nameLower.includes('pintu') ||
    nameLower.includes('getaran') ||
    nameLower.includes('bocor') ||
    nameLower.includes('air') ||
    nameLower.includes('gerak');

  if (isBoolean) {
    const valNum = Number(val);
    if (nameLower.includes('pintu')) {
      return valNum === 1 || String(val).toLowerCase() === 'terbuka' || val === true
        ? 'Terbuka'
        : 'Tertutup';
    }
    return valNum === 1 || String(val).toLowerCase() === 'terdeteksi' || val === true
      ? 'Terdeteksi'
      : 'Tidak Terdeteksi';
  }

  // Sensor Suhu / Kelembapan numerik
  return `${val} ${sensorItem?.unit || ''}`.trim();
};

// Ikon Sensor Besar Sesuai Jenis Sensor
const getSensorIconLarge = (name = '', code = '') => {
  const codeUpper = (code || '').toUpperCase();
  const nameUpper = (name || '').toUpperCase();

  // 1. Suhu (SHU-01, SHU-02)
  if (codeUpper.includes('TEMP') || codeUpper.includes('SHU') || nameUpper.includes('SUHU')) {
    return (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.8 5.5v7.5a4.5 4.5 0 1 1-5.6 0V5.5a2.8 2.8 0 0 1 5.6 0Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5v6" strokeWidth="1.8" />
        <circle cx="12" cy="16.5" r="2" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // 2. Kelembapan (HUM-01, HUM-02)
  if (codeUpper.includes('HUM') || nameUpper.includes('KELEMBAPAN') || nameUpper.includes('KELEMBABAN')) {
    return (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48zm-3.39 8.85l6.78 6.78a4.8 4.8 0 0 1-6.78-6.78z"
        />
      </svg>
    );
  }

  // 3. Deteksi Asap (SMK-01)
  if (codeUpper.includes('SMK') || codeUpper.includes('SMOKE') || nameUpper.includes('ASAP')) {
    return (
      <svg className="w-6 h-6" viewBox="0 -960 960 960" fill="currentColor">
        <path d="m520-68-76-24 16-52q6-24 4-46.5T448-236q-25-38-31.5-78.5T424-400l16-52 76 24-16 52q-8 23-5 47.5t17 44.5q23 38 30.5 80t-6.5 84l-16 52Zm-176 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 23-5 48t17 44q24 36 31 79.5t-7 84.5l-16 52Zm348 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 24-5 47.5t17 44.5q24 38 30.5 80t-6.5 84l-16 52ZM200-760v40h560v-40H200Zm124 120 12 40h288l12-40H324Zm12 120q-26 0-47-15.5T260-576l-20-64h-40q-33 0-56.5-23.5T120-720v-120h720v120q0 33-23.5 56.5T760-640h-40l-26 68q-9 23-29 37.5T620-520H336ZM200-760v40-40Z" />
      </svg>
    );
  }

  // 4. Pintu Ruang Server (DOOR-01)
  if (codeUpper.includes('DOOR') || codeUpper.includes('DOR') || nameUpper.includes('PINTU')) {
    return (
      <svg className="w-6 h-6" viewBox="0 -960 960 960" fill="currentColor">
        <path d="M160-80v-720q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v720H160Zm80-80h480v-640H240v640Zm380-260q25 0 42.5-17.5T680-480q0-25-17.5-42.5T620-540q-25 0-42.5 17.5T560-480q0 25 17.5 42.5T620-420ZM240-160v-640 640Z" />
      </svg>
    );
  }

  // 5. Deteksi Getaran (VIB-01, VBR-01)
  if (codeUpper.includes('VBR') || codeUpper.includes('VIB') || nameUpper.includes('GETARAN')) {
    return (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 3v18M9 6v12M15 6v12M6 8.5v7M18 8.5v7M3 10.5v3M21 10.5v3"
        />
      </svg>
    );
  }

  // 6. Deteksi Kebocoran Air (LEK-01, LEAK-01)
  if (codeUpper.includes('LEAK') || codeUpper.includes('LEK') || codeUpper.includes('WATER') || nameUpper.includes('AIR') || nameUpper.includes('BOCOR')) {
    return (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48z"
        />
      </svg>
    );
  }

  // 7. Deteksi Gerakan (PIR-01, MOV-01)
  if (codeUpper.includes('MOV') || codeUpper.includes('PIR') || nameUpper.includes('GERAK')) {
    return (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path d="M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z" />
      </svg>
    );
  }

  // Default IoT Icon
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
    </svg>
  );
};

export const SensorDetailModal = ({
  isOpen,
  onClose,
  sensor,
  onOpenImport,
  onOpenExport,
}) => {
  const [historyRows, setHistoryRows] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isPageChanging, setIsPageChanging] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const hasLoadedRef = useRef(false);

  // Tutup modal jika tombol ESC ditekan
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Resolusi kode sensor canonical
  const sensorCode = useMemo(() => {
    if (!sensor) return 'SHU-01';
    if (sensor.sensor_code) return sensor.sensor_code;
    const name = (sensor.sensor_name || '').toLowerCase();
    if (name.includes('suhu') && name.includes('ruang')) return 'SHU-01';
    if (name.includes('suhu') && name.includes('rak')) return 'SHU-02';
    if (name.includes('kelembapan') && name.includes('ruang')) return 'HUM-01';
    if (name.includes('kelembapan') && name.includes('rak')) return 'HUM-02';
    if (name.includes('asap')) return 'SMK-01';
    if (name.includes('pintu')) return 'DOOR-01';
    if (name.includes('getaran')) return 'VBR-01';
    if (name.includes('bocor') || name.includes('air')) return 'LEAK-01';
    if (name.includes('gerak')) return 'MOV-01';
    return 'SHU-01';
  }, [sensor]);

  // Reset pagination saat sensor berganti
  useEffect(() => {
    if (isOpen) {
      setCurrentPage(1);
      setStartDate('');
      setEndDate('');
      setShowDatePicker(false);
      hasLoadedRef.current = false;
    }
  }, [isOpen, sensorCode]);

  // Muat data riwayat sensor langsung 8 data dari API Backend
  const fetchHistory = useCallback(async () => {
    if (!isOpen || !sensor) return;
    if (!hasLoadedRef.current) {
      setLoading(true);
    } else {
      setIsPageChanging(true);
    }
    try {
      const res = await sensorService.listHistory({
        sensor_code: sensorCode,
        sensor_id: sensorCode,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        page: currentPage,
        limit: 8,
      });

      if (res && Array.isArray(res.data)) {
        setHistoryRows(res.data);
        const total = Number(res.total ?? res.pagination?.total_rows ?? res.data.length);
        setTotalRows(total);
        const pages = Number(res.pagination?.total_pages ?? Math.max(1, Math.ceil(total / 8)));
        setTotalPages(pages);
      } else {
        setHistoryRows([]);
        setTotalRows(0);
        setTotalPages(1);
      }
      hasLoadedRef.current = true;
    } catch (err) {
      console.warn('Gagal memuat riwayat sensor dari server:', err);
      setHistoryRows([]);
    } finally {
      setLoading(false);
      setIsPageChanging(false);
    }
  }, [isOpen, sensor, sensorCode, currentPage, startDate, endDate]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Handler perpindahan halaman dengan animasi halus
  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage || loading || isPageChanging) return;
    setIsPageChanging(true);
    setCurrentPage(newPage);
  };

  // Hitung rentang data yang ditampilkan (misal: "Menampilkan 1 – 8 dari 24 data")
  const startEntry = totalRows === 0 ? 0 : (currentPage - 1) * 8 + 1;
  const endEntry = Math.min(currentPage * 8, totalRows);

  // Status online/offline sensor
  const isOnline = useMemo(() => {
    const st = (sensor?.status || sensor?.display_status || '').toUpperCase();
    return st === 'ONLINE' || st === 'NORMAL' || st === 'WARNING' || st === 'CRITICAL';
  }, [sensor]);

  // Label rentang waktu pada header bar
  const displayDateRange = useMemo(() => {
    if (startDate && endDate) {
      return `${formatShortDate(startDate)} – ${formatShortDate(endDate)}`;
    }
    if (startDate) {
      return `Sejak ${formatShortDate(startDate)}`;
    }
    if (endDate) {
      return `Sampai ${formatShortDate(endDate)}`;
    }
    if (historyRows.length > 0) {
      const dates = historyRows
        .map((r) => r.recorded_at)
        .filter(Boolean)
        .sort();
      if (dates.length >= 2) {
        return `${formatShortDate(dates[0])} – ${formatShortDate(dates[dates.length - 1])}`;
      }
    }
    return 'Semua Rentang Waktu';
  }, [startDate, endDate, historyRows]);

  if (!isOpen || !sensor) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
      aria-labelledby="sensor-detail-title"
    >
      <div
        className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl p-4 sm:p-6 flex flex-col space-y-3 sm:space-y-4 max-h-[94vh] overflow-y-auto custom-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ========================================================= */}
        {/* 1. Header Modal: Judul "Riwayat Sensor" & Tombol Close (X) */}
        {/* ========================================================= */}
        <div className="flex items-center justify-between shrink-0">
          <h2 id="sensor-detail-title" className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Riwayat Sensor
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 -mr-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            title="Tutup"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* ========================================================= */}
        {/* 2. Kartu Sensor: Ikon, Nama, Kode Sensor, dan Badge Status */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-3 sm:p-4 flex items-center justify-between shadow-xs shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {/* Box Ikon Sensor Rounded */}
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-xs">
              {getSensorIconLarge(sensor.sensor_name, sensorCode)}
            </div>

            {/* Nama & Kode Sensor */}
            <div className="min-w-0 text-left">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight truncate">
                {sensor.sensor_name}
              </h3>
              <p className="text-xs sm:text-sm font-medium text-slate-400 dark:text-slate-500 mt-0.5 font-mono">
                {sensorCode}
              </p>
            </div>
          </div>

          {/* Badge Status Online / Offline dengan border abu-abu khusus jika Offline */}
          <div className="shrink-0">
            {isOnline ? (
              <span className="px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                Online
              </span>
            ) : (
              <span className="px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700 shadow-xs">
                Offline
              </span>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* 3. Sub-header: Judul Tabel & Filter Rentang Tanggal */}
        {/* ========================================================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5 relative shrink-0">
          <h4 className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100">
            Riwayat Data Sensor
          </h4>

          {/* Tombol Kalender Rentang Tanggal */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowDatePicker(!showDatePicker)}
              className="border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 hover:border-blue-400 dark:hover:border-blue-500 flex items-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>{displayDateRange}</span>
              <svg className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showDatePicker ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown Popover Filter Tanggal */}
            {showDatePicker && (
              <div className="absolute right-0 mt-2 z-30 w-80 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-4 space-y-3 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-white">Filter Rentang Waktu</span>
                  {(startDate || endDate) && (
                    <button
                      type="button"
                      onClick={() => {
                        setStartDate('');
                        setEndDate('');
                        setCurrentPage(1);
                      }}
                      className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer font-semibold"
                    >
                      Reset Filter
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  <div>
                    <label className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">Tanggal Mulai</label>
                    <CustomDatePicker
                      value={startDate}
                      onChange={(val) => {
                        setStartDate(val);
                        setCurrentPage(1);
                      }}
                      placeholder="Pilih tanggal mulai"
                      align="left"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">Tanggal Akhir</label>
                    <CustomDatePicker
                      value={endDate}
                      onChange={(val) => {
                        setEndDate(val);
                        setCurrentPage(1);
                      }}
                      placeholder="Pilih tanggal akhir"
                      align="right"
                    />
                  </div>
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowDatePicker(false)}
                    className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* 4. Tabel Riwayat Sensor Sesuai UI/UX Figma */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-xs relative shrink-0">
          {/* Subtle top progress bar saat berpindah halaman */}
          {isPageChanging && (
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-blue-100 dark:bg-blue-950 overflow-hidden z-20">
              <div className="w-full h-full bg-blue-600 animate-pulse" />
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-400 text-xs font-semibold z-10 shadow-2xs">
                <tr>
                  <th scope="col" className="px-4 py-2.5 sm:px-5 sm:py-3 bg-white dark:bg-slate-900">Waktu</th>
                  <th scope="col" className="px-4 py-2.5 sm:px-5 sm:py-3 bg-white dark:bg-slate-900">Nilai</th>
                  <th scope="col" className="px-4 py-2.5 sm:px-5 sm:py-3 bg-white dark:bg-slate-900">Status</th>
                  <th scope="col" className="px-4 py-2.5 sm:px-5 sm:py-3 bg-white dark:bg-slate-900">Kondisi</th>
                  <th scope="col" className="px-4 py-2.5 sm:px-5 sm:py-3 bg-white dark:bg-slate-900">Keterangan</th>
                </tr>
              </thead>
              <tbody
                key={currentPage}
                className={`divide-y divide-slate-100 dark:divide-slate-800/80 animate-page-smooth transition-opacity duration-200 ${
                  isPageChanging ? 'opacity-40 pointer-events-none' : 'opacity-100'
                }`}
              >
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-5 py-24 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-2.5">
                        <svg className="animate-spin h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span className="text-xs font-medium">Memuat riwayat sensor...</span>
                      </div>
                    </td>
                  </tr>
                ) : historyRows.length > 0 ? (
                  historyRows.map((row, idx) => {
                    const rowStatus = String(row.status || 'Online');
                    const isRowOffline = rowStatus.toLowerCase() === 'offline';
                    const rowKondisi = String(row.kondisi || (isRowOffline ? '-' : 'Normal'));
                    const isNormal = rowKondisi.toLowerCase() === 'normal';
                    const isWarning = rowKondisi.toLowerCase() === 'peringatan' || rowKondisi.toLowerCase() === 'warning';
                    const isCritical = rowKondisi.toLowerCase() === 'kritis' || rowKondisi.toLowerCase() === 'critical';

                    // Format nilai sensor: Boolean menjadi Terdeteksi / Tidak Terdeteksi (Pintu: Terbuka / Tertutup)
                    const valDisplay = formatSensorValue(row.sensor_value, sensor);

                    return (
                      <tr key={row.id || `${currentPage}-${idx}`} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        {/* 1. Waktu */}
                        <td className="px-4 py-2 sm:px-5 sm:py-2.5 whitespace-nowrap text-slate-600 dark:text-slate-300 font-normal">
                          {formatWIBDateTime(row.recorded_at)}
                        </td>

                        {/* 2. Nilai (Bold) */}
                        <td className="px-4 py-2 sm:px-5 sm:py-2.5 whitespace-nowrap font-bold text-slate-900 dark:text-white">
                          {valDisplay}
                        </td>

                        {/* 3. Status (Bullet Dot + Status, jika Offline gunakan abu-abu dengan border) */}
                        <td className="px-4 py-2 sm:px-5 sm:py-2.5 whitespace-nowrap">
                          {isRowOffline ? (
                            <div className="flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0 border border-slate-300 dark:border-slate-600" />
                              <span>Offline</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                              <span>Online</span>
                            </div>
                          )}
                        </td>

                        {/* 4. Kondisi (Bullet Dot Warna Sesuai Severity) */}
                        <td className="px-4 py-2 sm:px-5 sm:py-2.5 whitespace-nowrap">
                          <div className={`flex items-center gap-1.5 font-medium ${
                            isRowOffline || rowKondisi === '-'
                              ? 'text-slate-400'
                              : isNormal
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : isWarning
                              ? 'text-amber-500 dark:text-amber-400'
                              : isCritical
                              ? 'text-rose-500 dark:text-rose-400'
                              : 'text-slate-500'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              isRowOffline || rowKondisi === '-'
                                ? 'bg-slate-400 border border-slate-300 dark:border-slate-600'
                                : isNormal
                                ? 'bg-emerald-500'
                                : isWarning
                                ? 'bg-amber-500'
                                : isCritical
                                ? 'bg-rose-500'
                                : 'bg-slate-400'
                            }`} />
                            <span>{isRowOffline ? '-' : rowKondisi}</span>
                          </div>
                        </td>

                        {/* 5. Keterangan */}
                        <td className="px-4 py-2 sm:px-5 sm:py-2.5 text-slate-600 dark:text-slate-400 font-normal">
                          {row.keterangan || (isRowOffline ? 'Perangkat sensor dalam keadaan offline' : '-')}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="px-5 py-12 text-center text-slate-400">
                      Tidak ada catatan riwayat data sensor untuk periode ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 5. Paginasi: Info Jumlah Data & Tombol < 1 2 3 4 > */}
        {/* ========================================================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 pt-0.5 shrink-0">
          <div className="flex items-center gap-2">
            <span>
              Menampilkan {startEntry} – {endEntry} dari {totalRows} data
            </span>
            {isPageChanging && (
              <span className="inline-flex items-center gap-1 text-[11px] text-blue-500 font-medium animate-pulse">
                <svg className="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Memuat...</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Tombol Sebelumnya (<) */}
            <button
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1 || loading || isPageChanging}
              className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 active:scale-95 cursor-pointer"
              title="Halaman Sebelumnya"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* Angka Halaman */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => {
              const isActive = pg === currentPage;
              return (
                <button
                  key={pg}
                  type="button"
                  onClick={() => handlePageChange(pg)}
                  disabled={loading || isPageChanging}
                  className={`w-8 h-8 rounded-lg text-xs font-semibold flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs font-bold'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {pg}
                </button>
              );
            })}

            {/* Tombol Selanjutnya (>) */}
            <button
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages || loading || isPageChanging}
              className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 active:scale-95 cursor-pointer"
              title="Halaman Selanjutnya"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 6. Footer Modal: Tombol "Import Riwayat" & "Export Riwayat" */}
        {/* ========================================================= */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0">
          {/* Tombol Import Riwayat (Outlined) */}
          <button
            type="button"
            onClick={() => {
              if (onOpenImport) onOpenImport(sensor);
            }}
            className="px-5 py-2.5 rounded-xl border border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v10m0 0l-3.5-3.5M12 14l3.5-3.5" />
            </svg>
            <span>Import Riwayat</span>
          </button>

          {/* Tombol Export Riwayat (Filled Blue) */}
          <button
            type="button"
            onClick={() => {
              if (onOpenExport) onOpenExport(sensor);
            }}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 14V4m0 0l-3.5 3.5M12 4l3.5 3.5" />
            </svg>
            <span>Export Riwayat</span>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};
