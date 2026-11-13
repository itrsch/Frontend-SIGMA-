/**
 * @file ExportAuditLogModal.jsx
 * @description Modal Pop-up Ekspor Riwayat Audit Log Sesi Pengguna
 * Sesuai Desain UI/UX Figma Sistem Monitoring Server RS Citra Husada Jember.
 */

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { CustomSelect } from '../ui/CustomSelect';
import { CustomDateRangePicker } from '../ui/CustomDateRangePicker';
import { auditLogService } from '../../services/auditLogService';
import { showSuccessToast, showErrorToast } from '../../utils/toast';

const ROLE_OPTIONS = [
  { value: 'Semua Role', label: 'Semua Role' },
  { value: 'Super Admin', label: 'Super Admin' },
  { value: 'IT Support', label: 'IT Support' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Manajemen', label: 'Manajemen' },
  { value: 'Security', label: 'Security' },
];

export function ExportAuditLogModal({ isOpen, onClose }) {
  const [role, setRole] = useState('Semua Role');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [format, setFormat] = useState('xlsx'); // 'xlsx' | 'pdf'
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleExport = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!startDate || !endDate) {
      setErrorMessage('Rentang waktu (Tanggal Awal & Akhir) wajib dipilih.');
      return;
    }

    try {
      setIsExporting(true);
      await auditLogService.exportAuditLogs({
        role: role === 'Semua Role' ? '' : role,
        start_date: startDate,
        end_date: endDate,
        format,
      });

      showSuccessToast(
        `Riwayat audit log berhasil diekspor (${format.toUpperCase()})`
      );
      onClose();
    } catch (err) {
      const msg = err.message || 'Gagal mengekspor riwayat audit log.';
      setErrorMessage(msg);
      showErrorToast(msg);
    } finally {
      setIsExporting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Export Audit Log
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Pilih rentang waktu data yang ingin diekspor.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleExport} className="space-y-4">
          {/* Field 1: Role Pengguna */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              Role <span className="text-red-500">*</span>
            </label>
            <CustomSelect
              value={role}
              onChange={setRole}
              options={ROLE_OPTIONS}
              placeholder="Pilih role pengguna"
              searchable={true}
              searchPlaceholder="Cari role pengguna"
            />
          </div>

          {/* Field 2: Rentang Waktu */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              Rentang Waktu <span className="text-red-500">*</span>
            </label>
            <CustomDateRangePicker
              startDate={startDate}
              endDate={endDate}
              onChange={({ startDate: s, endDate: e }) => {
                setStartDate(s);
                setEndDate(e);
                if (s && e) setErrorMessage('');
              }}
              placeholder="Pilih rentang waktu"
              error={Boolean(errorMessage && (!startDate || !endDate))}
            />
          </div>

          {/* Field 3: Format File */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              Format File <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {/* Card Excel */}
              <button
                type="button"
                onClick={() => setFormat('xlsx')}
                className={`p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                  format === 'xlsx'
                    ? 'border-blue-500 ring-2 ring-blue-500/15 bg-blue-50/20 dark:bg-blue-950/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                }`}
              >
                {/* Circular Radio */}
                <div className="absolute top-3 right-3">
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                      format === 'xlsx'
                        ? 'border-blue-600 bg-blue-600'
                        : 'border-slate-300 dark:border-slate-600 bg-transparent'
                    }`}
                  >
                    {format === 'xlsx' && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <svg viewBox="0 0 32 32" className="w-8 h-8 shrink-0" fill="none">
                    <rect x="10" y="5" width="18" height="22" rx="2" fill="#107C41" />
                    <rect x="13" y="8" width="13" height="16" fill="white" />
                    <path d="M13 11h13M13 14h13M13 17h13M13 20h13" stroke="#107C41" strokeWidth="1" />
                    <path d="M17 8v16M21 8v16" stroke="#107C41" strokeWidth="1" />
                    <rect x="3" y="6" width="14" height="20" rx="2" fill="#0C6B37" />
                    <path d="M6.5 11.5l7 9M13.5 11.5l-7 9" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      Excel
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                      Format Microsoft Excel dengan multiple sheet.
                    </p>
                  </div>
                </div>
              </button>

              {/* Card PDF */}
              <button
                type="button"
                onClick={() => setFormat('pdf')}
                className={`p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                  format === 'pdf'
                    ? 'border-blue-500 ring-2 ring-blue-500/15 bg-blue-50/20 dark:bg-blue-950/20'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                }`}
              >
                {/* Circular Radio */}
                <div className="absolute top-3 right-3">
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                      format === 'pdf'
                        ? 'border-blue-600 bg-blue-600'
                        : 'border-slate-300 dark:border-slate-600 bg-transparent'
                    }`}
                  >
                    {format === 'pdf' && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <svg viewBox="0 0 32 32" className="w-8 h-8 shrink-0" fill="none">
                    <path d="M7 4C5.89543 4 5 4.89543 5 6V26C5 27.1046 5.89543 28 7 28H23C24.1046 28 25 27.1046 25 26V11L18 4H7Z" fill="#F43F5E" />
                    <path d="M18 4V9C18 10.1046 18.8954 11 20 11H25L18 4Z" fill="#FECDD3" />
                    <text x="14.5" y="21" fill="white" fontSize="7.5" fontWeight="900" fontFamily="-apple-system, BlinkMacSystemFont, sans-serif" letterSpacing="0.4" textAnchor="middle">PDF</text>
                  </svg>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      PDF
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
                      Format dokumen yang siap dicetak.
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Kotak Informasi Catatan Biru */}
          <div className="p-3 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 rounded-2xl flex items-start gap-2.5">
            <svg
              className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 16v-4m0-4h.01" />
            </svg>
            <p className="text-[11px] text-blue-700 dark:text-blue-300 leading-relaxed">
              Data yang diekspor akan mengikuti role dan sensor dan rentang waktu yang dipilih.
            </p>
          </div>

          {errorMessage && (
            <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-600 dark:text-red-400">
              {errorMessage}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isExporting}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isExporting}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {isExporting ? (
                <>
                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span>Mengekspor...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <span>Export Sekarang</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
