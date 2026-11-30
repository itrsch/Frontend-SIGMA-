import { PageLoading } from '../components/ui/LoadingSpinner';
import Wave from '../components/ui/Wave';
import { normalizePagination } from '../utils/pagination';
import { normalizeSeverity } from '../utils/alarmState';

import { useState, useEffect, useCallback, useRef } from 'react';
import { usePageResume } from '../hooks/usePageResume';
import { useSearchParams } from 'react-router-dom';
import { hasFeaturePermission, hasMenuPermission } from '../constants/permissions';

import { useAuth } from '../hooks/useAuth';
import { helpdeskService } from '../services/helpdeskService';
import { TicketDetailModal } from '../components/helpdesk/TicketDetailModal';
import { CustomSelect } from '../components/ui/CustomSelect';
import { CustomDateRangePicker } from '../components/ui/CustomDateRangePicker';
import { ExportIcon } from '../components/ui/DateRangeExportModal';
import { HelpdeskExportModal } from '../components/helpdesk/HelpdeskExportModal';
import { showErrorToast } from '../utils/toast';

const getSensorIcon = (name = '', code = '') => {
  const codeUpper = (code || '').toUpperCase();
  const nameUpper = (name || '').toUpperCase();

  if (codeUpper.includes('TEMP') || codeUpper.includes('SHU') || nameUpper.includes('SUHU')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M14.8 5.5v7.5a4.5 4.5 0 1 1-5.6 0V5.5a2.8 2.8 0 0 1 5.6 0Z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 7.5v6" />
        <circle cx="12" cy="16.5" r="2" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (codeUpper.includes('HUM') || nameUpper.includes('KELEMBAPAN') || nameUpper.includes('KELEMBABAN')) {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48zm-3.39 8.85l6.78 6.78a4.8 4.8 0 0 1-6.78-6.78z"
        />
      </svg>
    );
  }

  if (codeUpper.includes('SMK') || codeUpper.includes('SMOKE') || nameUpper.includes('ASAP')) {
    return (
      <svg className="w-4 h-4" viewBox="0 -960 960 960" fill="currentColor">
        <path d="m520-68-76-24 16-52q6-24 4-46.5T448-236q-25-38-31.5-78.5T424-400l16-52 76 24-16 52q-8 23-5 47.5t17 44.5q23 38 30.5 80t-6.5 84l-16 52Zm-176 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 23-5 48t17 44q24 36 31 79.5t-7 84.5l-16 52Zm348 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 24-5 47.5t17 44.5q24 38 30.5 80t-6.5 84l-16 52ZM200-760v40h560v-40H200Zm124 120 12 40h288l12-40H324Zm12 120q-26 0-47-15.5T260-576l-20-64h-40q-33 0-56.5-23.5T120-720v-120h720v120q0 33-23.5 56.5T760-640h-40l-26 68q-9 23-29 37.5T620-520H336ZM200-760v40-40Z" />
      </svg>
    );
  }

  if (codeUpper.includes('DOOR') || codeUpper.includes('DOR') || nameUpper.includes('PINTU')) {
    return (
      <svg className="w-4 h-4" viewBox="0 -960 960 960" fill="currentColor">
        <path d="M160-80v-720q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v720H160Zm80-80h480v-640H240v640Zm380-260q25 0 42.5-17.5T680-480q0-25-17.5-42.5T620-540q-25 0-42.5 17.5T560-480q0 25 17.5 42.5T620-420ZM240-160v-640 640Z" />
      </svg>
    );
  }

  if (codeUpper.includes('VBR') || codeUpper.includes('VIB') || nameUpper.includes('GETARAN')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 3v18M9 6v12M15 6v12M6 8.5v7M18 8.5v7M3 10.5v3M21 10.5v3"
        />
      </svg>
    );
  }

  if (codeUpper.includes('LEAK') || codeUpper.includes('LEK') || codeUpper.includes('WATER') || nameUpper.includes('AIR') || nameUpper.includes('BOCOR')) {
    return (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48z"
        />
      </svg>
    );
  }

  if (codeUpper.includes('MOV') || codeUpper.includes('PIR') || nameUpper.includes('GERAK')) {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z" />
      </svg>
    );
  }

  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
    </svg>
  );
};

const formatWIB = (dateStr) => {
  if (!dateStr) return { date: '-', time: '' };
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { date: dateStr, time: '' };
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const day = d.getDate();
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return {
      date: `${day} ${month} ${year},`,
      time: `${hh}:${mm}:${ss} WIB`,
    };
  } catch {
    return { date: dateStr, time: '' };
  }
};

export const HelpdeskPage = () => {
  const { role, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const alarmId = searchParams.get('alarm_id');
  const routeTicketId = searchParams.get('ticket_id');
  const [assignmentError, setAssignmentError] = useState('');
  const [assignmentRetry, setAssignmentRetry] = useState(0);
  const [tickets, setTickets] = useState([]);
  const [summary, setSummary] = useState({
    total_tickets: 0,
    active_tickets: 0,
    in_progress_tickets: 0,
    resolved_tickets: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSensor, setSelectedSensor] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [exportOpen, setExportOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const sensorOptions = [
    { value: '', label: 'Semua Sensor' },
    { value: 'SHU-01', label: 'Suhu Ruang Server' },
    { value: 'SHU-02', label: 'Suhu Rak Server' },
    { value: 'HUM-01', label: 'Kelembapan Ruang Server' },
    { value: 'HUM-02', label: 'Kelembapan Rak Server' },
    { value: 'DOOR-01', label: 'Pintu Ruang Server' },
    { value: 'MOV-01', label: 'Deteksi Gerakan' },
    { value: 'VBR-01', label: 'Deteksi Getaran' },
    { value: 'SMK-01', label: 'Deteksi Asap' },
    { value: 'LEAK-01', label: 'Deteksi Kebocoran Air' },
  ];

  const statusOptions = [
    { value: '', label: 'Semua Status' },
    { value: 'Aktif', label: 'Aktif' },
    { value: 'Proses', label: 'Diproses' },
    { value: 'Selesai', label: 'Selesai' },
  ];
  const [paginationMeta, setPaginationMeta] = useState({
    currentPage: 1,
    perPage: 8,
    totalRecords: 0,
    totalPages: 1,
  });

  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const canAssign = hasFeaturePermission(role, 'ticketAssign');
  const canViewTicket = hasMenuPermission(role, 'helpdesk');
  const canOpenLinkedTicket = alarmId ? canAssign : Boolean(routeTicketId && canViewTicket);
  const isPIC = hasFeaturePermission(role, 'ticketWork');

  useEffect(() => {
    if (!canOpenLinkedTicket) return;
    let active = true;
    const open = async () => {
      try {
        const result = alarmId ? await helpdeskService.getTicketForAlarm(alarmId) : { data: { id: routeTicketId } };
        if (active) {
          setSelectedTicketId(result.data.id);
          setIsDetailOpen(true);
          setAssignmentError('');
        }
      } catch (err) { if (active) setAssignmentError(err.message || 'Gagal membuka detail tiket.'); }
    };
    void open();
    return () => { active = false; };
  }, [alarmId, routeTicketId, canOpenLinkedTicket, assignmentRetry]);

  const closeDetail = () => {
    setIsDetailOpen(false);
    setAssignmentError('');
    const next = new URLSearchParams(searchParams);
    next.delete('alarm_id'); next.delete('ticket_id');
    setSearchParams(next, { replace: true });
  };

  const ticketRequest = useRef(null);
  const fetchTickets = useCallback(async () => {
    ticketRequest.current?.abort();
    const controller = new AbortController();
    ticketRequest.current = controller;
    setLoading(true);
    try {
      const params = {
        status: selectedStatus,
        sensor_id: selectedSensor,
        search: searchTerm.trim(),
        start_date: dateRange.startDate,
        end_date: dateRange.endDate,
        page: currentPage,
        limit: 8,
      };
      if (isPIC) {
        params.assigned_to = 'me';
      }

      const res = await helpdeskService.getTickets(params, controller.signal);

      if (controller.signal.aborted) return;
      if (res && res.data) {
        setTickets(res.data);
        if (res.summary) {
          // Ringkasan mengikuti cakupan pengguna, sedangkan filter tanggal berlaku untuk daftar tiket.
          setSummary(res.summary);
        }
        if (res.pagination) {
          setPaginationMeta(normalizePagination(res.pagination, currentPage, 8));
        }
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setTickets([]);
      setPaginationMeta(normalizePagination());
      showErrorToast(err?.message || 'Gagal memuat data tiket helpdesk');
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [selectedStatus, selectedSensor, searchTerm, dateRange, currentPage, isPIC]);

  useEffect(() => {
    fetchTickets();
    return () => ticketRequest.current?.abort();
  }, [fetchTickets]);

  usePageResume(fetchTickets);

  const handleOpenDetail = (ticket) => {
    setSelectedTicketId(ticket.id || ticket.ticket_number);
    setIsDetailOpen(true);
  };

  const showAssignmentDialog = canOpenLinkedTicket && !isDetailOpen;

  return (
    <>
      {loading && !isDetailOpen && !exportOpen && !showAssignmentDialog && <PageLoading label="Memuat data tiket helpdesk" />}
      <div className="space-y-4 lg:space-y-6">
        <div className="lg:hidden">
          <h1 className="text-sm font-bold max-lg:text-ui-title">Helpdesk</h1>
          <p className="text-ui-body text-slate-500 dark:text-slate-400">Sistem Monitoring Ruang Server - RS Citra Husada</p>
        </div>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-4">
          <div className="p-2.5 lg:p-4 sm:p-2.5 lg:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800  flex flex-col items-start lg:flex-row lg:items-center gap-2.5">
            <div className="size-7 lg:size-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/50">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block max-lg:text-ui-body">
                Total Tiket
              </span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {summary.total_tickets}
              </span>
            </div>
          </div>

          <div className="p-2.5 lg:p-4 sm:p-2.5 lg:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800  flex flex-col items-start lg:flex-row lg:items-center gap-2.5">
            <div className="size-7 lg:size-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-100 dark:border-purple-900/50">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block max-lg:text-ui-body">
                Tiket Aktif
              </span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {summary.active_tickets}
              </span>
            </div>
          </div>

          <div className="p-2.5 lg:p-4 sm:p-2.5 lg:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800  flex flex-col items-start lg:flex-row lg:items-center gap-2.5">
            <div className="size-7 lg:size-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-100 dark:border-amber-900/50">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block max-lg:text-ui-body">
                Tiket Diproses
              </span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {summary.in_progress_tickets}
              </span>
            </div>
          </div>

          <div className="p-2.5 lg:p-4 sm:p-2.5 lg:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800  flex flex-col items-start lg:flex-row lg:items-center gap-2.5">
            <div className="size-7 lg:size-12 rounded-2xl bg-[#e5deeb] text-slate-500 dark:bg-violet-950/60 dark:text-slate-300 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 5h16a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5V7a2 2 0 0 1 2-2Zm10 3v2m0 4v2" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block max-lg:text-ui-body">
                Tiket Selesai
              </span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {summary.resolved_tickets}
              </span>
            </div>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-2 items-center gap-2 lg:flex lg:flex-wrap lg:gap-3">
          <div className="relative col-span-2 min-w-0 lg:min-w-[200px] lg:max-w-sm lg:flex-1">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              aria-label="Cari sensor, nomor tiket, atau keterangan"
              placeholder="Cari sensor, nomor tiket, atau keterangan"
              className="filter-control filter-border w-full pl-9 pr-2 lg:pl-10 lg:pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 transition-colors max-lg:text-ui-body"
            />
          </div>

          <div className="min-w-0 lg:w-40 lg:shrink-0">
            <CustomSelect
              value={selectedSensor}
                placeholder="Pilih nama sensor"
                placeholderValues={['']}
              onChange={(val) => {
                setSelectedSensor(val);
                setCurrentPage(1);
              }}
              options={sensorOptions}
              menuWidth="w-full"
              size="md"
            />
          </div>

          <div className="min-w-0 lg:w-36 lg:shrink-0">
            <CustomSelect
              value={selectedStatus}
                placeholder="Pilih status tiket"
                placeholderValues={['']}
              onChange={(val) => {
                setSelectedStatus(val);
                setCurrentPage(1);
              }}
              options={statusOptions}
              menuWidth="w-full"
              size="md"
            />
          </div>

          <div className="min-w-0 lg:w-64 lg:shrink-0">
            <CustomDateRangePicker
              {...dateRange}
              placeholder="Pilih rentang waktu"
              align="auto"
              onChange={(range) => {
                setDateRange(range);
                setCurrentPage(1);
              }}
            />
          </div>
          {(searchTerm || selectedSensor || selectedStatus || dateRange.startDate || dateRange.endDate) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedSensor('');
                setSelectedStatus('');
                setDateRange({ startDate: '', endDate: '' });
                setCurrentPage(1);
              }}
              className="toolbar-control col-span-2 px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0  max-lg:text-ui-body"
            >
              Reset
            </button>
          )}
          {canAssign && <button type="button" onClick={() => setExportOpen(true)} className="toolbar-control col-span-2 flex w-full shrink-0 lg:ml-auto lg:w-auto cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#2563eb] px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700 max-lg:text-ui-body">
            <ExportIcon /> Export Helpdesk
          </button>}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden ">
          <div className="p-3 lg:overflow-x-auto lg:p-0" role="region" aria-label="Daftar tiket Helpdesk" tabIndex={0}>
            <table aria-label="Helpdesk" className="block lg:table w-full lg:min-w-[920px] table-fixed text-left text-xs max-lg:text-ui-body">
              <thead className="table-header sr-only lg:not-sr-only">
                <tr>
                  <th scope="col" className="px-2 w-[4%] text-center whitespace-nowrap">NO</th>
                  <th scope="col" className="px-2.5 w-[19%] whitespace-nowrap">SENSOR</th>
                  <th scope="col" className="px-2.5 w-[9%] whitespace-nowrap">SENSOR ID</th>
                  <th scope="col" className="px-2.5 w-[12%]">NOMOR TIKET</th>
                  <th scope="col" className="px-2.5 w-[14%]">WAKTU TIKET DIBUAT</th>
                  <th scope="col" className="px-2.5 w-[11%] text-center whitespace-nowrap">STATUS TIKET</th>
                  <th scope="col" className="px-2.5 w-[22%]">KETERANGAN</th>
                  <th scope="col" className="px-2 w-[9%] text-center whitespace-nowrap">TINDAKAN</th>
                </tr>
              </thead>
              <tbody className="block space-y-2.5 lg:table-row-group lg:space-y-0 lg:divide-y divide-slate-100 dark:divide-slate-800/80">
                {loading ? null : tickets.length > 0 ? (
                  tickets.map((t, idx) => {
                    const statusStr = String(t.status || 'Aktif').toLowerCase();
                    const isAktif = statusStr === 'aktif' || statusStr === 'terbuka';
                    const isProses = statusStr === 'proses' || statusStr === 'diproses' || statusStr === 'sedang dikerjakan';
                    const isCritical = (isAktif || isProses) && normalizeSeverity(t.severity) === 'CRITICAL';

                    return (
                      <tr
                        key={t.id || t.ticket_number || idx}
                        data-critical={isCritical || undefined}
                        className={`grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.45fr)_auto] gap-x-2 gap-y-1 rounded-xl border border-slate-200 max-lg:bg-slate-50/70 p-2.5 dark:border-slate-800 dark:max-lg:bg-slate-800/35 lg:table-row lg:rounded-none lg:border-0 lg:p-0 group transition-colors ${
                          isCritical
                            ? 'bg-red-50 hover:bg-red-100/70 outline -outline-offset-1 outline-red-300 dark:bg-red-950/30 dark:hover:bg-red-950/50 dark:outline-red-800'
                            : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="hidden px-2 py-3 text-center font-medium whitespace-nowrap text-slate-500 lg:table-cell">
                          {(currentPage - 1) * 8 + idx + 1}
                        </td>

                        <td className="min-w-0 wrap-anywhere col-span-2 col-start-1 row-start-1 lg:px-2.5 lg:py-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                              isCritical
                                ? 'bg-red-100/60 text-red-700 border-red-300 dark:bg-red-900/35 dark:text-red-300 dark:border-red-800'
                                : 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-900/40'
                            }`}>
                              {getSensorIcon(t.sensor_name, t.sensor_code)}
                            </div>
                            <span className="min-w-0 wrap-anywhere font-bold leading-relaxed max-lg:text-ui-body text-slate-900 dark:text-white group-data-[critical=true]:text-red-700 dark:group-data-[critical=true]:text-red-300">
                              {t.sensor_name || 'Sensor Monitoring'}
                            </span>
                          </div>
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-1 row-start-2 text-ui-meta wrap-anywhere lg:px-2.5 lg:py-3 font-mono font-medium text-slate-600 dark:text-slate-300">
                          <span className="block text-ui-label font-medium leading-tight text-slate-500 dark:text-slate-400 lg:hidden">Sensor ID</span>
                          {t.sensor_code || '-'}
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-2 row-start-2 text-ui-meta wrap-anywhere lg:px-2.5 lg:py-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                          <span className="block text-ui-label font-medium leading-tight text-slate-500 dark:text-slate-400 lg:hidden">Nomor Tiket</span>
                          {t.ticket_number || '-'}
                        </td>

                        <td className="min-w-0 wrap-anywhere col-span-2 col-start-1 row-start-3 lg:px-2.5 lg:py-3 lg:whitespace-nowrap leading-tight text-ui-body">
                          <span className="block text-ui-label font-medium leading-tight text-slate-500 dark:text-slate-400 lg:hidden">Waktu Tiket Dibuat</span>
                          {(() => {
                            const wt = formatWIB(t.created_at);
                            return (
                              <>
                                <span className="block text-slate-800 dark:text-slate-200 font-medium">{wt.date}</span>
                                {wt.time && <span className="block text-ui-meta text-slate-400 font-mono mt-0.5">{wt.time}</span>}
                              </>
                            );
                          })()}
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-3 row-start-1 text-right lg:px-2.5 lg:py-3 lg:text-center lg:whitespace-nowrap">
                          <span
                            className={`px-3 py-0.5 rounded-full text-xs font-semibold inline-block border ${
                              isAktif
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800'
                                : isProses
                                ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800'
                                : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                            }`}
                          >
                            {isAktif ? 'Aktif' : isProses ? 'Diproses' : 'Selesai'}
                          </span>
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-3 row-span-2 row-start-2 text-right text-ui-body whitespace-pre-line wrap-anywhere lg:px-2.5 lg:py-3 leading-relaxed text-slate-600 dark:text-slate-400">
                          {t.description || '-'}
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-4 row-span-3 row-start-1 self-center lg:px-2 lg:py-3 lg:text-center lg:whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(t)}
                            className="w-7 h-7 rounded-full border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 flex items-center justify-center mx-auto transition-colors cursor-pointer "
                            title="Buka Detail Tiket"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr className="block lg:table-row">
                    <td colSpan="8" className="block lg:table-cell px-6 py-12 text-center text-slate-400">
                      Tidak ada catatan tiket insiden helpdesk yang sesuai dengan filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 max-lg:text-ui-body">
            <div>
              Menampilkan {tickets.length > 0 ? (currentPage - 1) * 8 + 1 : 0} –{' '}
              {Math.min(currentPage * 8, paginationMeta.totalRecords)} dari{' '}
              {paginationMeta.totalRecords} tiket
            </div>

            <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                title="Halaman Sebelumnya"
              >
                &lt;
              </button>

              {Array.from({ length: paginationMeta.totalPages }, (_, i) => i + 1).map((pg) => (
                <button
                  key={pg}
                  type="button"
                  onClick={() => setCurrentPage(pg)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    currentPage === pg
                      ? 'bg-blue-600 text-white '
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {pg}
                </button>
              ))}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) =>
                    Math.min(paginationMeta.totalPages, p + 1)
                  )
                }
                disabled={currentPage >= (paginationMeta.totalPages)}
                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                title="Halaman Selanjutnya"
              >
                &gt;
              </button>
            </div>
          </div>
        </div>

        {showAssignmentDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" role="dialog" aria-modal="true" aria-label="Detail tiket Helpdesk">
            <div className="max-w-md rounded-2xl bg-white p-6  dark:bg-slate-900">
              {assignmentError ? <p role="alert">{assignmentError}</p> : <div className="grid min-h-16 place-items-center"><Wave size={32} label="Memuat detail tiket" /></div>}
              <div className="mt-4 flex justify-end gap-3">
                <button type="button" onClick={closeDetail}>Tutup</button>
                {assignmentError && <button type="button" onClick={() => { setAssignmentError(''); setAssignmentRetry((value) => value + 1); }}>Coba lagi</button>}
              </div>
            </div>
          </div>
        )}
        {exportOpen && (
          <HelpdeskExportModal
            initialSensor={selectedSensor}
            sensorOptions={sensorOptions.slice(1)}
            status={selectedStatus}
            search={searchTerm}
            onClose={() => setExportOpen(false)}
          />
        )}
        <TicketDetailModal
          isOpen={isDetailOpen}
          onClose={closeDetail}
          ticketId={selectedTicketId}
          currentUserRole={role || user?.role}
          currentUserId={user?.id}
          onUpdated={fetchTickets}
        />
      </div>
    </>
  );
};

export default HelpdeskPage;
