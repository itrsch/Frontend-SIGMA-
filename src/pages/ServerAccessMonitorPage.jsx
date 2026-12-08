import { useRef, useState } from 'react';
import { LoadingButtonContent } from '../components/ui/LoadingButtonContent';
import { LoadError } from '../components/ui/LoadError';
import { SaveIcon } from '../components/ui/SaveIcon';
import { CustomSelect } from '../components/ui/CustomSelect';
import { AccessIcon } from '../components/server-access/AccessIcon';
import { panel, primary } from '../components/server-access/serverAccessStyles';
import { useAutoRefresh } from '../hooks/useAutoRefresh';
import { useTheme } from '../hooks/useTheme';
import { serverAccessService } from '../services/serverAccessService';
import { showErrorToast, showSuccessToast } from '../utils/toast';
import logoImg from '../assets/images/media_1789701912967.png';

function SectionHeading({ icon, children }) {
  return (
    <h2 className="mb-2.5 flex items-center gap-2 text-sm font-semibold lg:mb-4 lg:text-base">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600 lg:size-9 dark:bg-blue-950/40 dark:text-blue-300">
        <AccessIcon name={icon} className="size-4 lg:size-5" />
      </span>
      {children}
    </h2>
  );
}

function accessDate(value, options) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', { ...options, timeZone: 'Asia/Jakarta' }).format(date);
}

function MonitorHeader({ isDark, onToggleTheme }) {
  return (
    <header className="h-16 px-4 sm:px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-30 transition-colors duration-200">
      <div className="flex min-w-0 items-center gap-3">
        <img
          src={logoImg}
          alt="Logo RS Citra Husada"
          className="h-9 w-9 shrink-0 object-contain"
        />
        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate">
            Server Access
          </h1>
          <p className="text-ui-body sm:text-xs leading-tight text-slate-500 dark:text-slate-400 truncate">
            Sistem Monitoring Ruang Server - RS Citra Husada
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        className="h-8.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all cursor-pointer select-none focus:outline-none"
        aria-label={isDark ? 'Beralih ke Tema Terang' : 'Beralih ke Tema Gelap'}
        title={isDark ? 'Beralih ke Tema Terang' : 'Beralih ke Tema Gelap'}
      >
        {isDark ? (
          <>
            <svg
              className="w-3.5 h-3.5 text-blue-400 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
            <span className="hidden sm:inline text-xs font-medium text-slate-700 dark:text-slate-200">
              Tema Gelap
            </span>
          </>
        ) : (
          <>
            <svg
              className="w-3.5 h-3.5 text-amber-500 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
            <span className="hidden sm:inline text-xs font-medium text-slate-700 dark:text-slate-200">
              Tema Terang
            </span>
          </>
        )}
      </button>
    </header>
  );
}

export function ServerAccessMonitorPage() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  const [access, setAccess] = useState(null);
  const [options, setOptions] = useState([]);
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [syncError, setSyncError] = useState('');
  const [forbiddenMessage, setForbiddenMessage] = useState('');
  const [revision, setRevision] = useState(0);
  const lastNotifiedExitIdRef = useRef(null);

  useAutoRefresh(
    async (signal) => {
      try {
        const res = await serverAccessService.monitorOptions(signal);
        if (signal.aborted) return;
        setOptions((res.data?.purposes ?? []).map((value) => ({ value, label: value })));
        setForbiddenMessage('');
        setSyncError('');
      } catch (err) {
        if (signal.aborted) return;
        if (err?.status === 403) {
          setForbiddenMessage(err.message);
          return;
        }
        setSyncError(err.message);
      }
    },
    10_000,
    options.length === 0 && !forbiddenMessage,
    revision,
  );

  useAutoRefresh(
    async (signal) => {
      try {
        const res = await serverAccessService.monitorPending(signal);
        if (signal.aborted) return;
        const payload = res.data && typeof res.data === 'object' ? res.data : {};
        const nextAccess = 'pending' in payload ? (payload.pending ?? null) : (res.data ?? null);
        const recentExit = payload.recent_exit ?? null;

        if (recentExit?.id && recentExit.id !== lastNotifiedExitIdRef.current) {
          lastNotifiedExitIdRef.current = recentExit.id;
          const visitorName = recentExit.name || 'Pengunjung';
          showSuccessToast(`Akses keluar ${visitorName} berhasil dicatat.`);
        }

        setAccess(nextAccess);
        setDraft((current) => (nextAccess && current?.id === nextAccess.id ? current : null));
        setForbiddenMessage('');
        setSyncError('');
      } catch (err) {
        if (signal.aborted) return;
        if (err?.status === 403) {
          setForbiddenMessage(err.message);
          setAccess(null);
          setDraft(null);
          return;
        }
        setSyncError(err.message);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    },
    2_500,
    !saving && !forbiddenMessage,
    revision,
  );

  const hasActiveSession = Boolean(access?.id && access?.can_submit_purpose === true);
  const purpose = hasActiveSession && draft?.id === access.id ? (draft.value ?? '') : '';
  const purposeDisabled = !hasActiveSession || Boolean(syncError) || saving || options.length === 0;
  const canSubmit = !purposeDisabled && Boolean(purpose);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit || !access?.id) return;

    const visitorName = access.name || 'Pengunjung';

    setSaving(true);
    setError('');
    try {
      await serverAccessService.monitorSubmitPurpose(access.id, purpose);
      setAccess(null);
      setDraft(null);
      showSuccessToast(`Tujuan kunjungan ${visitorName} berhasil disimpan.`);
      setRevision((v) => v + 1);
    } catch (err) {
      if (err?.status === 403) {
        setForbiddenMessage(err.message);
        setAccess(null);
        setDraft(null);
        return;
      }
      if (err?.status === 404 || err?.status === 409) {
        showErrorToast(err.message);
        setAccess(null);
        setDraft(null);
        setRevision((v) => v + 1);
        return;
      }
      setError(err?.message || 'Gagal menyimpan tujuan kunjungan.');
    } finally {
      setSaving(false);
    }
  }

  const fields = [
    ['Nama Pengguna', access?.name],
    ['Role', access?.role],
    ['NIK', access?.nik],
    ['Tanggal Akses', access?.entry_time ? accessDate(access.entry_time, { dateStyle: 'long' }) : '-'],
    ['Jam Masuk', access?.entry_time ? accessDate(access.entry_time, { hour: '2-digit', minute: '2-digit' }) : '-'],
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300">
      <MonitorHeader isDark={isDark} onToggleTheme={toggleTheme} />

      <main className="relative flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {forbiddenMessage ? (
          <div className={panel + ' mx-auto mt-10 max-w-md p-6 text-center space-y-2'}>
            <div className="mx-auto grid size-10 place-items-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
              <AccessIcon name="lock" className="size-5" />
            </div>
            <h2 className="text-base font-semibold">Akses Dibatasi</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{forbiddenMessage}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 lg:space-y-5" aria-busy={loading || saving}>
            <div className="grid min-w-0 items-start gap-3 lg:grid-cols-2 lg:gap-5">
              <section className={panel + ' min-w-0 p-3 lg:p-5'}>
                <div className="rounded-2xl border border-slate-100 p-3 dark:border-slate-800 lg:contents">
                  <SectionHeading icon="fingerprint">Data Akses</SectionHeading>
                  <dl className="space-y-2 lg:space-y-3">
                    {fields.map(([label, value]) => (
                      <div key={label}>
                        <dt className="mb-1 text-ui-body font-medium lg:text-sm">{label}</dt>
                        <dd className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-ui-body lg:gap-3 lg:px-3 lg:py-2 lg:text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          <span className="min-w-0 wrap-anywhere">{value || '-'}</span>
                          <AccessIcon name="lock" className="size-3.5 lg:size-4 shrink-0 text-slate-400" />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </section>

              <section className={panel + ' min-w-0 p-4 lg:p-5'} aria-labelledby="visit-purpose-title">
                <SectionHeading icon="target">Tujuan Kunjungan</SectionHeading>
                <div id="visit-purpose-title" className="mb-1 text-ui-body font-medium lg:text-sm">
                  Tujuan Kunjungan <span className="text-red-600">*</span>
                </div>
                <CustomSelect
                  value={purpose}
                  onChange={(value) => {
                    if (access?.id) setDraft({ id: access.id, value });
                  }}
                  options={options}
                  placeholder="Pilih tujuan kunjungan"
                  size="md"
                  menuWidth="w-full"
                  searchable
                  searchPlaceholder="Cari tujuan kunjungan"
                  disabled={purposeDisabled}
                />
              </section>
            </div>

            <p
              role="status"
              className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-2.5 text-ui-body lg:px-4 lg:py-3 lg:text-sm text-slate-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200"
            >
              <span
                aria-hidden="true"
                className="grid size-4 shrink-0 place-items-center rounded-full border border-current text-xs text-blue-600 dark:text-blue-400 max-lg:text-ui-body"
              >
                i
              </span>
              {hasActiveSession
                ? 'Pilih tujuan kunjungan lalu klik Kirim. Lakukan fingerprint saat keluar.'
                : 'Lakukan fingerprint masuk pada mesin akses pintu ruang server untuk mengisi tujuan kunjungan.'}
            </p>

            {syncError && (
              <LoadError
                title="Data kunjungan gagal dimuat"
                message={syncError}
                onRetry={() => setRevision((value) => value + 1)}
              />
            )}

            {error && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="submit"
                className={primary + ' w-full max-lg:h-[34px] max-lg:py-0 max-lg:text-ui-body lg:min-h-11 lg:w-auto cursor-pointer'}
                disabled={!canSubmit}
              >
                <LoadingButtonContent busy={saving} label="Mengirim tujuan kunjungan">
                  <SaveIcon className="size-[18px] shrink-0" />
                  <span>Kirim</span>
                </LoadingButtonContent>
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

export default ServerAccessMonitorPage;
