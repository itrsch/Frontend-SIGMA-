/**
 * @file ReportsPage.jsx
 * @description Halaman Report Analisis & Distribusi Sistem Monitoring Server RS Citra Husada.
 * Sesuai Desain UI/UX Figma:
 * 1. Filter Bar Atas:
 *    - Filter Sensor: Dropdown multi-pilih sensor persis seperti pada modal ekspor riwayat sensor
 *      (dengan pill "Semua Sensor ✕" atau chip sensor, pencarian nama sensor, dan tombol "Hanya ini").
 *    - Filter Rentang Waktu: Dropdown popover kalender ganda mandiri untuk menyaring diagram
 *      (Kalender 1 khusus Tanggal Awal, Kalender 2 khusus Tanggal Akhir).
 *    - Tombol Aksi: Import Report & Export Report (Membuka SensorHistoryModal).
 * 2. Kartu 1: Distribusi Tiket Insiden per Sensor (Donut Chart SVG presisi & legenda persentase).
 * 3. Kartu 2: Distribusi Kondisi Sensor (Donut Chart SVG presisi & legenda 3 kondisi: Normal, Peringatan, Kritis).
 * 4. Ikon Navigasi: Menggunakan ikon Manajemen Sensor (Chip IoT & Gear) pada logo sensor dan header kartu.
 */

import { useState, useMemo, useEffect, useRef } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { SensorHistoryModal } from '../components/sensors/SensorHistoryModal';
import { helpdeskService } from '../services/helpdeskService';
import { sensorService } from '../services/sensorService';
import { useAuth } from '../hooks/useAuth';
import { CustomSelect } from '../components/ui/CustomSelect';

// Ikon Manajemen Sensor Resmi dari navigation.jsx (Chip IoT Mikroprosesor + Roda Gigi)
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

// 9 Sensor Resmi RS Citra Husada Jember beserta Warna Chart UI/UX
const SENSOR_LIST = [
  { id: 'SHU-01', code: 'SHU-01', name: 'Suhu Ruang Server', color: '#3B82F6' },
  { id: 'SHU-02', code: 'SHU-02', name: 'Suhu Rak Server', color: '#22C55E' },
  { id: 'HUM-01', code: 'HUM-01', name: 'Kelembapan Ruang Server', color: '#EAB308' },
  { id: 'HUM-02', code: 'HUM-02', name: 'Kelembapan Rak Server', color: '#A855F7' },
  { id: 'SMK-01', code: 'SMK-01', name: 'Asap', fullName: 'Deteksi Asap', color: '#F43F5E' },
  { id: 'DOOR-01', code: 'DOOR-01', name: 'Pintu', fullName: 'Pintu Ruang Server', color: '#06B6D4' },
  { id: 'MOV-01', code: 'MOV-01', name: 'Gerakan', fullName: 'Deteksi Gerakan', color: '#34D399' },
  { id: 'VBR-01', code: 'VBR-01', name: 'Getaran', fullName: 'Deteksi Getaran', color: '#F97316' },
  { id: 'LEAK-01', code: 'LEAK-01', name: 'Kebocoran', fullName: 'Deteksi Kebocoran Air', color: '#C084FC' },
];

// Opsi Kalender Bulan & Tahun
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

// Data Standar Distribusi Kondisi Sensor (Fallback Referensi)
const DEFAULT_SENSOR_CONDITIONS = [
  { condition: 'Normal', count: 18, color: '#10B981' },
  { condition: 'Peringatan', count: 4, color: '#F59E0B' },
  { condition: 'Kritis', count: 2, color: '#F43F5E' },
];

/**
 * Mengklasifikasikan kondisi aktual sensor (Normal / Peringatan / Kritis).
 * Sensor berstatus OFFLINE atau tidak terdeteksi tidak dihitung sebagai Normal.
 */
const classifySensorCondition = (sensor) => {
  const cond = (sensor?.kondisi_label || sensor?.status || '').toUpperCase().trim();
  if (!cond || cond === 'OFFLINE' || cond === '-') return null;
  if (cond.includes('KRITIS') || cond.includes('CRITICAL')) return 'critical';
  if (cond.includes('PERINGATAN') || cond.includes('WARNING')) return 'warning';
  if (cond.includes('NORMAL')) return 'normal';
  return null;
};

// Data Standar Distribusi Tiket Insiden per Sensor (Fallback Referensi)
const DEFAULT_INCIDENTS = [
  { sensorCode: 'SHU-01', sensorName: 'Suhu Ruang Server', count: 20, color: '#3B82F6' },
  { sensorCode: 'SHU-02', sensorName: 'Suhu Rak Server', count: 12, color: '#22C55E' },
  { sensorCode: 'HUM-01', sensorName: 'Kelembapan Ruang Server', count: 12, color: '#EAB308' },
  { sensorCode: 'HUM-02', sensorName: 'Kelembapan Rak Server', count: 8, color: '#A855F7' },
  { sensorCode: 'SMK-01', sensorName: 'Asap', count: 8, color: '#F43F5E' },
  { sensorCode: 'DOOR-01', sensorName: 'Pintu', count: 8, color: '#06B6D4' },
  { sensorCode: 'MOV-01', sensorName: 'Gerakan', count: 4, color: '#34D399' },
  { sensorCode: 'VBR-01', sensorName: 'Getaran', count: 4, color: '#F97316' },
  { sensorCode: 'LEAK-01', sensorName: 'Kebocoran', count: 4, color: '#C084FC' },
];

/**
 * Format string YYYY-MM-DD menjadi "DD MMM YYYY"
 */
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

/**
 * Helper pembangun matriks hari dalam bulan
 */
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

/**
 * Menghasilkan path SVG irisan donat dengan lengkungan (rounded corners)
 * dan spasi pemisah antar irisan (padAngle), persis sesuai desain UI/UX (Gambar 4).
 */
const createAnnularSectorPath = (cx, cy, rIn, rOut, aStartDeg, aEndDeg, rc = 6.5, padDeg = 3.8) => {
  const totalAngle = aEndDeg - aStartDeg;
  if (totalAngle <= 0) return '';

  const actualPad = Math.min(padDeg, totalAngle * 0.3);
  const startDeg = aStartDeg + actualPad / 2.0;
  const endDeg = aEndDeg - actualPad / 2.0;
  const sweepDeg = endDeg - startDeg;

  if (sweepDeg <= 0.2) return '';

  const startRad = (startDeg * Math.PI) / 180;
  const endRad = (endDeg * Math.PI) / 180;
  const sweepRad = endRad - startRad;

  const maxRc = Math.min((rOut - rIn) / 2.0, (sweepRad * rIn) / 2.2);
  const effectiveRc = Math.max(0.5, Math.min(rc, maxRc));

  const sinAlphaOut = Math.min(0.99, effectiveRc / (rOut - effectiveRc));
  const alphaOut = Math.asin(sinAlphaOut);

  const sinAlphaIn = Math.min(0.99, effectiveRc / (rIn + effectiveRc));
  const alphaIn = Math.asin(sinAlphaIn);

  const dOut = Math.sqrt(Math.max(0, Math.pow(rOut - effectiveRc, 2) - Math.pow(effectiveRc, 2)));
  const dIn = Math.sqrt(Math.max(0, Math.pow(rIn + effectiveRc, 2) - Math.pow(effectiveRc, 2)));

  const p1x = cx + dOut * Math.cos(startRad);
  const p1y = cy + dOut * Math.sin(startRad);

  const arcStartAngle = startRad + alphaOut;
  const p2x = cx + rOut * Math.cos(arcStartAngle);
  const p2y = cy + rOut * Math.sin(arcStartAngle);

  const arcEndAngle = endRad - alphaOut;
  const p3x = cx + rOut * Math.cos(arcEndAngle);
  const p3y = cy + rOut * Math.sin(arcEndAngle);

  const p4x = cx + dOut * Math.cos(endRad);
  const p4y = cy + dOut * Math.sin(endRad);

  const p5x = cx + dIn * Math.cos(endRad);
  const p5y = cy + dIn * Math.sin(endRad);

  const arcInnerEndAngle = endRad - alphaIn;
  const p6x = cx + rIn * Math.cos(arcInnerEndAngle);
  const p6y = cy + rIn * Math.sin(arcInnerEndAngle);

  const arcInnerStartAngle = startRad + alphaIn;
  const p7x = cx + rIn * Math.cos(arcInnerStartAngle);
  const p7y = cy + rIn * Math.sin(arcInnerStartAngle);

  const p8x = cx + dIn * Math.cos(startRad);
  const p8y = cy + dIn * Math.sin(startRad);

  const largeOuterArc = (arcEndAngle - arcStartAngle) > Math.PI ? 1 : 0;
  const largeInnerArc = (arcInnerEndAngle - arcInnerStartAngle) > Math.PI ? 1 : 0;

  return `M ${p1x.toFixed(2)} ${p1y.toFixed(2)} ` +
         `A ${effectiveRc.toFixed(2)} ${effectiveRc.toFixed(2)} 0 0 1 ${p2x.toFixed(2)} ${p2y.toFixed(2)} ` +
         `A ${rOut.toFixed(2)} ${rOut.toFixed(2)} 0 ${largeOuterArc} 1 ${p3x.toFixed(2)} ${p3y.toFixed(2)} ` +
         `A ${effectiveRc.toFixed(2)} ${effectiveRc.toFixed(2)} 0 0 1 ${p4x.toFixed(2)} ${p4y.toFixed(2)} ` +
         `L ${p5x.toFixed(2)} ${p5y.toFixed(2)} ` +
         `A ${effectiveRc.toFixed(2)} ${effectiveRc.toFixed(2)} 0 0 1 ${p6x.toFixed(2)} ${p6y.toFixed(2)} ` +
         `A ${rIn.toFixed(2)} ${rIn.toFixed(2)} 0 ${largeInnerArc} 0 ${p7x.toFixed(2)} ${p7y.toFixed(2)} ` +
         `A ${effectiveRc.toFixed(2)} ${effectiveRc.toFixed(2)} 0 0 1 ${p8x.toFixed(2)} ${p8y.toFixed(2)} Z`;
};

/**
 * Komponen Donut Chart SVG dengan Lengkungan dan Spasi (Sesuai Gambar 4)
 */
const DonutChart = ({
  data,
  totalLabel,
  centerValue,
  activeItem,
  onHoverItem,
  size = 240,
  innerRadius = 60,
  outerRadius = 100,
}) => {
  const total = useMemo(() => data.reduce((sum, d) => sum + d.count, 0), [data]);
  const center = size / 2;

  let accumulatedAngle = -90;

  const slices = data.map((item) => {
    const fraction = total > 0 ? item.count / total : 0;
    const angle = fraction * 360;
    const startAngle = accumulatedAngle;
    const endAngle = accumulatedAngle + angle;
    accumulatedAngle += angle;

    const isHovered = (item.sensorCode || item.condition) === activeItem;
    const effectiveOuter = isHovered ? outerRadius + 5 : outerRadius;
    const effectiveInner = isHovered ? innerRadius - 2 : innerRadius;

    const pathData = createAnnularSectorPath(
      center,
      center,
      effectiveInner,
      effectiveOuter,
      startAngle,
      endAngle,
      6.5, // lengkungan (corner radius)
      3.8  // spasi pemisah antar irisan (padAngle)
    );

    return {
      ...item,
      pathData,
      isHovered,
    };
  });

  return (
    <div className="relative flex items-center justify-center select-none" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        {total === 0 ? (
          <circle
            cx={center}
            cy={center}
            r={(innerRadius + outerRadius) / 2}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={outerRadius - innerRadius}
          />
        ) : (
          slices.map((slice, idx) => {
            const key = slice.sensorCode || slice.condition || idx;
            const isHovered = (slice.sensorCode || slice.condition) === activeItem;
            if (!slice.pathData) return null;

            return (
              <path
                key={key}
                d={slice.pathData}
                fill={slice.color}
                className="transition-all duration-200 cursor-pointer"
                style={{
                  filter: isHovered ? 'drop-shadow(0 4px 12px rgba(0,0,0,0.2))' : 'none',
                  opacity: activeItem && !isHovered ? 0.65 : 1,
                  transformOrigin: `${center}px ${center}px`,
                }}
                onMouseEnter={() => onHoverItem && onHoverItem(slice.sensorCode || slice.condition)}
                onMouseLeave={() => onHoverItem && onHoverItem(null)}
              />
            );
          })
        )}
      </svg>

      {/* Nilai / Label di Bagian Tengah Donut */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
        <span className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
          {centerValue !== undefined ? centerValue : total}
        </span>
        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">
          {totalLabel || 'Total'}
        </span>
      </div>
    </div>
  );
};

export const ReportsPage = () => {
  const { user } = useAuth();
  const role = user?.role || 'Karyawan';

  // State Modal Impor / Ekspor (HANYA TERBUKA SAAT KLIK TOMBOL IMPORT/EXPORT)
  const [modalMode, setModalMode] = useState(null); // null | 'import' | 'export'

  // State Filter Sensor (Sama Persis seperti Filter Sensor Waktu Mau Export)
  const [selectedSensorIds, setSelectedSensorIds] = useState([]);
  const [isAllSensorsSelected, setIsAllSensorsSelected] = useState(true);
  const [isSensorOpen, setIsSensorOpen] = useState(false);
  const sensorDropdownRef = useRef(null);

  // Tanggal terkonfirmasi untuk filtering diagram
  const [startDate, setStartDate] = useState('2026-05-01');
  const [endDate, setEndDate] = useState('2026-05-31');

  // State Popover Kalender Rentang Tanggal Filter Diagram
  const [isDateRangeOpen, setIsDateRangeOpen] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(startDate);
  const [tempEndDate, setTempEndDate] = useState(endDate);
  const dateRangeRef = useRef(null);

  // State Bulan/Tahun Kalender Kiri (Awal) dan Kanan (Akhir)
  const [leftMonth, setLeftMonth] = useState(4); // Mei (0-indexed: 4)
  const [leftYear, setLeftYear] = useState(2026);
  const [rightMonth, setRightMonth] = useState(4); // Mei (0-indexed: 4)
  const [rightYear, setRightYear] = useState(2026);

  // Hover state diagram
  const [hoveredIncident, setHoveredIncident] = useState(null);
  const [hoveredCondition, setHoveredCondition] = useState(null);

  // Data diagram
  const [incidentData, setIncidentData] = useState(DEFAULT_INCIDENTS);
  const [conditionData, setConditionData] = useState(DEFAULT_SENSOR_CONDITIONS);
  const [rawSensors, setRawSensors] = useState([]);

  // Hak Akses Role
  const canImport = role === 'Super Admin' || role === 'IT Support';
  const canExport = true;

  // Tutup dropdown sensor atau popover kalender saat klik di luar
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


  // Handler Pilihan Sensor (Sama seperti Modal Ekspor)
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
      if (updated.length === 0 || updated.length === SENSOR_LIST.length) {
        setIsAllSensorsSelected(true);
        return [];
      }
      return updated;
    });
  };


  /**
   * Logika Kalender Ganda Terpisah untuk Filter Diagram
   */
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

  // Matriks Hari Kalender
  const leftDays = useMemo(() => buildMonthCalendarDays(leftYear, leftMonth), [leftYear, leftMonth]);
  const rightDays = useMemo(() => buildMonthCalendarDays(rightYear, rightMonth), [rightYear, rightMonth]);

  // Muat data helpdesk dan kondisi sensor dari backend berdasarkan rentang waktu
  useEffect(() => {
    let isCancelled = false;

    const fetchReportData = async () => {
      
      try {
        const ticketRes = await helpdeskService.getTickets({
          limit: 100,
          start_date: startDate,
          end_date: endDate,
        }).catch(() => null);

        if (ticketRes && Array.isArray(ticketRes.data)) {
          const counts = {};
          ticketRes.data.forEach((t) => {
            const code = t.sensor_code || t.sensor?.sensor_code || 'OTHER';
            counts[code] = (counts[code] || 0) + 1;
          });

          const dynamicIncidents = SENSOR_LIST.map((s) => ({
            sensorCode: s.code,
            sensorName: s.name,
            count: counts[s.code] || 0,
            color: s.color,
          }));

          const totalDynamic = dynamicIncidents.reduce((sum, d) => sum + d.count, 0);
          if (!isCancelled && totalDynamic > 0) {
            setIncidentData(dynamicIncidents);
          }
        }

        const sensorRes = await sensorService.getDashboardSensors().catch(() => []);
        if (Array.isArray(sensorRes) && sensorRes.length > 0) {
          if (!isCancelled) setRawSensors(sensorRes);
          let normalCount = 0;
          let warningCount = 0;
          let criticalCount = 0;

          sensorRes.forEach((s) => {
            const category = classifySensorCondition(s);
            if (category === 'critical') criticalCount++;
            else if (category === 'warning') warningCount++;
            else if (category === 'normal') normalCount++;
          });

          if (!isCancelled) {
            setConditionData([
              { condition: 'Normal', count: normalCount, color: '#10B981' },
              { condition: 'Peringatan', count: warningCount, color: '#F59E0B' },
              { condition: 'Kritis', count: criticalCount, color: '#F43F5E' },
            ]);
          }
        }
      } catch (err) {
        console.warn('Menggunakan data distribusi referensi standar:', err);
      }
    };

    fetchReportData();

    return () => {
      isCancelled = true;
    };
  }, [startDate, endDate]);

  // Filter insiden berdasarkan sensor terpilih
  const displayedIncidents = useMemo(() => {
    if (isAllSensorsSelected) return incidentData;
    if (selectedSensorIds.length === 0) return [];
    return incidentData.filter((item) => selectedSensorIds.includes(item.sensorCode));
  }, [incidentData, isAllSensorsSelected, selectedSensorIds]);

  const totalIncidents = useMemo(
    () => displayedIncidents.reduce((sum, d) => sum + d.count, 0),
    [displayedIncidents]
  );

  // Filter kondisi sensor berdasarkan sensor terpilih
  const displayedConditions = useMemo(() => {
    if (isAllSensorsSelected || selectedSensorIds.length === 0) return conditionData;
    if (rawSensors.length === 0) return conditionData;

    let normalCount = 0;
    let warningCount = 0;
    let criticalCount = 0;

    rawSensors.forEach((s) => {
      const code = s.sensor_code || s.code || '';
      if (selectedSensorIds.includes(code)) {
        const category = classifySensorCondition(s);
        if (category === 'critical') criticalCount++;
        else if (category === 'warning') warningCount++;
        else if (category === 'normal') normalCount++;
      }
    });

    return [
      { condition: 'Normal', count: normalCount, color: '#10B981' },
      { condition: 'Peringatan', count: warningCount, color: '#F59E0B' },
      { condition: 'Kritis', count: criticalCount, color: '#F43F5E' },
    ];
  }, [conditionData, isAllSensorsSelected, selectedSensorIds, rawSensors]);

  const totalConditions = useMemo(
    () => displayedConditions.reduce((sum, d) => sum + d.count, 0),
    [displayedConditions]
  );

  return (
    <AppLayout title="Report">
      <div className="space-y-6 pb-12 animate-fade-in">
        {/* ========================================================= */}
        {/* 1. FILTER BAR ATAS (SESUAI DESAIN UI/UX FIGMA)             */}
        {/* ========================================================= */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-end justify-between gap-4">
          {/* Sisi Kiri: Filter Sensor & Filter Rentang Waktu */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Filter 1: Sensor (Sesuai Gambar UI/UX) */}
            <div className="w-64 sm:w-72 shrink-0 relative" ref={sensorDropdownRef}>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 block">
                Sensor <span className="text-rose-500">*</span>
              </label>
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
                          handleToggleAllSensors(false);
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
                      const s = SENSOR_LIST.find((item) => item.code === id || item.id === id);
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-[#F0F6FE] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 border border-[#BFDBFE] dark:border-blue-800/80"
                        >
                          <span>{s ? s.name : id}</span>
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
                    onClick={() => handleToggleAllSensors(!isAllSensorsSelected)}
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
                  {SENSOR_LIST.map((sensor) => {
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

            {/* Filter 2: Rentang Waktu (Dropdown Popover Mandiri untuk Menyaring Diagram) */}
            <div className="w-64 shrink-0 relative" ref={dateRangeRef}>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 block">
                Rentang Waktu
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
                className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-between transition-colors shadow-2xs cursor-pointer ${
                  isDateRangeOpen
                    ? 'border-blue-500 ring-2 ring-blue-500/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
                title="Pilih rentang tanggal untuk menyaring diagram"
              >
                <div className="flex items-center gap-2 truncate min-w-0">
                  <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="truncate">
                    {formatDisplayDateID(startDate)} – {formatDisplayDateID(endDate)}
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

              {/* Popover Kalender Ganda Mandiri */}
              {isDateRangeOpen && (
                <div className="absolute left-0 mt-2 z-40 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-5 shadow-2xl shadow-slate-900/15 dark:shadow-black/50 w-[540px] sm:w-[580px] max-w-[92vw] animate-in fade-in zoom-in-95 duration-150">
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
                    {/* KALENDER KIRI: KHUSUS MEMILIH TANGGAL AWAL */}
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

                      {/* Matriks Tanggal (Hanya Menyorot Tanggal Awal) */}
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

                          return (
                            <button
                              key={`left-${item.dateKey}`}
                              type="button"
                              onClick={() => handleLeftCalendarClick(item.dateKey)}
                              className={`h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                                isStart
                                  ? 'bg-blue-600 text-white shadow-sm'
                                  : 'text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              {item.dayNumber}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* KALENDER KANAN: KHUSUS MEMILIH TANGGAL AKHIR */}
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

                      {/* Matriks Tanggal (Hanya Menyorot Tanggal Akhir) */}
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

                          return (
                            <button
                              key={`right-${item.dateKey}`}
                              type="button"
                              onClick={() => handleRightCalendarClick(item.dateKey)}
                              className={`h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                                isEnd
                                  ? 'bg-blue-600 text-white shadow-sm'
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

          {/* Sisi Kanan: Tombol Aksi Import Report & Export Report (Seragam dengan Manajemen Sensor) */}
          <div className="flex items-center gap-3">
            {canImport && (
              <button
                type="button"
                onClick={() => setModalMode('import')}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors inline-flex items-center gap-2 cursor-pointer shadow-2xs"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v10m0 0l-3.5-3.5M12 14l3.5-3.5" />
                </svg>
                <span>Import Report</span>
              </button>
            )}

            {canExport && (
              <button
                type="button"
                onClick={() => setModalMode('export')}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors inline-flex items-center gap-2 cursor-pointer shadow-sm shadow-blue-500/20"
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

        {/* ========================================================= */}
        {/* 2. KARTU 1: DISTRIBUSI TIKET INSIDEN PER SENSOR           */}
        {/* ========================================================= */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-2xs space-y-6">
          {/* Header Kartu dengan Logo Manajemen Sensor */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/40">
              <SensorNavIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Distribusi Tiket Insiden per Sensor
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Persentase dan jumlah tiket insiden berdasarkan sensor.
              </p>
            </div>
          </div>

          {/* Body Konten: Donut Chart di Kiri, Legenda Sensor di Kanan */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-2">
            {/* Sisi Kiri: Donut Chart SVG */}
            <div className="md:col-span-5 flex items-center justify-center py-2">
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

            {/* Sisi Kanan: Daftar Lengkap 9 Sensor Langsung Terlihat Tanpa Scroll */}
            <div className="md:col-span-7 space-y-1.5">
              {displayedIncidents.map((item) => {
                const percent = totalIncidents > 0 ? Math.round((item.count / totalIncidents) * 100) : 0;
                const isHovered = hoveredIncident === item.sensorCode;

                return (
                  <div
                    key={item.sensorCode}
                    onMouseEnter={() => setHoveredIncident(item.sensorCode)}
                    onMouseLeave={() => setHoveredIncident(null)}
                    className={`flex items-center justify-between py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
                      isHovered
                        ? 'bg-slate-100 dark:bg-slate-800/80 shadow-2xs'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    {/* Dot Warna & Nama Sensor */}
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0 transition-transform duration-150"
                        style={{
                          backgroundColor: item.color,
                          transform: isHovered ? 'scale(1.3)' : 'scale(1)',
                        }}
                      />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                        {item.sensorName}
                      </span>
                    </div>

                    {/* Nilai Jumlah & Persentase */}
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 shrink-0 ml-4">
                      {item.count} ({percent}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 3. KARTU 2: DISTRIBUSI KONDISI SENSOR                      */}
        {/* ========================================================= */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-2xs space-y-6">
          {/* Header Kartu dengan Logo Manajemen Sensor */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/40">
              <SensorNavIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Distribusi Kondisi Sensor
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Persentase dan jumlah sensor berdasarkan kondisi saat ini.
              </p>
            </div>
          </div>

          {/* Body Konten: Donut Chart di Kiri, Legenda 3 Kondisi di Kanan */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-2">
            {/* Sisi Kiri: Donut Chart SVG */}
            <div className="md:col-span-5 flex items-center justify-center py-2">
              <DonutChart
                data={displayedConditions}
                totalLabel="Total Sensor"
                centerValue={totalConditions}
                activeItem={hoveredCondition}
                onHoverItem={setHoveredCondition}
                size={230}
                innerRadius={58}
                outerRadius={95}
              />
            </div>

            {/* Sisi Kanan: Daftar 3 Kondisi (Normal, Peringatan, Kritis) */}
            <div className="md:col-span-7 space-y-3">
              {displayedConditions.map((item) => {
                const percent = totalConditions > 0 ? Math.round((item.count / totalConditions) * 100) : 0;
                const isHovered = hoveredCondition === item.condition;

                return (
                  <div
                    key={item.condition}
                    onMouseEnter={() => setHoveredCondition(item.condition)}
                    onMouseLeave={() => setHoveredCondition(null)}
                    className={`flex items-center justify-between py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
                      isHovered
                        ? 'bg-slate-100 dark:bg-slate-800/80 shadow-2xs'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    {/* Dot Warna & Nama Kondisi */}
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0 transition-transform duration-150"
                        style={{
                          backgroundColor: item.color,
                          transform: isHovered ? 'scale(1.3)' : 'scale(1)',
                        }}
                      />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        {item.condition}
                      </span>
                    </div>

                    {/* Nilai Jumlah & Persentase */}
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 shrink-0 ml-4">
                      {item.count} ({percent}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Impor & Ekspor Riwayat Sensor / Report (Sesuai Gambar 2 & Gambar 3) */}
        {modalMode && (
          <SensorHistoryModal
            mode={modalMode}
            context="report"
            onClose={() => setModalMode(null)}
            onImported={() => {
              // Refresh data
            }}
          />
        )}
      </div>
    </AppLayout>
  );
};

export default ReportsPage;
