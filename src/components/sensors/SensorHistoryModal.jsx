import { useEffect, useState } from 'react';
import { Button } from '../ui/Button';
import { sensorService } from '../../services/sensor/sensorService';
import { exportHistoryFile, readHistoryFile } from '../../utils/sensorHistoryFiles';
import { showSuccessToast } from '../../utils/toast';

const inputStyle = 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm';

export function SensorHistoryModal({ mode, sensors, onClose, onImported }) {
  const importing = mode === 'import';
  const [filters, setFilters] = useState({ sensor_id: '', start_date: '', end_date: '' });
  const [format, setFormat] = useState('csv');
  const [history, setHistory] = useState({ data: [], total: 0 });
  const [fileRows, setFileRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [offset, setOffset] = useState(0);
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(!importing);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const invalidDates = filters.start_date && filters.end_date && filters.start_date > filters.end_date;

  useEffect(() => {
    if (importing || invalidDates) return;
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true); setLoadError('');
      try {
        const result = await sensorService.listHistory({ ...filters, limit: 100, offset });
        if (active) setHistory(result);
      } catch (err) {
        if (active) { setLoadError(err.message); setHistory({ data: [], total: 0 }); }
      } finally { if (active) setLoading(false); }
    }, 200);
    return () => { active = false; clearTimeout(timer); };
  }, [filters, offset, revision, importing, invalidDates]);

  useEffect(() => {
    const escape = (event) => { if (event.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [busy, onClose]);

  const changeFilter = (key, value) => {
    setFilters((previous) => ({ ...previous, [key]: value }));
    setOffset(0); setError('');
    if (!importing) { setHistory({ data: [], total: 0 }); setLoading(true); }
  };
  const selectedRows = fileRows.filter((row) => {
    const at = Date.parse(row.recorded_at);
    return (!filters.sensor_id || row.sensor_id.toLowerCase() === filters.sensor_id.toLowerCase()) &&
      (!filters.start_date || at >= Date.parse(`${filters.start_date}T00:00:00+07:00`)) &&
      (!filters.end_date || at < Date.parse(`${filters.end_date}T00:00:00+07:00`) + 86400000);
  });
  const data = importing ? selectedRows.slice(offset, offset + 100) : history.data;
  const total = importing ? selectedRows.length : history.total;
  const names = Object.fromEntries(sensors.map((sensor) => [sensor.sensor_id, sensor.sensor_name]));
  const caption = `${names[filters.sensor_id] || 'Semua sensor'} | ${filters.start_date || 'Awal'} s.d. ${filters.end_date || 'Sekarang'} (WIB)`;

  const run = async (action) => {
    if (busy || invalidDates) return;
    setBusy(true); setError('');
    try { await action(); }
    catch (err) { setError(err.message || 'Proses gagal. Silakan coba lagi.'); }
    finally { setBusy(false); }
  };

  const readFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFileRows([]); setFileName(''); setOffset(0);
    // File validation is independent of the date filter.
    setBusy(true); setError('');
    readHistoryFile(file).then((rows) => { setFileRows(rows); setFileName(file.name); })
      .catch((err) => setError(err.message || 'File tidak dapat dibaca.'))
      .finally(() => setBusy(false));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="history-title">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col rounded-xl bg-white text-slate-900 shadow-xl dark:bg-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-200 p-5 dark:border-slate-700">
          <h2 id="history-title" className="text-lg font-bold">{importing ? 'Import' : 'Export'} Riwayat Sensor</h2>
          <Button variant="secondary" disabled={busy} onClick={onClose}>Tutup</Button>
        </div>
        <div className="space-y-4 overflow-y-auto p-5">
          <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-4">
            <label className="text-sm">Sensor<select className={inputStyle} value={filters.sensor_id} onChange={(e) => changeFilter('sensor_id', e.target.value)}><option value="">Semua sensor</option>{sensors.map((sensor) => <option key={sensor.sensor_id} value={sensor.sensor_id}>{sensor.sensor_name}</option>)}</select></label>
            <label className="text-sm">Tanggal awal (WIB)<input className={inputStyle} type="date" value={filters.start_date} onChange={(e) => changeFilter('start_date', e.target.value)} /></label>
            <label className="text-sm">Tanggal akhir (WIB)<input className={inputStyle} type="date" value={filters.end_date} onChange={(e) => changeFilter('end_date', e.target.value)} /></label>
            <label className="text-sm">{importing ? 'Format template' : 'Format export'}<select className={inputStyle} value={format} onChange={(e) => setFormat(e.target.value)}><option value="csv">CSV (.csv)</option><option value="xlsx">Excel (.xlsx)</option><option value="pdf">PDF (.pdf)</option></select></label>
          </fieldset>
          <p className="text-xs text-slate-500">Tanggal akhir mencakup satu hari penuh. Kosongkan tanggal untuk semua periode. {importing ? 'Filter menentukan baris file yang akan diimpor.' : 'Maksimal 10.000 baris per ekspor; persempit filter jika hasil terlalu besar.'}</p>
          {!importing && history.limited && <p className="text-xs text-amber-700 dark:text-amber-400">Server mengirim riwayat terbatas tanpa total keseluruhan. Pratinjau dan filter hanya mencakup rekaman yang dimuat, bukan seluruh riwayat.</p>}
          {importing && (
            <div className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-700">
              <p className="text-sm">Pilih CSV, Excel (.xlsx), atau PDF tabel SIGMA. Maksimal 10 MB dan 5.000 baris. Kolom wajib: <code>sensor_id, sensor_value, recorded_at</code>.</p>
              <p className="text-xs text-slate-500">Gunakan ID sensor dari template. Waktu harus ISO 8601 dengan zona waktu. PDF harus mengikuti template SIGMA; PDF scan tidak didukung. Template berisi satu contoh rekaman yang perlu diganti dengan data sebenarnya.</p>
              <div className="flex flex-wrap items-center gap-3">
                <input aria-label="File riwayat sensor" type="file" accept=".csv,.xlsx,.pdf" disabled={busy} onChange={readFile} className="max-w-full text-sm" />
                <Button variant="secondary" disabled={busy || !sensors.length || Boolean(invalidDates)} onClick={() => run(async () => {
                  const sensor = sensors.find((item) => item.sensor_id === filters.sensor_id) || sensors[0];
                  await exportHistoryFile([{ sensor_id: sensor.sensor_id, sensor_value: 0, recorded_at: new Date().toISOString() }], format, 'Template import - ganti contoh dengan data sebenarnya', 'template-riwayat-sensor');
                })}>Unduh template</Button>
              </div>
              {fileName && <p className="text-sm">{fileName}: {fileRows.length} baris terbaca, {selectedRows.length} sesuai filter.</p>}
            </div>
          )}
          {(invalidDates || error || loadError) && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-300">{invalidDates ? 'Tanggal awal tidak boleh melewati tanggal akhir.' : error || loadError}</p>}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p aria-live="polite" className="text-sm">{!importing && loading ? 'Memuat riwayat…' : `${total} rekaman sesuai filter`}</p>
            {!importing && <Button variant="secondary" disabled={busy || Boolean(invalidDates)} isLoading={loading && !invalidDates} onClick={() => { setLoading(true); setRevision((v) => v + 1); }}>Refresh Riwayat</Button>}
          </div>
          <div className="max-h-72 overflow-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full text-left text-xs"><thead className="sticky top-0 bg-slate-100 dark:bg-slate-800"><tr><th className="p-3">Sensor</th><th className="p-3">Nilai</th><th className="p-3">Waktu (WIB)</th></tr></thead><tbody>
              {!invalidDates && data.map((row, index) => <tr key={row.id || index} className="border-t border-slate-200 dark:border-slate-700"><td className="p-3">{row.sensor?.sensor_name || names[row.sensor_id] || 'Sensor tidak dikenal'}<span className="block text-[10px] text-slate-500">{row.sensor_id}</span></td><td className="p-3">{row.sensor_value} {row.sensor?.unit || ''}</td><td className="whitespace-nowrap p-3">{new Date(row.recorded_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })}</td></tr>)}
              {!data.length && !loading && <tr><td colSpan={3} className="p-6 text-center text-slate-500">{importing && !fileRows.length ? 'Pilih file untuk melihat pratinjau.' : 'Tidak ada data sesuai filter.'}</td></tr>}
            </tbody></table>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs"><span>{total ? `${offset + 1}–${Math.min(offset + 100, total)} dari ${total}` : '0 rekaman'}</span><div className="flex gap-2"><Button variant="secondary" disabled={busy || loading || offset === 0 || Boolean(invalidDates)} onClick={() => setOffset((v) => Math.max(0, v - 100))}>Sebelumnya</Button><Button variant="secondary" disabled={busy || loading || offset + 100 >= total || Boolean(invalidDates)} onClick={() => setOffset((v) => v + 100)}>Berikutnya</Button></div></div>
        </div>
        <div className="flex justify-end border-t border-slate-200 p-5 dark:border-slate-700">
          <Button isLoading={busy} disabled={Boolean(invalidDates) || (!importing && (loading || Boolean(loadError))) || total === 0} onClick={() => run(async () => {
            if (importing) {
              const result = await sensorService.importHistory(selectedRows);
              setFileRows([]); setFileName(''); setOffset(0);
              showSuccessToast(`${result.inserted} rekaman disimpan; ${result.skipped} duplikat dilewati.`, 'Import Berhasil');
              await onImported();
            } else {
              const result = await sensorService.listHistory(filters, true);
              await exportHistoryFile(result.data, format, caption);
              showSuccessToast(`${result.data.length} rekaman diekspor sebagai ${format.toUpperCase()}.`, 'Export Berhasil');
            }
          })}>{importing ? `Import ${selectedRows.length} rekaman` : 'Unduh hasil export'}</Button>
        </div>
      </div>
    </div>
  );
}
