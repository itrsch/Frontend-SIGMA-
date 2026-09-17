/**
 * @file TrendChart24h.jsx
 * @description Komponen Grafik Tren 24 Jam Parameter Lingkungan (Environment Suhu & RH)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Menampilkan grafik garis & area 24 jam dengan ambang batas aman (threshold),
 * data titik waktu per jam, serta ringkasan statistik Min, Max, dan Rata-rata (Avg).
 */

import { useState } from 'react';

/**
 * Data simulasi tren telemetri 24 jam (00:00 hingga 23:00)
 */
const mockTrendData = [
  { time: '00:00', temp: 20.8, rh: 46.5 },
  { time: '01:00', temp: 20.5, rh: 47.1 },
  { time: '02:00', temp: 20.1, rh: 48.0 },
  { time: '03:00', temp: 19.8, rh: 49.2 },
  { time: '04:00', temp: 20.0, rh: 48.8 },
  { time: '05:00', temp: 20.4, rh: 47.9 },
  { time: '06:00', temp: 21.0, rh: 46.8 },
  { time: '07:00', temp: 21.5, rh: 46.0 },
  { time: '08:00', temp: 22.1, rh: 45.2 },
  { time: '09:00', temp: 22.8, rh: 44.5 },
  { time: '10:00', temp: 23.1, rh: 43.8 },
  { time: '11:00', temp: 22.9, rh: 44.0 },
  { time: '12:00', temp: 22.4, rh: 45.1 },
  { time: '13:00', temp: 22.0, rh: 46.0 },
  { time: '14:00', temp: 21.8, rh: 46.8 },
  { time: '15:00', temp: 21.6, rh: 47.5 },
  { time: '16:00', temp: 21.5, rh: 48.2 },
  { time: '17:00', temp: 21.4, rh: 48.9 },
  { time: '18:00', temp: 21.3, rh: 49.5 },
  { time: '19:00', temp: 21.2, rh: 50.1 },
  { time: '20:00', temp: 21.1, rh: 51.0 },
  { time: '21:00', temp: 21.0, rh: 52.3 },
  { time: '22:00', temp: 21.2, rh: 53.8 },
  { time: '23:00', temp: 21.5, rh: 55.4 },
];

export const TrendChart24h = () => {
  const [activeTab, setActiveTab] = useState('temp'); // 'temp' | 'rh' | 'both'
  const [hoveredIndex, setHoveredIndex] = useState(null);

  // Perhitungan statistik Min, Max, Avg untuk Suhu
  const tempValues = mockTrendData.map((d) => d.temp);
  const tempMin = Math.min(...tempValues).toFixed(1);
  const tempMax = Math.max(...tempValues).toFixed(1);
  const tempAvg = (tempValues.reduce((a, b) => a + b, 0) / tempValues.length).toFixed(1);

  // Perhitungan statistik Min, Max, Avg untuk Kelembapan (RH)
  const rhValues = mockTrendData.map((d) => d.rh);
  const rhMin = Math.min(...rhValues).toFixed(1);
  const rhMax = Math.max(...rhValues).toFixed(1);
  const rhAvg = (rhValues.reduce((a, b) => a + b, 0) / rhValues.length).toFixed(1);

  // Dimensi SVG Canvas
  const width = 800;
  const height = 220;
  const padding = { top: 20, right: 30, bottom: 30, left: 40 };
  const graphWidth = width - padding.left - padding.right;
  const graphHeight = height - padding.top - padding.bottom;

  // Skala Suhu (15°C - 30°C) & Kelembapan (30% - 70%)
  const getTempY = (val) => graphHeight - ((val - 15) / (30 - 15)) * graphHeight + padding.top;
  const getRhY = (val) => graphHeight - ((val - 30) / (70 - 30)) * graphHeight + padding.top;
  const getX = (index) => (index / (mockTrendData.length - 1)) * graphWidth + padding.left;

  // Membuat string path SVG garis & area
  const createPath = (key, getYFn) => {
    return mockTrendData
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getYFn(d[key])}`)
      .join(' ');
  };

  const createAreaPath = (key, getYFn) => {
    const linePath = createPath(key, getYFn);
    const firstX = getX(0);
    const lastX = getX(mockTrendData.length - 1);
    const bottomY = height - padding.bottom;
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  };

  return (
    <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
      {/* Chart Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Grafik Tren Lingkungan 24 Jam
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Grafik dinamika suhu dan kelembapan relatif selama 24 jam terakhir.
          </p>
        </div>

        {/* Tab Selection Controls */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('temp')}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'temp'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Suhu (°C)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rh')}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'rh'
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Kelembapan (%)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('both')}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
              activeTab === 'both'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Gabungan
          </button>
        </div>
      </div>

      {/* Statistical Highlights (Min, Max, Avg) */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 mb-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/60 text-xs">
        <div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Suhu Min</span>
          <span className="font-bold text-slate-900 dark:text-slate-100">{tempMin} °C</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Suhu Rata-rata</span>
          <span className="font-bold text-indigo-600 dark:text-indigo-400">{tempAvg} °C</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">Suhu Max</span>
          <span className="font-bold text-amber-600 dark:text-amber-400">{tempMax} °C</span>
        </div>
        <div className="border-l border-slate-200 dark:border-slate-700 pl-3">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">RH Min</span>
          <span className="font-bold text-slate-900 dark:text-slate-100">{rhMin} %</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">RH Rata-rata</span>
          <span className="font-bold text-sky-600 dark:text-sky-400">{rhAvg} %</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">RH Max</span>
          <span className="font-bold text-slate-900 dark:text-slate-100">{rhMax} %</span>
        </div>
      </div>

      {/* SVG Interactive Chart Canvas */}
      <div className="relative w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
          <defs>
            <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="rhGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 1, 2, 3].map((i) => {
            const y = padding.top + (i * graphHeight) / 3;
            return (
              <line
                key={i}
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {/* Upper Threshold Guideline (24 °C) */}
          {(activeTab === 'temp' || activeTab === 'both') && (
            <line
              x1={padding.left}
              y1={getTempY(24)}
              x2={width - padding.right}
              y2={getTempY(24)}
              stroke="#f59e0b"
              strokeDasharray="6 3"
              strokeWidth="1.5"
              className="opacity-75"
            />
          )}

          {/* Lower Threshold Guideline (18 °C) */}
          {(activeTab === 'temp' || activeTab === 'both') && (
            <line
              x1={padding.left}
              y1={getTempY(18)}
              x2={width - padding.right}
              y2={getTempY(18)}
              stroke="#3b82f6"
              strokeDasharray="6 3"
              strokeWidth="1.5"
              className="opacity-75"
            />
          )}

          {/* Temperature Area & Line */}
          {(activeTab === 'temp' || activeTab === 'both') && (
            <>
              <path d={createAreaPath('temp', getTempY)} fill="url(#tempGradient)" />
              <path
                d={createPath('temp', getTempY)}
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Humidity (RH) Area & Line */}
          {(activeTab === 'rh' || activeTab === 'both') && (
            <>
              <path d={createAreaPath('rh', getRhY)} fill="url(#rhGradient)" />
              <path
                d={createPath('rh', getRhY)}
                fill="none"
                stroke="#0284c7"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {/* Interactive Data Points & Hover Line */}
          {mockTrendData.map((d, i) => {
            const x = getX(i);
            const isHovered = hoveredIndex === i;
            return (
              <g key={i} onMouseEnter={() => setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
                {/* Vertical hover indicator */}
                {isHovered && (
                  <line
                    x1={x}
                    y1={padding.top}
                    x2={x}
                    y2={height - padding.bottom}
                    className="stroke-indigo-500 dark:stroke-indigo-400"
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                  />
                )}

                {/* Point dots */}
                {(activeTab === 'temp' || activeTab === 'both') && (
                  <circle
                    cx={x}
                    cy={getTempY(d.temp)}
                    r={isHovered ? '5' : '3'}
                    className="fill-indigo-600 stroke-white dark:stroke-slate-900 transition-all duration-150"
                    strokeWidth="2"
                  />
                )}
                {(activeTab === 'rh' || activeTab === 'both') && (
                  <circle
                    cx={x}
                    cy={getRhY(d.rh)}
                    r={isHovered ? '5' : '3'}
                    className="fill-sky-500 stroke-white dark:stroke-slate-900 transition-all duration-150"
                    strokeWidth="2"
                  />
                )}

                {/* Time Axis Labels (Tampilkan per 3 jam untuk kerapihan) */}
                {i % 3 === 0 && (
                  <text
                    x={x}
                    y={height - 8}
                    textAnchor="middle"
                    className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                  >
                    {d.time}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip Popup */}
        {hoveredIndex !== null && (
          <div
            className="absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-slate-900/90 dark:bg-slate-800/95 text-white text-xs shadow-lg backdrop-blur-md border border-slate-700 pointer-events-none flex items-center gap-3 transition-opacity"
          >
            <span className="font-mono text-slate-400">{mockTrendData[hoveredIndex].time}</span>
            <span className="font-bold text-indigo-400">Suhu: {mockTrendData[hoveredIndex].temp} °C</span>
            <span className="font-bold text-sky-400">RH: {mockTrendData[hoveredIndex].rh} %</span>
          </div>
        )}
      </div>
    </div>
  );
};
