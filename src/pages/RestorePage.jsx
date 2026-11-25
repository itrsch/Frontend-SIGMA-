import { useEffect, useState } from 'react';
import { PageLoading } from '../components/ui/LoadingSpinner';
import { RestoreImportModal } from '../components/restore/RestoreImportModal';
import { RestoreExportModal } from '../components/restore/RestoreExportModal';
import { RestoreTransferIcon } from '../components/restore/RestoreTransferIcon';
import { restoreService } from '../services/restoreService';
import { formatDateTimeWIB } from '../utils/dateTimeWIB';
import { formatFileSize } from '../utils/restoreHistory';

const PAGE_SIZE = 8;

export const RestorePage = () => {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState(null);
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const currentResult = result?.page === page && result.revision === revision ? result : null;
  const rows = currentResult?.data ?? [];
  const total = currentResult?.pagination?.total_records ?? 0;
  const pages = Math.max(1, currentResult?.pagination?.total_pages ?? 0);
  const start = (page - 1) * PAGE_SIZE;

  useEffect(() => {
    const controller = new AbortController();
    restoreService.history(page, PAGE_SIZE, controller.signal).then((response) => {
      if (controller.signal.aborted) return;
      const lastPage = Math.max(1, response.pagination.total_pages);
      if (page > lastPage) {
        setPage(lastPage);
        return;
      }
      setResult({ ...response, page, revision });
    }).catch((err) => {
      if (!controller.signal.aborted) setResult({ error: err.message, page, revision });
    });
    return () => controller.abort();
  }, [page, revision]);

  const complete = (message) => {
    setNotice(message);
    setPage(1);
    setRevision((value) => value + 1);
    setModal(null);
  };

  return <>
    {!currentResult && !modal && <PageLoading label="Memuat riwayat Restore" />}
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button type="button" onClick={() => setModal('import')} className="toolbar-control px-4 py-2 text-xs font-semibold rounded-xl border border-blue-600 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors inline-flex items-center gap-2 cursor-pointer">
          <RestoreTransferIcon importing />
          <span>Import Riwayat</span>
        </button>
        <button type="button" onClick={() => setModal('export')} className="toolbar-control px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors inline-flex items-center gap-2 cursor-pointer">
          <RestoreTransferIcon />
          <span>Export Riwayat</span>
        </button>
      </div>
      {notice && <p role="status" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300">{notice}</p>}
      <section aria-label="Riwayat aktivitas pemulihan" aria-busy={!currentResult} className="w-full max-w-[550px] overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[320px] text-left text-xs">
            <thead className="table-header"><tr>
              <th scope="col" className="w-[42%] px-4 sm:px-6">Waktu</th>
              <th scope="col" className="w-[28%] px-3 sm:px-4">Ukuran File</th>
              <th scope="col" className="px-3 sm:px-4">Keterangan</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((entry) => <tr key={entry.id} className="h-[68px] text-slate-800 transition-colors hover:bg-slate-50/70 dark:text-slate-200 dark:hover:bg-slate-800/40">
                <td className="whitespace-nowrap px-4 py-3 sm:px-6">{formatDateTimeWIB(entry.created_at, 'short')}</td>
                <td className="whitespace-nowrap px-3 py-3 sm:px-4" title={entry.file_name}>{formatFileSize(entry.file_size_bytes)}</td>
                <td className="px-3 py-3 sm:px-4"><span className="inline-flex min-w-[66px] justify-center rounded-lg border border-blue-200 px-3 py-2 text-[11px] font-medium text-blue-600 dark:border-blue-900 dark:text-blue-400">{entry.action_type}</span></td>
              </tr>)}
              {currentResult && !rows.length && <tr><td colSpan={3} className="px-4 py-10 text-center text-slate-500">
                {currentResult.error ? (
                  <div role="alert">
                    <p>{currentResult.error}</p>
                    <button type="button" className="mt-2 font-semibold text-blue-600 hover:underline dark:text-blue-400" onClick={() => setRevision((value) => value + 1)}>Coba lagi</button>
                  </div>
                ) : 'Belum ada aktivitas pemulihan.'}
              </td></tr>}
            </tbody>
          </table>
        </div>
        {total > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">Menampilkan {start + 1}&ndash;{start + rows.length} dari {total} aktivitas</p>
          <nav aria-label="Halaman riwayat" className="flex items-center gap-1.5">
            <button type="button" aria-label="Halaman sebelumnya" disabled={page === 1} onClick={() => setPage(page - 1)} className="h-8 w-8 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800">&#8249;</button>
            {Array.from({ length: pages }, (_, index) => index + 1).filter((number) => number === 1 || number === pages || Math.abs(number - page) <= 1).map((number, index, visible) => <span key={number} className="flex items-center gap-1.5">{index > 0 && number - visible[index - 1] > 1 && <span className="text-slate-400">&#8230;</span>}<button type="button" aria-label={`Halaman ${number}`} aria-current={page === number ? 'page' : undefined} onClick={() => setPage(number)} className={`h-8 w-8 rounded-lg border text-xs ${page === number ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'}`}>{number}</button></span>)}
            <button type="button" aria-label="Halaman berikutnya" disabled={page === pages} onClick={() => setPage(page + 1)} className="h-8 w-8 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800">&#8250;</button>
          </nav>
        </div>}
      </section>
    </div>
    {modal === 'import' && <RestoreImportModal onClose={() => setModal(null)} onComplete={complete} />}
    {modal === 'export' && <RestoreExportModal onClose={() => setModal(null)} onComplete={complete} />}
  </>;
};
