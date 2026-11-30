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
    <div className="space-y-3 lg:space-y-5">
      <div className="lg:hidden">
        <h1 className="text-sm font-bold max-lg:text-ui-title">Restore</h1>
        <p className="text-ui-body text-slate-500 dark:text-slate-400">Sistem Monitoring Ruang Server - RS Citra Husada</p>
      </div>
      <div className="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap lg:items-center lg:justify-end lg:gap-3">
        <button type="button" onClick={() => setModal('import')} className="toolbar-control px-4 py-2 text-xs font-semibold rounded-xl border border-blue-600 text-blue-600 max-lg:bg-white dark:max-lg:bg-slate-900 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer lg:gap-2 max-lg:text-ui-body">
          <RestoreTransferIcon importing />
          <span>Import Riwayat</span>
        </button>
        <button type="button" onClick={() => setModal('export')} className="toolbar-control px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer lg:gap-2 max-lg:text-ui-body">
          <RestoreTransferIcon />
          <span>Export Riwayat</span>
        </button>
      </div>
      {notice && <p role="status" className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-xs text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300 max-lg:text-ui-body">{notice}</p>}
      <section aria-label="Riwayat aktivitas pemulihan" aria-busy={!currentResult} className="w-full overflow-hidden lg:max-w-[550px] rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="p-3 lg:overflow-x-auto lg:p-0">
          <table className="block w-full text-left text-xs lg:table lg:min-w-[320px] max-lg:text-ui-body">
            <thead className="table-header sr-only lg:not-sr-only"><tr>
              <th scope="col" className="w-[42%] px-4 sm:px-6">Waktu</th>
              <th scope="col" className="w-[28%] px-3 sm:px-4">Ukuran File</th>
              <th scope="col" className="px-3 sm:px-4">Keterangan</th>
            </tr></thead>
            <tbody className="block space-y-2 lg:table-row-group lg:space-y-0 lg:divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((entry) => <tr key={entry.id} className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 dark:border-slate-800 dark:bg-slate-800/40 lg:table-row lg:h-[68px] lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 dark:lg:bg-transparent text-slate-800 transition-colors hover:bg-slate-50/70 dark:text-slate-200 dark:hover:bg-slate-800/40">
                <td className="min-w-0 wrap-anywhere lg:whitespace-nowrap lg:px-6 lg:py-3"><span className="block text-ui-label font-medium uppercase text-slate-500 dark:text-slate-400 lg:hidden">Waktu</span>{formatDateTimeWIB(entry.created_at, 'short')}</td>
                <td className="min-w-0 wrap-anywhere lg:whitespace-nowrap lg:px-4 lg:py-3" title={entry.file_name}><span className="block text-ui-label font-medium uppercase text-slate-500 dark:text-slate-400 lg:hidden">Ukuran File</span>{formatFileSize(entry.file_size_bytes)}</td>
                <td className="lg:px-4 lg:py-3"><span className="inline-flex justify-center rounded-lg border border-blue-200 px-2 py-1.5 text-ui-body lg:min-w-[66px] lg:px-3 lg:py-2 font-medium text-blue-600 dark:border-blue-900 dark:text-blue-400">{entry.action_type}</span></td>
              </tr>)}
              {currentResult && !rows.length && <tr className="block lg:table-row"><td colSpan={3} className="block px-4 lg:table-cell py-10 text-center text-slate-500">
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
          <p className="text-ui-body text-slate-500 dark:text-slate-400">Menampilkan {start + 1}&ndash;{start + rows.length} dari {total} aktivitas</p>
          <nav aria-label="Halaman riwayat" className="flex flex-wrap items-center gap-1.5">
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
