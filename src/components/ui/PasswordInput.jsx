/**
 * @file PasswordInput.jsx
 * @description Komponen UI Kit Input Password Reusable
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Mendukung tombol toggle ikon mata untuk menampilkan/menyembunyikan teks password secara interaktif.
 */

import { forwardRef, useState } from 'react';

/**
 * Komponen Reusable Input Password.
 * 
 * @param {Object} props - React props
 * @param {string} [props.id] - ID elemen input
 * @param {string} [props.name] - Nama input
 * @param {string} props.value - Nilai state password
 * @param {Function} props.onChange - Handler perubahan nilai password
 * @param {string} [props.placeholder='Masukkan password'] - Teks placeholder
 * @param {boolean} [props.disabled] - State nonaktifkan input
 * @param {string|boolean} [props.error] - Pesan kesalahan
 * @param {React.ReactNode} [props.icon] - Ikon SVG di dalam input
 */
export const PasswordInput = forwardRef(
  ({ id, name, value, onChange, placeholder = 'Masukkan password', disabled, error, icon, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);

    const toggleVisibility = () => {
      setShowPassword((prev) => !prev);
    };

    return (
      <div className="relative w-full">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          id={id}
          name={name}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full px-4 py-3 text-sm rounded-xl font-medium transition-all outline-none pr-11
            bg-slate-50 dark:bg-slate-900/80
            text-slate-900 dark:text-slate-100
            placeholder:text-slate-400 dark:placeholder:text-slate-500
            border ${
              error
                ? 'border-red-500 focus:ring-4 focus:ring-red-500/20'
                : 'border-slate-300 dark:border-slate-700/80 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20'
            }
            ${icon ? 'pl-11' : ''}
            ${disabled ? 'opacity-60 cursor-not-allowed' : ''}
          `}
          {...props}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors focus:outline-none"
          onClick={toggleVisibility}
          disabled={disabled}
          aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
          title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
        >
          {showPassword ? (
            /* Eye Off Icon SVG */
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
              <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
              <line x1="2" x2="22" y1="2" y2="22" />
            </svg>
          ) : (
            /* Eye Icon SVG */
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
    );
  }
);

PasswordInput.displayName = 'PasswordInput';
