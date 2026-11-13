/**
 * @file CustomSelect.jsx
 * @description Komponen Custom Dropdown Select Modern & Rounded
 * Menggantikan elemen native <select> browser yang kotak kaku di Windows.
 * Menu list opsi ke bawah memiliki kontainer rounded-2xl melengkung,
 * bayangan lembut (shadow-xl), serta item opsi dengan hover rounded-xl.
 */

import { useState, useRef, useEffect } from 'react';

export function CustomSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Pilih opsi',
  icon = null,
  disabled = false,
  error = false,
  className = '',
  menuWidth = 'w-full',
  size = 'md', // 'sm' | 'md'
  rounded = 'rounded-xl',
  searchable = false,
  searchPlaceholder = 'Cari nama..',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef(null);

  // Reset pencarian saat dropdown dibuka/tutup
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
    }
  }, [isOpen]);

  // Cari label dari value yang terpilih
  const selectedOption = options.find((opt) => {
    if (typeof opt === 'object' && opt !== null) {
      return String(opt.value) === String(value);
    }
    return String(opt) === String(value);
  });

  const displayLabel = selectedOption
    ? typeof selectedOption === 'object'
      ? selectedOption.label
      : selectedOption
    : placeholder;

  // Filter opsi jika searchable aktif
  const filteredOptions = options.filter((option) => {
    if (!searchable || !searchQuery.trim()) return true;
    const label = typeof option === 'object' && option !== null ? option.label : String(option);
    return label.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Tutup dengan Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSelect = (val) => {
    if (disabled) return;
    onChange(val);
    setIsOpen(false);
  };

  const isSmall = size === 'sm';

  return (
    <div className={`relative w-full ${className.includes('inline') ? 'inline-block' : ''}`} ref={containerRef}>
      {/* Tombol Pemicu Dropdown */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between text-left transition-all outline-none cursor-pointer select-none min-w-0 ${rounded} border ${
          className.includes('py-') || className.includes('h-') ? '' : isSmall ? 'py-1' : 'py-2'
        } ${
          isSmall ? 'px-2.5 text-xs font-semibold' : 'px-3.5 text-xs'
        } ${
          error
            ? 'border-red-500 focus:ring-4 focus:ring-red-500/10'
            : isOpen
            ? 'border-blue-500 ring-4 ring-blue-500/10 bg-white dark:bg-slate-900'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
        } ${
          disabled
            ? 'opacity-60 cursor-not-allowed bg-slate-50 dark:bg-slate-800/40'
            : 'text-slate-900 dark:text-slate-100'
        } ${className}`}
      >
        <div className="flex items-center gap-2 truncate mr-1.5 min-w-0 flex-1">
          {icon && (
            <span className="text-slate-400 dark:text-slate-500 shrink-0">
              {icon}
            </span>
          )}
          <span
            className={`truncate block font-medium w-full ${
              selectedOption
                ? 'text-slate-900 dark:text-slate-100 font-medium'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {displayLabel}
          </span>
        </div>

        {/* Panah Indikator yang berputar mulus saat terbuka */}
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

      {/* Menu List Opsi ke Bawah (Rounded-2xl, Border, dan Shadow Lembut) */}
      {isOpen && (
        <div
          className={`absolute z-50 mt-1.5 ${menuWidth && menuWidth !== 'w-full' ? menuWidth : 'left-0 right-0 w-full'} bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-1.5 shadow-xl shadow-slate-900/10 dark:shadow-black/40 animate-dropdown-smooth max-h-64 overflow-y-auto custom-scrollbar`}
        >
          {searchable && (
            <div className="p-1 mb-1">
              <div className="relative">
                <svg
                  className="w-4 h-4 text-blue-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-blue-400 dark:border-blue-500 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>
          )}

          <div className="space-y-0.5">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, idx) => {
                const optVal = typeof option === 'object' && option !== null ? option.value : option;
                const optLabel = typeof option === 'object' && option !== null ? option.label : option;
                const isSelected = String(optVal) === String(value);

                return (
                  <button
                    key={`${optVal}-${idx}`}
                    type="button"
                    onClick={() => handleSelect(optVal)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors text-left cursor-pointer font-medium ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span className="truncate">{optLabel}</span>
                  </button>
                );
              })
            ) : (
              <div className="px-3 py-3 text-center text-xs text-slate-400">
                Nama tidak ditemukan
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
