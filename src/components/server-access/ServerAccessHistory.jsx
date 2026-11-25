import { useEffect, useState } from 'react';
import { PageLoading } from '../ui/LoadingSpinner';
import { CustomDateRangePicker } from '../ui/CustomDateRangePicker';
import { ExportIcon } from '../ui/DateRangeExportModal';
import { usePageResume } from '../../hooks/usePageResume';
import { serverAccessService } from '../../services/serverAccessService';
import { formatDateTimeWIB } from '../../utils/dateTimeWIB';
import { getRoleStyle, getInitials } from '../../utils/roleColor';
import { AccessIcon } from './AccessIcon';
import { panel, primary } from './serverAccessStyles';
import { ServerAccessExportModal } from './ServerAccessExportModal';

const PAGE_SIZE = 8;
const EMPTY_RANGE = { startDate: '', endDate: '' };

export function ServerAccessHistory() {
  const [search, setSearch] = useState('');
  const [range, setRange] = useState(EMPTY_RANGE);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exportOpen, setExportOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  usePageResume(() => setRevision((value) => value + 1));

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const response = await serverAccessService.history({ search, ...range, page, limit: PAGE_SIZE }, controller.signal);
        if (controller.signal.aborted) return;
        if (page > Math.max(1, response.pagination?.total_pages ?? 0)) {
          setPage(Math.max(1, response.pagination?.total_pages ?? 0));
          return;
        }
        setResult(response);
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, search ? 250 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [search, range, page, revision]);

  const rows = result?.data ?? [];
  const total = result?.pagination?.total_records ?? 0;
  const totalPages = result?.pagination?.total_pages ?? 0;
  const offset = (page - 1) * PAGE_SIZE;
  const visiblePages = Array.from({ length: Math.min(totalPages, 5) }, (_, index) =>
    Math.max(1, Math.min(page - 2, totalPages - 4)) + index);

  return <>
    {loading && !exportOpen && <PageLoading label="Memuat riwayat akses" />}
    <div className="my-5 flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[200px] max-w-sm">
        <AccessIcon name="search" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input type="search" aria-label="Cari nama pengguna" placeholder="Cari nama pengguna" value={search}
        onChange={(event) => { setSearch(event.target.value); setPage(1); }}
        className="filter-control filter-border w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400" />
      </div>
      <div className="w-full sm:w-64">
        <CustomDateRangePicker {...range} onChange={(next) => { setRange(next); setPage(1); }} placeholder="Pilih rentang waktu" />
      </div>
      <button type="button" className={primary + ' sm:ml-auto'} onClick={() => setExportOpen(true)}><ExportIcon />Export Report</button>
    </div>
    <section className={panel + ' overflow-hidden'} aria-label="Riwayat akses ruang server" aria-busy={loading}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="table-header">
            <tr>{['No', 'Nama', 'Role', 'NIK', 'Tujuan Kunjungan', 'Waktu Masuk', 'Waktu Keluar'].map((heading) =>
              <th key={heading} scope="col" className="px-4">{heading}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? null : error || rows.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500" role={error ? 'alert' : undefined}>
                {error || 'Belum ada riwayat akses pada filter ini.'}
              </td></tr>
            ) : rows.map((row, index) => (
              <tr key={row.id}>
                <td className="px-4 py-4 text-slate-500">{offset + index + 1}</td>
                <td className="px-4 py-4 font-medium">
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${getRoleStyle(row.role).avatar}`}>
                      {getInitials(row.name)}
                    </span>
                    {row.name || '-'}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-4">{row.role || '-'}</td>
                <td className="whitespace-nowrap px-4 py-4 font-mono text-xs">{row.nik || '-'}</td>
                <td className="px-4 py-4">{row.purpose || '-'}</td>
                <td className="whitespace-nowrap px-4 py-4">{formatDateTimeWIB(row.entry_time)}</td>
                <td className="whitespace-nowrap px-4 py-4">{formatDateTimeWIB(row.exit_time)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && !error && total > 0 && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
        <p className="text-xs text-slate-500">Menampilkan {offset + 1}–{offset + rows.length} dari {total} aktivitas</p>
        <nav aria-label="Halaman riwayat akses" className="flex gap-1.5">
          <button type="button" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-slate-200 px-2 text-sm disabled:opacity-40 dark:border-slate-700">‹</button>
          {visiblePages.map((number) => <button type="button" key={number} aria-current={number === page ? 'page' : undefined}
            onClick={() => setPage(number)} className={`size-8 rounded-lg border text-xs ${number === page ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 dark:border-slate-700'}`}>{number}</button>)}
          <button type="button" aria-label="Halaman berikutnya" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-slate-200 px-2 text-sm disabled:opacity-40 dark:border-slate-700">›</button>
        </nav>
      </div>}
    </section>
    {exportOpen && <ServerAccessExportModal initialRange={range} search={search} onClose={() => setExportOpen(false)} />}
  </>;
}
