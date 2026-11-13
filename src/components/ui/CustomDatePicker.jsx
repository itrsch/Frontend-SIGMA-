/**
 * @file CustomDatePicker.jsx
 * @description Komponen Dropdown Kalender Tanggal Interaktif
 * Sesuai Desain UI/UX Figma Sistem Monitoring Server RS Citra Husada Jember.
 * 
 * FITUR:
 * 1. Tampilan Tanggal (Default) dengan navigasi bulan instan.
 * 2. Mode Tampilan Bertingkat:
 *    - Klik nama Bulan -> Buka grid 12 Bulan (Jan - Des).
 *    - Klik angka Tahun -> Buka grid Rentang 12 Tahun (misal 2020 - 2031) dengan tombol panah melompat per dekade.
 * 3. Pintasan "Hari Ini", tombol "Hapus", dan format penanggalan yang konsisten.
 */

import { useState, useRef, useEffect } from 'react';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const SHORT_MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

// Format string YYYY-MM-DD
const formatDateKey = (year, month, day) => {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
};

// Format tampilan teks di input (e.g. "1 Sep 2026")
const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  return `${day} ${SHORT_MONTH_NAMES[month] || ''} ${year}`;
};

export function CustomDatePicker({
  value = '',
  onChange,
  placeholder = 'Pilih tanggal',
  align = 'left',
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Parsing tanggal awal atau default ke hari ini
  const today = new Date();
  const todayKey = formatDateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const initialDate = value ? new Date(value) : today;
  const [viewYear, setViewYear] = useState(() =>
    isNaN(initialDate.getTime()) ? today.getFullYear() : initialDate.getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(() =>
    isNaN(initialDate.getTime()) ? today.getMonth() : initialDate.getMonth()
  );

  // Mode Tampilan: 'date' (tanggal) | 'month' (pilih bulan) | 'year' (pilih rentang tahun)
  const [viewMode, setViewMode] = useState('date');

  // Awal rentang dekade tahun (kelipatan 12 tahun, misal 2016-2027, 2024-2035)
  const [yearRangeStart, setYearRangeStart] = useState(() =>
    Math.floor(viewYear / 12) * 12
  );

  // Sinkronisasi view saat value berubah dari luar
  useEffect(() => {
    if (value) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) {
        setViewYear(d.getFullYear());
        setViewMonth(d.getMonth());
      }
    }
  }, [value]);

  // Sinkronisasi rentang tahun saat viewYear berubah
  useEffect(() => {
    setYearRangeStart(Math.floor(viewYear / 12) * 12);
  }, [viewYear]);

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setViewMode('date');
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Navigasi Bulan (mode date)
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Pilih Hari Ini
  const handleSelectToday = () => {
    const now = new Date();
    const tYear = now.getFullYear();
    const tMonth = now.getMonth();
    const key = formatDateKey(tYear, tMonth, now.getDate());
    setViewYear(tYear);
    setViewMonth(tMonth);
    onChange(key);
    setIsOpen(false);
    setViewMode('date');
  };

  // Pilih Tanggal
  const handleSelectDate = (dateKey) => {
    onChange(dateKey);
    setIsOpen(false);
    setViewMode('date');
  };

  // Logika Pembuatan Grid Hari
  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Minggu
  const daysInCurrentMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

  // Hari-hari sisa bulan sebelumnya
  const prevMonthCells = [];
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    const m = viewMonth === 0 ? 11 : viewMonth - 1;
    const y = viewMonth === 0 ? viewYear - 1 : viewYear;
    prevMonthCells.push({
      day,
      dateKey: formatDateKey(y, m, day),
      isCurrentMonth: false,
    });
  }

  // Hari-hari bulan aktif
  const currentMonthCells = [];
  for (let d = 1; d <= daysInCurrentMonth; d++) {
    currentMonthCells.push({
      day: d,
      dateKey: formatDateKey(viewYear, viewMonth, d),
      isCurrentMonth: true,
    });
  }

  // Hari-hari awal bulan berikutnya (menggenapi grid kelipatan 7)
  const totalSoFar = prevMonthCells.length + currentMonthCells.length;
  const nextMonthCellsCount = totalSoFar % 7 === 0 ? 0 : 7 - (totalSoFar % 7);
  const nextMonthCells = [];
  for (let d = 1; d <= nextMonthCellsCount; d++) {
    const m = viewMonth === 11 ? 0 : viewMonth + 1;
    const y = viewMonth === 11 ? viewYear + 1 : viewYear;
    nextMonthCells.push({
      day: d,
      dateKey: formatDateKey(y, m, d),
      isCurrentMonth: false,
    });
  }

  const calendarGrid = [...prevMonthCells, ...currentMonthCells, ...nextMonthCells];

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* Trigger Box Input */}
      <div className="relative flex items-center">
        <div className="absolute left-3.5 pointer-events-none text-slate-400">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" strokeLinecap="round" />
            <line x1="8" y1="2" x2="8" y2="6" strokeLinecap="round" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setIsOpen(!isOpen);
            setViewMode('date');
          }}
          className={`w-full pl-10 pr-8 py-2 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between cursor-pointer ${
            isOpen
              ? 'border-blue-500 ring-2 ring-blue-500/20 bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
          }`}
        >
          <span className={value ? 'font-medium text-slate-800 dark:text-slate-100 truncate' : 'text-slate-400 dark:text-slate-500 truncate'}>
            {value ? formatDisplayDate(value) : placeholder}
          </span>
        </button>

        {/* Tombol Hapus Tanggal */}
        {value && !disabled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            className="absolute right-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer transition-colors"
            title="Hapus pilihan tanggal"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Pop-up Dropdown Kalender Interaktif */}
      {isOpen && (
        <div
          className={`absolute mt-1.5 z-40 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150 w-72 sm:w-76 select-none ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {/* ======================================================== */}
          {/* HEADER KALENDER SESUAI VIEW MODE                         */}
          {/* ======================================================== */}
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
            {/* 1. Tombol Panah Mundur (<) */}
            <button
              type="button"
              onClick={() => {
                if (viewMode === 'date') handlePrevMonth();
                else if (viewMode === 'month') setViewYear((y) => y - 1);
                else if (viewMode === 'year') setYearRangeStart((y) => y - 12);
              }}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={
                viewMode === 'date'
                  ? 'Bulan sebelumnya'
                  : viewMode === 'month'
                  ? 'Tahun sebelumnya'
                  : '12 Tahun sebelumnya'
              }
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            {/* 2. Judul Tengah Interaktif */}
            {viewMode === 'date' && (
              <div className="flex items-center gap-1">
                {/* Tombol Klik Bulan */}
                <button
                  type="button"
                  onClick={() => setViewMode('month')}
                  className="px-2 py-0.5 rounded-lg text-xs sm:text-sm font-bold text-slate-800 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                  title="Pilih Bulan dari Grid"
                >
                  {MONTH_NAMES[viewMonth]}
                </button>
                {/* Tombol Klik Tahun */}
                <button
                  type="button"
                  onClick={() => {
                    setYearRangeStart(Math.floor(viewYear / 12) * 12);
                    setViewMode('year');
                  }}
                  className="px-2 py-0.5 rounded-lg text-xs sm:text-sm font-bold text-slate-800 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                  title="Pilih Rentang Tahun dari Grid"
                >
                  {viewYear}
                </button>
              </div>
            )}

            {viewMode === 'month' && (
              <button
                type="button"
                onClick={() => {
                  setYearRangeStart(Math.floor(viewYear / 12) * 12);
                  setViewMode('year');
                }}
                className="px-2.5 py-1 rounded-lg text-xs sm:text-sm font-bold text-slate-800 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer flex items-center gap-1.5"
                title="Klik untuk memilih rentang tahun"
              >
                <span>Tahun {viewYear}</span>
                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            )}

            {viewMode === 'year' && (
              <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white tracking-wide">
                {yearRangeStart} - {yearRangeStart + 11}
              </span>
            )}

            {/* 3. Tombol Panah Maju (>) */}
            <button
              type="button"
              onClick={() => {
                if (viewMode === 'date') handleNextMonth();
                else if (viewMode === 'month') setViewYear((y) => y + 1);
                else if (viewMode === 'year') setYearRangeStart((y) => y + 12);
              }}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={
                viewMode === 'date'
                  ? 'Bulan berikutnya'
                  : viewMode === 'month'
                  ? 'Tahun berikutnya'
                  : '12 Tahun berikutnya'
              }
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* ======================================================== */}
          {/* BODY KALENDER SESUAI VIEW MODE                           */}
          {/* ======================================================== */}

          {/* MODE 1: GRID TANGGAL (DATE VIEW) */}
          {viewMode === 'date' && (
            <>
              {/* Baris Nama Hari: Min, Sen, Sel, Rab, Kam, Jum, Sab */}
              <div className="grid grid-cols-7 mb-2">
                {DAY_NAMES.map((name) => (
                  <div
                    key={name}
                    className="text-center text-xs font-semibold text-slate-400 dark:text-slate-500 py-0.5"
                  >
                    {name}
                  </div>
                ))}
              </div>

              {/* Grid Tanggal */}
              <div className="grid grid-cols-7 gap-y-1.5 place-items-center">
                {calendarGrid.map((cell, idx) => {
                  const isSelected = value === cell.dateKey;
                  const isToday = todayKey === cell.dateKey;

                  return (
                    <button
                      key={`${cell.dateKey}-${idx}`}
                      type="button"
                      onClick={() => handleSelectDate(cell.dateKey)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-600 text-white font-bold shadow-sm'
                          : isToday
                          ? 'border border-blue-600 text-blue-600 font-bold hover:bg-blue-50 dark:hover:bg-blue-950/40'
                          : cell.isCurrentMonth
                          ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium'
                          : 'text-slate-300 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* MODE 2: GRID 12 BULAN (MONTH VIEW) */}
          {viewMode === 'month' && (
            <div className="grid grid-cols-3 gap-2 py-1">
              {MONTH_NAMES.map((mName, idx) => {
                const isSelectedMonth = viewMonth === idx;
                const isRealCurrentMonth = today.getMonth() === idx && today.getFullYear() === viewYear;

                return (
                  <button
                    key={mName}
                    type="button"
                    onClick={() => {
                      setViewMonth(idx);
                      setViewMode('date');
                    }}
                    className={`py-2 px-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-center ${
                      isSelectedMonth
                        ? 'bg-blue-600 text-white font-bold shadow-sm'
                        : isRealCurrentMonth
                        ? 'border border-blue-600 text-blue-600 font-bold hover:bg-blue-50 dark:hover:bg-blue-950/40'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 border border-transparent'
                    }`}
                  >
                    {SHORT_MONTH_NAMES[idx]}
                  </button>
                );
              })}
            </div>
          )}

          {/* MODE 3: GRID 12 TAHUN (YEAR RANGE VIEW) */}
          {viewMode === 'year' && (
            <div className="grid grid-cols-3 gap-2 py-1">
              {Array.from({ length: 12 }, (_, i) => yearRangeStart + i).map((yr) => {
                const isSelectedYear = viewYear === yr;
                const isRealCurrentYear = today.getFullYear() === yr;

                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      setViewYear(yr);
                      setViewMode('month');
                    }}
                    className={`py-2 px-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-center font-mono ${
                      isSelectedYear
                        ? 'bg-blue-600 text-white font-bold shadow-sm'
                        : isRealCurrentYear
                        ? 'border border-blue-600 text-blue-600 font-bold hover:bg-blue-50 dark:hover:bg-blue-950/40'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 border border-transparent'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          )}

          {/* ======================================================== */}
          {/* FOOTER PEMBATAS BAWAH DENGAN PINTASAN                    */}
          {/* ======================================================== */}
          <div className="border-t border-slate-100 dark:border-slate-800 mt-3 pt-2.5 flex items-center justify-between">
            <button
              type="button"
              onClick={handleSelectToday}
              className="text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors cursor-pointer"
            >
              Hari Ini
            </button>

            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setIsOpen(false);
                  setViewMode('date');
                }}
                className="text-xs text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
              >
                Hapus
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
