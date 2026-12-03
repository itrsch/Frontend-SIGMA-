import { useEffect, useRef, useState } from 'react';
import { Button } from '../ui/Button';

export function RestoreDialog({
  title,
  subtitle,
  submitContent,
  dividedFooter = false,
  disabled = false,
  validationError = '',
  onClose,
  onTransfer,
  children,
}) {
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [transferError, setTransferError] = useState('');
  const error = validationError || transferError;

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy || disabled) return;
    setTransferError('');
    setBusy(true);
    try {
      await onTransfer();
    } catch (err) {
      setTransferError(err.message || 'Gagal memproses riwayat. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="restore-modal-title"
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}
      className="mobile-modal-panel fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] sm:max-h-[90vh] sm:w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white p-4 wrap-anywhere text-slate-900 sm:p-6 shadow-xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="flex items-start justify-between gap-2 sm:gap-4">
          <div>
            <h2 id="restore-modal-title" className="text-lg font-bold max-lg:text-ui-title">{title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400 max-lg:text-ui-body">{subtitle}</p>
          </div>
          <button type="button" aria-label="Tutup dialog" disabled={busy} onClick={onClose} className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800">&#10005;</button>
        </div>
        {children?.({ busy, clearError: () => setTransferError('') })}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-600 dark:bg-red-950/40 dark:text-red-400 max-lg:text-ui-body">{error}</p>}
        <div className={`modal-actions flex flex-wrap justify-end gap-2 sm:gap-3 ${dividedFooter ? 'border-t border-slate-100 pt-4 dark:border-slate-800' : ''}`}>
          {dividedFooter ? (
            <Button variant="secondary" disabled={busy} onClick={onClose}>Batal</Button>
          ) : (
            <button type="button" disabled={busy} onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 max-lg:text-ui-body">Batal</button>
          )}
          <Button type="submit" isLoading={busy} disabled={disabled}>{submitContent}</Button>
        </div>
      </form>
    </dialog>
  );
}
