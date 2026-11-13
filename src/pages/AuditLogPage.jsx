/**
 * @file AuditLogPage.jsx
 * @description Halaman Riwayat Audit Log Sesi Aktivitas Masuk (Login) & Keluar (Logout)
 * Sesuai Desain UI/UX Figma Sistem Monitoring Server RS Citra Husada Jember.
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { AppLayout } from '../components/layout/AppLayout';
import { CustomSelect } from '../components/ui/CustomSelect';
import { CustomDateRangePicker } from '../components/ui/CustomDateRangePicker';
import { ExportAuditLogModal } from '../components/audit/ExportAuditLogModal';
import { ImportAuditLogModal } from '../components/audit/ImportAuditLogModal';
import { auditLogService } from '../services/auditLogService';
import { formatDateTimeWIB } from '../utils/dateTimeWIB';
import { usePageResume } from '../hooks/usePageResume';
import { useAuth } from '../hooks/useAuth';
import { getRoleStyle } from '../utils/roleColor';

const formatAuditDateTime = (value) => formatDateTimeWIB(value, 'short');

const getAuditInitials = (name = '') => {
  if (!name) return 'U';
  const clean = name.replace(/,\s*[A-Za-z.\s]+$/, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 3) {
    return (parts[0][0] + parts[1][0] + parts[2][0]).toUpperCase();
  }
  if (parts.length === 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return 'U';
};

const ROLE_FILTER_OPTIONS = [
  { value: '', label: 'Semua Role' },
  { value: 'Super Admin', label: 'Super Admin' },
  { value: 'IT Support', label: 'IT Support' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Manajemen', label: 'Manajemen' },
  { value: 'Security', label: 'Security' },
];

export const AuditLogPage = () => {
  const { user } = useAuth();
  const isSuperAdmin =
    String(user?.role || '').toLowerCase().trim() === 'super admin';

  // State Filter & Pencarian
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const limit = 8; 

  // State Data Audit Log
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 8,
    total_records: 0,
    total_pages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // State Modal Pop-up
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Fetch Data dari API Backend Go
  const fetchAuditLogs = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await auditLogService.getAuditLogs({
        search,
        role: selectedRole,
        start_date: startDate,
        end_date: endDate,
        page,
        limit,
      });

      setLogs(res.data || []);
      setPagination(
        res.pagination || {
          current_page: page,
          per_page: limit,
          total_records: 0,
          total_pages: 1,
        }
      );
    } catch (err) {
      setError(err.message || 'Gagal memuat data audit log aktivitas.');
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  }, [search, selectedRole, startDate, endDate, page, limit]);

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  usePageResume(fetchAuditLogs);

  // Reset page saat filter berubah
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleRoleChange = (val) => {
    setSelectedRole(val);
    setPage(1);
  };

  const handleDateRangeChange = ({ startDate: s, endDate: e }) => {
    setStartDate(s);
    setEndDate(e);
    setPage(1);
  };

  // Rentang baris yang sedang ditampilkan (misal: "Menampilkan 1 – 8 dari 12 aktivitas")
  const startRow =
    pagination.total_records === 0 ? 0 : (page - 1) * limit + 1;
  const endRow = Math.min(page * limit, pagination.total_records);

  // Daftar nomor halaman yang dapat diklik
  const pageNumbers = useMemo(() => {
    const total = pagination.total_pages || 1;
    const pages = [];
    for (let i = 1; i <= total; i++) {
      pages.push(i);
    }
    return pages;
  }, [pagination.total_pages]);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Filter Bar & Tombol Aksi */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Sisi Kiri: Filter Pencarian, Role, dan Rentang Waktu */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 max-w-3xl">
            {/* Input Pencarian Nama */}
            <div className="relative flex-1 min-w-[200px]">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder="Cari nama pengguna..."
                className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
              />
            </div>

            {/* Dropdown Role Pengguna */}
            <div className="w-full sm:w-48 shrink-0">
              <CustomSelect
                value={selectedRole}
                onChange={handleRoleChange}
                options={ROLE_FILTER_OPTIONS}
                placeholder="Pilih role pengguna"
                searchable={true}
                searchPlaceholder="Pilih role pengguna"
              />
            </div>

            {/* Dropdown Rentang Waktu */}
            <div className="w-full sm:w-60 shrink-0">
              <CustomDateRangePicker
                startDate={startDate}
                endDate={endDate}
                onChange={handleDateRangeChange}
                placeholder="Pilih rentang waktu"
              />
            </div>
          </div>

          {/* Sisi Kanan: Tombol Import & Export (Khusus Super Admin) */}
          {isSuperAdmin && (
            <div className="flex items-center gap-2.5 shrink-0">
              {/* Tombol Import Riwayat */}
              <button
                type="button"
                onClick={() => setIsImportModalOpen(true)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 text-xs font-semibold flex items-center gap-2 transition-colors shadow-2xs cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                <span>Import Riwayat</span>
              </button>

              {/* Tombol Export Riwayat */}
              <button
                type="button"
                onClick={() => setIsExportModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-2xs cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Export Riwayat</span>
              </button>
            </div>
          )}
        </div>

        {/* Tabel Data Audit Log */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4 text-center w-14">NO</th>
                  <th className="py-3.5 px-4">NAMA</th>
                  <th className="py-3.5 px-4">NIK</th>
                  <th className="py-3.5 px-4">IP ADDRESS</th>
                  <th className="py-3.5 px-4">ROLE</th>
                  <th className="py-3.5 px-4">WAKTU LOGIN</th>
                  <th className="py-3.5 px-4">WAKTU LOGOUT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {isLoading ? (
                  // Skeleton Loading State
                  Array.from({ length: 8 }).map((_, idx) => (
                    <tr key={`skeleton-${idx}`} className="animate-pulse">
                      <td className="py-3.5 px-4 text-center">
                        <div className="h-4 w-5 bg-slate-200 dark:bg-slate-800 rounded mx-auto" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800" />
                          <div className="h-4 w-36 bg-slate-200 dark:bg-slate-800 rounded" />
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
                      </td>
                    </tr>
                  ))
                ) : error ? (
                  // Error State
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-red-500">
                      <div className="flex flex-col items-center gap-2">
                        <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <span>{error}</span>
                        <button
                          type="button"
                          onClick={fetchAuditLogs}
                          className="mt-2 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold text-xs hover:bg-blue-100 cursor-pointer"
                        >
                          Coba Lagi
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  // Empty State
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-xs text-slate-400">
                      <div className="flex flex-col items-center gap-2">
                        <svg className="w-8 h-8 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span>Tidak ada riwayat aktivitas audit log yang sesuai filter.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  // Data Rows
                  logs.map((item, index) => {
                    const rowNumber = (page - 1) * limit + (index + 1);
                    const roleStyle = getRoleStyle(item.role);
                    const initials = getAuditInitials(item.name);

                    return (
                      <tr
                        key={item.id || `log-${index}`}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        {/* 1. NO */}
                        <td className="py-3.5 px-4 text-center text-xs text-slate-600 dark:text-slate-400">
                          {rowNumber}
                        </td>

                        {/* 2. NAMA (Avatar Inisial Bulat + Nama Lengkap) */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${roleStyle.avatar}`}
                            >
                              {initials}
                            </div>
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              {item.name}
                            </span>
                          </div>
                        </td>

                        {/* 3. NIK */}
                        <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                          {item.nik || '-'}
                        </td>

                        {/* 4. IP ADDRESS */}
                        <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                          {item.ip_address}
                        </td>

                        {/* 5. ROLE */}
                        <td className="py-3.5 px-4 text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {item.role}
                        </td>

                        {/* 6. WAKTU LOGIN */}
                        <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                          {formatAuditDateTime(item.login_at)}
                        </td>

                        {/* 7. WAKTU LOGOUT */}
                        <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                          {formatAuditDateTime(item.logout_at)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Baris Paginasi */}
          <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            {/* Info Range */}
            <div>
              {pagination.total_records > 0 ? (
                <span>
                  Menampilkan{' '}
                  <strong className="font-semibold text-slate-700 dark:text-slate-300">
                    {startRow} – {endRow}
                  </strong>{' '}
                  dari{' '}
                  <strong className="font-semibold text-slate-700 dark:text-slate-300">
                    {pagination.total_records}
                  </strong>{' '}
                  aktivitas
                </span>
              ) : (
                <span>Menampilkan 0 aktivitas</span>
              )}
            </div>

            {/* Navigasi Paginasi */}
            <div className="flex items-center gap-1.5">
              {/* Tombol Sebelumnya (<) */}
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                title="Halaman sebelumnya"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Nomor Halaman */}
              {pageNumbers.map((pNum) => (
                <button
                  key={`page-${pNum}`}
                  type="button"
                  onClick={() => setPage(pNum)}
                  className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer ${
                    pNum === page
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {pNum}
                </button>
              ))}

              {/* Tombol Selanjutnya (>) */}
              <button
                type="button"
                onClick={() =>
                  setPage((p) => Math.min(pagination.total_pages || 1, p + 1))
                }
                disabled={page >= (pagination.total_pages || 1)}
                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                title="Halaman berikutnya"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Ekspor & Impor */}
      {isSuperAdmin && (
        <>
          <ExportAuditLogModal
            isOpen={isExportModalOpen}
            onClose={() => setIsExportModalOpen(false)}
          />
          <ImportAuditLogModal
            isOpen={isImportModalOpen}
            onClose={() => setIsImportModalOpen(false)}
            onSuccess={fetchAuditLogs}
          />
        </>
      )}
    </AppLayout>
  );
};
