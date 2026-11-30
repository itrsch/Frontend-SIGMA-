import { useRef, useState } from 'react';
import { restoreService } from '../../services/restoreService';
import { formatFileSize } from '../../utils/restoreHistory';
import { RestoreDialog } from './RestoreDialog';
import { RestoreTransferIcon } from './RestoreTransferIcon';

const MAX_FILE_SIZE = 200 * 1024 * 1024;

export function RestoreImportModal({ onClose, onComplete }) {
  const fileInput = useRef(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  function selectFile(candidate, { busy, clearError }) {
    if (!candidate || busy) return;
    clearError();
    if (!/\.sql$/i.test(candidate.name) || !candidate.size || candidate.size > MAX_FILE_SIZE) {
      setFile(null);
      setError('Pilih cadangan SQL yang tidak kosong, maksimal 200 MB.');
      return;
    }
    setFile(candidate);
    setError('');
  }

  return (
    <RestoreDialog
      title="Import Restore"
      subtitle="Pilih file cadangan database yang ingin diimpor ke dalam sistem."
      submitContent={<span className="flex items-center gap-2"><RestoreTransferIcon importing />Import Sekarang</span>}
      disabled={!file}
      validationError={error}
      onClose={onClose}
      onTransfer={async () => {
        await restoreService.importDatabase(file);
        onComplete('Database berhasil dipulihkan.');
      }}
    >
      {({ busy, clearError }) => (
        <div className="space-y-3">
          <div>
            <p id="restore-file-label" className="mb-2 text-xs font-semibold max-lg:text-ui-body">Pilih File</p>
            <input
              ref={fileInput}
              type="file"
              aria-labelledby="restore-file-label"
              accept=".sql"
              hidden
              disabled={busy}
              onChange={(event) => {
                selectFile(event.target.files?.[0], { busy, clearError });
                event.target.value = '';
              }}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => fileInput.current?.click()}
              onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = busy ? 'none' : 'copy'; }}
              onDrop={(event) => { event.preventDefault(); selectFile(event.dataTransfer.files[0], { busy, clearError }); }}
              className="flex min-h-32 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-5 text-center text-xs transition-colors hover:border-blue-300 hover:bg-blue-50/50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-wait dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-blue-500 max-lg:text-ui-body"
            >
              <svg aria-hidden="true" className="mb-2 size-8 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17H6a4 4 0 0 1-.8-7.9 6.5 6.5 0 0 1 12.6-.6A4.3 4.3 0 0 1 18 17h-1M12 22V12m-3 3 3-3 3 3" />
              </svg>
              <span><span className="font-semibold">Klik untuk memilih file</span> <span className="text-slate-500 dark:text-slate-400">atau drag and drop</span></span>
              <span className="text-ui-body text-slate-500 dark:text-slate-400">Format yang didukung: .sql · Maksimal 200 MB</span>
            </button>
          </div>
          {file && (
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700">
              <svg aria-hidden="true" className="size-6 shrink-0 text-blue-700 dark:text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <ellipse cx="12" cy="5" rx="8" ry="3" />
                <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
              </svg>
              <div className="min-w-0 flex-1">
                <p className="wrap-anywhere text-xs font-semibold max-lg:text-ui-body" title={file.name}>{file.name}</p>
                <p className="mt-0.5 text-ui-body text-slate-500 dark:text-slate-400 max-lg:text-ui-body">{formatFileSize(file.size)}</p>
              </div>
              <button type="button" aria-label="Hapus pilihan file" disabled={busy} onClick={() => { setFile(null); setError(''); clearError(); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-60 dark:hover:bg-slate-800 dark:hover:text-slate-200">
                <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 7h16m-10 0V4h4v3M6 7l1 13h10l1-13m-8 4v5m4-5v5" />
                </svg>
              </button>
            </div>
      )}
      <div className="flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-relaxed text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300 max-lg:text-ui-body">
        <span aria-hidden="true" className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border border-current text-ui-meta leading-none">i</span>
        <p>Pastikan file berisi cadangan SQL SIGMA. Data dari cadangan akan menggantikan isi database.</p>
      </div>
    </div>
      )}
    </RestoreDialog>
  );
}
