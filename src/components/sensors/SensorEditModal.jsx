/**
 * @file SensorEditModal.jsx
 * @description Modal Pop-up Form Pengaturan & Batas Aman Sensor
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 * 
 * PANDUAN PEMELIHARAAN (UNTUK DEVELOPER):
 * 1. Form ini digunakan untuk mengubah nama sensor, lokasi penempatan, rentang batas aman,
 *    dan pengaturan alarm audio/Telegram.
 * 2. Validasi input ditangani oleh fungsi `validateSensorForm` dari `src/utils/sensorValidation.js`.
 * 3. Jika backend Go nantinya menyediakan endpoint PUT/PATCH untuk menyimpan pengaturan sensor
 *    secara permanen ke database, cukup panggil API tersebut di dalam fungsi `onSave`.
 */

import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { sensorKind, validateSensorForm } from '../../utils/sensorValidation';

export const SensorEditModal = ({
  isOpen,
  onClose,
  sensor,
  onSave,
  sensors = [],
  getSensorSvgIcon,
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState(() => {
    const isTemp = sensorKind(sensor) === 'temperature';
    const isHum = sensorKind(sensor) === 'humidity';
    const isBoolean = !isTemp && !isHum;

    let normal = '0 – 26';
    let warning = '27 – 29';
    let critical = '≥ 30';

    if (isHum) {
      normal = '40 – 60';
      warning = '30 – 39 & 61 – 70';
      critical = '≤ 29 & ≥ 71';
    } else if (isBoolean) {
      const isDoor = (sensor.sensor_name || '').toLowerCase().includes('pintu');
      normal = isDoor ? 'Tertutup (0)' : 'Tidak Terdeteksi (0)';
      warning = 'Toleransi Pemicu';
      critical = isDoor ? 'Terbuka (1)' : 'Terdeteksi (1)';
    }

    return {
      sensor_name: sensor.sensor_name || '',
      sensor_code: sensor.sensor_code || '',
      location: sensor.location || 'Ruang Server 1',
      unit: sensor.unit || '',
      normalRange: sensor.normalRange ?? normal,
      warningRange: sensor.warningRange ?? warning,
      criticalRange: sensor.criticalRange ?? critical,
      toleranceSeconds: sensor.tolerance_seconds ?? 2,
      enableAudioAlarm: sensor.enable_audio_alarm ?? true,
      enableTelegram: sensor.enable_telegram ?? true,
      telemetryInterval: sensor.telemetry_interval ?? 5,
    };
  });

  // Tutup modal jika tombol ESC ditekan
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !sensor) return null;

  const nameLower = (sensor.sensor_name || '').toLowerCase();
  const isNumeric = sensorKind(sensor) !== 'boolean';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    const validationErrors = validateSensorForm(formData, sensor, sensors);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;
    setIsSaving(true);

    let updatedThresholdInfo = sensor.threshold_info || [];
    if (isNumeric) {
      const unit = sensor.unit || (nameLower.includes('suhu') ? '°C' : '%RH');
      updatedThresholdInfo = [
        { label: `Normal: ${formData.normalRange} ${unit}`, color: 'emerald' },
        { label: `Waspada: ${formData.warningRange} ${unit}`, color: 'amber' },
        { label: `Bahaya: ${formData.criticalRange} ${unit}`, color: 'rose' },
      ];
    }

    const updatedSensor = {
      ...sensor,
      sensor_name: formData.sensor_name.trim(),
      location: formData.location,
      threshold_info: updatedThresholdInfo,
      enable_audio_alarm: formData.enableAudioAlarm,
      enable_telegram: formData.enableTelegram,
      telemetry_interval: formData.telemetryInterval,
      tolerance_seconds: Number(formData.toleranceSeconds),
      normalRange: formData.normalRange.trim(),
      warningRange: formData.warningRange.trim(),
      criticalRange: formData.criticalRange.trim(),
    };

    try {
      await onSave(updatedSensor);
      onClose();
    } catch {
      setErrors({ submit: 'Perubahan belum berhasil disimpan. Silakan coba beberapa saat lagi.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              {getSensorSvgIcon ? getSensorSvgIcon(sensor.sensor_name) : null}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Ubah Pengaturan Sensor
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                Kode: {sensor.sensor_code} • {sensor.sensor_name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Tutup form"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Isi Formulir */}
        <form noValidate onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="p-6 space-y-4.5 overflow-y-auto flex-1 text-xs">
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Perubahan berlaku langsung di layar pemantauan ini.
            </p>

            {/* Kotak Peringatan Validasi Input */}
            {Object.keys(errors).length > 0 && (
              <div role="alert" className="rounded-lg border border-rose-300 bg-rose-50 p-3 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                <p className="font-semibold">Mohon periksa kembali isian berikut:</p>
                <ul className="list-disc pl-4 mt-1 space-y-0.5">
                  {Object.entries(errors).map(([field, message]) => (
                    <li key={field}>
                      {({
                        sensor_name: 'Nama sensor',
                        location: 'Lokasi',
                        normalRange: 'Batas Normal',
                        warningRange: 'Batas Waspada',
                        criticalRange: 'Batas Bahaya',
                        toleranceSeconds: 'Waktu toleransi',
                        submit: 'Penyimpanan',
                      })[field] || field}: {message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 1. Nama & Lokasi Sensor */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Informasi & Lokasi Pemasangan
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nama Sensor
                  </label>
                  <input
                    type="text"
                    value={formData.sensor_name}
                    onChange={(e) => setFormData({ ...formData, sensor_name: e.target.value })}
                    required
                    maxLength={100}
                    aria-invalid={Boolean(errors.sensor_name)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Contoh: Suhu Ruang Server 1"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Lokasi Penempatan
                  </label>
                  <select
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                  >
                    <option value="Server Room 1">Ruang Server 1 (Ruang Utama)</option>
                    <option value="Server Room 2">Ruang Server 2 (Ruang Cadangan)</option>
                    <option value="Server Room 3">Ruang Server 3 (Ruang Jaringan & NOC)</option>
                    <option value="Rack Server Utama">Rak Server Utama (A-01)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 2. Batas Nilai Aman (Threshold) */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Batas Nilai Aman & Peringatan
              </h4>

              {isNumeric ? (
                <div className="space-y-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
                        Batas Normal ({sensor.unit || '°C'})
                      </label>
                      <input
                        type="text"
                        value={formData.normalRange}
                        aria-invalid={Boolean(errors.normalRange)}
                        onChange={(e) => setFormData({ ...formData, normalRange: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-amber-600 dark:text-amber-400 mb-1">
                        Batas Waspada ({sensor.unit || '°C'})
                      </label>
                      <input
                        type="text"
                        value={formData.warningRange}
                        aria-invalid={Boolean(errors.warningRange)}
                        onChange={(e) => setFormData({ ...formData, warningRange: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-rose-600 dark:text-rose-400 mb-1">
                        Batas Bahaya ({sensor.unit || '°C'})
                      </label>
                      <input
                        type="text"
                        value={formData.criticalRange}
                        aria-invalid={Boolean(errors.criticalRange)}
                        onChange={(e) => setFormData({ ...formData, criticalRange: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Contoh format: 0–26, ≥30, atau ≤29 &amp; ≥71. Pastikan rentang angka tidak saling tumpang tindih.
                  </p>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                        Jeda Waktu Pemicu Alarm (Detik)
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Waktu tunggu sebelum alarm berbunyi (mencegah alarm bunyi saat getaran atau gerakan sesaat).
                      </span>
                    </div>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      required
                      step="1"
                      aria-invalid={Boolean(errors.toleranceSeconds)}
                      value={formData.toleranceSeconds}
                      onChange={(e) => setFormData({ ...formData, toleranceSeconds: e.target.value })}
                      className="w-20 px-2 py-1 text-xs text-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 3. Pilihan Alarm Audio & Pesan Telegram */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Pengaturan Peringatan & Suara
              </h4>
              <div className="space-y-2.5">
                <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                      Bunyikan Suara Alarm di Komputer
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Peringatan suara akan berbunyi otomatis di layar saat kondisi ruang server berada pada tingkat bahaya.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.enableAudioAlarm}
                    onChange={(e) => setFormData({ ...formData, enableAudioAlarm: e.target.checked })}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                      Kirim Pesan Otomatis ke Telegram
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Kirim pemberitahuan darurat ke grup Telegram petugas saat ada masalah.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.enableTelegram}
                    onChange={(e) => setFormData({ ...formData, enableTelegram: e.target.checked })}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Tombol Aksi Bawah */}
          <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSaving}
              className="text-xs cursor-pointer"
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSaving}
              className="text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              <span>Simpan Pengaturan</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
