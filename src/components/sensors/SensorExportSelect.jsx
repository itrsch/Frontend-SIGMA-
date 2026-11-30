import { useId, useState } from 'react';

export function SensorExportSelect({ options, selection, onChange }) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const all = selection === null;
  const selected = selection ?? [];
  const chips = all
    ? [{ value: '', label: 'Semua Sensor' }]
    : options.filter(({ value }) => selected.includes(value));

  function toggleSensor(value) {
    onChange(selected.includes(value)
      ? selected.filter((code) => code !== value)
      : [...selected, value]);
  }

  return (
    <div onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        event.preventDefault();
        setOpen(false);
      }
    }}>
      <div id={listId + '-label'} className="mb-1.5 text-xs font-semibold max-lg:text-ui-body">Sensor <span className="text-red-500">*</span></div>
      <div className={`relative flex min-h-10 items-center rounded-xl border py-1.5 pl-2.5 pr-10 ${open ? 'border-blue-500' : 'border-slate-300 dark:border-slate-700'}`}>
        <button type="button" aria-label="Pilih sensor" aria-expanded={open} aria-controls={listId}
          onClick={() => setOpen(!open)} className="absolute inset-0 flex cursor-pointer items-center justify-end rounded-xl pr-3 text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-500">
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={`size-4 ${open ? 'rotate-180' : ''}`}>
            <path d="m3 6 5 5 5-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="pointer-events-none relative flex min-w-0 flex-wrap gap-1.5">
          {chips.length === 0 && <span className="text-xs text-slate-500 max-lg:text-ui-body">Pilih sensor</span>}
          {chips.map(({ value, label }) => (
            <button type="button" key={value} aria-label={`Hapus pilihan ${label}`}
              onClick={() => all ? onChange([]) : toggleSensor(value)}
              className="pointer-events-auto inline-flex max-w-full break-words cursor-pointer items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs text-blue-700 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 max-lg:text-ui-body">
              {label}<span aria-hidden="true">&times;</span>
            </button>
          ))}
        </div>
      </div>
      <div id={listId} role="group" aria-labelledby={listId + '-label'} hidden={!open}
        className="mt-2 max-h-[min(21rem,45vh)] overflow-y-auto rounded-xl border border-slate-200 p-1.5 dark:border-slate-700">
        {[{ value: '', label: 'Semua Sensor' }, ...options].map(({ value, label }) => {
          const checked = value ? !all && selected.includes(value) : all;
          return (
            <label key={value} className={`flex min-h-8 cursor-pointer items-center gap-3 rounded-lg px-2.5 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 ${checked ? 'bg-blue-50 dark:bg-blue-950/50' : ''}`}>
              <input type="checkbox" checked={checked} disabled={options.length === 0}
                className="size-4 shrink-0 accent-blue-600"
                onChange={() => {
                  if (value) {
                    toggleSensor(value);
                  } else {
                    onChange(all ? [] : null);
                  }
                }} />
              {label}
            </label>
          );
        })}
      </div>
    </div>
  );
}
