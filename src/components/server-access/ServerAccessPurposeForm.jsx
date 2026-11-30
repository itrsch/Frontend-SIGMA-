import { useState } from 'react';
import { LoadingButtonContent } from '../ui/LoadingButtonContent';
import { SaveIcon } from '../ui/SaveIcon';
import { CustomSelect } from '../ui/CustomSelect';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import { serverAccessService } from '../../services/serverAccessService';
import { showSuccessToast } from '../../utils/toast';
import { AccessIcon } from './AccessIcon';
import { panel, primary } from './serverAccessStyles';

function accessDate(value, options) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', { ...options, timeZone: 'Asia/Jakarta' }).format(date);
}

export function ServerAccessPurposeForm({ onSubmitted }) {
  const [access, setAccess] = useState(null);
  const [options, setOptions] = useState([]);
  const [draft, setDraft] = useState(null);
  const purpose = draft && draft.id === access?.id ? draft.value : access?.purpose || '';
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [accessError, setAccessError] = useState('');
  const [optionsError, setOptionsError] = useState('');
  useAutoRefresh(async (signal) => {
    try {
      const choices = await serverAccessService.options(signal);
      if (signal.aborted) return;
      setOptions((choices.data?.purposes ?? []).map((value) => ({ value, label: value })));
      setOptionsError('');
    } catch (err) {
      if (!signal.aborted) setOptionsError(err.message);
    }
  }, 10_000, options.length === 0);

  useAutoRefresh(async (signal) => {
    try {
      const response = await serverAccessService.active(signal);
      if (signal.aborted) return;
      const nextAccess = response.data ?? null;
      setAccess(nextAccess);
      setDraft((current) => current?.id === nextAccess?.id ? current : null);
      setAccessError('');
    } catch (err) {
      if (!signal.aborted) setAccessError(err.message);
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, 1_000, !saving);

  const canSubmit = Boolean(access?.id && purpose && purpose !== access.purpose && !accessError && !loading && !saving);
  async function submit(event) {
    event.preventDefault();
    if (!canSubmit) return;
    setSaving(true);
    setError('');
    try {
      const response = await serverAccessService.submitPurpose(access.id, purpose);
      setAccess(response.data ?? { ...access, purpose });
      setDraft(null);
      showSuccessToast('Tujuan kunjungan berhasil disimpan.');
      onSubmitted();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const fields = [
    ['Nama Pengguna', access?.name], ['Role', access?.role], ['NIK', access?.nik],
    ['Tanggal Akses', accessDate(access?.entry_time, { dateStyle: 'long' })],
    ['Jam Masuk', accessDate(access?.entry_time, { hour: '2-digit', minute: '2-digit' })],
  ];

  return <form onSubmit={submit} className="mt-3 space-y-3 lg:mt-5 lg:space-y-5" aria-busy={loading || saving}>
    <div className="grid min-w-0 items-start gap-3 lg:grid-cols-2 lg:gap-5">
      <section className={panel + ' min-w-0 p-3 lg:p-5'}>
        <div className="rounded-2xl border border-slate-100 p-3 dark:border-slate-800 lg:contents">
          <h2 className="mb-2.5 flex items-center lg:mb-4 gap-2 text-base font-semibold max-lg:text-ui-subtitle"><span className="rounded-lg bg-blue-50 p-1.5 lg:p-2 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300"><AccessIcon name="card" className="size-3.5 lg:size-4" /></span>Data Akses</h2>
          <dl className="space-y-2 lg:space-y-3">{fields.map(([label, value]) => <div key={label}>
            <dt className="mb-1 text-ui-body font-medium lg:text-sm">{label}</dt>
            <dd className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-ui-body lg:gap-3 lg:px-3 lg:py-2 lg:text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"><span className="min-w-0 wrap-anywhere">{value || '-'}</span><AccessIcon name="lock" className="size-3.5 lg:size-4 shrink-0 text-slate-400" /></dd>
          </div>)}</dl>
        </div>
      </section>
      <section className={panel + ' min-w-0 p-4 lg:p-5'} aria-labelledby="visit-purpose-title">
        <h2 className="mb-2.5 flex items-center lg:mb-4 gap-2 text-base font-semibold max-lg:text-ui-subtitle"><span className="rounded-lg bg-blue-50 p-1.5 lg:p-2 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300"><AccessIcon name="target" className="size-3.5 lg:size-4" /></span>Tujuan Kunjungan</h2>
        <div id="visit-purpose-title" className="mb-1 text-ui-body font-medium lg:text-sm">Tujuan Kunjungan <span className="text-red-600">*</span></div>
        <CustomSelect value={purpose} onChange={(value) => setDraft({ id: access.id, value })} options={options} placeholder="Pilih tujuan kunjungan"
          size="md" menuWidth="w-full" searchable searchPlaceholder="Cari tujuan kunjungan" disabled={!access || options.length === 0 || saving} />
      </section>
    </div>
    <p className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-2.5 text-ui-body lg:px-4 lg:py-3 lg:text-sm text-slate-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
      <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center rounded-full border border-current text-xs text-blue-600 dark:text-blue-400 max-lg:text-ui-body">i</span>
      Data identitas pengguna dan waktu akses diisi otomatis oleh sistem. Anda hanya perlu memasukkan tujuan kunjungan.
    </p>
    {/* Sesi aktif dari server menentukan kapan keterangan maintenance ditampilkan. */}
    {access?.id && !accessError && (
      <p className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-2.5 text-ui-body lg:px-4 lg:py-3 lg:text-sm text-violet-900 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-200">
        Sensor getaran dan gerakan otomatis masuk mode Maintenance selama ada sesi akses aktif.
        Sistem menutup setiap sesi secara otomatis setelah 8 jam sejak waktu masuk.
      </p>
    )}
    {(error || accessError || optionsError) && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error || accessError || optionsError}</p>}
    <div className="flex flex-wrap justify-end gap-2">
      <button type="submit" className={primary + ' w-full max-lg:h-[34px] max-lg:py-0 max-lg:text-ui-body lg:min-h-11 lg:w-auto'} disabled={!canSubmit}>
        <LoadingButtonContent busy={saving} label="Mengirim tujuan kunjungan">
          <SaveIcon className="size-[18px] shrink-0" />
          <span>Kirim</span>
        </LoadingButtonContent>
      </button>
    </div>
  </form>;
}
