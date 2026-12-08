import { TablePagination } from '../ui/TablePagination';
import { LoadError } from '../ui/LoadError';
import { useEffect, useState } from 'react';
import { PageLoading } from '../ui/LoadingSpinner';
import { CustomDateRangePicker } from '../ui/CustomDateRangePicker';
import { ExportIcon } from '../ui/DateRangeExportModal';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import { serverAccessService } from '../../services/serverAccessService';
import { formatDateTimeWIB } from '../../utils/dateTimeWIB';
import { getRoleStyle, getInitials } from '../../utils/roleColor';
import { AccessIcon } from './AccessIcon';
import { panel } from './serverAccessStyles';
import { ServerAccessExportModal } from './ServerAccessExportModal';

const PAGE_SIZE = 8;
const EMPTY_RANGE = { startDate: '', endDate: '' };

export function ServerAccessHistory() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [range, setRange] = useState(EMPTY_RANGE);
  const [page, setPage] = useState(1);
  const [snapshot, setSnapshot] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  const queryKey = JSON.stringify([debouncedSearch, range.startDate, range.endDate, page, revision]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  useAutoRefresh(async (signal) => {
    try {
      const response = await serverAccessService.history({ search: debouncedSearch, ...range, page, limit: PAGE_SIZE }, signal);
      if (signal.aborted) return;
      const lastPage = Math.max(1, response.pagination?.total_pages ?? 0);
      if (page > lastPage) {
        setPage(lastPage);
        return;
      }
      setSnapshot({ queryKey, response });
    } catch (err) {
      if (!signal.aborted) setSnapshot({ queryKey, error: err?.message || 'Silakan coba lagi beberapa saat lagi.' });
    }
  }, 5_000, search === debouncedSearch, queryKey);

  const loading = snapshot?.queryKey !== queryKey;
  const result = loading ? null : snapshot.response;
  const error = loading ? '' : snapshot.error;
  const rows = result?.data ?? [];
  const total = result?.pagination?.total_records ?? 0;
  const totalPages = result?.pagination?.total_pages ?? 0;
  const offset = (page - 1) * PAGE_SIZE;

  return <>
    {loading && !exportOpen && <PageLoading label="Memuat riwayat akses" />}
    <div className="my-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-2 lg:my-5 lg:flex lg:flex-wrap lg:gap-3">
      <div className="relative min-w-0 lg:min-w-[200px] lg:max-w-sm lg:flex-1">
        <AccessIcon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input type="search" aria-label="Cari nama pengguna" placeholder="Cari nama pengguna" value={search}
        onChange={(event) => { setSearch(event.target.value); setPage(1); }}
        className="filter-control filter-border w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 max-lg:text-ui-body" />
      </div>
      <div className="min-w-0 lg:w-64">
        <CustomDateRangePicker {...range} onChange={(next) => { setRange(next); setPage(1); }} placeholder="Pilih rentang waktu" align="auto" />
      </div>
      <button
        type="button"
        onClick={() => setExportOpen(true)}
        className="toolbar-control col-span-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 max-lg:text-ui-body lg:ml-auto lg:w-auto"
      >
        <ExportIcon />
        <span>Export Riwayat</span>
      </button>
    </div>
    <section className={panel + ' overflow-hidden'} aria-label="Riwayat akses ruang server" aria-busy={loading}>
      <div className="p-3 sm:p-4 lg:overflow-x-auto lg:p-0">
        <table className="data-table block w-full text-left text-xs lg:table lg:min-w-[860px] lg:text-sm max-lg:text-ui-body">
          <thead className="table-header sr-only lg:not-sr-only">
            <tr>{['No', 'Nama', 'Role', 'NIK', 'Tujuan Kunjungan', 'Waktu Masuk', 'Waktu Keluar'].map((heading) =>
              <th key={heading} scope="col" className="px-4">{heading}</th>)}</tr>
          </thead>
          <tbody className="block space-y-2.5 lg:table-row-group lg:space-y-0">
            {loading ? null : error || rows.length === 0 ? (
              <tr className="block lg:table-row"><td colSpan={7} className="block px-4 lg:table-cell py-10 text-center text-slate-500">
                {error ? <LoadError title="Riwayat akses gagal dimuat" message={error} onRetry={() => setRevision((value) => value + 1)} /> : 'Belum ada riwayat akses pada filter ini.'}
              </td></tr>
            ) : rows.map((row, index) => (
              <tr key={row.id} className="grid table-record grid-cols-2 gap-x-2 gap-y-1.5 overflow-hidden lg:table-row">
                <td className="hidden px-4 py-4 lg:table-cell">{offset + index + 1}</td>
                <td className="col-span-2 col-start-1 row-start-1 min-w-0 font-bold max-lg:text-ui-body lg:px-4 lg:py-4 lg:font-medium">
                  <div className="flex min-w-0 items-center gap-2.5 wrap-anywhere lg:whitespace-nowrap">
                    <span aria-hidden="true" className={`grid size-9 lg:size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${getRoleStyle(row.role).avatar}`}>
                      {getInitials(row.name)}
                    </span>
                    {row.name || '-'}
                  </div>
                </td>
                <td className="col-start-2 row-start-2 min-w-0 wrap-anywhere lg:whitespace-nowrap lg:px-4 lg:py-4"><span className="block text-ui-meta text-slate-500 dark:text-slate-400 lg:hidden">Role</span>{row.role || '-'}</td>
                <td className="col-start-1 row-start-2 min-w-0 pl-[2.875rem] wrap-anywhere lg:whitespace-nowrap lg:px-4 lg:py-4 tabular-nums lg:text-xs"><span className="block text-ui-meta text-slate-500 dark:text-slate-400 lg:hidden">NIK</span>{row.nik || '-'}</td>
                <td className="col-span-2 col-start-1 row-start-3 min-w-0 pl-[2.875rem] wrap-anywhere lg:px-4 lg:py-4">
                  <span className="block text-ui-meta text-slate-500 dark:text-slate-400 lg:hidden">Tujuan Kunjungan</span>
                  {row.purpose || '-'}
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{row.status}</span>
                </td>
                <td className="col-start-1 row-start-4 min-w-0 wrap-anywhere max-lg:text-[11px] lg:whitespace-nowrap lg:px-4 lg:py-4"><span className="lg:hidden">Masuk: </span><span className="tabular-nums">{formatDateTimeWIB(row.entry_time)}</span></td>
                <td className="col-start-2 row-start-4 min-w-0 wrap-anywhere max-lg:text-[11px] lg:whitespace-nowrap lg:px-4 lg:py-4"><span className="lg:hidden">Keluar: </span><span className="tabular-nums">{formatDateTimeWIB(row.exit_time)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && !error && total > 0 && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
        <p className="text-xs text-slate-500 max-lg:text-ui-body">Menampilkan {offset + 1}–{offset + rows.length} dari {total} aktivitas</p>
        <TablePagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>}
    </section>
    {exportOpen && <ServerAccessExportModal initialRange={range} search={search} onClose={() => setExportOpen(false)} />}
  </>;
}
