/**
 * @file SensorHistoryModal.jsx
 * @description Modal Pop-up Ekspor & Impor Catatan Riwayat Sensor
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 * 
 * Sesuai Desain UI/UX Figma:
 * 1. Tampilan Awal Ekspor:
 *    - Seluruh border input berwarna abu-abu (border-slate-200 / border-slate-700), bukan merah.
 *    - Sensor *: Placeholder "Cari sensor" saat belum ada sensor dipilih, atau pill "Semua Sensor ✕" / chip sensor saat dipilih.
 *    - Rentang Waktu *: Placeholder "Pilih rentang waktu" saat belum ada tanggal, atau teks rentang tanggal saat terisi.
 *    - Format File *: Kartu Excel (.xlsx) dan PDF (.pdf) dengan indikator lingkaran circular radio/checkbox di sudut kanan atas.
 *    - Footer: Tombol "Batal" dan "Export" (dengan ikon panah upload/export).
 * 2. Popover Kalender Rentang Tanggal:
 *    - Bagian header teks "Pilih Rentang Tanggal" telah dihapus sesuai instruksi.
 *    - Langsung menampilkan kotak display Tanggal Awal & Tanggal Akhir.
 *    - Kalender Pertama (Kiri): Khusus memilih dan hanya menyorot Tanggal Awal.
 *    - Kalender Kedua (Kanan): Khusus memilih dan hanya menyorot Tanggal Akhir.
 *    - Footer: Keterangan rentang terpilih, tombol Batal, dan Terapkan.
 */

import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { sensorService } from '../../services/sensorService';
import { showSuccessToast } from '../../utils/toast';
import { CustomSelect } from '../ui/CustomSelect';

// 9 Sensor Resmi SIGMA RS Citra Husada Jember (Fallback and Reference)
const DEFAULT_SENSORS = [
  { id: 1, sensor_code: 'SHU-01', sensor_name: 'Suhu Ruang Server' },
  { id: 2, sensor_code: 'SHU-02', sensor_name: 'Suhu Rak Server' },
  { id: 3, sensor_code: 'HUM-01', sensor_name: 'Kelembapan Ruang Server' },
  { id: 4, sensor_code: 'HUM-02', sensor_name: 'Kelembapan Rak Server' },
  { id: 5, sensor_code: 'SMK-01', sensor_name: 'Deteksi Asap' },
  { id: 6, sensor_code: 'DOOR-01', sensor_name: 'Pintu Ruang Server' },
  { id: 7, sensor_code: 'MOV-01', sensor_name: 'Deteksi Gerakan' },
  { id: 8, sensor_code: 'VBR-01', sensor_name: 'Deteksi Getaran' },
  { id: 9, sensor_code: 'LEAK-01', sensor_name: 'Deteksi Kebocoran Air' },
];

const getSensorId = (sensor) => {
  if (!sensor) return '';
  return String(sensor.sensor_code || sensor.sensor_id || sensor.id || '');
};

const getSensorDisplayName = (sensor) => {
  if (!sensor) return '';
  const code = (sensor.sensor_code || sensor.sensor_id || String(sensor.id || '')).toUpperCase();
  const name = (sensor.sensor_name || sensor.name || '').toLowerCase();
  if (code.includes('SMK') || name.includes('asap')) return 'Asap';
  if (code.includes('DOOR') || name.includes('pintu')) return 'Pintu';
  if (code.includes('MOV') || name.includes('gerak')) return 'Gerakan';
  if (code.includes('VBR') || name.includes('getar')) return 'Getaran';
  if (code.includes('LEAK') || name.includes('bocor')) return 'Kebocoran';
  if (code.includes('SHU-01') || name.includes('suhu ruang')) return 'Suhu Ruang Server';
  if (code.includes('SHU-02') || name.includes('suhu rak')) return 'Suhu Rak Server';
  if (code.includes('HUM-01') || name.includes('kelembapan ruang')) return 'Kelembapan Ruang Server';
  if (code.includes('HUM-02') || name.includes('kelembapan rak')) return 'Kelembapan Rak Server';
  return sensor.sensor_name || sensor.name || code;
};

// Format ukuran file (e.g. 256 KB, 1.2 MB)
const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
};

// Ikon berkas untuk kartu file pada Modal Impor
const getFileIcon = (filename = '') => {
  const ext = filename.split('.').pop()?.toLowerCase();
  if (ext === 'xlsx' || ext === 'xls') {
    return (
      <svg viewBox="0 0 32 32" className="w-8 h-8 shrink-0" fill="none">
        <rect x="10" y="5" width="18" height="22" rx="2" fill="#107C41" />
        <rect x="13" y="8" width="13" height="16" fill="white" />
        <path d="M13 11h13M13 14h13M13 17h13M13 20h13" stroke="#107C41" strokeWidth="1" />
        <path d="M17 8v16M21 8v16" stroke="#107C41" strokeWidth="1" />
        <rect x="3" y="6" width="14" height="20" rx="2" fill="#0C6B37" />
        <path d="M6.5 11.5l7 9M13.5 11.5l-7 9" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (ext === 'pdf') {
    return (
      <svg viewBox="0 0 32 32" className="w-8 h-8 shrink-0" fill="none">
        <path d="M7 4C5.89543 4 5 4.89543 5 6V26C5 27.1046 5.89543 28 7 28H23C24.1046 28 25 27.1046 25 26V11L18 4H7Z" fill="#F43F5E" />
        <path d="M18 4V9C18 10.1046 18.8954 11 20 11H25L18 4Z" fill="#FECDD3" />
        <text x="14.5" y="21" fill="white" fontSize="7.5" fontWeight="900" fontFamily="-apple-system, BlinkMacSystemFont, sans-serif" letterSpacing="0.4" textAnchor="middle">PDF</text>
      </svg>
    );
  }
  return (
    <div className="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 shrink-0">
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    </div>
  );
};

const SHORT_MONTH_NAMES_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];

const MONTH_OPTIONS = SHORT_MONTH_NAMES_ID.map((name, idx) => ({
  value: idx,
  label: name,
}));

// Rentang tahun lengkap (2015 s.d. 2035)
const YEAR_OPTIONS = Array.from({ length: 21 }, (_, i) => 2015 + i).map((y) => ({
  value: y,
  label: String(y),
}));

const DAY_NAMES_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// Format string YYYY-MM-DD
const formatDateKey = (year, month, day) => {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

// Format tampilan e.g. "01 Mei 2026"
const formatDisplayDateID = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const dStr = String(day).padStart(2, '0');
  return `${dStr} ${SHORT_MONTH_NAMES_ID[month] || ''} ${year}`;
};

export function SensorHistoryModal({ mode, sensors = [], onClose, onImported, context = 'sensor' }) {
  const activeSensors = (sensors && sensors.length > 0) ? sensors : DEFAULT_SENSORS;

  // Refs
  const fileInputRef = useRef(null);
  const sensorDropdownRef = useRef(null);
  const dateRangeRef = useRef(null);

  // State Ekspor (Awalan Kosong Sesuai Gambar Figma)
  const [isAllSensorsSelected, setIsAllSensorsSelected] = useState(false);
  const [selectedSensorIds, setSelectedSensorIds] = useState([]);
  const [isSensorOpen, setIsSensorOpen] = useState(false);

  // Tanggal terkonfirmasi (Awalan kosong agar muncul placeholder "Pilih rentang waktu")
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Format berkas (Default: Excel 'xlsx' sesuai desain Figma)
  const [selectedFormat, setSelectedFormat] = useState('xlsx'); // 'xlsx' | 'pdf'

  // State Popover Kalender Rentang Tanggal
  const [isDateRangeOpen, setIsDateRangeOpen] = useState(false);
  const [tempStartDate, setTempStartDate] = useState('2026-05-01');
  const [tempEndDate, setTempEndDate] = useState('2026-05-31');

  // Kalender Bulan Kiri (Tanggal Awal) & Kanan (Tanggal Akhir)
  const [leftMonth, setLeftMonth] = useState(4); // 4 = Mei
  const [leftYear, setLeftYear] = useState(2026);
  const [rightMonth, setRightMonth] = useState(4); // 4 = Mei
  const [rightYear, setRightYear] = useState(2026);

  // State Bersama & Impor
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileRows, setFileRows] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  const invalidDates = Boolean(startDate && endDate && startDate > endDate);

  // Listener tombol Escape
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [busy, onClose]);

  // Listener klik di luar dropdown multi-sensor & popover kalender
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sensorDropdownRef.current && !sensorDropdownRef.current.contains(e.target)) {
        setIsSensorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  // ------------------------------------------
  // LOGIKA IMPOR
  // ------------------------------------------
  const handleProcessFile = (file) => {
    if (!file) return;
    setError('');
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'xlsx' && ext !== 'pdf') {
      setError('Format file tidak didukung. Harap unggah berkas dengan format .xlsx atau .pdf.');
      setSelectedFile(null);
      setFileRows([]);
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('Ukuran file maksimal 15 MB.');
      setSelectedFile(null);
      setFileRows([]);
      return;
    }
    setSelectedFile(file);
    setFileRows([]);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) handleProcessFile(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileRows([]);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImportSubmit = async () => {
    if (busy || (!selectedFile && !fileRows.length)) return;
    setBusy(true);
    setError('');
    try {
      const payload = selectedFile || fileRows;
      const result = await sensorService.importHistory(payload);
      const inserted = result?.data?.imported_rows ?? result?.inserted ?? 0;
      const skipped = result?.data?.skipped_rows ?? result?.skipped ?? 0;
      const total = result?.data?.total_rows ?? (inserted + skipped);
      showSuccessToast(
        result?.message || `Berhasil mengimpor ${total} baris riwayat sensor (${inserted} data baru disimpan, ${skipped} data duplikat dilewati).`,
        'Impor Berhasil'
      );
      if (onImported) await onImported();
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal mengimpor file. Pastikan data sesuai template.');
    } finally {
      setBusy(false);
    }
  };

  // ------------------------------------------
  // LOGIKA FILTER MULTI-SENSOR
  // ------------------------------------------
  const handleToggleAll = (checked) => {
    if (checked) {
      setIsAllSensorsSelected(true);
      setSelectedSensorIds([]);
    } else {
      setIsAllSensorsSelected(false);
      setSelectedSensorIds([]);
    }
  };


  const handleToggleSensor = (sensorId) => {
    if (isAllSensorsSelected) {
      setIsAllSensorsSelected(false);
      setSelectedSensorIds([sensorId]);
      return;
    }
    if (selectedSensorIds.includes(sensorId)) {
      const next = selectedSensorIds.filter((id) => id !== sensorId);
      setSelectedSensorIds(next);
    } else {
      const next = [...selectedSensorIds, sensorId];
      if (next.length >= activeSensors.length) {
        setIsAllSensorsSelected(true);
        setSelectedSensorIds([]);
      } else {
        setSelectedSensorIds(next);
      }
    }
  };

  // ------------------------------------------
  // LOGIKA DUA KALENDER TERPISAH (KIRI: AWAL, KANAN: AKHIR)
  // ------------------------------------------
  const handleLeftCalendarClick = (dKey) => {
    // Kalender Kiri HANYA mengatur Tanggal Awal
    setTempStartDate(dKey);
    // Jika tanggal akhir sudah ada dan lebih lampau dari tanggal awal, sesuaikan tanggal akhir
    if (tempEndDate && dKey > tempEndDate) {
      setTempEndDate(dKey);
    }
  };

  const handleRightCalendarClick = (dKey) => {
    // Kalender Kanan HANYA mengatur Tanggal Akhir
    setTempEndDate(dKey);
    // Jika tanggal awal sudah ada dan lebih besar dari tanggal akhir, sesuaikan tanggal awal
    if (tempStartDate && dKey < tempStartDate) {
      setTempStartDate(dKey);
    }
  };

  const handleApplyDateRange = () => {
    if (tempStartDate && tempEndDate) {
      setStartDate(tempStartDate);
      setEndDate(tempEndDate);
    } else if (tempStartDate) {
      setStartDate(tempStartDate);
      setEndDate(tempStartDate);
    }
    setIsDateRangeOpen(false);
  };

  const handleCancelDateRange = () => {
    setTempStartDate(startDate || '2026-05-01');
    setTempEndDate(endDate || '2026-05-31');
    setIsDateRangeOpen(false);
  };

  // Render 1 panel kalender bulan (isStartPicker = true untuk kalender kiri, false untuk kalender kanan)
  const renderCalendarMonth = (year, month, setMonth, setYear, isStartPicker) => {
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Min
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevMonthTotalDays = new Date(year, month, 0).getDate();

    const cells = [];

    // Hari dari bulan sebelumnya
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = prevMonthTotalDays - i;
      const prevM = month === 0 ? 11 : month - 1;
      const prevY = month === 0 ? year - 1 : year;
      cells.push({
        day: d,
        dateKey: formatDateKey(prevY, prevM, d),
        isCurrentMonth: false,
      });
    }

    // Hari dari bulan berjalan
    for (let d = 1; d <= totalDays; d++) {
      cells.push({
        day: d,
        dateKey: formatDateKey(year, month, d),
        isCurrentMonth: true,
      });
    }

    // Hari dari bulan berikutnya
    let nextD = 1;
    while (cells.length < 42) {
      const nextM = month === 11 ? 0 : month + 1;
      const nextY = month === 11 ? year + 1 : year;
      cells.push({
        day: nextD++,
        dateKey: formatDateKey(nextY, nextM, nextD - 1),
        isCurrentMonth: false,
      });
    }

    const handlePrevMonth = () => {
      if (month === 0) {
        setMonth(11);
        setYear(year - 1);
      } else {
        setMonth(month - 1);
      }
    };

    const handleNextMonth = () => {
      if (month === 11) {
        setMonth(0);
        setYear(year + 1);
      } else {
        setMonth(month + 1);
      }
    };

    return (
      <div className="flex-1 min-w-[240px]">
        {/* Navigation Bar Bulan & Tahun dengan CustomSelect Modern */}
        <div className="flex items-center justify-between mb-3 gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            title="Bulan sebelumnya"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="flex items-center gap-1.5 flex-1 justify-center min-w-0">
            {/* CustomSelect Bulan */}
            <div className="w-22 shrink-0">
              <CustomSelect
                value={month}
                onChange={(val) => setMonth(Number(val))}
                options={MONTH_OPTIONS}
                size="sm"
                rounded="rounded-lg"
                menuWidth="w-24"
              />
            </div>

            {/* CustomSelect Tahun */}
            <div className="w-24 shrink-0">
              <CustomSelect
                value={year}
                onChange={(val) => setYear(Number(val))}
                options={YEAR_OPTIONS}
                size="sm"
                rounded="rounded-lg"
                menuWidth="w-24"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            title="Bulan berikutnya"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Header Nama Hari: Min Sen Sel Rab Kam Jum Sab */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
          {DAY_NAMES_ID.map((dayName, idx) => (
            <span key={idx} className="text-[11px] font-semibold text-slate-400">
              {dayName}
            </span>
          ))}
        </div>

        {/* Grid 42 Hari */}
        <div className="grid grid-cols-7 gap-y-1 gap-x-0.5 text-center">
          {cells.map((cell, idx) => {
            // Sesuai permintaan: kalender pertama (kiri) HANYA menyorot tanggal awal, kalender kedua (kanan) HANYA menyorot tanggal akhir
            const isSelected = isStartPicker
              ? cell.dateKey === tempStartDate
              : cell.dateKey === tempEndDate;

            if (!cell.isCurrentMonth) {
              return (
                <div
                  key={idx}
                  className="h-7 flex items-center justify-center text-xs text-slate-300 dark:text-slate-600 select-none"
                >
                  {cell.day}
                </div>
              );
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (isStartPicker) {
                    handleLeftCalendarClick(cell.dateKey);
                  } else {
                    handleRightCalendarClick(cell.dateKey);
                  }
                }}
                className={`h-7 w-full text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer rounded-lg ${
                  isSelected
                    ? 'bg-blue-600 text-white font-bold shadow-xs'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {cell.day}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // ------------------------------------------
  // LOGIKA EKSPOR
  // ------------------------------------------
  const handleExportSubmit = async () => {
    if (busy || invalidDates || !selectedFormat) return;
    setBusy(true);
    setError('');
    const isAll = isAllSensorsSelected;
    const sensorIdsToExport = isAll ? [] : selectedSensorIds;
    try {
      await sensorService.downloadServerExport({
        sensor_ids: sensorIdsToExport,
        sensor_id: sensorIdsToExport.length === 1 ? sensorIdsToExport[0] : (isAll ? 'ALL' : sensorIdsToExport.join(',')),
        start_date: startDate,
        end_date: endDate,
        format: selectedFormat,
      });
      const successLabel = selectedFormat === 'pdf' ? 'Berkas PDF' : 'Berkas Excel (.xlsx)';
      showSuccessToast(
        `${successLabel} resmi berhasil diunduh dari server.`,
        'Unduh Berhasil'
      );
      onClose();
    } catch (serverErr) {
      setError(serverErr.message || 'Gagal mengekspor riwayat sensor. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  // ==========================================
  // TAMPILAN 1: MODAL IMPOR SESUAI GAMBAR 1 (SENSOR) & GAMBAR 2 (REPORT)
  // ==========================================
  if (mode === 'import') {
    const isReportContext = context === 'report';
    const importTitle = isReportContext ? 'Import Report' : 'Import Riwayat Sensor';
    const importSubtitle = isReportContext
      ? 'Pilih file sensor yang ingin diimport ke dalam sistem.'
      : 'Pilih file riwayat sensor yang ingin diimport ke dalam sistem.';

    const importModalContent = (
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-title"
        onClick={(e) => {
          if (e.target === e.currentTarget && !busy) onClose();
        }}
      >
        <div className="w-full max-w-[620px] rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 sm:p-7 shadow-2xl transition-all space-y-4">
          {/* Header Modal */}
          <div className="flex items-start justify-between">
            <div>
              <h2 id="import-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {importTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {importSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 -mr-1 -mt-1 cursor-pointer"
              title="Tutup"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Area Drag & Drop File */}
          <div>
            <label className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 block mb-2">
              Pilih File
            </label>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleProcessFile(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl py-9 px-6 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
                  : 'border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 bg-white dark:bg-slate-900'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="w-12 h-12 mx-auto mb-3 text-blue-500 flex items-center justify-center">
                <svg className="w-11 h-11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200">
                <span className="font-bold text-slate-900 dark:text-white">Klik untuk memilih file</span> atau drag and drop
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Format yang didukung: .xlsx, .pdf
              </p>
            </div>
          </div>

          {/* Kartu Berkas Terpilih (Jika sudah ada file) */}
          {selectedFile && (
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                {getFileIcon(selectedFile.name)}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                disabled={busy}
                className="text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors cursor-pointer"
                title="Hapus berkas"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* Pesan Info Kotak Biru */}
          <div className="bg-[#EFF6FF] dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/40 rounded-2xl p-4 flex items-start gap-3">
            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path strokeLinecap="round" d="M12 16v-4m0-4h.01" />
            </svg>
            <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed font-normal">
              Gunakan file hasil Export Riwayat Sensor atau Export Report dari SIGMA (.xlsx atau .pdf) sebagai acuan impor. Pertahankan header dan struktur tabel agar data dapat dibaca sistem.
            </p>
          </div>

          {/* Pesan Error */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs">
              {error}
            </div>
          )}

          {/* Footer Tombol Aksi */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleImportSubmit}
              disabled={busy || !selectedFile}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all cursor-pointer"
            >
              {busy ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Mengimpor...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <span>Import</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );

    return typeof document !== 'undefined'
      ? createPortal(importModalContent, document.body)
      : importModalContent;
  }

  // ==========================================
  // TAMPILAN 2: MODAL EKSPOR SESUAI UI/UX FIGMA & GAMBAR 3
  // ==========================================
  const isReportExport = context === 'report';
  const exportTitle = isReportExport ? 'Export Report' : 'Export Riwayat Sensor';
  const exportSubtitle = isReportExport
    ? 'Pilih rentang waktu data yang ingin diekspor.'
    : 'Pilih sensor dan rentang waktu data yang ingin diekspor.';

  const exportModalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="w-full max-w-[620px] rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 sm:p-7 shadow-2xl transition-all space-y-4 max-h-[92vh] overflow-y-auto custom-scrollbar">
        {/* Header Modal */}
        <div className="flex items-start justify-between">
          <div>
            <h2 id="export-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {exportTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {exportSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 -mr-1 -mt-1 cursor-pointer"
            title="Tutup"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 1. Field: Sensor * (HANYA MUNCUL DI EXPORT SENSOR, TIDAK ADA DI EXPORT REPORT SESUAI GAMBAR 3) */}
        {!isReportExport && (
          <div>
            <div className="mb-1.5">
              <label className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-0.5">
                <span>Sensor</span>
                <span className="text-rose-500 font-bold">*</span>
              </label>
            </div>

            <div className="relative" ref={sensorDropdownRef}>
              <div
                onClick={() => setIsSensorOpen(!isSensorOpen)}
                className={`w-full min-h-[46px] px-3.5 py-2 rounded-2xl border bg-white dark:bg-slate-900 flex items-center justify-between transition-colors cursor-pointer select-none ${
                  isSensorOpen
                    ? 'border-[#2563EB] ring-2 ring-blue-500/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className="flex flex-wrap items-center gap-1.5 flex-1 pr-2 min-w-0">
                  {isAllSensorsSelected ? (
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-xl text-xs font-semibold bg-[#F0F6FE] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 border border-[#BFDBFE] dark:border-blue-800/80">
                      <span>Semua Sensor</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleAll(false);
                        }}
                        className="hover:text-rose-500 text-[#2563EB] dark:text-blue-400 cursor-pointer ml-0.5"
                        title="Ubah pilihan sensor"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  ) : selectedSensorIds.length === 0 ? (
                    <span className="text-xs text-slate-400">Cari sensor</span>
                  ) : (
                    selectedSensorIds.map((id) => {
                      const s = activeSensors.find((item) => getSensorId(item) === id);
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-[#F0F6FE] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 border border-[#BFDBFE] dark:border-blue-800/80"
                        >
                          <span>{s ? getSensorDisplayName(s) : id}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleSensor(id);
                            }}
                            className="hover:text-rose-500 text-[#2563EB] dark:text-blue-400 cursor-pointer ml-0.5"
                            title="Hapus sensor"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </span>
                      );
                    })
                  )}
                </div>

                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isSensorOpen ? 'text-[#2563EB]' : 'rotate-180 text-slate-400'
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                </svg>
              </div>

              {/* Menu Dropdown Opsi Sensor (Sesuai Gambar UI/UX) */}
              {isSensorOpen && (
                <div className="absolute left-0 right-0 w-full mt-2 z-30 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden p-2 space-y-1 animate-in fade-in zoom-in-95 duration-100 max-h-72 overflow-y-auto custom-scrollbar">
                  {/* 1. Opsi Semua Sensor */}
                  <div
                    onClick={() => handleToggleAll(!isAllSensorsSelected)}
                    className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors ${
                      isAllSensorsSelected
                        ? 'bg-[#F0F6FE] dark:bg-blue-950/60 text-slate-900 dark:text-white'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {isAllSensorsSelected ? (
                      <div className="w-5 h-5 rounded-md bg-[#2563EB] text-white flex items-center justify-center shrink-0 transition-colors shadow-2xs">
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-md border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shrink-0 transition-colors" />
                    )}
                    <span className="text-sm font-semibold">Semua Sensor</span>
                  </div>

                  {/* 2. Daftar 9 Sensor */}
                  {activeSensors.map((sensor) => {
                    const sId = getSensorId(sensor);
                    const sName = getSensorDisplayName(sensor);
                    const isChecked = !isAllSensorsSelected && selectedSensorIds.includes(sId);

                    return (
                      <div
                        key={sId}
                        onClick={() => handleToggleSensor(sId)}
                        className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors ${
                          isChecked
                            ? 'bg-[#F0F6FE] dark:bg-blue-950/60 text-slate-900 dark:text-white'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {isChecked ? (
                          <div className="w-5 h-5 rounded-md bg-[#2563EB] text-white flex items-center justify-center shrink-0 transition-colors shadow-2xs">
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-md border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shrink-0 transition-colors" />
                        )}
                        <span className="text-sm font-semibold">{sName}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. Field: Rentang Waktu * (Border Abu-abu, Placeholder "Pilih rentang waktu") */}
        <div>
          <div className="mb-1.5">
            <label className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-0.5">
              <span>Rentang Waktu</span>
              <span className="text-rose-500 font-bold">*</span>
            </label>
          </div>

          <div className="relative" ref={dateRangeRef}>
            <div
              onClick={() => {
                if (!isDateRangeOpen) {
                  setTempStartDate(startDate || '2026-05-01');
                  setTempEndDate(endDate || '2026-05-31');
                }
                setIsDateRangeOpen(!isDateRangeOpen);
              }}
              className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600 flex items-center justify-between transition-colors cursor-pointer ${
                isDateRangeOpen ? 'ring-2 ring-blue-500/20 border-blue-500' : ''
              }`}
            >
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 min-w-0">
                <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {startDate && endDate ? (
                  <span className="truncate">
                    {formatDisplayDateID(startDate)} – {formatDisplayDateID(endDate)}
                  </span>
                ) : (
                  <span className="text-slate-400">Pilih rentang waktu</span>
                )}
              </div>

              <svg
                className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                  isDateRangeOpen ? 'rotate-180' : ''
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>

            {/* Panel Rentang Tanggal Kalender Ganda (Rapi & Tidak Terpotong) */}
            {isDateRangeOpen && (
              <div className="mt-2.5 bg-slate-50/80 dark:bg-slate-800/50 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 p-4 sm:p-5 shadow-sm space-y-3.5 animate-in fade-in zoom-in-95 duration-150 w-full">
                {/* Kotak Display Tanggal Awal & Tanggal Akhir */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700/80">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                      Tanggal Awal
                    </span>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                      <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{formatDisplayDateID(tempStartDate)}</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700/80">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                      Tanggal Akhir
                    </span>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                      <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{formatDisplayDateID(tempEndDate)}</span>
                    </div>
                  </div>
                </div>

                {/* Dua Kalender Berdampingan */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                  {renderCalendarMonth(leftYear, leftMonth, setLeftMonth, setLeftYear, true)}
                  {renderCalendarMonth(rightYear, rightMonth, setRightMonth, setRightYear, false)}
                </div>

                {/* Footer Popover: Keterangan Rentang & Tombol Aksi */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4">
                  <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-blue-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>
                      Rentang terpilih:{' '}
                      <strong className="text-slate-900 dark:text-white font-semibold">
                        {formatDisplayDateID(tempStartDate)} – {formatDisplayDateID(tempEndDate)}
                      </strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCancelDateRange}
                      className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyDateRange}
                      className="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                    >
                      Terapkan
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3. Field: Format File * (Kartu Excel & PDF dengan Radio Bulat di Sudut Kanan Atas) */}
        <div>
          <div className="mb-2">
            <label className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-0.5">
              <span>Format File</span>
              <span className="text-rose-500 font-bold">*</span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {/* Kartu Excel */}
            <div
              onClick={() => setSelectedFormat('xlsx')}
              className={`relative p-4 rounded-2xl border transition-all cursor-pointer ${
                (selectedFormat === 'xlsx')
                  ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/20 ring-2 ring-blue-500/10'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-900'
              }`}
            >
              {/* Radio Indicator */}
              <div className="absolute top-3.5 right-3.5">
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                    (selectedFormat === 'xlsx')
                      ? 'border-blue-600 bg-blue-600'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                  }`}
                >
                  {(selectedFormat === 'xlsx') && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
              </div>

              {/* Icon Excel */}
              <div className="w-10 h-10 mb-2.5 flex items-center justify-center">
                <svg className="w-9 h-9" viewBox="0 0 48 48" fill="none">
                  <path d="M29 6H11C9.89543 6 9 6.89543 9 8V40C9 41.1046 9.89543 42 11 42H37C38.1046 42 39 41.1046 39 40V16L29 6Z" fill="#107C41" />
                  <path d="M29 6V16H39L29 6Z" fill="#21A366" />
                  <rect x="7" y="14" width="20" height="20" rx="3" fill="#185C37" />
                  <path d="M13 19L17 24L13 29H15.5L18.2 25.3L20.9 29H23.4L19.4 24L23.4 19H20.9L18.2 22.7L15.5 19H13Z" fill="white" />
                </svg>
              </div>

              <h4 className="text-sm font-bold text-slate-800 dark:text-white">Excel</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 leading-snug">
                Format Microsoft Excel dengan multiple sheet.
              </p>
            </div>

            {/* Kartu PDF */}
            <div
              onClick={() => setSelectedFormat('pdf')}
              className={`relative p-4 rounded-2xl border transition-all cursor-pointer ${
                (selectedFormat === 'pdf')
                  ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/20 ring-2 ring-blue-500/10'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-900'
              }`}
            >
              {/* Radio Indicator */}
              <div className="absolute top-3.5 right-3.5">
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                    (selectedFormat === 'pdf')
                      ? 'border-blue-600 bg-blue-600'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                  }`}
                >
                  {(selectedFormat === 'pdf') && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
              </div>

              {/* Icon PDF */}
              <div className="w-10 h-10 mb-2.5 flex items-center justify-center">
                <svg className="w-9 h-9" viewBox="0 0 48 48" fill="none">
                  <path d="M29 6H11C9.89543 6 9 6.89543 9 8V40C9 41.1046 9.89543 42 11 42H37C38.1046 42 39 41.1046 39 40V16L29 6Z" fill="#E23636" />
                  <path d="M29 6V16H39L29 6Z" fill="#F45B5B" />
                  <path d="M15 28V20H18C19.1 20 20 20.9 20 22C20 23.1 19.1 24 18 24H16.5V28H15ZM16.5 22.5H18C18.3 22.5 18.5 22.3 18.5 22C18.5 21.7 18.3 21.5 18 21.5H16.5V22.5Z" fill="white" />
                  <path d="M22 28V20H25C26.7 20 28 21.3 28 23V25C28 26.7 26.7 28 25 28H22ZM23.5 26.5H25C25.8 26.5 26.5 25.8 26.5 25V23C26.5 22.2 25.8 21.5 25 21.5H23.5V26.5Z" fill="white" />
                  <path d="M30 28V20H34.5V21.5H31.5V23.2H34V24.7H31.5V28H30Z" fill="white" />
                </svg>
              </div>

              <h4 className="text-sm font-bold text-slate-800 dark:text-white">PDF</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 leading-snug">
                Format dokumen yang siap dicetak.
              </p>
            </div>
          </div>
        </div>

        {/* 4. Alert Box Biru Sesuai Gambar */}
        <div className="bg-[#EFF6FF] dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/40 rounded-2xl p-4 flex items-start gap-3">
          <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path strokeLinecap="round" d="M12 16v-4m0-4h.01" />
          </svg>
          <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed font-normal">
            Data yang diekspor akan mengikuti sensor dan rentang waktu yang dipilih.
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-medium">
            {error}
          </div>
        )}

        {/* 5. Footer Modal: Batal & Export */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleExportSubmit}
            disabled={busy || invalidDates || !selectedFormat}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all cursor-pointer"
          >
            {busy ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Mengekspor...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Export</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(exportModalContent, document.body)
    : exportModalContent;
}
