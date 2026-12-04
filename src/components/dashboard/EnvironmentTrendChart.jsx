
import { useState, useMemo, useRef, useEffect, useSyncExternalStore } from 'react';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import { LoadError } from '../ui/LoadError';
import { sensorService } from '../../services/sensorService';

const mobileChartQuery = '(width < 64rem)';
const subscribeToMobileChart = (callback) => {
  const query = window.matchMedia(mobileChartQuery);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
};
const isMobileChart = () => window.matchMedia(mobileChartQuery).matches;

const WIB = 'Asia/Jakarta';
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: WIB, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const date = new Intl.DateTimeFormat('id-ID', { timeZone: WIB, day: 'numeric', month: 'short' });
const fullDate = new Intl.DateTimeFormat('id-ID', { timeZone: WIB, day: 'numeric', month: 'long', year: 'numeric' });
const month = new Intl.DateTimeFormat('id-ID', { timeZone: WIB, month: 'numeric', year: 'numeric' });

const RANGES = {
  '1d': { label: '1 Hari', title: 'Hari Ini', period: 'hari ini', tickStep: 24, format: clock },
  '1w': { label: '1 Minggu', title: '1 Minggu', period: '7 hari kalender', tickStep: 6, format: date },
  '1m': { label: '1 Bulan', title: '1 Bulan', period: '30 hari kalender', tickStep: 7, format: date },
  '3m': { label: '3 Bulan', title: '3 Bulan', period: '90 hari kalender', format: date },
};

function buildChartSlots(series = []) {
  const slots = new Map();
  for (const sensor of series) {
    const config = SERIES_CONFIG.find(({ code }) => code === sensor.sensor_code);
    if (!config) continue;
    for (const point of sensor.points) {
      const time = Date.parse(point.timestamp);
      if (!Number.isFinite(time)) continue;
      if (!slots.has(time)) slots.set(time, { time });
      slots.get(time)[config.key] = Number.isFinite(point.avg) ? point.avg : null;
    }
  }
  return [...slots.values()].sort((a, b) => a.time - b.time);
}

const SERIES_CONFIG = [
  {
    key: 'tempRuang',
    code: 'SHU-01',
    label: 'Suhu Ruang Server',
    unit: '°C',
    group: 'temp',
    color: '#4F6DF5',
    gradientId: 'gradTempRuang',
    textClass: 'text-indigo-400',
  },
  {
    key: 'tempRak',
    code: 'SHU-02',
    label: 'Suhu Rak Server',
    unit: '°C',
    group: 'temp',
    color: '#22C58A',
    gradientId: 'gradTempRak',
    textClass: 'text-emerald-400',
  },
  {
    key: 'rhRuang',
    code: 'HUM-01',
    label: 'Kelembapan Ruang Server',
    unit: '%',
    group: 'rh',
    color: '#F87171',
    gradientId: 'gradRhRuang',
    textClass: 'text-rose-400',
  },
  {
    key: 'rhRak',
    code: 'HUM-02',
    label: 'Kelembapan Rak Server',
    unit: '%',
    group: 'rh',
    color: '#06B6D4',
    gradientId: 'gradRhRak',
    textClass: 'text-cyan-400',
  },
];

export const EnvironmentTrendChart = ({ onInitialLoad }) => {
  const mobile = useSyncExternalStore(subscribeToMobileChart, isMobileChart);
  const [activeTab, setActiveTab] = useState('both');
  const [range, setRange] = useState('1d');
  const [selectedTime, setSelectedTime] = useState(null);
  const [previewTime, setPreviewTime] = useState(null);
  const [trend, setTrend] = useState(null);
  const [revision, setRevision] = useState(0);
  const chartContainerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const el = chartContainerRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) setContainerWidth((prev) => (prev === next ? prev : next));
    };
    update();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const currentTrend = trend?.range === range ? trend : null;
  const slotData = useMemo(() => buildChartSlots(currentTrend?.series), [currentTrend?.series]);
  const rangeConfig = RANGES[range];
  const title = `Grafik Tren Lingkungan ${rangeConfig.title}`;
  const startTime = slotData[0]?.time;
  const endTime = slotData.at(-1)?.time;
  const ticks = slotData.flatMap(({ time }, index) => {
    const label = rangeConfig.format.format(time);
    if (range === '1d' && label === '00:00') return [];
    const showTick = rangeConfig.tickStep
      ? index % rangeConfig.tickStep === 0
      : index === 0 || month.format(time) !== month.format(slotData[index - 1].time);
    return showTick ? [{ time, label }] : [];
  });

  useAutoRefresh(async (signal) => {
    try {
      const data = await sensorService.getDashboardTrends(range, signal);
      if (!signal.aborted) setTrend({ range, series: data.series, error: false });
    } catch (error) {
      if (!signal.aborted) {
        setTrend((previous) => ({
          range,
          series: previous?.range === range ? previous.series : [],
          error: error?.message || 'Silakan coba lagi beberapa saat lagi.',
        }));
      }
    } finally {
      if (!signal.aborted) onInitialLoad?.(false);
    }
  }, 30_000, true, `${range}:${revision}`);

  const visibleSeries = useMemo(() => {
    if (activeTab === 'temp') return SERIES_CONFIG.filter((s) => s.group === 'temp');
    if (activeTab === 'rh') return SERIES_CONFIG.filter((s) => s.group === 'rh');
    return SERIES_CONFIG;
  }, [activeTab]);

  const svgWidth = containerWidth || (mobile ? 340 : 1120);
  const compact = svgWidth < 520;
  const axisFontClass = svgWidth < 420 ? 'text-[9px]' : svgWidth < 768 ? 'text-[10px]' : 'text-[11px]';
  const svgHeight = compact ? 190 : Math.min(340, Math.max(210, Math.round(svgWidth * 0.32)));
  const pad = svgWidth < 420
    ? { top: 8, right: 10, bottom: 22, left: 24 }
    : compact
      ? { top: 10, right: 12, bottom: 24, left: 30 }
      : { top: 16, right: 18, bottom: 30, left: 36 };
  const plotW = svgWidth - pad.left - pad.right;
  const plotH = svgHeight - pad.top - pad.bottom;

  const yTicks = activeTab === 'temp' ? [0, 10, 20, 30, 40, 50] : [0, 20, 40, 60, 80, 100];
  const minY = 0;
  const maxY = yTicks[yTicks.length - 1];

  const duration = endTime - startTime;
  const getX = (time) => pad.left + (duration ? (time - startTime) / duration : 0) * plotW;
  const minTickGap = svgWidth < 420 ? 40 : svgWidth < 768 ? 50 : 60;
  const readableTicks = [];
  for (const tick of ticks) {
    const x = getX(tick.time);
    const prev = readableTicks.at(-1);
    if (!prev || x - getX(prev.time) >= minTickGap) {
      readableTicks.push(tick);
    }
  }

  const selectedSlot = slotData.find(({ time }) => time === (previewTime ?? selectedTime));

  const getPointTime = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width) return null;
    const fraction = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const targetTime = startTime + fraction * duration;
    const closest = slotData.reduce((nearest, slot) =>
      Math.abs(slot.time - targetTime) < Math.abs(nearest.time - targetTime) ? slot : nearest
    );
    return closest.time;
  };

  const getY = (val) => {
    const clamped = Math.max(minY, Math.min(maxY, val));
    return pad.top + plotH - ((clamped - minY) / (maxY - minY)) * plotH;
  };

  const buildSeriesGeometry = (seriesKey) => {
    const segments = [];
    let segment = [];
    slotData.forEach((slot, idx) => {
      if (Number.isFinite(slot[seriesKey])) {
        segment.push({ idx, time: slot.time, x: getX(slot.time), y: getY(slot[seriesKey]) });
      } else if (segment.length) {
        segments.push(segment);
        segment = [];
      }
    });
    if (segment.length) segments.push(segment);

    const baselineY = pad.top + plotH;
    return segments.map((pts) => {
      const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
      const areaPath = pts.length > 1
        ? `${linePath} L ${pts.at(-1).x} ${baselineY} L ${pts[0].x} ${baselineY} Z`
        : '';
      return { pts, linePath, areaPath };
    });
  };

  const hasAnyData = slotData.some((slot) => visibleSeries.some(({ key }) => Number.isFinite(slot[key])));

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
            {title}
          </h3>
          <p className="mt-0.5 text-ui-body text-slate-500 dark:text-slate-400 lg:text-xs max-lg:text-ui-body">
            Grafik dinamika suhu dan kelembapan relatif untuk {rangeConfig.period} (WIB).
          </p>
        </div>

        <div className="grid min-h-10 w-full grid-cols-3 items-stretch lg:min-h-0 gap-1 rounded-xl border border-slate-200/70 bg-slate-100/90 p-1 dark:border-slate-700/70 dark:bg-slate-800 lg:inline-flex lg:w-auto lg:items-center lg:gap-0">
          {tabOptions.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedTime(null);
                  setPreviewTime(null);
                }}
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

      <div role="group" aria-label="Periode grafik" className="mb-4 grid w-full grid-cols-4 gap-1 rounded-xl border border-slate-200/70 bg-slate-100/90 p-1 dark:border-slate-700/70 dark:bg-slate-800">
        {Object.entries(RANGES).map(([key, { label }]) => (
          <button
            key={key}
            type="button"
            aria-pressed={range === key}
            onClick={() => {
              if (range === key) return;
              setSelectedTime(null);
              setPreviewTime(null);
              setTrend(null);
              setRange(key);
            }}
            className={`rounded-lg px-1 py-1.5 text-xs font-semibold cursor-pointer ${
              range === key
                ? 'bg-white text-emerald-600 shadow-sm dark:bg-slate-900 dark:text-emerald-400'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div ref={chartContainerRef} className="relative w-full">
        <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto overflow-visible select-none"
            role="img"
            aria-label={title}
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
                    x={pad.left - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className={`fill-slate-500 dark:fill-slate-400 font-medium tabular-nums ${axisFontClass}`}
                  >
                    {tickVal}
                  </text>
                </g>
              );
            })}

            {readableTicks.map(({ time, label }) => {
              const x = getX(time);
              return (
                <g key={time}>
                  <line
                    x1={x}
                    y1={pad.top}
                    x2={x}
                    y2={pad.top + plotH}
                    className="stroke-slate-200/80 dark:stroke-slate-800"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={x}
                    y1={pad.top + plotH}
                    x2={x}
                    y2={pad.top + plotH + 6}
                    className="stroke-slate-400 dark:stroke-slate-500"
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y={svgHeight - 7}
                    textAnchor={x > svgWidth - 30 ? 'end' : 'middle'}
                    className={`fill-slate-500 dark:fill-slate-400 font-medium tabular-nums ${axisFontClass}`}
                  >
                    {label}
                  </text>
                </g>
              );
            })}

            {selectedSlot && (
              <line
                x1={getX(selectedSlot.time)}
                y1={pad.top}
                x2={getX(selectedSlot.time)}
                y2={pad.top + plotH}
                className="stroke-slate-400 dark:stroke-slate-500"
                strokeWidth="1.25"
                strokeDasharray="3 3"
              />
            )}

            {visibleSeries.map((series) => buildSeriesGeometry(series.key).map(({ pts, areaPath, linePath }) => (
              <g key={`${series.key}-${pts[0].idx}`}>
                {areaPath && <path d={areaPath} fill={`url(#${series.gradientId})`} />}
                {pts.length > 1 && <path d={linePath} fill="none" stroke={series.color} strokeWidth="2.2" strokeLinejoin="round" />}
                {pts.filter((point) => pts.length === 1 || point.time === selectedSlot?.time).map((point) => (
                  <circle
                    key={point.idx}
                    cx={point.x}
                    cy={point.y}
                    r={4}
                    stroke={series.color}
                    strokeWidth="2"
                    className="fill-white dark:fill-slate-900"
                  />
                ))}
              </g>
            )))}

            {hasAnyData && (
              <rect
                x={pad.left}
                y={pad.top}
                width={plotW}
                height={plotH}
                fill="transparent"
                onPointerMove={(event) => {
                  if (event.pointerType === 'mouse') setPreviewTime(getPointTime(event));
                }}
                onPointerLeave={() => setPreviewTime(null)}
                onClick={(event) => {
                  setSelectedTime(getPointTime(event));
                  setPreviewTime(null);
                }}
              />
            )}
          </svg>
        {selectedSlot && (
          <div role="status" className="pointer-events-none absolute top-2 left-1/2 z-20 flex w-max max-w-full -translate-x-1/2 flex-wrap items-center gap-x-2 gap-y-0.5 rounded-xl border border-slate-700 bg-slate-900/95 px-2 py-1 text-[10px] leading-tight text-white lg:gap-x-4 lg:gap-y-1 lg:px-4 lg:py-2 lg:text-xs">
            <span className="basis-full text-center font-sans font-semibold tabular-nums text-slate-300 lg:basis-auto lg:text-left">
              {fullDate.format(selectedSlot.time)}
              {(range === '1d' || range === '1w') && ` pukul ${clock.format(selectedSlot.time)} WIB`}
            </span>
            {visibleSeries.map(({ key, color, label, unit }) => (
              <span key={key} className="inline-flex basis-full items-center gap-1 lg:basis-auto lg:gap-1.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full lg:h-2 lg:w-2" style={{ backgroundColor: color }} />
                <span className="text-slate-300">{label}</span>
                <span className="font-semibold tabular-nums">
                  {Number.isFinite(selectedSlot[key]) ? `${selectedSlot[key]} ${unit}` : '—'}
                </span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div role="status" className="mt-2 text-center text-ui-meta leading-snug text-slate-600 dark:text-slate-400">
        {!currentTrend && 'Memuat grafik tren…'}
        {currentTrend && !currentTrend.error && !hasAnyData && 'Belum ada rekaman untuk periode dan filter ini.'}
      </div>
      {currentTrend?.error && <LoadError title="Grafik tren gagal diperbarui" message={currentTrend.error} onRetry={() => setRevision((value) => value + 1)} />}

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
