/**
 * @file TrendChart24h.jsx
 * @description Komponen Grafik Tren 24 Jam Parameter Lingkungan
 */

import { useState, useEffect } from 'react';
import { sensorService } from '../../services/sensor/sensorService';

const SLOTS_3H = ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'];

export const TrendChart24h = () => {
  const [activeTab, setActiveTab] = useState('temp'); // 'temp' | 'rh' | 'both'
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Mengambil riwayat telemetri & data live real-time dari API Backend Go
   */
  const fetchSensorHistory = async () => {
    try {
      // 1. Ambil data riwayat dari database backend
      const historyList = await sensorService.getSensorHistory('', 200).catch(() => []);
      
      // 2. Ambil data telemetri live paling terbaru dari backend
      const liveSensors = await sensorService.getDashboardSensors().catch(() => []);

      const now = new Date();
      const currentHour = now.getHours();
      const currentSlotHour = Math.floor(currentHour / 3) * 3;
      const currentSlotKey = `${String(currentSlotHour).padStart(2, '0')}:00`;

      const hourMap = new Map();

      if (Array.isArray(historyList)) {
        historyList.forEach((item) => {
          if (!item.recorded_at) return;
          const d = new Date(item.recorded_at);
          if (isNaN(d.getTime())) return;

          const hourInt = d.getHours();
          const slotHour = Math.floor(hourInt / 3) * 3;
          const slotKey = `${String(slotHour).padStart(2, '0')}:00`;

          const existing = hourMap.get(slotKey) || {
            time: slotKey,
            tempSum: 0,
            tempCount: 0,
            rhSum: 0,
            rhCount: 0,
          };

          const val = Number(item.sensor_value) || 0;
          const sType = (item.sensor?.sensor_type || '').toUpperCase();
          const sName = (item.sensor?.sensor_name || '').toLowerCase();

          if (val > 0) {
            if (sType === 'TEMPERATURE' || sName.includes('suhu') || sName.includes('temp')) {
              existing.tempSum += val;
              existing.tempCount += 1;
            } else if (sType === 'HUMIDITY' || sName.includes('kelembapan') || sName.includes('rh')) {
              existing.rhSum += val;
              existing.rhCount += 1;
            }
          }

          hourMap.set(slotKey, existing);
        });
      }

      // 3. Masukkan data live real-time ke slot waktu jam saat ini
      if (Array.isArray(liveSensors) && liveSensors.length > 0) {
        const existing = hourMap.get(currentSlotKey) || {
          time: currentSlotKey,
          tempSum: 0,
          tempCount: 0,
          rhSum: 0,
          rhCount: 0,
        };

        liveSensors.forEach((sensor) => {
          const val = Number(sensor.current_value) || 0;
          const sName = (sensor.sensor_name || '').toLowerCase();

          if (val > 0) {
            if (sName.includes('suhu')) {
              existing.tempSum += val;
              existing.tempCount += 1;
            } else if (sName.includes('kelembapan')) {
              existing.rhSum += val;
              existing.rhCount += 1;
            }
          }
        });

        hourMap.set(currentSlotKey, existing);
      }

      // 4. Susun 8 poin slot 3 jam (HANYA tandai isActual = true jika data benar-benar ada)
      const full24hData = SLOTS_3H.map((slotTime) => {
        const slotHourInt = parseInt(slotTime.split(':')[0], 10);
        const sample = hourMap.get(slotTime);
        const isFuture = slotHourInt > currentSlotHour;

        // Data hanya valid jika ada sampel terbaca dan bukan jam di masa depan
        const hasData = Boolean(sample && (sample.tempCount > 0 || sample.rhCount > 0) && !isFuture);

        const tempVal =
          hasData && sample.tempCount > 0
            ? Number((sample.tempSum / sample.tempCount).toFixed(1))
            : null;

        const rhVal =
          hasData && sample.rhCount > 0
            ? Number((sample.rhSum / sample.rhCount).toFixed(1))
            : null;

        return {
          time: slotTime,
          temp: tempVal,
          rh: rhVal,
          isActual: hasData,
          isFuture: isFuture,
        };
      });

      setTrendData(full24hData);
    } catch (error) {
      console.warn('Gagal memproses data riwayat telemetri:', error);
      setTrendData([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSensorHistory();

    // Refresh data grafik secara real-time setiap 10 detik
    const timer = setInterval(() => {
      fetchSensorHistory();
    }, 10000);

    return () => clearInterval(timer);
  }, []);

  const activeTrendData = trendData;

  // Filter poin data yang benar-benar memiliki nilai telemetri aktual
  const actualPoints = activeTrendData.filter((d) => d.isActual && d.temp !== null && d.rh !== null);

  // Perhitungan statistik Min, Max, Avg HANYA dari data aktual yang sudah ada
  const tempValues = actualPoints.map((d) => d.temp);
  const tempMin = tempValues.length > 0 ? Math.min(...tempValues).toFixed(1) : '--';
  const tempMax = tempValues.length > 0 ? Math.max(...tempValues).toFixed(1) : '--';
  const tempAvg = tempValues.length > 0 ? (tempValues.reduce((a, b) => a + b, 0) / tempValues.length).toFixed(1) : '--';

  const rhValues = actualPoints.map((d) => d.rh);
  const rhMin = rhValues.length > 0 ? Math.min(...rhValues).toFixed(1) : '--';
  const rhMax = rhValues.length > 0 ? Math.max(...rhValues).toFixed(1) : '--';
  const rhAvg = rhValues.length > 0 ? (rhValues.reduce((a, b) => a + b, 0) / rhValues.length).toFixed(1) : '--';

  // Dimensi SVG Canvas
  const width = 800;
  const height = 220;
  const padding = { top: 20, right: 30, bottom: 35, left: 40 };
  const graphWidth = width - padding.left - padding.right;
  const graphHeight = height - padding.top - padding.bottom;

  // Skala Suhu (15°C - 35°C) & Kelembapan (30% - 90%)
  const getTempY = (val) => graphHeight - (((val ?? 25) - 15) / (35 - 15)) * graphHeight + padding.top;
  const getRhY = (val) => graphHeight - (((val ?? 60) - 30) / (90 - 30)) * graphHeight + padding.top;
  const getX = (index) => (index / Math.max(activeTrendData.length - 1, 1)) * graphWidth + padding.left;

  // Mendapatkan daftar poin aktual beserta indeks slotnya
  const actualDataWithIndices = activeTrendData
    .map((d, index) => ({ ...d, index }))
    .filter((d) => d.isActual && d.temp !== null);

  // Membuat string path SVG garis & area hanya untuk titik yang sudah memiliki data
  const createPath = (key, getYFn) => {
    if (actualDataWithIndices.length === 0) return '';
    return actualDataWithIndices
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(d.index)} ${getYFn(d[key])}`)
      .join(' ');
  };

  const createAreaPath = (key, getYFn) => {
    if (actualDataWithIndices.length < 2) return '';
    const linePath = createPath(key, getYFn);
    const firstX = getX(actualDataWithIndices[0].index);
    const lastX = getX(actualDataWithIndices[actualDataWithIndices.length - 1].index);
    const bottomY = height - padding.bottom;
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  };

  return (
    <div className="h-full p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
      {/* Chart Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            Perubahan Kondisi Selama 24 Jam
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Melihat perubahan suhu dan kelembapan ruang server selama 24 jam terakhir.
          </p>
        </div>

        {/* Tab Selection Controls */}
        <div className="w-full sm:w-auto grid grid-cols-3 sm:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl flex-shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('temp')}
            className={`w-full sm:w-auto px-2 sm:px-3.5 py-1.5 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all text-center whitespace-nowrap ${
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
            className={`w-full sm:w-auto px-2 sm:px-3.5 py-1.5 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all text-center whitespace-nowrap ${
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
            className={`w-full sm:w-auto px-2 sm:px-3.5 py-1.5 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all text-center whitespace-nowrap ${
              activeTab === 'both'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Gabungan
          </button>
        </div>
      </div>

      {/* Statistical Highlights (Min, Avg, Max) */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3 mb-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/60 text-xs">
        {/* Suhu Section */}
        <div className="text-center sm:text-left">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium truncate">Suhu Min</span>
          <span className="font-extrabold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
            {tempMin !== '--' ? `${tempMin} °C` : '--'}
          </span>
        </div>
        <div className="text-center sm:text-left">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium truncate">Suhu Rata-rata</span>
          <span className="font-extrabold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
            {tempAvg !== '--' ? `${tempAvg} °C` : '--'}
          </span>
        </div>
        <div className="text-center sm:text-left sm:border-r border-slate-200 dark:border-slate-700/60 sm:pr-3">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium truncate">Suhu Max</span>
          <span className="font-extrabold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
            {tempMax !== '--' ? `${tempMax} °C` : '--'}
          </span>
        </div>

        {/* Kelembapan (RH) Section */}
        <div className="text-center sm:text-left sm:pl-1">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium truncate">RH Min</span>
          <span className="font-extrabold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
            {rhMin !== '--' ? `${rhMin} %` : '--'}
          </span>
        </div>
        <div className="text-center sm:text-left">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium truncate">RH Rata-rata</span>
          <span className="font-extrabold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
            {rhAvg !== '--' ? `${rhAvg} %` : '--'}
          </span>
        </div>
        <div className="text-center sm:text-left">
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium truncate">RH Max</span>
          <span className="font-extrabold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
            {rhMax !== '--' ? `${rhMax} %` : '--'}
          </span>
        </div>
      </div>

      {/* SVG Interactive Chart Canvas */}
      <div className="relative w-full overflow-hidden">
        {isLoading ? (
          <div className="py-12 text-center text-slate-400 font-mono text-xs">
            Memuat grafik riwayat telemetri...
          </div>
        ) : actualPoints.length === 0 ? (
          <div className="py-12 text-center text-slate-400 dark:text-slate-500 font-mono text-xs">
            Menunggu data telemetri real-time pertama...
          </div>
        ) : (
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

            {/* Temperature Area & Line (Hanya jika ada >= 2 poin data aktual) */}
            {(activeTab === 'temp' || activeTab === 'both') && (
              <>
                {actualDataWithIndices.length >= 2 && (
                  <path d={createAreaPath('temp', getTempY)} fill="url(#tempGradient)" />
                )}
                {actualDataWithIndices.length >= 2 && (
                  <path
                    d={createPath('temp', getTempY)}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </>
            )}

            {/* Humidity (RH) Area & Line (Hanya jika ada >= 2 poin data aktual) */}
            {(activeTab === 'rh' || activeTab === 'both') && (
              <>
                {actualDataWithIndices.length >= 2 && (
                  <path d={createAreaPath('rh', getRhY)} fill="url(#rhGradient)" />
                )}
                {actualDataWithIndices.length >= 2 && (
                  <path
                    d={createPath('rh', getRhY)}
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </>
            )}

            {/* Interactive Data Points & Hover Line */}
            {activeTrendData.map((d, i) => {
              const x = getX(i);
              const isHovered = hoveredIndex === i;
              const hasData = d.isActual && d.temp !== null;

              return (
                <g key={i} onMouseEnter={() => hasData && setHoveredIndex(i)} onMouseLeave={() => setHoveredIndex(null)}>
                  {/* Vertical hover indicator */}
                  {isHovered && hasData && (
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

                  {/* Point dots — HANYA dirender jika slot tersebut memiliki data real-time */}
                  {hasData && (activeTab === 'temp' || activeTab === 'both') && (
                    <g>
                      <circle
                        cx={x}
                        cy={getTempY(d.temp)}
                        r={isHovered ? '6' : '4'}
                        className="fill-indigo-600 stroke-white dark:stroke-slate-900 transition-all duration-150 cursor-pointer"
                        strokeWidth="2"
                      />
                      {/* Live Pulse ring jika hanya 1 titik data yang tersedia */}
                      {actualDataWithIndices.length === 1 && (
                        <circle
                          cx={x}
                          cy={getTempY(d.temp)}
                          r="9"
                          className="stroke-indigo-500 fill-none animate-ping opacity-75"
                          strokeWidth="1.5"
                        />
                      )}
                    </g>
                  )}

                  {hasData && (activeTab === 'rh' || activeTab === 'both') && (
                    <g>
                      <circle
                        cx={x}
                        cy={getRhY(d.rh)}
                        r={isHovered ? '6' : '4'}
                        className="fill-sky-500 stroke-white dark:stroke-slate-900 transition-all duration-150 cursor-pointer"
                        strokeWidth="2"
                      />
                      {actualDataWithIndices.length === 1 && (
                        <circle
                          cx={x}
                          cy={getRhY(d.rh)}
                          r="9"
                          className="stroke-sky-400 fill-none animate-ping opacity-75"
                          strokeWidth="1.5"
                        />
                      )}
                    </g>
                  )}

                  {/* Time Axis Labels (00:00 - 21:00) */}
                  <text
                    x={x}
                    y={height - 8}
                    textAnchor="middle"
                    className={`text-[10px] font-mono font-semibold transition-colors ${
                      hasData
                        ? 'fill-slate-900 dark:fill-slate-100 font-bold'
                        : d.isFuture
                        ? 'fill-slate-300 dark:fill-slate-700 opacity-40'
                        : 'fill-slate-400 dark:fill-slate-600 opacity-60'
                    }`}
                  >
                    {d.time}
                  </text>
                </g>
              );
            })}
          </svg>
        )}

        {/* Hover Tooltip Popup */}
        {hoveredIndex !== null && activeTrendData[hoveredIndex] && activeTrendData[hoveredIndex].isActual && (
          <div
            className="absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-slate-900/90 dark:bg-slate-800/95 text-white text-xs shadow-lg backdrop-blur-md border border-slate-700 pointer-events-none flex items-center gap-3 transition-opacity"
          >
            <span className="font-mono text-slate-400">{activeTrendData[hoveredIndex].time}</span>
            {activeTrendData[hoveredIndex].temp !== null && (
              <span className="font-bold text-indigo-400">Suhu: {activeTrendData[hoveredIndex].temp} °C</span>
            )}
            {activeTrendData[hoveredIndex].rh !== null && (
              <span className="font-bold text-sky-400">RH: {activeTrendData[hoveredIndex].rh} %</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
