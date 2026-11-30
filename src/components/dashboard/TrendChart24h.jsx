
import { useState, useMemo, useSyncExternalStore } from 'react';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import { sensorService } from '../../services/sensorService';
import { getEnvironmentSeries } from '../../utils/sensorData';

const mobileChartQuery = '(width < 64rem)';
const subscribeToMobileChart = (callback) => {
  const query = window.matchMedia(mobileChartQuery);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
};
const isMobileChart = () => window.matchMedia(mobileChartQuery).matches;

const jakartaHour = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hourCycle: 'h23' });
const SLOTS_4H = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];

const SERIES_CONFIG = [
  {
    key: 'tempRuang',
    label: 'Suhu Ruang Server',
    unit: '°C',
    group: 'temp',
    color: '#4F6DF5',
    gradientId: 'gradTempRuang',
    textClass: 'text-indigo-400',
  },
  {
    key: 'tempRak',
    label: 'Suhu Rak Server',
    unit: '°C',
    group: 'temp',
    color: '#22C58A',
    gradientId: 'gradTempRak',
    textClass: 'text-emerald-400',
  },
  {
    key: 'rhRuang',
    label: 'Kelembapan Ruang Server',
    unit: '%',
    group: 'rh',
    color: '#F87171',
    gradientId: 'gradRhRuang',
    textClass: 'text-rose-400',
  },
  {
    key: 'rhRak',
    label: 'Kelembapan Rak Server',
    unit: '%',
    group: 'rh',
    color: '#06B6D4',
    gradientId: 'gradRhRak',
    textClass: 'text-cyan-400',
  },
];

const parseSensorNumber = (raw) => {
  if (raw === null || raw === undefined || raw === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
};

const parseHistoryTimestamp = (row) => {
  const tsRaw = row?.recorded_at || row?.created_at || row?.timestamp;
  if (!tsRaw) return null;
  const d = new Date(tsRaw);
  return Number.isNaN(d.getTime()) ? null : d;
};

const pickLatestSlotAverage = (arr) => {
  if (!arr || arr.length === 0) return null;
  const avg = arr.reduce((sum, v) => sum + v, 0) / arr.length;
  return Number(avg.toFixed(1));
};

export const TrendChart24h = ({ sensors = [], onInitialLoad }) => {
  const mobile = useSyncExternalStore(subscribeToMobileChart, isMobileChart);
  const [activeTab, setActiveTab] = useState('both');  
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [slotData, setSlotData] = useState(() =>
    SLOTS_4H.map((time) => ({
      time,
      tempRuang: null,
      tempRak: null,
      rhRuang: null,
      rhRak: null,
    }))
  );

  useAutoRefresh(async (signal) => {
    try {
      const targetMap = getEnvironmentSeries(sensors);

      const historyResults = await Promise.allSettled(
        targetMap.map(({ code }) => sensorService.getDashboardTrend(code, signal))
      );

      if (signal.aborted) return;

      const now = new Date();
      const currentHour = Number(jakartaHour.format(now));
      const currentSlotHour = Math.floor(currentHour / 4) * 4;

      const bucketsFallback = {};
      SLOTS_4H.forEach((slot) => {
        bucketsFallback[slot] = { tempRuang: [], tempRak: [], rhRuang: [], rhRak: [] };
      });



      historyResults.forEach((res, idx) => {
        if (res.status !== 'fulfilled' || !Array.isArray(res.value)) return;
        const seriesKey = targetMap[idx].key;

        res.value.forEach((row) => {
          const val = parseSensorNumber(row?.sensor_value ?? row?.value ?? row?.latest_value);
          if (val === null) return;

          const dt = parseHistoryTimestamp(row);
          if (!dt) return;

          const slotHour = Math.floor(Number(jakartaHour.format(dt)) / 4) * 4;
          const slotStr = `${String(slotHour).padStart(2, '0')}:00`;
          if (!bucketsFallback[slotStr]) return;

          // Batasi sampel grafik pada 24 jam terakhir, termasuk saat melewati tengah malam.
          const diffMs = now.getTime() - dt.getTime();
          if (diffMs >= 0 && diffMs <= 24 * 60 * 60 * 1000) {
            bucketsFallback[slotStr][seriesKey].push(val);
          }

        });
      });

      const activeBuckets = bucketsFallback;

      // Gunakan nilai live untuk slot berjalan hanya ketika belum ada riwayat.
      const currentSlotStr = `${String(currentSlotHour).padStart(2, '0')}:00`;
      targetMap.forEach(({ key, sensor }) => {
        const isOnline = sensor && !['OFFLINE', 'MAINTENANCE'].includes(sensor.status);
        const liveVal = parseSensorNumber(sensor?.current_value);
        if (isOnline && liveVal !== null && activeBuckets[currentSlotStr]) {
          if (activeBuckets[currentSlotStr][key].length === 0) {
            activeBuckets[currentSlotStr][key].push(liveVal);
          }
        }
      });

      const built = SLOTS_4H.map((time) => ({
        time,
        tempRuang: pickLatestSlotAverage(activeBuckets[time].tempRuang),
        tempRak: pickLatestSlotAverage(activeBuckets[time].tempRak),
        rhRuang: pickLatestSlotAverage(activeBuckets[time].rhRuang),
        rhRak: pickLatestSlotAverage(activeBuckets[time].rhRak),
      }));

      setSlotData(built);
    } catch (err) {
      console.warn('Gagal memuat data Grafik Tren Lingkungan 24 Jam:', err);
    } finally {
      if (!signal.aborted) onInitialLoad?.(false);
    }
  }, 30_000);

  const visibleSeries = useMemo(() => {
    if (activeTab === 'temp') return SERIES_CONFIG.filter((s) => s.group === 'temp');
    if (activeTab === 'rh') return SERIES_CONFIG.filter((s) => s.group === 'rh');
    return SERIES_CONFIG;
  }, [activeTab]);

  const svgWidth = mobile ? 340 : 1120;
  const svgHeight = mobile ? 184 : 350;
  const pad = mobile
    ? { top: 8, right: 17, bottom: 24, left: 25 }
    : { top: 18, right: 28, bottom: 38, left: 46 };
  const plotW = svgWidth - pad.left - pad.right;
  const plotH = svgHeight - pad.top - pad.bottom;

  const yTicks = activeTab === 'temp' ? [0, 10, 20, 30, 40, 50] : [0, 20, 40, 60, 80, 100];
  const minY = 0;
  const maxY = yTicks[yTicks.length - 1];

  const getX = (index) =>
    pad.left + (index / Math.max(SLOTS_4H.length - 1, 1)) * plotW;

  const getY = (val) => {
    const clamped = Math.max(minY, Math.min(maxY, val));
    return pad.top + plotH - ((clamped - minY) / (maxY - minY)) * plotH;
  };

  const buildSeriesGeometry = (seriesKey) => {
    const pts = [];
    slotData.forEach((d, idx) => {
      const val = d[seriesKey];
      if (val !== null && val !== undefined) {
        pts.push({ idx, x: getX(idx), y: getY(val), val });
      }
    });

    if (pts.length === 0) return { pts, linePath: '', areaPath: '' };

    const linePath = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const baselineY = pad.top + plotH;
    const areaPath =
      pts.length >= 2
        ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${baselineY} L ${pts[0].x.toFixed(1)} ${baselineY} Z`
        : '';

    return { pts, linePath, areaPath };
  };

  const hasAnyData = useMemo(
    () =>
      slotData.some((slot) =>
        visibleSeries.some((s) => slot[s.key] !== null && slot[s.key] !== undefined)
      ),
    [slotData, visibleSeries]
  );

  const tabOptions = [
    { id: 'temp', label: 'Suhu (°C)', activeText: 'text-indigo-600 dark:text-indigo-400' },
    { id: 'rh', label: 'Kelembapan (%)', activeText: 'text-cyan-600 dark:text-cyan-400' },
    { id: 'both', label: 'Gabungan', activeText: 'text-emerald-500 dark:text-emerald-400' },
  ];

  return (
    <div className="px-4 py-3.5 sm:p-6 max-lg:shadow-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800  flex flex-col w-full">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white lg:text-base max-lg:text-ui-title">
            Grafik Tren Lingkungan 24 Jam
          </h3>
          <p className="mt-0.5 text-ui-body text-slate-500 dark:text-slate-400 lg:text-xs max-lg:text-ui-body">
            Grafik dinamika suhu dan kelembapan relatif selama 24 jam terakhir.
          </p>
        </div>

        <div className="grid min-h-10 w-full grid-cols-3 items-stretch lg:min-h-0 gap-1 rounded-xl border border-slate-200/70 bg-slate-100/90 p-1 dark:border-slate-700/70 dark:bg-slate-800 lg:inline-flex lg:w-auto lg:items-center lg:gap-0">
          {tabOptions.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={isActive}
                className={`min-w-0 rounded-lg px-1 py-1.5 text-center text-ui-meta min-[380px]:text-[11px] sm:text-xs lg:px-3.5 font-semibold transition-all cursor-pointer ${
                  isActive
                    ? `bg-white dark:bg-slate-900 max-lg:shadow-sm ${tab.activeText}`
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative w-full lg:min-h-[340px]">
        <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-auto max-lg:max-h-64 overflow-visible select-none"
            role="img"
            aria-label="Grafik Tren Lingkungan 24 Jam"
          >
            <defs>
              <linearGradient id="gradTempRuang" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4F6DF5" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#4F6DF5" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient id="gradTempRak" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22C58A" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#22C58A" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="gradRhRuang" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F87171" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#F87171" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="gradRhRak" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#64748B" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#64748B" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {yTicks.map((tickVal) => {
              const y = getY(tickVal);
              const isBaseline = tickVal === 0;
              return (
                <g key={tickVal}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={svgWidth - pad.right}
                    y2={y}
                    className={
                      isBaseline
                        ? 'stroke-slate-300 dark:stroke-slate-700'
                        : 'stroke-slate-200 dark:stroke-slate-800'
                    }
                    strokeWidth="1"
                    strokeDasharray={isBaseline ? undefined : '3 3'}
                  />
                  <text
                    x={pad.left - 12}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 dark:fill-slate-400 text-[12px] font-medium"
                  >
                    {tickVal}
                  </text>
                </g>
              );
            })}

            {SLOTS_4H.map((slot, idx) => {
              const x = getX(idx);
              return (
                <g key={slot}>
                  <line
                    x1={x}
                    y1={pad.top}
                    x2={x}
                    y2={pad.top + plotH}
                    className="stroke-slate-200/80 dark:stroke-slate-800"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={x}
                    y={svgHeight - 8}
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[12px] font-medium"
                  >
                    {slot}
                  </text>
                </g>
              );
            })}

            {hoveredIndex !== null && (
              <line
                x1={getX(hoveredIndex)}
                y1={pad.top}
                x2={getX(hoveredIndex)}
                y2={pad.top + plotH}
                className="stroke-slate-400 dark:stroke-slate-500"
                strokeWidth="1.25"
                strokeDasharray="3 3"
              />
            )}

            {visibleSeries.map((series) => {
              const { areaPath, linePath } = buildSeriesGeometry(series.key);
              return (
                <g key={series.key}>
                  {areaPath && <path d={areaPath} fill={`url(#${series.gradientId})`} />}
                  {linePath && (
                    <path
                      d={linePath}
                      fill="none"
                      stroke={series.color}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </g>
              );
            })}

            {visibleSeries.map((series) => {
              const { pts } = buildSeriesGeometry(series.key);
              return pts.map((p) => {
                const isHovered = hoveredIndex === p.idx;
                return (
                  <circle
                    key={`${series.key}-${p.idx}`}
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? 6 : 4}
                    stroke={series.color}
                    strokeWidth="2.2"
                    className="fill-white dark:fill-slate-900 transition-all duration-150 pointer-events-none"
                  />
                );
              });
            })}

            {/* Perluas target sorot agar nilai mudah dibaca meski garis grafik tipis. */}
            {SLOTS_4H.map((slot, idx) => {
              const xCenter = getX(idx);
              const colWidth = plotW / Math.max(SLOTS_4H.length - 1, 1);
              return (
                <rect
                  key={`hover-${slot}`}
                  x={Math.max(pad.left - 16, xCenter - colWidth / 2)}
                  y={pad.top}
                  width={colWidth}
                  height={plotH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
              );
            })}
          </svg>

        {hasAnyData && hoveredIndex !== null && slotData[hoveredIndex] && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl bg-slate-900/95 text-white text-xs  border border-slate-700 pointer-events-none flex flex-wrap items-center gap-x-4 gap-y-1 max-lg:text-ui-body">
            <span className="font-mono font-semibold text-slate-300">
              Pukul {slotData[hoveredIndex].time}
            </span>
            {visibleSeries.map((s) => {
              const val = slotData[hoveredIndex][s.key];
              if (val === null || val === undefined) return null;
              return (
                <span key={s.key} className="inline-flex items-center gap-1.5 font-semibold">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="text-slate-300 font-normal">{s.label}:</span>
                  <span>
                    {val} {s.unit}
                  </span>
                </span>
              );
            })}
          </div>
        )}
      </div>

      {!hasAnyData && (
        <p className="mt-2 text-center text-ui-meta leading-snug text-slate-600 dark:text-slate-400">
          Belum ada rekaman untuk filter ini dalam 24 jam terakhir.
        </p>
      )}

      <div className="mt-2 lg:mt-4 pt-2 flex flex-wrap items-center justify-center gap-x-3 lg:gap-x-6 gap-y-2">
        {visibleSeries.map((series) => (
          <div key={series.key} className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-medium max-lg:text-ui-body">
            <svg width="20" height="12" viewBox="0 0 20 12" className="shrink-0" aria-hidden="true">
              <line x1="1" y1="6" x2="19" y2="6" stroke={series.color} strokeWidth="2" strokeLinecap="round" />
              <circle
                cx="10"
                cy="6"
                r="3.2"
                stroke={series.color}
                strokeWidth="2"
                className="fill-white dark:fill-slate-900"
              />
            </svg>
            <span>{series.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
