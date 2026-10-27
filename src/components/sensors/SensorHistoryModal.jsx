/**

 * @file SensorHistoryModal.jsx

 * @description Modal Pop-up Ekspor & Impor Catatan Riwayat Sensor

 * Sistem Monitoring Ruang Server RS Citra Husada Jember.

 * 

 * PANDUAN PEMELIHARAAN (UNTUK DEVELOPER):

 * 1. Mode Ekspor:

 *    - Desain presisi sesuai UI/UX Figma dengan filter multi-sensor (bisa pilih semua, 1 sensor, atau beberapa sensor),

 *      rentang tanggal, dan kartu format berkas interaktif (Excel & PDF dengan logo resmi).

 *    - Format Excel (.xlsx) dan PDF: Diunduh langsung dari server backend via `sensorService.downloadServerExport`.

 *    - Cadangan lokal browser via `exportHistoryFile` jika terjadi kendala koneksi server.

 * 2. Mode Impor:

 *    - Desain presisi sesuai UI/UX Figma dengan area drag & drop, kartu berkas terpilih, ikon Excel/PDF, dan status unggah.

 *    - Membaca file Excel (.xlsx), CSV, atau PDF tabel yang diunggah pengguna via `readHistoryFile`.

 *    - Mengirim data ke server melalui `sensorService.importHistory`.

 */



import { useEffect, useState, useRef } from 'react';

import { sensorService } from '../../services/sensorService';

import { exportHistoryFile, readHistoryFile } from '../../utils/sensorHistoryFiles';

import { showSuccessToast } from '../../utils/toast';

import { CustomDatePicker } from '../ui/CustomDatePicker';
import { getExportFileName } from '../../utils/sensorExportName';

// Format ukuran file (e.g. 256 KB, 1.2 MB)

const formatFileSize = (bytes) => {

  if (!bytes && bytes !== 0) return '';

  if (bytes < 1024) return `${bytes} B`;

  const kb = bytes / 1024;

  if (kb < 1024) return `${Math.round(kb)} KB`;

  return `${(kb / 1024).toFixed(1)} MB`;

};



// Ikon berkas untuk kartu file pada Modal Impor

const getFileIcon = (filename = '') => {

  const ext = filename.split('.').pop()?.toLowerCase();

  if (ext === 'xlsx' || ext === 'xls') {

    return (

      <svg viewBox="0 0 32 32" className="w-8 h-8 shrink-0" fill="none">

        <rect x="10" y="5" width="18" height="22" rx="2" fill="#107C41" />

        <rect x="13" y="8" width="13" height="16" fill="white" />

        <path d="M13 11h13M13 14h13M13 17h13M13 20h13" stroke="#107C41" strokeWidth="1" />

        <path d="M17 8v16M21 8v16" stroke="#107C41" strokeWidth="1" />

        <rect x="3" y="6" width="14" height="20" rx="2" fill="#0C6B37" />

        <path d="M6.5 11.5l7 9M13.5 11.5l-7 9" stroke="white" strokeWidth="2.2" strokeLinecap="round" />

      </svg>

    );

  }

  if (ext === 'pdf') {

    return (

      <svg viewBox="0 0 32 32" className="w-8 h-8 shrink-0" fill="none">

        <path d="M7 4C5.89543 4 5 4.89543 5 6V26C5 27.1046 5.89543 28 7 28H23C24.1046 28 25 27.1046 25 26V11L18 4H7Z" fill="#F43F5E" />

        <path d="M18 4V9C18 10.1046 18.8954 11 20 11H25L18 4Z" fill="#FECDD3" />

        <text x="14.5" y="21" fill="white" fontSize="7.5" fontWeight="900" fontFamily="-apple-system, BlinkMacSystemFont, sans-serif" letterSpacing="0.4" textAnchor="middle">PDF</text>

      </svg>

    );

  }

  return (

    <div className="w-8 h-8 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 shrink-0">

      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">

        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />

      </svg>

    </div>

  );

};



// 9 Sensor Resmi SIGMA RS Citra Husada Jember (Fallback and Reference)

export const DEFAULT_SENSORS = [

  { id: 1, sensor_code: 'SHU-01', sensor_name: 'Suhu Ruang Server' },

  { id: 2, sensor_code: 'SHU-02', sensor_name: 'Suhu Rak Server' },

  { id: 3, sensor_code: 'HUM-01', sensor_name: 'Kelembapan Ruang Server' },

  { id: 4, sensor_code: 'HUM-02', sensor_name: 'Kelembapan Rak Server' },

  { id: 5, sensor_code: 'SMK-01', sensor_name: 'Deteksi Asap' },

  { id: 6, sensor_code: 'DOOR-01', sensor_name: 'Pintu Ruang Server' },

  { id: 7, sensor_code: 'VBR-01', sensor_name: 'Deteksi Getaran' },

  { id: 8, sensor_code: 'LEAK-01', sensor_name: 'Deteksi Kebocoran Air' },

  { id: 9, sensor_code: 'MOV-01', sensor_name: 'Deteksi Gerakan' },

];



export const getSensorId = (sensor) => {

  if (!sensor) return '';

  return String(sensor.sensor_code || sensor.sensor_id || sensor.id || '');

};



export const getSensorName = (sensor) => {

  if (!sensor) return '';

  return sensor.sensor_name || sensor.name || getSensorId(sensor);

};



export const getSensorCode = (sensor) => {

  if (!sensor) return '';

  return sensor.sensor_code || sensor.sensor_id || String(sensor.id || '');

};



export function SensorHistoryModal({ mode, sensors = [], onClose, onImported }) {

  const importing = mode === 'import';



  // Pastikan daftar sensor selalu terisi 9 sensor resmi SIGMA

  const activeSensors = (sensors && sensors.length > 0) ? sensors : DEFAULT_SENSORS;



  // Refs

  const fileInputRef = useRef(null);

  const sensorDropdownRef = useRef(null);



  // State Ekspor

  const [isAllSensorsSelected, setIsAllSensorsSelected] = useState(true);

  const [selectedSensorIds, setSelectedSensorIds] = useState([]);

  const [isSensorOpen, setIsSensorOpen] = useState(false);

  const [startDate, setStartDate] = useState('');

  const [endDate, setEndDate] = useState('');

  const [selectedFormats, setSelectedFormats] = useState(['xlsx']); // 'xlsx' | 'pdf' (bisa pilih salah satu atau keduanya sekaligus)

  const handleToggleFormat = (fmt) => {
    setSelectedFormats((prev) => {
      if (prev.includes(fmt)) {
        if (prev.length === 1) return prev; // Minimal satu format harus tetap terpilih
        return prev.filter((f) => f !== fmt);
      }
      return [...prev, fmt];
    });
  };



  // State Bersama & Impor

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState('');

  const [selectedFile, setSelectedFile] = useState(null);

  const [fileRows, setFileRows] = useState([]);

  const [isDragging, setIsDragging] = useState(false);



  const invalidDates = Boolean(startDate && endDate && startDate > endDate);



  // Listener tombol Escape

  useEffect(() => {

    const handleKeyDown = (event) => {

      if (event.key === 'Escape' && !busy) onClose();

    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);

  }, [busy, onClose]);



  // Listener klik di luar dropdown multi-sensor

  useEffect(() => {

    const handleClickOutside = (e) => {

      if (sensorDropdownRef.current && !sensorDropdownRef.current.contains(e.target)) {

        setIsSensorOpen(false);

      }

    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => document.removeEventListener('mousedown', handleClickOutside);

  }, []);



  // ------------------------------------------

  // LOGIKA IMPOR

  // ------------------------------------------

  const handleProcessFile = (file) => {

    if (!file) return;

    setError('');



    const ext = file.name.split('.').pop()?.toLowerCase();

    if (!['xlsx', 'xls', 'pdf', 'csv'].includes(ext)) {

      setError('Format file tidak didukung. Harap unggah berkas dengan format .xlsx atau .pdf.');

      setSelectedFile(null);

      setFileRows([]);

      return;

    }



    if (file.size > 10 * 1024 * 1024) {

      setError('Ukuran file maksimal 10 MB.');

      setSelectedFile(null);

      setFileRows([]);

      return;

    }



    setSelectedFile(file);

    setFileRows([]);



    // Jika berkas CSV, baca secara lokal di browser

    // Untuk berkas resmi .xlsx dan .pdf SIGMA, validasi & ekstraksi data diproses langsung oleh engine server backend

    if (ext === 'csv') {

      setBusy(true);

      readHistoryFile(file)

        .then((rows) => {

          if (!rows || rows.length === 0) {

            setError('Berkas CSV tidak berisi baris data sensor yang dapat diimpor.');

            setFileRows([]);

          } else {

            setFileRows(rows);

          }

        })

        .catch((err) => {

          setError(err.message || 'Berkas CSV tidak sesuai template.');

          setFileRows([]);

        })

        .finally(() => setBusy(false));

    }

  };



  const handleFileChange = (event) => {

    const file = event.target.files?.[0];

    event.target.value = '';

    if (file) handleProcessFile(file);

  };



  const handleRemoveFile = () => {

    setSelectedFile(null);

    setFileRows([]);

    setError('');

    if (fileInputRef.current) fileInputRef.current.value = '';

  };



  const handleImportSubmit = async () => {

    if (busy || (!selectedFile && !fileRows.length)) return;

    setBusy(true);

    setError('');

    try {

      const payload = selectedFile || fileRows;

      const result = await sensorService.importHistory(payload);

      const inserted = result?.data?.imported_rows ?? result?.inserted ?? 0;

      const skipped = result?.data?.skipped_rows ?? result?.skipped ?? 0;

      const total = result?.data?.total_rows ?? (inserted + skipped);

      showSuccessToast(

        result?.message || `Berhasil mengimpor ${total} baris riwayat sensor (${inserted} data baru disimpan, ${skipped} data duplikat dilewati).`,

        'Impor Berhasil'

      );

      if (onImported) await onImported();

      onClose();

    } catch (err) {

      setError(err.message || 'Gagal mengimpor file. Pastikan data sesuai template.');

    } finally {

      setBusy(false);

    }

  };



  // ------------------------------------------

  // LOGIKA FILTER MULTI-SENSOR (SEMUA, 1, ATAU BEBERAPA)

  // ------------------------------------------

  const handleToggleAll = (checked) => {

    if (checked) {

      setIsAllSensorsSelected(true);

      setSelectedSensorIds([]);

    } else {

      setIsAllSensorsSelected(false);

      // Jika uncheck Semua Sensor, default pilih sensor pertama

      setSelectedSensorIds(activeSensors.length > 0 ? [getSensorId(activeSensors[0])] : []);

    }

  };



  const handleSelectOnly = (sensorId) => {

    // Memilih HANYA 1 sensor spesifik ini secara instan

    setIsAllSensorsSelected(false);

    setSelectedSensorIds([sensorId]);

  };



  const handleToggleSensor = (sensorId) => {

    if (isAllSensorsSelected) {

      // Dari mode Semua Sensor, user mengklik 1 sensor spesifik -> aktifkan 1 sensor ini

      setIsAllSensorsSelected(false);

      setSelectedSensorIds([sensorId]);

      return;

    }



    if (selectedSensorIds.includes(sensorId)) {

      const next = selectedSensorIds.filter((id) => id !== sensorId);

      if (next.length === 0) {

        // Jika seluruh sensor di-uncheck, otomatis kembali ke mode Semua Sensor

        setIsAllSensorsSelected(true);

        setSelectedSensorIds([]);

      } else {

        setSelectedSensorIds(next);

      }

    } else {

      const next = [...selectedSensorIds, sensorId];

      if (next.length >= activeSensors.length) {

        // Jika seluruh 9 sensor tercentang satu per satu, otomatis masuk mode Semua Sensor

        setIsAllSensorsSelected(true);

        setSelectedSensorIds([]);

      } else {

        setSelectedSensorIds(next);

      }

    }

  };



  const getSensorDisplayText = () => {

    if (isAllSensorsSelected) {

      return `Semua Sensor (${activeSensors.length} Sensor)`;

    }

    if (selectedSensorIds.length === 1) {

      const sId = selectedSensorIds[0];

      const found = activeSensors.find((s) => getSensorId(s) === sId);

      return found ? `${getSensorName(found)} (${getSensorCode(found)})` : sId;

    }

    return `${selectedSensorIds.length} Sensor Dipilih`;

  };



  // ------------------------------------------

  // LOGIKA EKSPOR

  // ------------------------------------------

  const handleExportSubmit = async () => {
    if (busy || invalidDates || selectedFormats.length === 0) return;
    setBusy(true);
    setError('');

    const isAll = isAllSensorsSelected;
    const sensorIdsToExport = isAll ? [] : selectedSensorIds;

    try {
      // 1. Ekspor resmi via generator backend Go untuk setiap format berkas yang dipilih
      for (let i = 0; i < selectedFormats.length; i++) {
        const fmt = selectedFormats[i];
        const targetFormat = fmt === 'pdf' ? 'pdf' : 'excel';
        await sensorService.downloadServerExport({
          sensor_ids: sensorIdsToExport,
          sensor_id: sensorIdsToExport.length === 1 ? sensorIdsToExport[0] : (isAll ? 'ALL' : sensorIdsToExport.join(',')),
          start_date: startDate,
          end_date: endDate,
          format: targetFormat,
        });

        // Jeda waktu antar unduhan jika memilih kedua format (Excel & PDF) agar browser memproses unduhan kedua
        if (i < selectedFormats.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 800));
        }
      }

      const successLabel = selectedFormats.length === 2
        ? 'Berkas Excel (.xlsx) dan PDF'
        : `Berkas ${selectedFormats[0].toUpperCase()}`;

      showSuccessToast(
        `${successLabel} resmi berhasil diunduh dari server.`,
        'Unduh Berhasil'
      );
      onClose();
    } catch (serverErr) {
      console.warn('Ekspor server terkendala, menggunakan generator berkas lokal:', serverErr);

      // 2. Ekspor cadangan client-side
      try {
        const result = await sensorService.listHistory(
          {
            start_date: startDate,
            end_date: endDate,
          },
          false
        );

        let exportRows = result.data || [];
        if (!isAll && sensorIdsToExport.length > 0) {
          exportRows = exportRows.filter((r) => {
            const rCode = String(r.sensor_code || r.sensor?.sensor_code || r.sensor_id || r.sensor?.sensor_id || r.id || '');
            return sensorIdsToExport.some((id) => rCode === id || String(r.sensor_id) === id);
          });
        }

        const caption = `${isAll ? 'Semua Sensor' : `${sensorIdsToExport.length} Sensor`} | ${startDate || 'Awal'} s.d. ${endDate || 'Sekarang'} (WIB)`;

        for (let i = 0; i < selectedFormats.length; i++) {
          const fmt = selectedFormats[i];
          await exportHistoryFile(exportRows, fmt === 'pdf' ? 'pdf' : 'xlsx', caption);
          if (i < selectedFormats.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 800));
          }
        }

        const successLabel = selectedFormats.length === 2
          ? 'Excel & PDF'
          : selectedFormats[0].toUpperCase();

        showSuccessToast(
          `${exportRows.length} catatan riwayat berhasil diekspor sebagai ${successLabel}.`,
          'Unduh Berhasil'
        );
        onClose();
      } catch (fallbackErr) {
        setError(fallbackErr.message || serverErr.message || 'Gagal mengekspor riwayat sensor.');
      }
    } finally {
      setBusy(false);
    }
  };



  // ==========================================

  // TAMPILAN 1: MODAL IMPOR SESUAI FIGMA UI/UX

  // ==========================================

  if (importing) {

    return (

      <div

        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"

        role="dialog"

        aria-modal="true"

        aria-labelledby="import-title"

        onClick={(e) => {

          if (e.target === e.currentTarget && !busy) onClose();

        }}

      >

        <div className="w-full max-w-[540px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 sm:p-7 shadow-2xl transition-all space-y-4">

          {/* Header Modal */}

          <div className="flex items-start justify-between">

            <div>

              <h2 id="import-title" className="text-lg font-bold text-slate-900 dark:text-white">

                Import Riwayat Sensor

              </h2>

              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">

                Pilih file riwayat sensor yang ingin diimport ke dalam sistem.

              </p>

            </div>

            <button

              type="button"

              onClick={onClose}

              disabled={busy}

              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 -mr-1 -mt-1 cursor-pointer"

              title="Tutup"

            >

              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">

                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />

              </svg>

            </button>

          </div>



          {/* Form Field: Pilih File */}

          <div className="pt-1">

            <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">

              Pilih File

            </label>



            <input

              ref={fileInputRef}

              type="file"

              accept=".xlsx,.pdf,.csv"

              disabled={busy}

              onChange={handleFileChange}

              className="hidden"

            />



            {/* Drag & Drop Area */}

            <div

              onDragOver={(e) => {

                e.preventDefault();

                setIsDragging(true);

              }}

              onDragLeave={() => setIsDragging(false)}

              onDrop={(e) => {

                e.preventDefault();

                setIsDragging(false);

                const file = e.dataTransfer.files?.[0];

                if (file) handleProcessFile(file);

              }}

              onClick={() => {

                if (!busy) fileInputRef.current?.click();

              }}

              className={`border-2 border-dashed rounded-xl py-7 px-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${

                isDragging

                  ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'

                  : 'border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 bg-transparent hover:bg-slate-50/50 dark:hover:bg-slate-800/20'

              }`}

            >

              {/* Cloud Upload Icon */}

              <div className="w-11 h-11 flex items-center justify-center text-blue-500 dark:text-blue-400 mb-2">

                <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">

                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16.3A4.5 4.5 0 0 1 5.5 8.5 6 6 0 0 1 16.8 6.8 5 5 0 0 1 19 16.3" />

                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 11v9M9 14l3-3 3 3" />

                </svg>

              </div>



              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">

                <span className="font-bold text-slate-800 dark:text-white">Klik untuk memilih file</span>{' '}

                <span className="text-slate-500 dark:text-slate-400">atau drag and drop</span>

              </p>

              <p className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 mt-1">

                Format yang didukung: .xlsx, .pdf

              </p>

            </div>

          </div>



          {/* Kartu File Terpilih */}

          {selectedFile && (

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-3.5 flex items-center justify-between">

              <div className="flex items-center gap-3 min-w-0">

                {getFileIcon(selectedFile.name)}

                <div className="min-w-0 text-left">

                  <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">

                    {selectedFile.name}

                  </p>

                  <p className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 mt-0.5">

                    {formatFileSize(selectedFile.size)}

                    {fileRows.length > 0 && ` • ${fileRows.length} baris data`}

                  </p>

                </div>

              </div>



              <button

                type="button"

                onClick={handleRemoveFile}

                disabled={busy}

                className="p-1.5 text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors cursor-pointer"

                title="Hapus file"

              >

                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">

                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />

                </svg>

              </button>

            </div>

          )}



          {/* Alert Error jika file gagal dibaca / format salah */}

          {error && (

            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 p-3 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">

              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">

                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />

              </svg>

              <span>{error}</span>

            </div>

          )}



          {/* Banner Pemberitahuan Template */}

          <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40 p-3.5 flex items-start gap-3">

            <svg className="w-4.5 h-4.5 text-blue-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">

              <circle cx="12" cy="12" r="10" />

              <line x1="12" x2="12" y1="16" y2="12" />

              <line x1="12" x2="12.01" y1="8" y2="8" strokeWidth="2.5" />

            </svg>

            <p className="text-[11px] sm:text-xs text-blue-700 dark:text-blue-300 leading-relaxed text-left">

              Pastikan file yang diimport sesuai dengan template yang telah disediakan. Data yang tidak sesuai format akan ditolak oleh sistem.

            </p>

          </div>



          {/* Footer Tombol Aksi */}

          <div className="flex items-center justify-end gap-3 pt-2">

            <button

              type="button"

              onClick={onClose}

              disabled={busy}

              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"

            >

              Batal

            </button>

            <button

              type="button"

              onClick={handleImportSubmit}

              disabled={busy || (!selectedFile && !fileRows.length)}

              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-2 transition-colors cursor-pointer"

            >

              {busy ? (

                <>

                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">

                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>

                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>

                  </svg>

                  <span>Mengimpor...</span>

                </>

              ) : (

                <>

                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">

                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />

                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v10m0 0l-3.5-3.5M12 14l3.5-3.5" />

                  </svg>

                  <span>Import Sekarang</span>

                </>

              )}

            </button>

          </div>

        </div>

      </div>

    );

  }



  // ==========================================

  // TAMPILAN 2: MODAL EKSPOR SESUAI FIGMA UI/UX

  // ==========================================

  return (

    <div

      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"

      role="dialog"

      aria-modal="true"

      aria-labelledby="export-title"

      onClick={(e) => {

        if (e.target === e.currentTarget && !busy) onClose();

      }}

    >

      <div className="w-full max-w-[500px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 sm:p-7 shadow-2xl transition-all space-y-5">

        {/* Header Modal */}

        <div className="flex items-start justify-between">

          <div>

            <h2 id="export-title" className="text-lg font-bold text-slate-900 dark:text-white">

              Export Riwayat Sensor

            </h2>

            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">

              Pilih sensor dan rentang waktu data yang ingin diekspor.

            </p>

          </div>

          <button

            type="button"

            onClick={onClose}

            disabled={busy}

            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 -mr-1 -mt-1 cursor-pointer"

            title="Tutup"

          >

            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">

              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />

            </svg>

          </button>

        </div>



        {/* 1. Field: Sensor * (Multi-Select dengan Checkbox) */}

        <div>

          <div className="flex items-center justify-between mb-2">

            <label className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">

              Sensor <span className="text-rose-500">*</span>

            </label>

            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">

              {isAllSensorsSelected

                ? 'Semua Sensor'

                : selectedSensorIds.length === 1

                ? '1 Sensor'

                : `${selectedSensorIds.length} Sensor`}

            </span>

          </div>



          {/* Trigger Box Dropdown */}

          <div className="relative" ref={sensorDropdownRef}>

            <button

              type="button"

              onClick={() => setIsSensorOpen(!isSensorOpen)}

              disabled={busy}

              className={`w-full px-4 py-2.5 rounded-xl border text-left text-sm font-medium flex items-center justify-between transition-all cursor-pointer ${

                isSensorOpen

                  ? 'border-blue-500 ring-2 ring-blue-500/20 bg-white dark:bg-slate-900'

                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-600'

              }`}

            >

              <span className="truncate font-medium text-slate-800 dark:text-slate-200">

                {getSensorDisplayText()}

              </span>

              <svg

                className={`w-4 h-4 text-slate-400 shrink-0 ml-2 transition-transform duration-200 ${

                  isSensorOpen ? 'rotate-180' : ''

                }`}

                fill="none"

                viewBox="0 0 24 24"

                stroke="currentColor"

                strokeWidth="2"

              >

                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />

              </svg>

            </button>



            {/* Menu Dropdown Checkbox */}

            {isSensorOpen && (

              <div className="absolute left-0 right-0 mt-1.5 z-30 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">

                <div className="p-2 space-y-1">

                  {/* Checkbox Opsi 1: Semua Sensor */}

                  <label className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${

                    isAllSensorsSelected

                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-800/60'

                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'

                  }`}>

                    <div className="flex items-center gap-3">

                      <input

                        type="checkbox"

                        checked={isAllSensorsSelected}

                        onChange={(e) => handleToggleAll(e.target.checked)}

                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-600 cursor-pointer"

                      />

                      <span className="text-sm font-bold text-slate-800 dark:text-white">

                        Semua Sensor

                      </span>

                    </div>

                    <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-100/70 dark:bg-blue-900/50 px-2.5 py-0.5 rounded-full">

                      {activeSensors.length} Sensor

                    </span>

                  </label>



                  <div className="border-t border-slate-100 dark:border-slate-800 my-1" />



                  <div className="px-3 py-1 flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">

                    <span>Pilih 1 atau Beberapa Sensor:</span>

                    {!isAllSensorsSelected && (

                      <button

                        type="button"

                        onClick={() => handleToggleAll(true)}

                        className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer font-semibold capitalize"

                      >

                        Pilih Semua

                      </button>

                    )}

                  </div>



                  {/* Checkbox Daftar Sensor Individu (9 Sensor) */}

                  <div className="max-h-52 overflow-y-auto space-y-1 pr-1">

                    {activeSensors.map((sensor) => {

                      const sId = getSensorId(sensor);

                      const sName = getSensorName(sensor);

                      const sCode = getSensorCode(sensor);

                      const isChecked = !isAllSensorsSelected && selectedSensorIds.includes(sId);



                      return (

                        <div

                          key={sId}

                          className={`flex items-center justify-between px-3 py-2 rounded-xl transition-colors text-xs sm:text-sm group ${

                            isChecked

                              ? 'bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/50 dark:border-blue-800/50'

                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'

                          }`}

                        >

                          <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0 mr-2 py-0.5">

                            <input

                              type="checkbox"

                              checked={isChecked}

                              onChange={() => handleToggleSensor(sId)}

                              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-600 cursor-pointer shrink-0"

                            />

                            <span className="font-medium text-slate-700 dark:text-slate-200 truncate">

                              {sName}

                            </span>

                          </label>



                          <div className="flex items-center gap-1.5 shrink-0">

                            <button

                              type="button"

                              onClick={() => handleSelectOnly(sId)}

                              className="text-[10px] font-semibold text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-slate-800 px-1.5 py-0.5 rounded border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"

                              title={`Pilih hanya ${sName}`}

                            >

                              Hanya ini

                            </button>

                            <span className="text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">

                              {sCode}

                            </span>

                          </div>

                        </div>

                      );

                    })}

                  </div>

                </div>

              </div>

            )}

          </div>



          {/* Chips / Tag Sensor yang Terpilih (jika bukan Semua Sensor) */}

          {!isAllSensorsSelected && selectedSensorIds.length > 0 && (

            <div className="flex flex-wrap items-center gap-1.5 mt-2">

              {selectedSensorIds.map((id) => {

                const s = activeSensors.find((item) => getSensorId(item) === id);

                return (

                  <span

                    key={id}

                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60"

                  >

                    <span>{s ? `${getSensorName(s)} (${getSensorCode(s)})` : id}</span>

                    <button

                      type="button"

                      onClick={(e) => {

                        e.stopPropagation();

                        handleToggleSensor(id);

                      }}

                      className="hover:text-rose-500 cursor-pointer ml-0.5 text-slate-400 font-bold"

                      title="Hapus sensor ini dari filter"

                    >

                      ×

                    </button>

                  </span>

                );

              })}

              <button

                type="button"

                onClick={() => handleToggleAll(true)}

                className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold ml-1 cursor-pointer"

              >

                Reset ke Semua

              </button>

            </div>

          )}

        </div>



        {/* 2. Field: Rentang Waktu * */}

        <div>

          <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">

            Rentang Waktu <span className="text-rose-500">*</span>

          </label>

          <div className="grid grid-cols-2 gap-3">

            {/* Tanggal Mulai */}

            <div>

              <span className="block text-xs text-slate-500 dark:text-slate-400 font-medium mb-1.5">

                Tanggal Mulai

              </span>

              <CustomDatePicker

                value={startDate}

                onChange={(val) => {

                  setStartDate(val);

                  setError('');

                }}

                placeholder="Pilih tanggal mulai"

                align="left"

              />

            </div>



            {/* Tanggal Akhir */}

            <div>

              <span className="block text-xs text-slate-500 dark:text-slate-400 font-medium mb-1.5">

                Tanggal Akhir

              </span>

              <CustomDatePicker

                value={endDate}

                onChange={(val) => {

                  setEndDate(val);

                  setError('');

                }}

                placeholder="Pilih tanggal akhir"

                align="right"

              />

            </div>

          </div>

        </div>



        {/* 3. Field: Format Berkas (Bisa pilih salah satu atau keduanya sekaligus) */}
        <div>
          <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
            Format Berkas <span className="text-rose-500">*</span>
          </label>

          <div className="grid grid-cols-2 gap-3.5">
            {/* Opsi Kartu Excel */}
            <button
              type="button"
              onClick={() => handleToggleFormat('xlsx')}
              className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer relative ${
                selectedFormats.includes('xlsx')
                  ? 'border-blue-600 ring-2 ring-blue-600/15 bg-blue-50/30 dark:bg-blue-950/30 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex items-start justify-between w-full mb-3">
                {/* Logo Excel Mandiri */}
                <svg viewBox="0 0 32 32" className="w-8 h-8 shrink-0" fill="none">
                  <rect x="10" y="5" width="18" height="22" rx="2" fill="#107C41" />
                  <rect x="13" y="8" width="13" height="16" fill="white" />
                  <path d="M13 11h13M13 14h13M13 17h13M13 20h13" stroke="#107C41" strokeWidth="1" />
                  <path d="M17 8v16M21 8v16" stroke="#107C41" strokeWidth="1" />
                  <rect x="3" y="6" width="14" height="20" rx="2" fill="#0C6B37" />
                  <path d="M6.5 11.5l7 9M13.5 11.5l-7 9" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
                </svg>

                {/* Kotak Centang Multi-Select Excel */}
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                    selectedFormats.includes('xlsx')
                      ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                  }`}
                >
                  {selectedFormats.includes('xlsx') && (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Excel</h4>
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.2 rounded">.xlsx</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Format Microsoft Excel dengan multiple sheet.
                </p>
              </div>
            </button>

            {/* Opsi Kartu PDF */}
            <button
              type="button"
              onClick={() => handleToggleFormat('pdf')}
              className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all cursor-pointer relative ${
                selectedFormats.includes('pdf')
                  ? 'border-blue-600 ring-2 ring-blue-600/15 bg-blue-50/30 dark:bg-blue-950/30 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900 opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex items-start justify-between w-full mb-3">
                {/* Logo PDF Mandiri */}
                <svg viewBox="0 0 32 32" className="w-8 h-8 shrink-0" fill="none">
                  <path d="M7 4C5.89543 4 5 4.89543 5 6V26C5 27.1046 5.89543 28 7 28H23C24.1046 28 25 27.1046 25 26V11L18 4H7Z" fill="#F43F5E" />
                  <path d="M18 4V9C18 10.1046 18.8954 11 20 11H25L18 4Z" fill="#FECDD3" />
                  <text x="14.5" y="21" fill="white" fontSize="7.5" fontWeight="900" fontFamily="-apple-system, BlinkMacSystemFont, sans-serif" letterSpacing="0.4" textAnchor="middle">PDF</text>
                </svg>

                {/* Kotak Centang Multi-Select PDF */}
                <div
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                    selectedFormats.includes('pdf')
                      ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
                  }`}
                >
                  {selectedFormats.includes('pdf') && (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">PDF</h4>
                  <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-1.5 py-0.2 rounded">.pdf</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Format dokumen yang siap dicetak langsung.
                </p>
              </div>
            </button>
          </div>
        </div>



        {/* Alert Error jika ada kendala validasi */}

        {(invalidDates || error) && (

          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 p-3 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">

            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">

              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />

            </svg>

            <span>

              {invalidDates

                ? 'Pilihan tanggal awal tidak boleh lebih akhir dari tanggal selesai.'

                : error}

            </span>

          </div>

        )}



        



        {/* Footer Tombol Aksi */}

        <div className="flex items-center justify-end gap-3 pt-2">

          <button

            type="button"

            onClick={onClose}

            disabled={busy}

            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"

          >

            Batal

          </button>

          <button
            type="button"
            onClick={handleExportSubmit}
            disabled={busy || invalidDates || selectedFormats.length === 0}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-2 transition-colors cursor-pointer"
          >
            {busy ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Mengekspor...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 14V4m0 0l-3.5 3.5M12 4l3.5 3.5" />
                </svg>
                <span>Export Sekarang</span>
              </>
            )}
          </button>

        </div>

      </div>

    </div>

  );

}