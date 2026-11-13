/**
 * @file ImportAuditLogModal.jsx
 * @description Modal Pop-up Impor Berkas Riwayat Audit Log Sesi
 * Sesuai Desain UI/UX Figma Sistem Monitoring Server RS Citra Husada Jember.
 */

import { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { auditLogService } from '../../services/auditLogService';
import { showSuccessToast, showErrorToast } from '../../utils/toast';

const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
};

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

export function ImportAuditLogModal({ isOpen, onClose, onSuccess }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const validateAndSetFile = (file) => {
    setErrorMessage('');
    if (!file) return;
    setSelectedFile(null);

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'xlsx' && ext !== 'pdf') {
      setErrorMessage('Format berkas tidak didukung. Format yang didukung: .xlsx, .pdf');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('Ukuran file maksimal 15 MB.');
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) validateAndSetFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndSetFile(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setErrorMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImport = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!selectedFile) {
      setErrorMessage('Pilih berkas riwayat audit log terlebih dahulu.');
      return;
    }

    try {
      setIsImporting(true);
      const res = await auditLogService.importAuditLogs(selectedFile);

      showSuccessToast(
        res?.message || 'Riwayat audit log berhasil diimpor ke sistem.'
      );
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      const msg = err.message || 'Gagal mengimpor berkas audit log.';
      setErrorMessage(msg);
      showErrorToast(msg);
    } finally {
      setIsImporting(false);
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
              Import Audit Log
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Pilih file sensor yang ingin diimport ke dalam sistem.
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

        <form onSubmit={handleImport} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              Pilih File
            </label>

            {/* Hidden Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Dropzone Area */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-7 text-center transition-all cursor-pointer select-none flex flex-col items-center justify-center gap-2.5 ${
                isDragging
                  ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-4 ring-blue-500/10'
                  : 'border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 bg-slate-50/50 dark:bg-slate-800/20'
              }`}
            >
              {/* Cloud Upload Icon */}
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </div>

              <div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    Klik untuk memilih file
                  </span>{' '}
                  atau drag and drop
                </p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                  Format yang didukung: .xlsx, .pdf.
                </p>
              </div>
            </div>

            {/* Selected File Card */}
            {selectedFile && (
              <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between shadow-2xs animate-in fade-in duration-150">
                <div className="flex items-center gap-3 min-w-0">
                  {getFileIcon(selectedFile.name)}
                  <div className="min-w-0 truncate">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                  title="Hapus berkas"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            )}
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
              Gunakan file hasil Export Riwayat Audit Log dari SIGMA (.xlsx atau .pdf) sebagai acuan impor. Pertahankan header dan struktur tabel agar data dapat dibaca sistem.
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
              disabled={isImporting}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isImporting || !selectedFile}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {isImporting ? (
                <>
                  <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  <span>Mengimpor...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <span>Import Sekarang</span>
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
