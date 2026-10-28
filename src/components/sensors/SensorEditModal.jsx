/**
 * @file SensorEditModal.jsx
 * @description Modal Pop-up Form Pengaturan Threshold Sensor
 * Sistem Monitoring Ruang Server RS Citra Husada Jember.
 * 
 * Standar Profesional Best-Practice:
 * 1. Decoupled Prefix: Simbol operator (≤, ≥) terkunci sebagai badge visual permanen (tidak bisa dihapus).
 * 2. Strict Numeric Inputs: Input bertipe number dengan min/max batasan wajar domain sensor IoT.
 * 3. Logical Cross-Field Validation: Memastikan urutan matematis (Kritis Bawah < Peringatan Bawah < Normal < Peringatan Atas < Kritis Atas).
 * 4. Defensive UX: Pengecekan input kosong, highlight border merah, inline error message, dan lock tombol Simpan jika invalid.
 * 5. Layout Sesuai 5 Gambar Figma:
 *    - Gambar 1: Kelembapan (5 kartu threshold dengan operator ≤ dan ≥ permanen)
 *    - Gambar 2: Deteksi Asap (2 kartu statis: Tidak terdeteksi & Terdeteksi)
 *    - Gambar 3: Pintu Ruang Server (2 kartu: Normal Tertutup, Peringatan input ≥ [angka] Menit)
 *    - Gambar 4: Getaran Ruang Server (2 kartu: Normal Tidak terdeteksi, Kritis input ≥ [angka] Detik)
 *    - Gambar 5: Kebocoran Air (2 kartu statis: Kondisi aman -> Tidak terdeteksi, Kebocoran terdeteksi -> Terdeteksi)
 */

import { useState, useEffect, useMemo } from 'react';
import { showErrorToast } from '../../utils/toast';

// Ikon Sensor Besar Sesuai Jenis Sensor (Presisi Sesuai Gambar 1 - 5)
const getSensorIconLarge = (name = '', code = '') => {
  const n = (name || '').toLowerCase();
  const c = (code || '').toUpperCase();

  if (n.includes('suhu') || n.includes('temp') || c.includes('SHU')) {
    return (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.8 5.5v7.5a4.5 4.5 0 1 1-5.6 0V5.5a2.8 2.8 0 0 1 5.6 0Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5v6" strokeWidth="1.8" />
        <circle cx="12" cy="16.5" r="2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (n.includes('kelembapan') || n.includes('kelembab') || n.includes('hum') || c.includes('HUM')) {
    return (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" clipRule="evenodd" d="M12 2.5c.35 0 .68.18.88.48 2.2 3.32 5.72 9.07 5.72 11.76a6.6 6.6 0 0 1-13.2 0c0-2.69 3.52-8.44 5.72-11.76.2-.3.53-.48.88-.48zm-3.39 8.85l6.78 6.78a4.8 4.8 0 0 1-6.78-6.78z" />
      </svg>
    );
  }
  if (n.includes('asap') || n.includes('smoke') || c.includes('SMK')) {
    return (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 8a5 5 0 0110 0H7z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 8.5h13" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 12c0 1.2.6 1.8.6 3M12 12c0 1.2.6 1.8.6 3M15.5 12c0 1.2.6 1.8.6 3" />
      </svg>
    );
  }
  if (n.includes('pintu') || n.includes('door') || c.includes('DOOR')) {
    return (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 3h8a2 2 0 012 2v14a2 2 0 01-2 2H8a2 2 0 01-2-2V5a2 2 0 012-2z" />
        <circle cx="14.8" cy="12" r="1.3" fill="currentColor" />
      </svg>
    );
  }
  if (n.includes('getaran') || n.includes('getar') || n.includes('vib') || c.includes('VBR')) {
    return (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M9 6v12M15 6v12M6 8.5v7M18 8.5v7M3 10.5v3M21 10.5v3" />
      </svg>
    );
  }
  if (n.includes('kebocoran') || n.includes('bocor') || n.includes('water') || n.includes('leak') || c.includes('LEAK')) {
    return (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.5c-2.5 3.5-6 8-6 11.5a6 6 0 0 0 12 0c0-3.5-3.5-8-6-11.5z" />
      </svg>
    );
  }
  if (n.includes('gerak') || n.includes('mov') || c.includes('MOV')) {
    return (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    );
  }
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
    </svg>
  );
};

// Helper ekstraksi angka aman dari string
const extractNum = (str, fallback = '') => {
  if (str === undefined || str === null || str === '') return fallback;
  const match = String(str).match(/\d+(\.\d+)?/);
  return match ? match[0] : fallback;
};

export const SensorEditModal = ({
  isOpen,
  onClose,
  sensor,
  onSave,
}) => {
  const [isSaving, setIsSaving] = useState(false);

  // Klasifikasi jenis sensor
  const nameLower = (sensor?.sensor_name || '').toLowerCase();
  const codeUpper = (sensor?.sensor_code || '').toUpperCase();

  const isHum = nameLower.includes('kelembapan') || nameLower.includes('kelembab') || nameLower.includes('hum') || codeUpper.includes('HUM');
  const isSmoke = nameLower.includes('asap') || nameLower.includes('smoke') || codeUpper.includes('SMK');
  const isDoor = nameLower.includes('pintu') || nameLower.includes('door') || codeUpper.includes('DOOR');
  const isVib = nameLower.includes('getaran') || nameLower.includes('getar') || nameLower.includes('vib') || codeUpper.includes('VBR');
  const isLeak = nameLower.includes('kebocoran') || nameLower.includes('bocor') || nameLower.includes('water') || nameLower.includes('leak') || codeUpper.includes('LEAK');
  const isMotion = nameLower.includes('gerak') || nameLower.includes('mov') || codeUpper.includes('MOV');
  const isTemp = !isHum && !isSmoke && !isDoor && !isVib && !isLeak && !isMotion;

  // Sensor biner tetap (tanpa form input / tombol simpan bawah)
  const isStaticBinary = isSmoke || isLeak || isMotion;

  // 1. State Kelembapan (5 Angka Murni)
  const [humCritLow, setHumCritLow] = useState('29');
  const [humWarnLow, setHumWarnLow] = useState('30');
  const [humNormal, setHumNormal] = useState('40');
  const [humWarnHigh, setHumWarnHigh] = useState('61');
  const [humCritHigh, setHumCritHigh] = useState('71');

  // 2. State Pintu (Angka Menit)
  const [doorWarnVal, setDoorWarnVal] = useState('5');

  // 3. State Getaran (Angka Detik)
  const [vibCritVal, setVibCritVal] = useState('5');

  // 4. State Suhu (Angka Murni Derajat Celcius)
  const [tempNormalMin, setTempNormalMin] = useState('18');
  const [tempNormalMax, setTempNormalMax] = useState('27');
  const [tempWarnVal, setTempWarnVal] = useState('28');
  const [tempCritVal, setTempCritVal] = useState('30');

  // Inisialisasi data sensor ke form
  useEffect(() => {
    if (!sensor) return;

    if (isHum) {
      setHumCritLow(extractNum(sensor.humCritLow, '29'));
      setHumWarnLow(extractNum(sensor.humWarnLow, '30'));
      setHumNormal(extractNum(sensor.humNormal, '40'));
      setHumWarnHigh(extractNum(sensor.humWarnHigh, '61'));
      setHumCritHigh(extractNum(sensor.humCritHigh, '71'));
    } else if (isDoor) {
      setDoorWarnVal(extractNum(sensor.doorWarningVal || sensor.warningRange, '5'));
    } else if (isVib) {
      setVibCritVal(extractNum(sensor.vibCriticalVal || sensor.criticalRange, '5'));
    } else if (isTemp) {
      if (sensor.normalRange && String(sensor.normalRange).includes('-')) {
        const parts = String(sensor.normalRange).split('-');
        setTempNormalMin(extractNum(parts[0], '18'));
        setTempNormalMax(extractNum(parts[1], '27'));
      } else {
        setTempNormalMin(extractNum(sensor.tempNormalMin, '18'));
        setTempNormalMax(extractNum(sensor.tempNormalMax, '27'));
      }
      setTempWarnVal(extractNum(sensor.tempWarnVal || sensor.warningRange, '28'));
      setTempCritVal(extractNum(sensor.tempCritVal || sensor.criticalRange, '30'));
    }
  }, [sensor, isHum, isDoor, isVib, isTemp]);

  // Tutup modal jika tombol ESC ditekan
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Status online/offline sensor
  const isOnline = useMemo(() => {
    const st = (sensor?.status || sensor?.display_status || '').toUpperCase();
    return st === 'ONLINE' || st === 'NORMAL' || st === 'WARNING' || st === 'CRITICAL';
  }, [sensor]);

  const sensorCode = useMemo(() => {
    if (!sensor) return 'SHU-01';
    if (sensor.sensor_code && sensor.sensor_code !== '-') return sensor.sensor_code;
    if (nameLower.includes('suhu') && nameLower.includes('ruang')) return 'SHU-01';
    if (nameLower.includes('suhu') && nameLower.includes('rak')) return 'SHU-02';
    if (nameLower.includes('kelembapan') && nameLower.includes('ruang')) return 'HUM-01';
    if (nameLower.includes('kelembapan') && nameLower.includes('rak')) return 'HUM-02';
    if (nameLower.includes('asap')) return 'SMK-01';
    if (nameLower.includes('pintu')) return 'DOOR-01';
    if (nameLower.includes('getaran')) return 'VBR-01';
    if (nameLower.includes('bocor') || nameLower.includes('air')) return 'LEAK-01';
    if (nameLower.includes('gerak')) return 'MOV-01';
    return sensor.sensor_id || 'SHU-01';
  }, [sensor, nameLower]);

  // =========================================================================
  // LOGIKA VALIDASI REAL-TIME (STANDAR PROFESIONAL BEST-PRACTICE)
  // =========================================================================
  const validationError = useMemo(() => {
    if (isStaticBinary) return null;

    if (isHum) {
      if (!humCritLow || !humWarnLow || !humNormal || !humWarnHigh || !humCritHigh) {
        return 'Semua kolom batas threshold kelembapan wajib diisi angka.';
      }
      const cL = Number(humCritLow);
      const wL = Number(humWarnLow);
      const n = Number(humNormal);
      const wH = Number(humWarnHigh);
      const cH = Number(humCritHigh);

      if ([cL, wL, n, wH, cH].some((val) => isNaN(val) || val < 0 || val > 100)) {
        return 'Nilai kelembapan harus berupa angka antara 0% sampai 100%.';
      }
      if (cL >= wL) {
        return `Batas kritis bawah (${cL}%) harus lebih kecil dari batas peringatan bawah (${wL}%).`;
      }
      if (wL >= n) {
        return `Batas peringatan bawah (${wL}%) harus lebih kecil dari nilai normal (${n}%).`;
      }
      if (n >= wH) {
        return `Nilai normal (${n}%) harus lebih kecil dari batas peringatan atas (${wH}%).`;
      }
      if (wH >= cH) {
        return `Batas peringatan atas (${wH}%) harus lebih kecil dari batas kritis atas (${cH}%).`;
      }
      return null;
    }

    if (isDoor) {
      if (!doorWarnVal) {
        return 'Batas waktu peringatan pintu terbuka wajib diisi angka.';
      }
      const val = Number(doorWarnVal);
      if (isNaN(val) || val < 1 || val > 120) {
        return 'Batas waktu peringatan pintu harus antara 1 sampai 120 menit.';
      }
      return null;
    }

    if (isVib) {
      if (!vibCritVal) {
        return 'Batas durasi getaran kritis wajib diisi angka.';
      }
      const val = Number(vibCritVal);
      if (isNaN(val) || val < 1 || val > 60) {
        return 'Batas durasi getaran kritis harus antara 1 sampai 60 detik.';
      }
      return null;
    }

    if (isTemp) {
      if (!tempNormalMin || !tempNormalMax || !tempWarnVal || !tempCritVal) {
        return 'Semua kolom batas suhu wajib diisi angka.';
      }
      const nMin = Number(tempNormalMin);
      const nMax = Number(tempNormalMax);
      const w = Number(tempWarnVal);
      const c = Number(tempCritVal);

      if ([nMin, nMax, w, c].some((val) => isNaN(val) || val < 0 || val > 60)) {
        return 'Nilai suhu ruang server harus berada di rentang wajar (0°C – 60°C).';
      }
      if (nMin >= nMax) {
        return `Suhu normal minimum (${nMin}°C) harus lebih rendah dari normal maksimum (${nMax}°C).`;
      }
      if (nMax > w) {
        return `Suhu normal (${nMax}°C) tidak boleh melebihi suhu batas peringatan (${w}°C).`;
      }
      if (w >= c) {
        return `Suhu peringatan (${w}°C) harus lebih rendah dari suhu kritis (${c}°C).`;
      }
      return null;
    }

    return null;
  }, [
    isStaticBinary,
    isHum,
    humCritLow,
    humWarnLow,
    humNormal,
    humWarnHigh,
    humCritHigh,
    isDoor,
    doorWarnVal,
    isVib,
    vibCritVal,
    isTemp,
    tempNormalMin,
    tempNormalMax,
    tempWarnVal,
    tempCritVal,
  ]);

  if (!isOpen || !sensor) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving || isStaticBinary || validationError) return;
    setIsSaving(true);

    try {
      let updatedSensor = { ...sensor };

      if (isHum) {
        updatedSensor = {
          ...sensor,
          humCritLow: `≤ ${humCritLow.trim()}`,
          humWarnLow: `≥ ${humWarnLow.trim()}`,
          humNormal: `≥ ${humNormal.trim()}`,
          humWarnHigh: `≥ ${humWarnHigh.trim()}`,
          humCritHigh: `≥ ${humCritHigh.trim()}`,
          normalRange: `≥ ${humNormal.trim()}`,
          warningRange: `≥ ${humWarnLow.trim()} & ≥ ${humWarnHigh.trim()}`,
          criticalRange: `≤ ${humCritLow.trim()} & ≥ ${humCritHigh.trim()}`,
          threshold_info: [
            { label: `Normal: ≥ ${humNormal.trim()} %`, color: 'emerald' },
            { label: `Peringatan: ≥ ${humWarnLow.trim()} % & ≥ ${humWarnHigh.trim()} %`, color: 'amber' },
            { label: `Kritis: ≤ ${humCritLow.trim()} & ≥ ${humCritHigh.trim()} %`, color: 'rose' },
          ],
        };
      } else if (isDoor) {
        updatedSensor = {
          ...sensor,
          doorWarningVal: `≥${doorWarnVal.trim()}`,
          normalRange: 'Tertutup (0)',
          warningRange: `≥ ${doorWarnVal.trim()} Menit`,
          threshold_info: [
            { label: 'Normal: Tertutup (0)', color: 'emerald' },
            { label: `Peringatan: Terbuka ≥ ${doorWarnVal.trim()} mnt`, color: 'amber' },
          ],
        };
      } else if (isVib) {
        updatedSensor = {
          ...sensor,
          vibCriticalVal: `≥${vibCritVal.trim()}`,
          normalRange: 'Tidak Terdeteksi',
          criticalRange: `≥ ${vibCritVal.trim()} Detik`,
          threshold_info: [
            { label: 'Normal: Tidak Terdeteksi', color: 'emerald' },
            { label: `Kritis: Terdeteksi ≥ ${vibCritVal.trim()} dtk`, color: 'rose' },
          ],
        };
      } else if (isTemp) {
        updatedSensor = {
          ...sensor,
          tempNormalMin: tempNormalMin.trim(),
          tempNormalMax: tempNormalMax.trim(),
          tempWarnVal: tempWarnVal.trim(),
          tempCritVal: tempCritVal.trim(),
          normalRange: `${tempNormalMin.trim()} - ${tempNormalMax.trim()}`,
          warningRange: `≥ ${tempWarnVal.trim()}`,
          criticalRange: `≥ ${tempCritVal.trim()}`,
          threshold_info: [
            { label: `Normal: ${tempNormalMin.trim()} - ${tempNormalMax.trim()} °C`, color: 'emerald' },
            { label: `Peringatan: ≥ ${tempWarnVal.trim()} °C`, color: 'amber' },
            { label: `Kritis: ≥ ${tempCritVal.trim()} °C`, color: 'rose' },
          ],
        };
      }

      if (onSave) {
        await onSave(updatedSensor);
      }
      onClose();
    } catch (err) {
      console.error('Gagal menyimpan threshold:', err);
      showErrorToast(
        err.message || 'Gagal menyimpan perubahan threshold ke server.',
        'Operasi Terkendala'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
      aria-labelledby="threshold-modal-title"
    >
      <div
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl p-5 sm:p-7 flex flex-col space-y-4 sm:space-y-4.5 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ========================================================= */}
        {/* 1. Header: Judul "Pengaturan Threshold" & Tombol Close (X) */}
        {/* ========================================================= */}
        <div className="flex items-center justify-between">
          <h2
            id="threshold-modal-title"
            className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight"
          >
            Pengaturan Threshold
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 -mr-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            title="Tutup"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* ========================================================= */}
        {/* 2. Kartu Rincian Sensor (Ikon, Nama, Kode, Pill Status)   */}
        {/* ========================================================= */}
        <div className="p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            {/* Ikon Rounded Kotak Biru */}
            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              {getSensorIconLarge(sensor.sensor_name, sensorCode)}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {sensor.sensor_name || 'Sensor Monitoring'}
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                {sensorCode}
              </span>
            </div>
          </div>

          {/* Badge Status Online / Offline */}
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${
              isOnline
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/50'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </div>

        {/* ========================================================= */}
        {/* 3. Kartu Threshold Sesuai Jenis Sensor                    */}
        {/* ========================================================= */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* ------------------------------------------------------- */}
          {/* KASUS 1: KELEMBABAN (5 Kartu Presisi Sesuai Gambar 1)   */}
          {/* ------------------------------------------------------- */}
          {isHum && (
            <>
              {/* 1. Kritis - Batas bawah kritis */}
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Kritis
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Batas bawah kritis
                    </span>
                  </div>
                </div>
                <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-rose-500 shrink-0">
                  <span className="pl-3 pr-1 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 select-none">
                    ≤
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={humCritLow}
                    onChange={(e) => setHumCritLow(e.target.value)}
                    required
                    className="w-12 sm:w-14 px-1 py-1.5 text-xs sm:text-sm font-bold text-center text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="29"
                  />
                  <span className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 select-none">
                    %
                  </span>
                </div>
              </div>

              {/* 2. Peringatan - Batas bawah peringatan */}
              <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Peringatan
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Batas bawah peringatan
                    </span>
                  </div>
                </div>
                <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-amber-500 shrink-0">
                  <span className="pl-3 pr-1 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 select-none">
                    ≥
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={humWarnLow}
                    onChange={(e) => setHumWarnLow(e.target.value)}
                    required
                    className="w-12 sm:w-14 px-1 py-1.5 text-xs sm:text-sm font-bold text-center text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="30"
                  />
                  <span className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 select-none">
                    %
                  </span>
                </div>
              </div>

              {/* 3. Nilai Normal - Rentang kondisi normal */}
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Nilai Normal
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Rentang kondisi normal
                    </span>
                  </div>
                </div>
                <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-emerald-500 shrink-0">
                  <span className="pl-3 pr-1 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 select-none">
                    ≥
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={humNormal}
                    onChange={(e) => setHumNormal(e.target.value)}
                    required
                    className="w-12 sm:w-14 px-1 py-1.5 text-xs sm:text-sm font-bold text-center text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="40"
                  />
                  <span className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 select-none">
                    %
                  </span>
                </div>
              </div>

              {/* 4. Peringatan - Batas atas peringatan */}
              <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Peringatan
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Batas atas peringatan
                    </span>
                  </div>
                </div>
                <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-amber-500 shrink-0">
                  <span className="pl-3 pr-1 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 select-none">
                    ≥
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={humWarnHigh}
                    onChange={(e) => setHumWarnHigh(e.target.value)}
                    required
                    className="w-12 sm:w-14 px-1 py-1.5 text-xs sm:text-sm font-bold text-center text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="61"
                  />
                  <span className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 select-none">
                    %
                  </span>
                </div>
              </div>

              {/* 5. Kritis - Batas atas kritis */}
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Kritis
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Batas atas kritis
                    </span>
                  </div>
                </div>
                <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-rose-500 shrink-0">
                  <span className="pl-3 pr-1 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 select-none">
                    ≥
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={humCritHigh}
                    onChange={(e) => setHumCritHigh(e.target.value)}
                    required
                    className="w-12 sm:w-14 px-1 py-1.5 text-xs sm:text-sm font-bold text-center text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="71"
                  />
                  <span className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 select-none">
                    %
                  </span>
                </div>
              </div>
            </>
          )}

          {/* ------------------------------------------------------- */}
          {/* KASUS 2: DETEKSI ASAP (2 Kartu Presisi Sesuai Gambar 2) */}
          {/* ------------------------------------------------------- */}
          {isSmoke && (
            <>
              {/* Nilai Normal */}
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Nilai Normal
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Rentang kondisi normal
                    </span>
                  </div>
                </div>
                <div className="px-4.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 shadow-2xs shrink-0 select-none">
                  Tidak terdeteksi
                </div>
              </div>

              {/* Kritis */}
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Kritis
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Batas kritis
                    </span>
                  </div>
                </div>
                <div className="px-4.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 shadow-2xs shrink-0 select-none">
                  Terdeteksi
                </div>
              </div>
            </>
          )}

          {/* ------------------------------------------------------- */}
          {/* KASUS 3: PINTU RUANG SERVER (2 Kartu Presisi Gambar 3)  */}
          {/* ------------------------------------------------------- */}
          {isDoor && (
            <>
              {/* Nilai Normal */}
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Nilai Normal
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Rentang kondisi normal
                    </span>
                  </div>
                </div>
                <div className="px-5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 shadow-2xs shrink-0 select-none">
                  Tertutup
                </div>
              </div>

              {/* Peringatan - Input Batas Menit */}
              <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Peringatan
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Batas peringatan
                    </span>
                  </div>
                </div>
                <div className="flex items-center rounded-xl border border-amber-300/80 dark:border-amber-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-amber-500 shrink-0">
                  <span className="pl-3 pr-1 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 select-none">
                    ≥
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={doorWarnVal}
                    onChange={(e) => setDoorWarnVal(e.target.value)}
                    required
                    className="w-12 sm:w-14 px-1 py-1.5 text-xs sm:text-sm font-bold text-center text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="5"
                  />
                  <span className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 select-none">
                    Menit
                  </span>
                </div>
              </div>
            </>
          )}

          {/* ------------------------------------------------------- */}
          {/* KASUS 4: GETARAN RUANG SERVER (2 Kartu Presisi Gambar 4)*/}
          {/* ------------------------------------------------------- */}
          {isVib && (
            <>
              {/* Nilai Normal */}
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Nilai Normal
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Rentang kondisi normal
                    </span>
                  </div>
                </div>
                <div className="px-4.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 shadow-2xs shrink-0 select-none">
                  Tidak terdeteksi
                </div>
              </div>

              {/* Kritis - Input Batas Detik (Warna Merah) */}
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Kritis
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Batas kritis
                    </span>
                  </div>
                </div>
                <div className="flex items-center rounded-xl border border-rose-300/80 dark:border-rose-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-rose-500 shrink-0">
                  <span className="pl-3 pr-1 text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400 select-none">
                    ≥
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={vibCritVal}
                    onChange={(e) => setVibCritVal(e.target.value)}
                    required
                    className="w-12 sm:w-14 px-1 py-1.5 text-xs sm:text-sm font-bold text-center text-rose-600 dark:text-rose-400 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="5"
                  />
                  <span className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 select-none">
                    Detik
                  </span>
                </div>
              </div>
            </>
          )}

          {/* ------------------------------------------------------- */}
          {/* KASUS 5: KEBOCORAN AIR (2 Kartu Presisi Gambar 5)       */}
          {/* ------------------------------------------------------- */}
          {isLeak && (
            <>
              {/* Nilai Normal (Kondisi aman) */}
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Nilai Normal
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Kondisi aman
                    </span>
                  </div>
                </div>
                <div className="px-4.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 shadow-2xs shrink-0 select-none">
                  Tidak terdeteksi
                </div>
              </div>

              {/* Kritis (Kebocoran terdeteksi) */}
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Kritis
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Kebocoran terdeteksi
                    </span>
                  </div>
                </div>
                <div className="px-4.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 shadow-2xs shrink-0 select-none">
                  Terdeteksi
                </div>
              </div>
            </>
          )}

          {/* ------------------------------------------------------- */}
          {/* KASUS 6: GERAKAN (MOV-01)                              */}
          {/* ------------------------------------------------------- */}
          {isMotion && (
            <>
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Nilai Normal
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Rentang kondisi normal
                    </span>
                  </div>
                </div>
                <div className="px-4.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 shadow-2xs shrink-0 select-none">
                  Tidak terdeteksi
                </div>
              </div>
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Kritis
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Batas kritis
                    </span>
                  </div>
                </div>
                <div className="px-4.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 shadow-2xs shrink-0 select-none">
                  Terdeteksi
                </div>
              </div>
            </>
          )}

          {/* ------------------------------------------------------- */}
          {/* KASUS 7: SUHU (SHU-01, SHU-02 - 3 Kartu Standar)        */}
          {/* ------------------------------------------------------- */}
          {isTemp && (
            <>
              {/* Normal */}
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Nilai Normal
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Rentang kondisi normal
                    </span>
                  </div>
                </div>
                <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-emerald-500 shrink-0">
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={tempNormalMin}
                    onChange={(e) => setTempNormalMin(e.target.value)}
                    required
                    className="w-10 sm:w-11 px-1 py-1.5 text-xs sm:text-sm font-bold text-center text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="18"
                  />
                  <span className="text-xs font-bold text-slate-400 select-none">–</span>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={tempNormalMax}
                    onChange={(e) => setTempNormalMax(e.target.value)}
                    required
                    className="w-10 sm:w-11 px-1 py-1.5 text-xs sm:text-sm font-bold text-center text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="27"
                  />
                  <span className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 select-none">
                    °C
                  </span>
                </div>
              </div>

              {/* Peringatan */}
              <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Peringatan
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Batas peringatan
                    </span>
                  </div>
                </div>
                <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-amber-500 shrink-0">
                  <span className="pl-3 pr-1 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 select-none">
                    ≥
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={tempWarnVal}
                    onChange={(e) => setTempWarnVal(e.target.value)}
                    required
                    className="w-12 sm:w-14 px-1 py-1.5 text-xs sm:text-sm font-bold text-center text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="28"
                  />
                  <span className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 select-none">
                    °C
                  </span>
                </div>
              </div>

              {/* Kritis */}
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 p-4 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white block">
                      Kritis
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">
                      Batas kritis
                    </span>
                  </div>
                </div>
                <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-xs focus-within:ring-2 focus-within:ring-rose-500 shrink-0">
                  <span className="pl-3 pr-1 text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400 select-none">
                    ≥
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={tempCritVal}
                    onChange={(e) => setTempCritVal(e.target.value)}
                    required
                    className="w-12 sm:w-14 px-1 py-1.5 text-xs sm:text-sm font-bold text-center text-rose-600 dark:text-rose-400 bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    placeholder="30"
                  />
                  <span className="px-3 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 border-l border-slate-200 dark:border-slate-700 select-none">
                    °C
                  </span>
                </div>
              </div>
            </>
          )}

          {/* ========================================================= */}
          {/* ALERT VALIDASI INLINE REAL-TIME                           */}
          {/* ========================================================= */}
          {validationError && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-2.5 animate-fade-in shadow-2xs">
              <svg className="w-4 h-4 shrink-0 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{validationError}</span>
            </div>
          )}

          {/* ========================================================= */}
          {/* 4. Tombol Aksi Bawah: Batal & Simpan Perubahan            */}
          {/*    (Hanya muncul untuk sensor yang memiliki nilai input)   */}
          {/* ========================================================= */}
          {!isStaticBinary && (
            <div className="flex items-center justify-end gap-3 pt-3 sm:pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={Boolean(validationError) || isSaving}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                title={validationError || 'Simpan Pengaturan Threshold'}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                  />
                </svg>
                <span>{isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
