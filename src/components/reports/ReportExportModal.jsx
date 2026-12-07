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
          { value: 'xlsx', label: 'Excel (.xlsx)', description: 'Format spreadsheet untuk mengolah dan menyimpan data dalam bentuk tabel.' },
          { value: 'png', label: 'PNG (.png)', description: 'Format gambar untuk menyimpan visualisasi data dalam bentuk gambar.' },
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
              <svg aria-hidden="true" className="mb-2 size-9 rounded-lg bg-green-100 p-2 text-green-700 dark:bg-green-950 dark:text-green-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 10h18M10 3v18" />
              </svg>
            ) : (
              <svg aria-hidden="true" className="mb-2 size-9 rounded-lg bg-red-100 p-2 text-black dark:bg-red-950 dark:text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="6" r="2.5" />
                <path d="m3.5 17 3.7-5a1.5 1.5 0 0 1 2.4 0l2.1 2.7 3.5-4a1.5 1.5 0 0 1 2.4.2l3.2 6a2 2 0 0 1-1.8 3H5.1a2 2 0 0 1-1.6-2.9Z" />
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
