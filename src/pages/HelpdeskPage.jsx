/**
 * @file HelpdeskPage.jsx
 * @description Halaman Utama Modul Helpdesk Penanganan Kendala & Tiket Insiden
 * Sesuai Desain UI/UX Figma Sistem Monitoring Ruang Server RS Citra Husada Jember.
 */

import { useState, useEffect, useCallback } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { useAuth } from '../hooks/useAuth';
import { helpdeskService } from '../services/helpdeskService';
import { TicketDetailModal } from '../components/helpdesk/TicketDetailModal';
import { CustomSelect } from '../components/ui/CustomSelect';
import { showErrorToast } from '../utils/toast';

// Helper ikon sensor berdasarkan nama atau kode (disamakan konsisten dengan Dashboard & Manajemen Sensor)
const getSensorIcon = (name = '', code = '') => {
  const codeUpper = (code || '').toUpperCase();
  const nameUpper = (name || '').toUpperCase();

  // 1. Suhu (SHU-01, SHU-02)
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

  // 2. Kelembapan (HUM-01, HUM-02)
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

  // 3. Deteksi Asap (SMK-01)
  if (codeUpper.includes('SMK') || codeUpper.includes('SMOKE') || nameUpper.includes('ASAP')) {
    return (
      <svg className="w-4 h-4" viewBox="0 -960 960 960" fill="currentColor">
        <path d="m520-68-76-24 16-52q6-24 4-46.5T448-236q-25-38-31.5-78.5T424-400l16-52 76 24-16 52q-8 23-5 47.5t17 44.5q23 38 30.5 80t-6.5 84l-16 52Zm-176 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 23-5 48t17 44q24 36 31 79.5t-7 84.5l-16 52Zm348 0-76-24 16-52q6-23 4-47t-16-45q-26-37-32-79t8-85l16-52 76 24-16 52q-8 24-5 47.5t17 44.5q24 38 30.5 80t-6.5 84l-16 52ZM200-760v40h560v-40H200Zm124 120 12 40h288l12-40H324Zm12 120q-26 0-47-15.5T260-576l-20-64h-40q-33 0-56.5-23.5T120-720v-120h720v120q0 33-23.5 56.5T760-640h-40l-26 68q-9 23-29 37.5T620-520H336ZM200-760v40-40Z" />
      </svg>
    );
  }

  // 4. Pintu Ruang Server (DOOR-01)
  if (codeUpper.includes('DOOR') || codeUpper.includes('DOR') || nameUpper.includes('PINTU')) {
    return (
      <svg className="w-4 h-4" viewBox="0 -960 960 960" fill="currentColor">
        <path d="M160-80v-720q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v720H160Zm80-80h480v-640H240v640Zm380-260q25 0 42.5-17.5T680-480q0-25-17.5-42.5T620-540q-25 0-42.5 17.5T560-480q0 25 17.5 42.5T620-420ZM240-160v-640 640Z" />
      </svg>
    );
  }

  // 5. Deteksi Getaran (VIB-01, VBR-01)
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

  // 6. Deteksi Kebocoran Air (LEK-01, LEAK-01)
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

  // 7. Deteksi Gerakan (PIR-01, MOV-01)
  if (codeUpper.includes('MOV') || codeUpper.includes('PIR') || nameUpper.includes('GERAK')) {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z" />
      </svg>
    );
  }

  // Default IoT Icon
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
    </svg>
  );
};

// Format tanggal WIB (dipisahkan tanggal dan jam agar pas 1 layar tanpa geser)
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
  const [currentPage, setCurrentPage] = useState(1);

  // Opsi Dropdown Filter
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

  // State Modal Detail Tiket
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Ambil data tiket dari backend
  const isSuperAdminOrIT = role === 'Super Admin' || role === 'IT Support';

  // Ambil data tiket dari backend (Khusus selain Super Admin & IT Support, otomatis hanya tiket yang ditugaskan ke dirinya)
  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        status: selectedStatus,
        sensor_id: selectedSensor,
        search: searchTerm.trim(),
        page: currentPage,
        limit: 8,
      };
      if (!isSuperAdminOrIT) {
        params.assigned_to = 'me';
      }

      const res = await helpdeskService.getTickets(params);

      if (res && res.data) {
        setTickets(res.data);
        if (res.summary) {
          setSummary(res.summary);
        }
        if (res.pagination) {
          setPaginationMeta(res.pagination);
        }
      }
    } catch (err) {
      showErrorToast(err?.message || 'Gagal memuat data tiket helpdesk');
    } finally {
      setLoading(false);
    }
  }, [selectedStatus, selectedSensor, searchTerm, currentPage, isSuperAdminOrIT]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  // Handle buka modal detail tiket
  const handleOpenDetail = (ticket) => {
    setSelectedTicketId(ticket.id || ticket.ticket_number);
    setIsDetailOpen(true);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* 1. KARTU STATISTIK KPI HELPDESK SESUAI UI/UX FIGMA (4 KARTU) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Tiket */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/50">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                Total Tiket
              </span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {summary.total_tickets}
              </span>
            </div>
          </div>

          {/* Card 2: Tiket Aktif */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-100 dark:border-purple-900/50">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                Tiket Aktif
              </span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {summary.active_tickets}
              </span>
            </div>
          </div>

          {/* Card 3: Tiket Proses */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-100 dark:border-amber-900/50">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                Tiket Proses
              </span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {summary.in_progress_tickets}
              </span>
            </div>
          </div>

          {/* Card 4: Tiket Selesai */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-100 dark:border-emerald-900/50">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                Tiket Selesai
              </span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {summary.resolved_tickets}
              </span>
            </div>
          </div>
        </div>

        {/* 2. FILTER BAR (MEREKAT KE KIRI SESUAI GAMBAR 1) */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative w-full sm:w-80 md:w-96">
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
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari sensor, nomor tiket, atau keterangan..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors shadow-2xs"
            />
          </div>

          {/* Filter Sensor (Lebar Border Tetap & Konsisten) */}
          <div className="w-56 shrink-0">
            <CustomSelect
              value={selectedSensor}
              onChange={(val) => {
                setSelectedSensor(val);
                setCurrentPage(1);
              }}
              options={sensorOptions}
              placeholder="Semua Sensor"
              menuWidth="w-full"
              size="md"
            />
          </div>

          {/* Filter Status (Lebar Border Tetap & Konsisten) */}
          <div className="w-44 shrink-0">
            <CustomSelect
              value={selectedStatus}
              onChange={(val) => {
                setSelectedStatus(val);
                setCurrentPage(1);
              }}
              options={statusOptions}
              placeholder="Semua Status"
              menuWidth="w-full"
              size="md"
            />
          </div>

          {(searchTerm || selectedSensor || selectedStatus) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedSensor('');
                setSelectedStatus('');
                setCurrentPage(1);
              }}
              className="px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 shadow-2xs"
            >
              Reset
            </button>
          )}
        </div>

        {/* 3. TABEL DAFTAR TIKET HELPDESK SESUAI GAMBAR 1 FIGMA */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full table-fixed text-left text-xs">
              <thead className="bg-slate-50/60 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <tr>
                  <th scope="col" className="px-2 py-3 w-[4%] text-center whitespace-nowrap">NO</th>
                  <th scope="col" className="px-2.5 py-3 w-[18%] whitespace-nowrap">SENSOR</th>
                  <th scope="col" className="px-2.5 py-3 w-[9%] whitespace-nowrap">SENSOR ID</th>
                  <th scope="col" className="px-2.5 py-3 w-[11%] whitespace-nowrap">NOMOR TIKET</th>
                  <th scope="col" className="px-2.5 py-3 w-[16%] whitespace-nowrap">WAKTU TIKET DIBUAT</th>
                  <th scope="col" className="px-2.5 py-3 w-[11%] text-center whitespace-nowrap">STATUS TIKET</th>
                  <th scope="col" className="px-2.5 py-3 w-[25%]">KETERANGAN</th>
                  <th scope="col" className="px-2 py-3 w-[6%] text-center whitespace-nowrap">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-20 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center gap-2.5">
                        <svg className="animate-spin h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Memuat data tiket helpdesk...</span>
                      </div>
                    </td>
                  </tr>
                ) : tickets.length > 0 ? (
                  tickets.map((t, idx) => {
                    const statusStr = String(t.status || 'Aktif').toLowerCase();
                    const isAktif = statusStr === 'aktif' || statusStr === 'terbuka';
                    const isProses = statusStr === 'proses' || statusStr === 'diproses' || statusStr === 'sedang dikerjakan';

                    return (
                      <tr
                        key={t.id || t.ticket_number || idx}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        {/* NO */}
                        <td className="px-2 py-3 text-center text-slate-500 font-medium whitespace-nowrap">
                          {(currentPage - 1) * 8 + idx + 1}
                        </td>

                        {/* SENSOR (Icon + Nama) */}
                        <td className="px-2.5 py-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900/40">
                              {getSensorIcon(t.sensor_name, t.sensor_code)}
                            </div>
                            <span className="font-bold text-slate-900 dark:text-white truncate" title={t.sensor_name}>
                              {t.sensor_name || 'Sensor Monitoring'}
                            </span>
                          </div>
                        </td>

                        {/* SENSOR ID */}
                        <td className="px-2.5 py-3 font-mono font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {t.sensor_code || '-'}
                        </td>

                        {/* NOMOR TIKET */}
                        <td className="px-2.5 py-3 font-mono font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          {t.ticket_number || '-'}
                        </td>

                        {/* WAKTU TIKET DIBUAT (2 Baris Rapi agar Pas 1 Layar) */}
                        <td className="px-2.5 py-3 whitespace-nowrap leading-tight text-[11px]">
                          {(() => {
                            const wt = formatWIB(t.created_at);
                            return (
                              <>
                                <span className="block text-slate-800 dark:text-slate-200 font-medium">{wt.date}</span>
                                {wt.time && <span className="block text-[10px] text-slate-400 font-mono mt-0.5">{wt.time}</span>}
                              </>
                            );
                          })()}
                        </td>

                        {/* STATUS TIKET */}
                        <td className="px-2.5 py-3 text-center whitespace-nowrap">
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

                        {/* KETERANGAN */}
                        <td className="px-2.5 py-3 text-slate-600 dark:text-slate-400 truncate" title={t.description}>
                          {t.description || '-'}
                        </td>

                        {/* AKSI */}
                        <td className="px-2 py-3 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(t)}
                            className="w-7 h-7 rounded-full border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 flex items-center justify-center mx-auto transition-colors cursor-pointer shadow-2xs"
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
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-slate-400">
                      Tidak ada catatan tiket insiden helpdesk yang sesuai dengan filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer: Info Entry & Paginasi */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <div>
              Menampilkan {tickets.length > 0 ? (currentPage - 1) * 8 + 1 : 0} –{' '}
              {Math.min(currentPage * 8, paginationMeta.totalRecords || summary.total_tickets)} dari{' '}
              {paginationMeta.totalRecords || summary.total_tickets} tiket
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              {/* Tombol Sebelumnya (<) */}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                title="Halaman Sebelumnya"
              >
                &lt;
              </button>

              {/* Nomor Halaman */}
              {Array.from({ length: paginationMeta.totalPages || Math.ceil((summary.total_tickets || 8) / 8) || 1 }, (_, i) => i + 1).map((pg) => (
                <button
                  key={pg}
                  type="button"
                  onClick={() => setCurrentPage(pg)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    currentPage === pg
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {pg}
                </button>
              ))}

              {/* Tombol Selanjutnya (>) */}
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) =>
                    Math.min(paginationMeta.totalPages || Math.ceil((summary.total_tickets || 8) / 8) || 1, p + 1)
                  )
                }
                disabled={currentPage >= (paginationMeta.totalPages || Math.ceil((summary.total_tickets || 8) / 8) || 1)}
                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                title="Halaman Selanjutnya"
              >
                &gt;
              </button>
            </div>
          </div>
        </div>

        {/* MODAL DETAIL TIKET */}
        <TicketDetailModal
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          ticketId={selectedTicketId}
          currentUserRole={role || user?.role}
          currentUserId={user?.id}
          onUpdated={fetchTickets}
        />
      </div>
    </AppLayout>
  );
};

export default HelpdeskPage;
