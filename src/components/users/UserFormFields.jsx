import { useState, useEffect, useRef } from 'react';

export const SectionBanner = ({ title }) => (
  <div className="mb-3 w-full rounded-lg bg-[#f0f6ff] px-4 py-1.5 dark:bg-slate-800/80 max-lg:border max-lg:border-blue-100 dark:max-lg:border-slate-700 lg:mb-4 lg:rounded-xl lg:py-2.5">
    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-wide max-lg:text-ui-body">
      {title}
    </span>
  </div>
);

export const FormLabel = ({ label, required = false }) => (
  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5 max-lg:text-ui-body">
    {label}
    {required && <span className="text-red-500 ml-0.5">*</span>}
  </label>
);

export const ErrorMessage = ({ message }) => {
  if (!message) return null;
  return (
    <p className="text-ui-body text-red-500 font-medium mt-1.5 flex items-center gap-1 animate-fadeIn">
      <svg className="w-3 h-3 flex-shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
          clipRule="evenodd"
        />
      </svg>
      <span>{message}</span>
    </p>
  );
};

export const CleanInput = ({ id, name, type = 'text', value, onChange, placeholder, disabled, icon, error, ...props }) => (
  <div className="relative w-full">
    {icon && (
      <div
        className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors ${
          error ? 'text-red-400' : 'text-slate-400 dark:text-slate-500'
        }`}
      >
        {icon}
      </div>
    )}
    <input
      id={id}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className={`w-full h-10.5 text-xs rounded-xl transition-all outline-none
        bg-white dark:bg-slate-900
        text-slate-900 dark:text-slate-100
        placeholder:text-slate-400 dark:placeholder:text-slate-500
        border ${
          error
            ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
            : 'border-slate-200 dark:border-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
        }
        ${icon ? 'pl-10' : 'pl-3.5'} pr-4
        ${disabled ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/40' : ''}
      `}
      {...props}
    />
  </div>
);

export const CleanSelect = ({ id, name, value, onChange, disabled, icon, error, placeholder, options = [], className = '', searchPlaceholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const selectedOpt = options.find((opt) => (typeof opt === 'object' ? opt.value === value : opt === value));
  const displayLabel = selectedOpt ? (typeof selectedOpt === 'object' ? selectedOpt.label : selectedOpt) : placeholder;
  const visibleOptions = options.filter((option) => {
    const label = typeof option === 'object' ? option.label : option;
    return !searchPlaceholder || String(label).toLowerCase().includes(query.trim().toLowerCase());
  });

  return (
    <div className={`relative w-full ${isOpen ? 'z-50' : 'z-auto'} ${className}`} ref={containerRef}>
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-expanded={isOpen}
        onClick={() => {
          if (!isOpen) setQuery('');
          setIsOpen(!isOpen);
        }}
        className={`w-full h-10.5 text-xs rounded-xl transition-all outline-none flex items-center justify-between text-left cursor-pointer
          bg-white dark:bg-slate-900 select-none
          ${!value ? 'text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-slate-100 font-medium'}
          border ${
            error
              ? 'border-red-500 focus:ring-4 focus:ring-red-500/10'
              : 'filter-border'
          }
          ${icon ? 'pl-10' : 'pl-3.5'} pr-3.5
          ${disabled ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/40' : ''}
        `}
      >
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            {icon}
          </div>
        )}
        <span className="min-w-0 wrap-anywhere">{displayLabel}</span>
        <svg
          className={`w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-1.5    animate-in fade-in zoom-in-95 duration-150 max-h-56 overflow-y-auto custom-scrollbar">
          {searchPlaceholder && (
            <div className="sticky -top-1.5 z-10 bg-white p-1 dark:bg-slate-900">
              <input autoFocus type="search" aria-label={searchPlaceholder} placeholder={searchPlaceholder} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }} className="filter-border w-full rounded-lg px-2.5 py-1.5 text-xs dark:text-slate-100 max-lg:text-ui-body" />
            </div>
          )}
          <div className="space-y-0.5">
            {!visibleOptions.length && <p className="px-3 py-2 text-xs text-slate-500 max-lg:text-ui-body">Tidak ada hasil.</p>}
            {visibleOptions.map((opt, i) => {
              const optVal = typeof opt === 'object' ? opt.value : opt;
              const optLabel = typeof opt === 'object' ? opt.label : opt;
              const isSelected = optVal === value;

              return (
                <button
                  key={`${optVal}-${i}`}
                  type="button"
                  onClick={() => {
                    onChange({ target: { name, value: optVal } });
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors text-left cursor-pointer font-medium ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="min-w-0 wrap-anywhere">{optLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export const CleanPasswordInput = ({ id, name, value, onChange, placeholder, disabled, icon, error, ...props }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative w-full">
      {icon && (
        <div
          className={`absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none transition-colors ${
            error ? 'text-red-400' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {icon}
        </div>
      )}
      <input
        id={id}
        name={name}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full h-10.5 text-xs rounded-xl transition-all outline-none
          bg-white dark:bg-slate-900
          text-slate-900 dark:text-slate-100
          placeholder:text-slate-400 dark:placeholder:text-slate-500
          border ${
            error
              ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
              : 'border-slate-200 dark:border-slate-800 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
          }
          ${icon ? 'pl-10' : 'pl-3.5'} pr-10
          ${disabled ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/40' : ''}
        `}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        disabled={disabled}
        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors focus:outline-none cursor-pointer"
        title={show ? 'Sembunyikan password' : 'Lihat password'}
        aria-label={show ? 'Sembunyikan password' : 'Lihat password'}
        aria-pressed={show}
        aria-controls={id}
      >
        {!show ? (
          <svg aria-hidden="true" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 2l20 20M6.6 6.6A16 16 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6M10 5.2a10 10 0 0 1 2-.2c6.5 0 10 7 10 7a15 15 0 0 1-2.1 3M9.9 9.9a3 3 0 0 0 4.2 4.2" />
          </svg>
        ) : (
          <svg aria-hidden="true" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        )}
      </button>
    </div>
  );
};

