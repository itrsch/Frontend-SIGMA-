import { LoadingButtonContent } from './LoadingButtonContent';
import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { CustomDateRangePicker } from './CustomDateRangePicker';
import { showSuccessToast } from '../../utils/toast';

export function ExportIcon() {
  return <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3m-4 4 4-4 4 4M7 10H4v11h16V10h-3" /></svg>;
}

export function DateRangeExportModal({ title, subtitle, note, initialRange, onClose, onExport, canSubmit = true, afterDate, children }) {
  const titleId = useId();
  const [range, setRange] = useState(initialRange ?? { startDate: '', endDate: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ready = canSubmit && range.startDate && range.endDate;

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !busy) onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [busy, onClose]);

  async function submit(event) {
    event.preventDefault();
    if (busy || !ready) return;
    setBusy(true);
    setError('');
    try {
      await onExport(range);
      showSuccessToast('Berkas berhasil diunduh.', 'Unduh Berhasil');
      onClose();
    } catch (err) {
      setError(err.message || 'Gagal mengekspor data. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[100] grid grid-cols-[minmax(0,1fr)] place-items-center bg-black/75 px-2 py-4" onClick={(event) => { if (event.target === event.currentTarget && !busy) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby={titleId} className="mobile-modal-panel relative max-h-[calc(100dvh-2rem)] w-full min-w-0 max-w-[632px] overflow-y-auto overscroll-contain rounded-[24px] border border-slate-200 bg-white p-4 text-slate-900 sm:p-6 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
        <button autoFocus type="button" aria-label="Tutup" disabled={busy} onClick={onClose} className="absolute right-5 top-5 grid size-7 cursor-pointer place-items-center rounded-lg text-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">×</button>
        <h2 id={titleId} className="pr-7 text-base font-bold max-lg:text-ui-title">{title}</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-lg:text-ui-body">{subtitle}</p>

        <form onSubmit={submit} className="mt-4 space-y-4">
          {children && <fieldset className="min-w-0" disabled={busy}>{children}</fieldset>}
          <div className="min-w-0">
            <div className="mb-1.5 text-xs font-semibold max-lg:text-ui-body">Rentang Waktu <span className="text-red-500">*</span></div>
            <CustomDateRangePicker {...range} onChange={setRange} disabled={busy} inline />
          </div>
          {afterDate && <fieldset className="min-w-0" disabled={busy}>{afterDate}</fieldset>}

          <div className="flex items-start gap-2.5 rounded-2xl border border-blue-100 bg-blue-50 p-3 text-xs leading-snug text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300 max-lg:text-ui-body">
            <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center rounded-full border border-current text-ui-meta">i</span>
            <p>{note}</p>
          </div>
          {error && <p role="alert" className="text-xs text-red-600 dark:text-red-400 max-lg:text-ui-body">{error}</p>}
          <div className="modal-actions flex flex-wrap justify-end gap-2 pt-2 sm:gap-3">
            <button type="button" disabled={busy} onClick={onClose} className="cursor-pointer rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200 max-lg:text-ui-body">Batal</button>
            <button type="submit" disabled={busy || !ready} className="flex min-w-28 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 max-lg:text-ui-body"><LoadingButtonContent busy={busy} label="Mengekspor data"><ExportIcon /><span>Export</span></LoadingButtonContent></button>
          </div>
        </form>
      </section>
    </div>, document.body,
  );
}
