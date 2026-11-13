/**
 * @file CustomDateRangePicker.jsx
 * @description Komponen Popover Kalender Rentang Tanggal Ganda (Dual Calendar)
 * Konsisten 100% dengan Desain UI/UX RS Citra Husada Jember di Reports & SensorHistoryModal.
 * Mendukung pemilihan Tanggal Awal & Tanggal Akhir secara visual berdampingan,
 * navigasi cepat bulan & tahun menggunakan CustomSelect yang rounded,
 * serta tombol Batal, Terapkan, dan Bersihkan.
 */

import { useState, useRef, useEffect, useMemo } from 'react';
import { CustomSelect } from './CustomSelect';

const SHORT_MONTH_NAMES_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const MONTH_OPTIONS = SHORT_MONTH_NAMES_ID.map((name, idx) => ({
  value: idx,
  label: name,
}));

const YEAR_OPTIONS = Array.from({ length: 26 }, (_, i) => 2015 + i).map((y) => ({
  value: y,
  label: String(y),
}));

const DAY_NAMES_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const formatDisplayDateID = (dateStr) => {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  return `${day} ${SHORT_MONTH_NAMES_ID[month] || ''} ${year}`;
};

const buildMonthCalendarDays = (year, month) => {
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const days = [];

  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    days.push({
      dayNumber: daysInPrevMonth - i,
      monthType: 'prev',
      dateKey: null,
    });
  }

  for (let d = 1; d <= daysInCurrentMonth; d++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    days.push({
      dayNumber: d,
      monthType: 'current',
      dateKey: `${year}-${mm}-${dd}`,
    });
  }

  const remaining = 42 - days.length;
  for (let d = 1; d <= remaining; d++) {
    days.push({
      dayNumber: d,
      monthType: 'next',
      dateKey: null,
    });
  }

  return days;
};

export function CustomDateRangePicker({
  startDate = '',
  endDate = '',
  onChange,
  placeholder = 'Pilih rentang waktu',
  disabled = false,
  error = false,
  className = '',
  align = 'left',
  allowClear = true,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const today = useMemo(() => new Date(), []);
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth();

  const [tempStartDate, setTempStartDate] = useState(startDate);
  const [tempEndDate, setTempEndDate] = useState(endDate);

  const [leftYear, setLeftYear] = useState(() => {
    if (startDate) {
      const d = new Date(startDate);
      if (!isNaN(d.getTime())) return d.getFullYear();
    }
    return todayYear;
  });

  const [leftMonth, setLeftMonth] = useState(() => {
    if (startDate) {
      const d = new Date(startDate);
      if (!isNaN(d.getTime())) return d.getMonth();
    }
    return todayMonth;
  });

  const [rightYear, setRightYear] = useState(() => {
    if (endDate) {
      const d = new Date(endDate);
      if (!isNaN(d.getTime())) return d.getFullYear();
    }
    return todayMonth === 11 ? todayYear + 1 : todayYear;
  });

  const [rightMonth, setRightMonth] = useState(() => {
    if (endDate) {
      const d = new Date(endDate);
      if (!isNaN(d.getTime())) return d.getMonth();
    }
    return (todayMonth + 1) % 12;
  });

  // Sinkronisasi saat dropdown dibuka atau value luar berubah
  useEffect(() => {
    setTempStartDate(startDate);
    setTempEndDate(endDate);
    if (startDate) {
      const d = new Date(startDate);
      if (!isNaN(d.getTime())) {
        setLeftYear(d.getFullYear());
        setLeftMonth(d.getMonth());
      }
    }
    if (endDate) {
      const d = new Date(endDate);
      if (!isNaN(d.getTime())) {
        setRightYear(d.getFullYear());
        setRightMonth(d.getMonth());
      }
    }
  }, [startDate, endDate, isOpen]);

  // Tutup dropdown jika klik di luar
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Navigasi kalender kiri (Tanggal Awal)
  const handlePrevLeftMonth = () => {
    if (leftMonth === 0) {
      setLeftMonth(11);
      setLeftYear((y) => y - 1);
    } else {
      setLeftMonth((m) => m - 1);
    }
  };

  const handleNextLeftMonth = () => {
    if (leftMonth === 11) {
      setLeftMonth(0);
      setLeftYear((y) => y + 1);
    } else {
      setLeftMonth((m) => m + 1);
    }
  };

  // Navigasi kalender kanan (Tanggal Akhir)
  const handlePrevRightMonth = () => {
    if (rightMonth === 0) {
      setRightMonth(11);
      setRightYear((y) => y - 1);
    } else {
      setRightMonth((m) => m - 1);
    }
  };

  const handleNextRightMonth = () => {
    if (rightMonth === 11) {
      setRightMonth(0);
      setRightYear((y) => y + 1);
    } else {
      setRightMonth((m) => m + 1);
    }
  };

  const handleLeftCalendarClick = (dKey) => {
    if (!dKey) return;
    setTempStartDate(dKey);
    // Jika tanggal akhir lebih kecil dari tanggal awal yang baru dipilih, samakan
    if (tempEndDate && dKey > tempEndDate) {
      setTempEndDate(dKey);
    }
  };

  const handleRightCalendarClick = (dKey) => {
    if (!dKey) return;
    setTempEndDate(dKey);
    // Jika tanggal awal lebih besar dari tanggal akhir, samakan tanggal awal
    if (tempStartDate && dKey < tempStartDate) {
      setTempStartDate(dKey);
    }
  };

  const handleApply = () => {
    if (onChange) {
      onChange({
        startDate: tempStartDate || '',
        endDate: tempEndDate || '',
      });
    }
    setIsOpen(false);
  };

  const handleCancel = () => {
    setTempStartDate(startDate);
    setTempEndDate(endDate);
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setTempStartDate('');
    setTempEndDate('');
    if (onChange) {
      onChange({ startDate: '', endDate: '' });
    }
    setIsOpen(false);
  };

  const leftDays = useMemo(() => buildMonthCalendarDays(leftYear, leftMonth), [leftYear, leftMonth]);
  const rightDays = useMemo(() => buildMonthCalendarDays(rightYear, rightMonth), [rightYear, rightMonth]);

  const hasValue = Boolean(startDate || endDate);
  const displayText = hasValue
    ? startDate && endDate
      ? `${formatDisplayDateID(startDate)} – ${formatDisplayDateID(endDate)}`
      : startDate
      ? `Mulai ${formatDisplayDateID(startDate)}`
      : `Sampai ${formatDisplayDateID(endDate)}`
    : placeholder;

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between text-left transition-all outline-none cursor-pointer select-none rounded-xl border py-2 px-3.5 text-xs ${
          error
            ? 'border-red-500 ring-2 ring-red-500/10'
            : isOpen
            ? 'border-blue-500 ring-4 ring-blue-500/10 bg-white dark:bg-slate-900'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
        } ${
          disabled
            ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/40'
            : 'text-slate-900 dark:text-slate-100'
        }`}
      >
        <div className="flex items-center gap-2 truncate mr-1.5 min-w-0 flex-1">
          {/* Calendar Icon */}
          <svg
            className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span
            className={`truncate block font-medium ${
              hasValue
                ? 'text-slate-900 dark:text-slate-100 font-semibold'
                : 'text-slate-400 dark:text-slate-500 font-normal'
            }`}
          >
            {displayText}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {allowClear && hasValue && !disabled && (
            <span
              role="button"
              tabIndex={0}
              onClick={handleClear}
              onKeyDown={(e) => e.key === 'Enter' && handleClear(e)}
              className="p-0.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              title="Hapus filter rentang waktu"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          )}

          {/* Chevron Icon */}
          <svg
            className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {/* Popover Kalender Ganda Mandiri */}
      {isOpen && (
        <div
          className={`absolute mt-2 z-50 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-2xl shadow-slate-900/15 dark:shadow-black/50 w-[540px] sm:w-[580px] max-w-[92vw] animate-dropdown-smooth ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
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
                <span>{tempStartDate ? formatDisplayDateID(tempStartDate) : 'Belum dipilih'}</span>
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
                <span>{tempEndDate ? formatDisplayDateID(tempEndDate) : 'Belum dipilih'}</span>
              </div>
            </div>
          </div>

          {/* Dua Kalender Berdampingan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            {/* KALENDER KIRI: TANGGAL AWAL */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between pb-1">
                <button
                  type="button"
                  onClick={handlePrevLeftMonth}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                <div className="flex items-center gap-1.5">
                  <div className="w-20">
                    <CustomSelect
                      value={leftMonth}
                      onChange={setLeftMonth}
                      options={MONTH_OPTIONS}
                      size="sm"
                      menuWidth="w-24"
                    />
                  </div>
                  <div className="w-20">
                    <CustomSelect
                      value={leftYear}
                      onChange={setLeftYear}
                      options={YEAR_OPTIONS}
                      size="sm"
                      menuWidth="w-24"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextLeftMonth}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>

              {/* Header Nama Hari */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {DAY_NAMES_ID.map((d) => (
                  <span key={d} className="text-[10px] font-bold text-slate-400 uppercase">
                    {d}
                  </span>
                ))}
              </div>

              {/* Matriks Tanggal (Kiri) */}
              <div className="grid grid-cols-7 gap-1">
                {leftDays.map((item, idx) => {
                  if (item.monthType !== 'current') {
                    return (
                      <div
                        key={`left-pad-${idx}`}
                        className="h-7 flex items-center justify-center text-[11px] text-slate-300 dark:text-slate-600 select-none"
                      >
                        {item.dayNumber}
                      </div>
                    );
                  }

                  const isStart = item.dateKey === tempStartDate;
                  const isInRange =
                    tempStartDate && tempEndDate && item.dateKey > tempStartDate && item.dateKey < tempEndDate;

                  return (
                    <button
                      key={`left-${item.dateKey}`}
                      type="button"
                      onClick={() => handleLeftCalendarClick(item.dateKey)}
                      className={`h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                        isStart
                          ? 'bg-blue-600 text-white shadow-sm'
                          : isInRange
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.dayNumber}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* KALENDER KANAN: TANGGAL AKHIR */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between pb-1">
                <button
                  type="button"
                  onClick={handlePrevRightMonth}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                <div className="flex items-center gap-1.5">
                  <div className="w-20">
                    <CustomSelect
                      value={rightMonth}
                      onChange={setRightMonth}
                      options={MONTH_OPTIONS}
                      size="sm"
                      menuWidth="w-24"
                    />
                  </div>
                  <div className="w-20">
                    <CustomSelect
                      value={rightYear}
                      onChange={setRightYear}
                      options={YEAR_OPTIONS}
                      size="sm"
                      menuWidth="w-24"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextRightMonth}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>

              {/* Header Nama Hari */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {DAY_NAMES_ID.map((d) => (
                  <span key={d} className="text-[10px] font-bold text-slate-400 uppercase">
                    {d}
                  </span>
                ))}
              </div>

              {/* Matriks Tanggal (Kanan) */}
              <div className="grid grid-cols-7 gap-1">
                {rightDays.map((item, idx) => {
                  if (item.monthType !== 'current') {
                    return (
                      <div
                        key={`right-pad-${idx}`}
                        className="h-7 flex items-center justify-center text-[11px] text-slate-300 dark:text-slate-600 select-none"
                      >
                        {item.dayNumber}
                      </div>
                    );
                  }

                  const isEnd = item.dateKey === tempEndDate;
                  const isInRange =
                    tempStartDate && tempEndDate && item.dateKey > tempStartDate && item.dateKey < tempEndDate;

                  return (
                    <button
                      key={`right-${item.dateKey}`}
                      type="button"
                      onClick={() => handleRightCalendarClick(item.dateKey)}
                      className={`h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                        isEnd
                          ? 'bg-blue-600 text-white shadow-sm'
                          : isInRange
                          ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.dayNumber}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer Popover */}
          <div className="flex items-center justify-between pt-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
              {tempStartDate && tempEndDate
                ? `${formatDisplayDateID(tempStartDate)} – ${formatDisplayDateID(tempEndDate)}`
                : tempStartDate
                ? `Mulai ${formatDisplayDateID(tempStartDate)}`
                : 'Pilih tanggal awal & akhir'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                Terapkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
