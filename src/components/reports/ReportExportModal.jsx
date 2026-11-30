import { useState } from 'react';
import { DateRangeExportModal } from '../ui/DateRangeExportModal';
import { reportService } from '../../services/reportService';

export function ReportExportModal({ initialRange, sensorIds, onClose }) {
  const [exportFormat, setExportFormat] = useState('');

  return (
    <DateRangeExportModal
      title="Export Report"
      subtitle="Pilih rentang waktu data yang ingin diekspor."
      note="Data yang diekspor akan mengikuti rentang waktu dan format file yang dipilih."
      initialRange={initialRange}
      canSubmit={Boolean(exportFormat) && sensorIds.length > 0}
      onClose={onClose}
      onExport={async ({ startDate, endDate }) => {
        for (const sensor of sensorIds) {
          await reportService.exportReport({
            sensor,
            start_date: startDate,
            end_date: endDate,
            format: exportFormat,
          });
        }
      }}
      afterDate={<fieldset className="grid min-w-0 grid-cols-1 gap-3 min-[360px]:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold max-lg:text-ui-subtitle">Format File <span className="text-red-500">*</span></legend>
        {[
          { value: 'xlsx', label: 'Excel', description: 'Format Microsoft Excel dengan tabel dan grafik.' },
          { value: 'png', label: 'PNG', description: 'Format gambar statis yang menampilkan data secara visual.' },
        ].map(({ value, label, description }) => (
          <label key={value} className="relative min-w-0 cursor-pointer rounded-2xl border border-slate-200 p-3.5 transition-colors has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50/50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-500 dark:border-slate-700 dark:has-[:checked]:bg-blue-950/40">
            <input
              type="radio"
              name="report-format"
              value={value}
              checked={exportFormat === value}
              onChange={() => setExportFormat(value)}
              className="absolute right-3.5 top-3.5 size-4 accent-blue-600"
            />
            {value === 'xlsx' ? (
              <svg aria-hidden="true" className="mb-2 size-9" viewBox="0 0 36 36">
                <path fill="#fff" stroke="#00875a" strokeWidth="2" d="M15 5h18v26H15z" />
                <path fill="none" stroke="#00875a" strokeWidth="1.5" d="M23 9h7m-7 4h7m-7 4h7m-7 4h7m-7 4h7m-4-16v16" />
                <path fill="#00875a" d="m2 4 20-3v34L2 32z" />
                <path fill="none" stroke="#fff" strokeWidth="2.3" d="m8 12 8 12m0-12-8 12" />
              </svg>
            ) : (
              <svg aria-hidden="true" className="mb-2 size-9" viewBox="0 0 36 36">
                <path fill="#f43f5e" d="M8 2h13l9 9v20a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" />
                <path fill="#fff" d="M20 4v8h8z" />
                <text x="17.5" y="27" fill="#fff" textAnchor="middle" fontSize="8.5" fontWeight="700">PNG</text>
              </svg>
            )}
            <span className="block text-sm font-bold max-lg:text-ui-subtitle">{label}</span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500 dark:text-slate-400 max-lg:text-ui-body">{description}</span>
          </label>
        ))}
      </fieldset>}
    />
  );
}
