import { PageLoading } from '../components/ui/LoadingSpinner';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';

import { CustomSelect } from '../components/ui/CustomSelect';
import { CustomDateRangePicker } from '../components/ui/CustomDateRangePicker';
import { auditLogService } from '../services/auditLogService';
import { formatDateTimeWIB } from '../utils/dateTimeWIB';
import { usePageResume } from '../hooks/usePageResume';
import { getRoleStyle, getInitials } from '../utils/roleColor';

const formatAuditDateTime = (value) => formatDateTimeWIB(value, 'short');

const ROLE_FILTER_OPTIONS = [
  { value: '', label: 'Semua Role' },
  { value: 'Super Admin', label: 'Super Admin' },
  { value: 'IT Support', label: 'IT Support' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Manajemen', label: 'Manajemen' },
  { value: 'Security', label: 'Security' },
  { value: 'Guest', label: 'Guest' },
];

export const AuditLogPage = () => {

  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const limit = 8; 

  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 8,
    total_records: 0,
    total_pages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);


  const auditRequest = useRef(null);
  const fetchAuditLogs = useCallback(async () => {
    auditRequest.current?.abort();
    const controller = new AbortController();
    auditRequest.current = controller;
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
      }, controller.signal);

      if (controller.signal.aborted) return;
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
      if (controller.signal.aborted) return;
      setError(err.message || 'Gagal memuat data audit log aktivitas.');
      setLogs([]);
    } finally {
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }, [search, selectedRole, startDate, endDate, page, limit]);

  useEffect(() => {
    fetchAuditLogs();
    return () => auditRequest.current?.abort();
  }, [fetchAuditLogs]);

  usePageResume(fetchAuditLogs);

  // Mulai dari halaman pertama karena filter baru dapat memperpendek daftar hasil.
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

  const startRow =
    pagination.total_records === 0 ? 0 : (page - 1) * limit + 1;
  const endRow = Math.min(page * limit, pagination.total_records);

  const pageNumbers = useMemo(() => {
    const total = pagination.total_pages || 1;
    const pages = [];
    for (let i = 1; i <= total; i++) {
      pages.push(i);
    }
    return pages;
  }, [pagination.total_pages]);

  return (
    <>
      {isLoading && <PageLoading label="Memuat audit log" />}
      <div className="space-y-4 lg:space-y-6">
        <div className="lg:hidden">
          <h1 className="text-sm font-bold max-lg:text-ui-title">Audit Log</h1>
          <p className="text-ui-body text-slate-500 dark:text-slate-400">Sistem Monitoring Ruang Server - RS Citra Husada</p>
        </div>
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] items-center gap-2 lg:flex lg:max-w-3xl lg:gap-3">
            <div className="relative col-span-2 min-w-0 lg:min-w-[200px] lg:max-w-sm lg:flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder="Cari nama pengguna"
                className="filter-control filter-border w-full pl-9 pr-3.5 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 transition-all max-lg:text-ui-body"
              />
            </div>

            <div className="min-w-0 lg:w-48 lg:shrink-0">
              <CustomSelect
                value={selectedRole}
                placeholder="Pilih role pengguna"
                placeholderValues={['']}
                onChange={handleRoleChange}
                options={ROLE_FILTER_OPTIONS}
              />
            </div>

            <div className="min-w-0 lg:w-60 lg:shrink-0">
              <CustomDateRangePicker
                startDate={startDate}
                endDate={endDate}
                onChange={handleDateRangeChange}
                placeholder="Pilih rentang waktu"
                align="auto"
              />
            </div>
          </div>

        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800  overflow-hidden">
          <div className="p-3 lg:overflow-x-auto lg:p-0">
            <table aria-label="Audit Log" className="block lg:table w-full text-left border-collapse">
              <thead className="table-header sr-only lg:not-sr-only">
                <tr>
                  <th scope="col" className="px-4 text-center w-14">NO</th>
                  <th scope="col" className="px-4">NAMA</th>
                  <th scope="col" className="px-4">NIK</th>
                  <th scope="col" className="px-4">IP ADDRESS</th>
                  <th scope="col" className="px-4">ROLE</th>
                  <th scope="col" className="px-4">WAKTU LOGIN</th>
                  <th scope="col" className="px-4">WAKTU LOGOUT</th>
                </tr>
              </thead>
              <tbody className="block space-y-2.5 lg:table-row-group lg:space-y-0 lg:divide-y divide-slate-100 dark:divide-slate-800/80">
                {isLoading ? null : error ? (
                  <tr className="block lg:table-row">
                    <td colSpan={7} className="block lg:table-cell py-12 text-center text-xs text-red-500 max-lg:text-ui-body">
                      <div className="flex flex-col items-center gap-2">
                        <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <span>{error}</span>
                        <button
                          type="button"
                          onClick={fetchAuditLogs}
                          className="mt-2 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold text-xs hover:bg-blue-100 cursor-pointer max-lg:text-ui-body"
                        >
                          Coba Lagi
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr className="block lg:table-row">
                    <td colSpan={7} className="block lg:table-cell py-12 text-center text-xs text-slate-400 max-lg:text-ui-body">
                      <div className="flex flex-col items-center gap-2">
                        <svg className="w-8 h-8 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span>Tidak ada riwayat aktivitas audit log yang sesuai filter.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  logs.map((item, index) => {
                    const rowNumber = (page - 1) * limit + (index + 1);
                    const roleStyle = getRoleStyle(item.role);
                    const initials = getInitials(item.name);
                    const loginTime = formatAuditDateTime(item.login_at);
                    const logoutTime = formatAuditDateTime(item.logout_at);

                    return (
                      <tr
                        key={item.id || `log-${index}`}
                        className="grid grid-cols-[2.25rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.25fr)] gap-x-2 gap-y-1.5 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:table-row lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none dark:lg:bg-transparent hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="hidden px-4 py-3.5 text-center text-xs text-slate-600 dark:text-slate-400 lg:table-cell max-lg:text-ui-body">
                          {rowNumber}
                        </td>

                        <td className="relative col-span-4 col-start-1 row-start-1 min-w-0 wrap-anywhere lg:px-4 lg:py-3.5">
                          <div className="flex items-center gap-3 max-lg:pl-11">
                            <div
                              className={`size-9 rounded-full max-lg:absolute max-lg:left-0 max-lg:top-0 lg:size-7 flex items-center justify-center font-bold text-ui-meta shrink-0 ${roleStyle.avatar}`}
                            >
                              {initials}
                            </div>
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 max-lg:text-ui-subtitle">
                              {item.name}
                            </span>
                          </div>
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-2 row-start-2 lg:py-3.5 lg:px-4 text-xs text-slate-600 dark:text-slate-400 max-lg:text-ui-body">
                          <span className="block text-ui-label font-medium leading-tight text-slate-500 dark:text-slate-400 lg:hidden">NIK</span>
                          {item.nik || '-'}
                        </td>

                        <td className="min-w-0 wrap-anywhere col-start-3 row-start-2 border-l border-slate-100 pl-1.5 dark:border-slate-800 lg:py-3.5 lg:px-4 text-xs text-slate-600 dark:text-slate-400 max-lg:text-ui-body">
                          <span className="block text-ui-label font-medium leading-tight text-slate-500 dark:text-slate-400 lg:hidden">IP Address</span>
                          {item.ip_address}
                        </td>

                        <td className="col-start-4 row-start-2 min-w-0 border-l border-slate-100 pl-1.5 text-ui-meta font-semibold text-slate-800 min-[380px]:text-ui-body dark:border-slate-800 dark:text-slate-200 lg:px-4 lg:py-3.5 lg:text-xs">
                          <span className="block text-ui-label font-medium leading-tight text-slate-500 dark:text-slate-400 lg:hidden">Role</span>
                          <span className="block max-lg:whitespace-nowrap" title={item.role}>{item.role}</span>
                        </td>

                        <td className="hidden px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400 lg:table-cell">
                          {loginTime}
                        </td>

                        <td className="hidden px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400 lg:table-cell">
                          {logoutTime}
                        </td>

                        <td colSpan={2} className="col-span-4 col-start-1 row-start-3 -mx-3 -mb-3 mt-2 min-w-0 border-t border-slate-100 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-800/60 lg:hidden">
                          <div className="grid grid-cols-2 divide-x divide-slate-200 text-ui-meta text-slate-600 dark:divide-slate-700 dark:text-slate-400">
                            <div className="min-w-0 wrap-anywhere pr-2">
                              <span className="font-medium text-slate-500 dark:text-slate-400">Login: </span>
                              <span className="font-semibold">{loginTime}</span>
                            </div>
                            <div className="min-w-0 wrap-anywhere pl-2">
                              <span className="font-medium text-slate-500 dark:text-slate-400">Logout: </span>
                              <span className="font-semibold">{logoutTime}</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 max-lg:text-ui-body">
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

            <div className="flex flex-wrap items-center gap-1.5">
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

              {pageNumbers.map((pNum) => (
                <button
                  key={`page-${pNum}`}
                  type="button"
                  onClick={() => setPage(pNum)}
                  className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer ${
                    pNum === page
                      ? 'bg-blue-600 text-white '
                      : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {pNum}
                </button>
              ))}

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

    </>
  );
};
