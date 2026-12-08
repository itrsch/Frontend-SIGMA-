import { TablePagination } from '../ui/TablePagination';
import Wave from '../ui/Wave';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { formatDateTimePartsWIB, formatDateTimeWIB } from '../../utils/dateTimeWIB';
import {
  formatAnalogSensorValue,
  formatBooleanSensorValue,
  isBooleanSensor,
  resolveSensorCode,
} from '../../utils/sensorIdentity';
import { getSensorIcon } from '../../utils/sensorIcon';
import { sensorService } from '../../services/sensorService';
import { CustomDatePicker } from '../ui/CustomDatePicker';
import { Badge } from '../ui/Badge';

const formatShortDate = (value) => formatDateTimePartsWIB(value, 'short').date;

const formatSensorValue = (val, sensorItem) => {
  if (val === null || val === undefined) return '—';

  if (isBooleanSensor(sensorItem?.sensor_name, sensorItem?.unit)) {
    return formatBooleanSensorValue(val, sensorItem?.sensor_name);
  }

  const formatted = formatAnalogSensorValue(val, '');
  if (!formatted) return '—';
  return `${formatted} ${sensorItem?.unit || ''}`.trim();
};

export const SensorDetailModal = ({
  isOpen,
  onClose,
  sensor,
  currentStatus,
  onOpenExport,
}) => {
  const [historyRows, setHistoryRows] = useState([]);
  const [historyError, setHistoryError] = useState('');
  const [totalRows, setTotalRows] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isPageChanging, setIsPageChanging] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const sensorID = sensor?.id || sensor?.sensor_id;
  const sensorCode = resolveSensorCode(sensor?.sensor_name, sensor?.sensor_code, sensor?.sensor_id || '-');

  // Hapus filter tanggal dan nomor halaman dari sensor sebelumnya.
  useEffect(() => {
    if (isOpen) {
      setHistoryRows([]);
      setHistoryError('');
      setCurrentPage(1);
      setStartDate('');
      setEndDate('');
      setShowDatePicker(false);
      hasLoadedRef.current = false;
    }
  }, [isOpen, sensorID, sensorCode]);

  const historyRequest = useRef(0);
  const fetchHistory = useCallback(async () => {
    if (!isOpen || (!sensorID && sensorCode === '-')) return;
    setHistoryError('');
    const requestId = ++historyRequest.current;
    if (!hasLoadedRef.current) {
      setLoading(true);
    } else {
      setIsPageChanging(true);
    }
    try {
      const res = await sensorService.listHistory({
        ...(sensorID ? { sensor_id: sensorID } : { sensor_code: sensorCode }),
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        page: currentPage,
        limit: 8,
      });

      if (requestId !== historyRequest.current) return;
      const matchesSensor = sensorID
        ? res.sensor?.id?.toLowerCase() === sensorID.toLowerCase()
        : res.sensor?.sensor_code?.toUpperCase() === sensorCode.toUpperCase();
      if (!matchesSensor) throw new Error('Identitas sensor pada respons riwayat tidak sesuai.');

      setHistoryRows(res.data);
      const total = Number(res.pagination?.total_records ?? res.data.length);
      setTotalRows(total);
      setTotalPages(Math.max(1, Number(res.pagination?.total_pages ?? Math.ceil(total / 8))));
      hasLoadedRef.current = true;
    } catch (err) {
      if (requestId !== historyRequest.current) return;
      setTotalRows(0);
      setTotalPages(1);
      setHistoryError(err.message || 'Gagal memuat riwayat sensor.');
      setHistoryRows([]);
    } finally {
      if (requestId === historyRequest.current) {
        setLoading(false);
        setIsPageChanging(false);
      }
    }
  }, [isOpen, sensorID, sensorCode, currentPage, startDate, endDate]);

  useEffect(() => {
    fetchHistory();
    return () => { historyRequest.current += 1; };
  }, [fetchHistory]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === currentPage || loading || isPageChanging) return;
    setIsPageChanging(true);
    setCurrentPage(newPage);
  };

  const startEntry = historyRows.length === 0 ? 0 : (currentPage - 1) * 8 + 1;
  const endEntry = historyRows.length === 0 ? 0 : Math.min(startEntry + historyRows.length - 1, totalRows);

  const status = (currentStatus || sensor?.status || sensor?.display_status || '').trim().toUpperCase();
  const isMaintenance = status === 'MAINTENANCE';
  const isOnline = ['ONLINE', 'NORMAL', 'WARNING', 'CRITICAL', 'PERINGATAN', 'KRITIS', 'DARURAT'].includes(status);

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
    return 'Pilih rentang waktu';
  }, [startDate, endDate]);

  if (!isOpen || !sensor) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
      aria-labelledby="sensor-detail-title"
    >
      {(loading || isPageChanging) && (
        <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
          <div className="grid size-16 place-items-center rounded-2xl bg-white dark:bg-slate-900">
            <Wave size={36} label="Memuat riwayat sensor" />
          </div>
        </div>
      )}
      <div
        className="mobile-modal-panel relative w-full min-w-0 max-w-4xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800  p-4 sm:p-6 flex flex-col space-y-3 sm:space-y-4 max-h-[calc(100dvh-1.5rem)] sm:max-h-[94vh] overflow-y-auto custom-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between shrink-0">
          <h2 id="sensor-detail-title" className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight max-lg:text-ui-title">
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

        <div className="rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 ">
              {getSensorIcon(sensor.sensor_name, sensorCode, 'w-6 h-6')}
            </div>

            <div className="min-w-0 text-left">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight break-words max-lg:text-ui-body">
                {sensor.sensor_name}
              </h3>
              <p className="text-xs sm:text-sm font-medium text-slate-400 dark:text-slate-500 mt-0.5 break-words tabular-nums max-lg:text-ui-body">
                {sensorCode}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            {isMaintenance ? (
              <Badge status="MAINTENANCE" className="rounded-full px-3.5 py-1 text-xs sm:px-4 sm:py-1.5 sm:text-sm max-lg:text-ui-body">Maintenance</Badge>
            ) : isOnline ? (
              <span className="px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 max-lg:text-ui-body">
                Online
              </span>
            ) : (
              <span className="px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700  max-lg:text-ui-body">
                Offline
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-2.5 pt-0.5 relative shrink-0">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowDatePicker(!showDatePicker)}
              aria-expanded={showDatePicker}
              className="filter-control filter-border w-full sm:w-auto rounded-xl px-3.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 flex items-center gap-2 transition-all cursor-pointer max-lg:text-ui-body"
            >
              <svg className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="min-w-0 flex-1 truncate text-left">{displayDateRange}</span>
              <svg className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showDatePicker ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showDatePicker && (
              <div className="relative mt-2 z-30 w-full sm:absolute sm:right-0 sm:w-80 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800  p-4 space-y-3 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-white max-lg:text-ui-body">Filter Rentang Waktu</span>
                  {(startDate || endDate) && (
                    <button
                      type="button"
                      onClick={() => {
                        setStartDate('');
                        setEndDate('');
                        setCurrentPage(1);
                      }}
                      className="text-ui-body text-blue-600 dark:text-blue-400 hover:underline cursor-pointer font-semibold"
                    >
                      Reset Filter
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  <div>
                    <label className="text-ui-body text-slate-500 dark:text-slate-400 block mb-1">Tanggal Mulai</label>
                    <CustomDatePicker
                      value={startDate}
                      onChange={(val) => {
                        setStartDate(val);
                        if (val && endDate && val > endDate) setEndDate(val);
                        setCurrentPage(1);
                      }}
                      placeholder="Pilih tanggal mulai"
                      align="left"
                      fitContainer
                    />
                  </div>
                  <div>
                    <label className="text-ui-body text-slate-500 dark:text-slate-400 block mb-1">Tanggal Akhir</label>
                    <CustomDatePicker
                      value={endDate}
                      onChange={(val) => {
                        setEndDate(val);
                        if (val && startDate && val < startDate) setStartDate(val);
                        setCurrentPage(1);
                      }}
                      placeholder="Pilih tanggal akhir"
                      align="right"
                      fitContainer
                    />
                  </div>
                </div>

                <div className="modal-actions pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowDatePicker(false)}
                    className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold  cursor-pointer max-lg:text-ui-body"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900  relative shrink-0">
          <div className="max-lg:p-2.5 lg:overflow-x-auto">
            <table aria-label="Riwayat data sensor" className="data-table block w-full text-left text-xs lg:table lg:text-sm max-lg:text-ui-body">
              <thead className="table-header sticky top-0 z-10 hidden lg:table-header-group">
                <tr>
                  <th scope="col" className="px-4 lg:px-5">Waktu</th>
                  <th scope="col" className="px-4 lg:px-5">Nilai</th>
                  <th scope="col" className="px-4 lg:px-5">Status</th>
                  <th scope="col" className="px-4 lg:px-5">Kondisi</th>
                  <th scope="col" className="px-4 lg:px-5">Keterangan</th>
                </tr>
              </thead>
              <tbody
                key={currentPage}
                className={`block space-y-2.5 lg:table-row-group lg:space-y-0 animate-page-smooth transition-opacity duration-200 ${
                  isPageChanging ? 'opacity-40 pointer-events-none' : 'opacity-100'
                }`}
              >
                {loading ? null : historyRows.length > 0 ? (
                  historyRows.map((row, idx) => {
                    const rowStatus = String(row.status || 'Online');
                    const isRowOffline = rowStatus.toLowerCase() === 'offline';
                    const rowKondisi = String(row.condition ?? '—');
                    const isNormal = rowKondisi.toLowerCase() === 'normal';
                    const isWarning = rowKondisi.toLowerCase() === 'peringatan' || rowKondisi.toLowerCase() === 'warning';
                    const isCritical = rowKondisi.toLowerCase() === 'kritis' || rowKondisi.toLowerCase() === 'critical';

                    const valDisplay = formatSensorValue(row.sensor_value, sensor);

                    return (
                      <tr key={row.id || `${currentPage}-${idx}`} className="grid table-record grid-cols-2 gap-x-3 gap-y-2 lg:table-row hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="min-w-0 break-words font-normal lg:px-5 lg:py-2.5 lg:whitespace-nowrap">
                          <span className="block text-ui-meta font-semibold lg:hidden">Waktu</span>
                          <span className="tabular-nums">{formatDateTimeWIB(row.recorded_at, 'long', true)}</span>
                        </td>

                        <td className="min-w-0 break-words font-bold max-lg:text-right lg:px-5 lg:py-2.5 lg:whitespace-nowrap">
                          <span className="block text-ui-meta font-semibold text-slate-600 dark:text-slate-400 lg:hidden">Nilai</span>
                          <span className="tabular-nums">{valDisplay}</span>
                        </td>

                        <td className="min-w-0 lg:px-5 lg:py-2.5 lg:whitespace-nowrap">
                          <span className="block text-ui-meta font-semibold lg:hidden">Status</span>
                          {isRowOffline ? (
                            <div className="flex items-center gap-1.5 font-medium">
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

                        <td className="min-w-0 break-words max-lg:text-right lg:px-5 lg:py-2.5 lg:whitespace-nowrap">
                          <span className="block text-ui-meta font-semibold lg:hidden">Kondisi</span>
                          <div className={`flex items-center gap-1.5 font-medium max-lg:justify-end ${
                            isRowOffline || rowKondisi === '—'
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
                              isRowOffline || rowKondisi === '—'
                                ? 'bg-slate-400 border border-slate-300 dark:border-slate-600'
                                : isNormal
                                ? 'bg-emerald-500'
                                : isWarning
                                ? 'bg-amber-500'
                                : isCritical
                                ? 'bg-rose-500'
                                : 'bg-slate-400'
                            }`} />
                            <span>{isRowOffline ? '—' : rowKondisi}</span>
                          </div>
                        </td>

                        <td className="col-span-2 min-w-0 break-words font-normal lg:px-5 lg:py-2.5">
                          <span className="block text-ui-meta font-semibold lg:hidden">Keterangan</span>
                          {row.description || row.keterangan || (isRowOffline ? 'Perangkat sensor dalam keadaan offline' : '-')}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr className="block lg:table-row">
                    <td colSpan="5" className="block lg:table-cell px-5 py-12 text-center text-slate-400">
                      {historyError || 'Belum ada data pada periode ini.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400 pt-0.5 shrink-0 max-lg:text-ui-body">
          <div className="flex items-center gap-2">
            <span>
              Menampilkan {startEntry} – {endEntry} dari {totalRows} data
            </span>
          </div>

          <TablePagination page={currentPage} totalPages={totalPages} onPageChange={handlePageChange} disabled={loading || isPageChanging} />
        </div>

        {onOpenExport && (
          <div className="modal-actions flex shrink-0 justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onOpenExport(sensor)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2  transition-colors cursor-pointer max-lg:text-ui-body"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14V4m0 0l-3.5 3.5M12 4l3.5 3.5" />
              </svg>
              <span>Export Riwayat</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};
