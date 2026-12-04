import { PageLoading } from '../components/ui/LoadingSpinner';
import { LoadError } from '../components/ui/LoadError';

import { loadReportStatistics, jakartaDate } from '../utils/reportData';
import { useState, useMemo, useEffect, useRef } from 'react';

import { ReportExportModal } from '../components/reports/ReportExportModal';
import { usePageResume } from '../hooks/usePageResume';
import { reportService } from '../services/reportService';
import { sensorService } from '../services/sensorService';
import { normalizeSensorReading } from '../utils/sensorIdentity';
import { useAuth } from '../hooks/useAuth';
import { hasFeaturePermission } from '../constants/permissions';
import { CustomSelect } from '../components/ui/CustomSelect';
import { DonutChart } from '../components/reports/DonutChart';

const SensorNavIcon = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 17V6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v2" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 20H6a2 2 0 0 1-2-2" />
    <path strokeLinecap="round" strokeWidth="2" d="M8 2v2m4-2v2M2 8h2m-2 4h2m-2 4h2M8 20v2m4-2v2M20 8h2" />
    <rect x="7.5" y="7.5" width="5" height="5" rx="1.2" strokeWidth="1.8" />
    <circle cx="17" cy="16" r="2" strokeWidth="1.8" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 12.5v1m0 5v1m-3.5-3.5h1m5 0h1m-4.6-2.5l.7.7m4.2 4.2l.7.7m-5.6 0l.7-.7m4.2-4.2l.7-.7" />
  </svg>
);

const SENSOR_COLORS = {
  'SHU-01': '#3B82F6',
  'SHU-02': '#22C55E',
  'HUM-01': '#EAB308',
  'HUM-02': '#A855F7',
  'SMK-01': '#F43F5E',
  'DOOR-01': '#06B6D4',
  'MOV-01': '#34D399',
  'VBR-01': '#F97316',
  'VBR-02': '#EC4899',
  'LEAK-01': '#C084FC',
};

const SHORT_MONTH_NAMES_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];

const MONTH_OPTIONS = SHORT_MONTH_NAMES_ID.map((name, idx) => ({
  value: idx,
  label: name,
}));

const YEAR_OPTIONS = Array.from({ length: 21 }, (_, i) => 2015 + i).map((y) => ({
  value: y,
  label: String(y),
}));

const DAY_NAMES_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const DEFAULT_SENSOR_CONDITIONS = [
  { condition: 'Normal', count: 0, color: '#10B981' },
  { condition: 'Peringatan', count: 0, color: '#F59E0B' },
  { condition: 'Kritis', count: 0, color: '#F43F5E' },
];

const DEFAULT_INCIDENTS = [
  { sensorCode: 'SHU-01', sensorName: 'Suhu Ruang Server', count: 0, color: '#3B82F6' },
  { sensorCode: 'SHU-02', sensorName: 'Suhu Rak Server', count: 0, color: '#22C55E' },
  { sensorCode: 'HUM-01', sensorName: 'Kelembapan Ruang Server', count: 0, color: '#EAB308' },
  { sensorCode: 'HUM-02', sensorName: 'Kelembapan Rak Server', count: 0, color: '#A855F7' },
  { sensorCode: 'SMK-01', sensorName: 'Asap', count: 0, color: '#F43F5E' },
  { sensorCode: 'DOOR-01', sensorName: 'Pintu', count: 0, color: '#06B6D4' },
  { sensorCode: 'MOV-01', sensorName: 'Gerakan', count: 0, color: '#34D399' },
  { sensorCode: 'VBR-01', sensorName: 'Getaran Plafon', count: 0, color: '#F97316' },
  { sensorCode: 'VBR-02', sensorName: 'Getaran Rak', count: 0, color: '#EC4899' },
  { sensorCode: 'LEAK-01', sensorName: 'Kebocoran', count: 0, color: '#C084FC' },
];

const formatDisplayDateID = (dateStr) => {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const day = parts[2];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const year = parts[0];
  const monthName = SHORT_MONTH_NAMES_ID[monthIdx] || parts[1];
  return `${day} ${monthName} ${year}`;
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

export const ReportsPage = () => {
  const { user } = useAuth();
  const role = user?.role || 'Karyawan';

  const [exportOpen, setExportOpen] = useState(false);
  const [sensorOptions, setSensorOptions] = useState([]);
  const [sensorOptionsError, setSensorOptionsError] = useState('');
  const [sensorOptionsRevision, setSensorOptionsRevision] = useState(0);

  useEffect(() => {
    let active = true;
    sensorService.getDashboardSensors()
      .then((data) => {
        if (!active) return;
        setSensorOptionsError('');
        setSensorOptions(data.map((item) => normalizeSensorReading(item))
          .filter((item) => item.sensor_code)
          .map((item) => ({ code: item.sensor_code, name: item.sensor_name || item.sensor_code })));
      })
      .catch((err) => {
        if (active) setSensorOptionsError(err?.message || 'Silakan coba lagi beberapa saat lagi.');
      });
    return () => { active = false; };
  }, [sensorOptionsRevision]);

  const [selectedSensorIds, setSelectedSensorIds] = useState([]);
  const [isAllSensorsSelected, setIsAllSensorsSelected] = useState(true);
  const [isSensorOpen, setIsSensorOpen] = useState(false);
  const sensorDropdownRef = useRef(null);

  // Gunakan tanggal yang sudah diterapkan untuk permintaan statistik.
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const hasChosenDateRange = Boolean(startDate && endDate);

  const [isDateRangeOpen, setIsDateRangeOpen] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(startDate);
  const [tempEndDate, setTempEndDate] = useState(endDate);
  const dateRangeRef = useRef(null);

  const [leftMonth, setLeftMonth] = useState(() => Number(jakartaDate().slice(5, 7)) - 1);
  const [leftYear, setLeftYear] = useState(() => Number(jakartaDate().slice(0, 4)));
  const [rightMonth, setRightMonth] = useState(() => Number(jakartaDate().slice(5, 7)) - 1);
  const [rightYear, setRightYear] = useState(() => Number(jakartaDate().slice(0, 4)));

  const [hoveredIncident, setHoveredIncident] = useState(null);
  const [hoveredCondition, setHoveredCondition] = useState(null);

  const [incidentData, setIncidentData] = useState(DEFAULT_INCIDENTS);
  const [conditionData, setConditionData] = useState(DEFAULT_SENSOR_CONDITIONS);

  const [reportError, setReportError] = useState('');
  const [reportLoading, setReportLoading] = useState(true);

  const [reportRevision, setReportRevision] = useState(0);
  usePageResume(() => setReportRevision((value) => value + 1));

  const canExport = hasFeaturePermission(role, 'reportExport');

  // Tutup pemilih saat klik di luar agar filter yang belum diterapkan tidak menghalangi interaksi.
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dateRangeRef.current && !dateRangeRef.current.contains(e.target)) {
        setIsDateRangeOpen(false);
      }
      if (sensorDropdownRef.current && !sensorDropdownRef.current.contains(e.target)) {
        setIsSensorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  const handleToggleAllSensors = (checked) => {
    setIsAllSensorsSelected(checked);
    setSelectedSensorIds([]);
  };

  const handleToggleSensor = (code) => {
    if (isAllSensorsSelected) {
      setIsAllSensorsSelected(false);
      setSelectedSensorIds([code]);
      return;
    }
    setSelectedSensorIds((prev) => {
      const exists = prev.includes(code);
      const updated = exists ? prev.filter((id) => id !== code) : [...prev, code];
      if (updated.length === 0 || updated.length === sensorOptions.length) {
        setIsAllSensorsSelected(true);
        return [];
      }
      return updated;
    });
  };


  const handleLeftCalendarClick = (dKey) => {
    setTempStartDate(dKey);
    if (tempEndDate && dKey > tempEndDate) {
      setTempEndDate(dKey);
    }
  };

  const handleRightCalendarClick = (dKey) => {
    setTempEndDate(dKey);
    if (tempStartDate && dKey < tempStartDate) {
      setTempStartDate(dKey);
    }
  };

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

  const handleApplyDateRange = () => {
    if (tempStartDate && tempEndDate) {
      setStartDate(tempStartDate);
      setEndDate(tempEndDate);
    }
    setIsDateRangeOpen(false);
  };

  const handleCancelDateRange = () => {
    setTempStartDate(startDate);
    setTempEndDate(endDate);
    setIsDateRangeOpen(false);
  };

  const leftDays = useMemo(() => buildMonthCalendarDays(leftYear, leftMonth), [leftYear, leftMonth]);
  const rightDays = useMemo(() => buildMonthCalendarDays(rightYear, rightMonth), [rightYear, rightMonth]);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      setReportLoading(true);
      setReportError('');
      try {
        const { incidents, conditions } = await loadReportStatistics(reportService.getStatistics, {
          allSensors: isAllSensorsSelected, sensorCodes: selectedSensorIds, startDate, endDate,
        }, controller.signal);
        if (controller.signal.aborted) return;
        setIncidentData([...incidents.values()].map((item) => ({
          sensorCode: item.sensor_code, sensorName: item.sensor_name, count: item.count,
          color: SENSOR_COLORS[item.sensor_code] || '#64748B',
        })));
        const colors = { Normal: '#10B981', Peringatan: '#F59E0B', Kritis: '#F43F5E', Offline: '#64748B' };
        setConditionData([...conditions].map(([condition, count]) => ({ condition, count, color: colors[condition] || '#64748B' })));
      } catch (error) {
        if (!controller.signal.aborted) {
          setReportError(error?.message || 'Silakan coba lagi beberapa saat lagi.');
          setIncidentData([]);
          setConditionData([]);
        }
      } finally {
        if (!controller.signal.aborted) setReportLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [startDate, endDate, isAllSensorsSelected, selectedSensorIds, reportRevision]);

  const displayedIncidents = useMemo(() => {
    if (isAllSensorsSelected) return incidentData;
    if (selectedSensorIds.length === 0) return [];
    return incidentData.filter((item) => selectedSensorIds.includes(item.sensorCode));
  }, [incidentData, isAllSensorsSelected, selectedSensorIds]);

  const totalIncidents = useMemo(
    () => displayedIncidents.reduce((sum, d) => sum + d.count, 0),
    [displayedIncidents]
  );

  const displayedConditions = conditionData;

  const totalConditions = useMemo(
    () => displayedConditions.reduce((sum, d) => sum + d.count, 0),
    [displayedConditions]
  );

  return (
    <>
      <div className="space-y-4 pb-12 animate-fade-in lg:space-y-6">
        <div className="lg:hidden">
          <h1 className="text-sm font-bold max-lg:text-ui-title">Report</h1>
          <p className="text-ui-body text-slate-500 dark:text-slate-400">Sistem Monitoring Ruang Server - RS Citra Husada</p>
        </div>
        {reportLoading && !exportOpen && <PageLoading label="Memuat laporan" />}
        {(sensorOptionsError || reportError) && (
          <LoadError
            title={reportError ? 'Laporan gagal dimuat' : 'Pilihan sensor gagal dimuat'}
            message={reportError || sensorOptionsError}
            onRetry={() => {
              if (sensorOptionsError) setSensorOptionsRevision((value) => value + 1);
              if (reportError) setReportRevision((value) => value + 1);
            }}
          />
        )}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-end justify-between gap-4">
          <div className="relative grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] items-start gap-2 lg:flex lg:flex-wrap lg:items-center lg:gap-3">
            <div className="relative min-w-0 lg:w-72 lg:shrink-0" ref={sensorDropdownRef}>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 block max-lg:text-ui-body">
                Sensor <span className="text-rose-500">*</span>
              </label>
              <div
                onClick={() => setIsSensorOpen(!isSensorOpen)}
                data-filter-open={isSensorOpen}
                className="filter-control filter-border w-full px-3.5 rounded-2xl bg-white dark:bg-slate-900 flex items-center justify-between transition-colors cursor-pointer select-none max-lg:h-auto! max-lg:max-h-none!"
              >
                <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-1 pr-2 lg:overflow-hidden">
                  {isAllSensorsSelected ? (
                    <span className="whitespace-nowrap text-slate-500 dark:text-slate-400 lg:text-xs" title="Semua sensor ditampilkan secara default">Pilih sensor</span>
                  ) : selectedSensorIds.length === 0 ? (
                    <span className="whitespace-nowrap text-slate-500 dark:text-slate-400 lg:text-xs">Pilih sensor</span>
                  ) : (
                    selectedSensorIds.map((id) => {
                      const s = sensorOptions.find((item) => item.code === id);
                      return (
                        <span
                          key={id}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2 py-1 text-ui-body lg:px-3 lg:text-xs font-semibold bg-[#F0F6FE] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 border border-[#BFDBFE] dark:border-blue-800/80"
                        >
                          <span className="whitespace-nowrap">{s ? s.name : id}</span>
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

              {isSensorOpen && (
                <div className="absolute left-0 z-30 mt-2 max-h-72 w-[min(16rem,calc(100vw-2rem))] space-y-1 overflow-y-auto rounded-2xl border border-slate-100 bg-white p-2 custom-scrollbar animate-in fade-in zoom-in-95 duration-100 dark:border-slate-800 dark:bg-slate-900 lg:w-full">
                  <div
                    onClick={() => handleToggleAllSensors(!isAllSensorsSelected)}
                    className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors ${
                      isAllSensorsSelected
                        ? 'bg-[#F0F6FE] dark:bg-blue-950/60 text-slate-900 dark:text-white'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {isAllSensorsSelected ? (
                      <div className="w-5 h-5 rounded-md bg-[#2563EB] text-white flex items-center justify-center shrink-0 transition-colors ">
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-md border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shrink-0 transition-colors" />
                    )}
                    <span className="text-ui-body font-semibold leading-snug lg:text-sm">Semua Sensor</span>
                  </div>

                  {sensorOptions.map((sensor) => {
                    const sId = sensor.code;
                    const sName = sensor.name;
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
                          <div className="w-5 h-5 rounded-md bg-[#2563EB] text-white flex items-center justify-center shrink-0 transition-colors ">
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-md border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 shrink-0 transition-colors" />
                        )}
                        <span className="min-w-0 wrap-anywhere text-ui-body font-semibold leading-snug lg:text-sm">{sName}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="min-w-0 lg:relative lg:w-64 lg:shrink-0" ref={dateRangeRef}>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 block max-lg:text-ui-body">
                Rentang Waktu Tiket
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!isDateRangeOpen) {
                    setTempStartDate(startDate);
                    setTempEndDate(endDate);
                  }
                  setIsDateRangeOpen(!isDateRangeOpen);
                }}
                data-filter-open={isDateRangeOpen}
                className="filter-control filter-border w-full px-1.5 lg:px-3.5 rounded-xl bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-between transition-colors  cursor-pointer max-lg:text-ui-body"
                title={hasChosenDateRange
                  ? `${formatDisplayDateID(startDate)} - ${formatDisplayDateID(endDate)}`
                  : 'Pilih rentang waktu'}
              >
                <div className="flex min-w-0 items-center gap-1 truncate lg:gap-2">
                  <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className={`truncate ${hasChosenDateRange ? '' : 'text-slate-500 dark:text-slate-400'}`}>
                    {hasChosenDateRange
                      ? `${formatDisplayDateID(startDate)} - ${formatDisplayDateID(endDate)}`
                      : 'Pilih rentang waktu'}
                  </span>
                </div>
                <svg
                  className={`w-4 h-4 text-slate-400 shrink-0 ml-1.5 transition-transform duration-200 ${
                    isDateRangeOpen ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isDateRangeOpen && (
                <div className="absolute inset-x-0 mt-2 z-40 lg:left-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 w-full max-w-[36rem] p-3 sm:p-5 lg:w-[580px] animate-in fade-in zoom-in-95 duration-150">
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700/80">
                      <span className="text-ui-body font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                        Tanggal Awal
                      </span>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100 max-lg:text-ui-body">
                        <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{formatDisplayDateID(tempStartDate)}</span>
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5 border border-slate-200/80 dark:border-slate-700/80">
                      <span className="text-ui-body font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1">
                        Tanggal Akhir
                      </span>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100 max-lg:text-ui-body">
                        <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{formatDisplayDateID(tempEndDate)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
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

                      <div className="grid grid-cols-7 gap-1 text-center">
                        {DAY_NAMES_ID.map((d) => (
                          <span key={d} className="text-ui-meta font-bold text-slate-400 uppercase">
                            {d}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-1">
                        {leftDays.map((item, idx) => {
                          if (item.monthType !== 'current') {
                            return (
                              <div
                                key={`left-pad-${idx}`}
                                className="h-7 flex items-center justify-center text-ui-body text-slate-300 dark:text-slate-600 select-none"
                              >
                                {item.dayNumber}
                              </div>
                            );
                          }

                          const isStart = item.dateKey === tempStartDate;

                          return (
                            <button
                              key={`left-${item.dateKey}`}
                              type="button"
                              onClick={() => handleLeftCalendarClick(item.dateKey)}
                              className={`h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                                isStart
                                  ? 'bg-blue-600 text-white '
                                  : 'text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              {item.dayNumber}
                            </button>
                          );
                        })}
                      </div>
                    </div>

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

                      <div className="grid grid-cols-7 gap-1 text-center">
                        {DAY_NAMES_ID.map((d) => (
                          <span key={d} className="text-ui-meta font-bold text-slate-400 uppercase">
                            {d}
                          </span>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-1">
                        {rightDays.map((item, idx) => {
                          if (item.monthType !== 'current') {
                            return (
                              <div
                                key={`right-pad-${idx}`}
                                className="h-7 flex items-center justify-center text-ui-body text-slate-300 dark:text-slate-600 select-none"
                              >
                                {item.dayNumber}
                              </div>
                            );
                          }

                          const isEnd = item.dateKey === tempEndDate;

                          return (
                            <button
                              key={`right-${item.dateKey}`}
                              type="button"
                              onClick={() => handleRightCalendarClick(item.dateKey)}
                              className={`h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                                isEnd
                                  ? 'bg-blue-600 text-white '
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

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4">
                    <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5 max-lg:text-ui-body">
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
                      {hasChosenDateRange && (
                        <button
                          type="button"
                          onClick={() => {
                            setStartDate('');
                            setEndDate('');
                            setIsDateRangeOpen(false);
                          }}
                          className="px-2 py-2 text-xs font-semibold text-blue-600 dark:text-blue-400 cursor-pointer"
                        >
                          Hapus filter
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleCancelDateRange}
                        className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer max-lg:text-ui-body"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleApplyDateRange}
                        disabled={!tempStartDate || !tempEndDate}
                        className="px-5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 max-lg:text-ui-body"
                      >
                        Terapkan
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {canExport && (
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="toolbar-control px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors inline-flex w-full items-center justify-center gap-2 cursor-pointer lg:w-auto   max-lg:text-ui-body"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 14V4m0 0l-3.5 3.5M12 4l3.5 3.5" />
                </svg>
                <span>Export Report</span>
              </button>
            )}
          </div>
        </div>

        {!reportError && <>
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-4 sm:p-6 lg:space-y-6 lg:p-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/40">
              <SensorNavIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white max-lg:text-ui-title">
                Distribusi Tiket Insiden per Sensor
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-lg:text-ui-body">
                Persentase dan jumlah tiket insiden berdasarkan rentang waktu yang dipilih.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-2 pt-2 md:grid-cols-12 md:gap-8">
            <div className="min-w-0 md:col-span-5 flex items-center justify-center py-2">
              <DonutChart
                data={displayedIncidents}
                totalLabel="Total Insiden"
                centerValue={totalIncidents}
                activeItem={hoveredIncident}
                onHoverItem={setHoveredIncident}
                size={240}
                innerRadius={60}
                outerRadius={100}
              />
            </div>

            <div className="min-w-0 md:col-span-7 space-y-1.5">
              {displayedIncidents.map((item) => {
                const percent = totalIncidents > 0 ? Math.round((item.count / totalIncidents) * 100) : 0;
                const isHovered = hoveredIncident === item.sensorCode;

                return (
                  <div
                    key={item.sensorCode}
                    onMouseEnter={() => setHoveredIncident(item.sensorCode)}
                    onMouseLeave={() => setHoveredIncident(null)}
                    className={`flex items-center justify-between gap-1 px-0.5 py-0.5 rounded-xl sm:px-3 sm:py-1.5 transition-all cursor-pointer ${
                      isHovered
                        ? 'bg-slate-100 dark:bg-slate-800/80 '
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-1 sm:gap-3">
                      <span
                        className="size-2 rounded-full sm:size-3 shrink-0 transition-transform duration-150"
                        style={{
                          backgroundColor: item.color,
                          transform: isHovered ? 'scale(1.3)' : 'scale(1)',
                        }}
                      />
                      <span className="wrap-anywhere text-ui-meta font-medium text-slate-700 dark:text-slate-300 sm:text-xs">
                        {item.sensorName}
                      </span>
                    </div>

                    <span className="shrink-0 text-ui-meta font-semibold text-slate-900 dark:text-slate-100 sm:ml-4 sm:text-xs">
                      {item.count} ({percent}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-4 sm:p-6 lg:space-y-6 lg:p-7">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/40">
              <SensorNavIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white max-lg:text-ui-title">
                Distribusi Kondisi Sensor
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-lg:text-ui-body">
                Persentase dan jumlah kondisi sensor berdasarkan rentang waktu yang dipilih.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-2 pt-2 md:grid-cols-12 md:gap-8">
            <div className="min-w-0 md:col-span-5 flex items-center justify-center py-2">
              <DonutChart
                data={displayedConditions}
                totalLabel="Total Kondisi"
                centerValue={totalConditions}
                activeItem={hoveredCondition}
                onHoverItem={setHoveredCondition}
                size={230}
                innerRadius={58}
                outerRadius={95}
              />
            </div>

            <div className="min-w-0 md:col-span-7 space-y-3">
              {displayedConditions.map((item) => {
                const percent = totalConditions > 0 ? Math.round((item.count / totalConditions) * 100) : 0;
                const isHovered = hoveredCondition === item.condition;

                return (
                  <div
                    key={item.condition}
                    onMouseEnter={() => setHoveredCondition(item.condition)}
                    onMouseLeave={() => setHoveredCondition(null)}
                    className={`flex items-center justify-between gap-1 px-0.5 py-0.5 rounded-xl sm:px-3 sm:py-1.5 transition-all cursor-pointer ${
                      isHovered
                        ? 'bg-slate-100 dark:bg-slate-800/80 '
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-1 sm:gap-3">
                      <span
                        className="size-2 rounded-full sm:size-3 shrink-0 transition-transform duration-150"
                        style={{
                          backgroundColor: item.color,
                          transform: isHovered ? 'scale(1.3)' : 'scale(1)',
                        }}
                      />
                      <span className="wrap-anywhere text-ui-meta font-medium text-slate-700 dark:text-slate-300 sm:text-xs">
                        {item.condition}
                      </span>
                    </div>

                    <span className="shrink-0 text-ui-meta font-semibold text-slate-900 dark:text-slate-100 sm:ml-4 sm:text-xs">
                      {item.count} ({percent}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        </>}
        {exportOpen && (
          <ReportExportModal
            initialRange={hasChosenDateRange ? { startDate, endDate } : undefined}
            sensorIds={isAllSensorsSelected ? [''] : selectedSensorIds}
            onClose={() => setExportOpen(false)}
          />
        )}
      </div>
    </>
  );
};

export default ReportsPage;
