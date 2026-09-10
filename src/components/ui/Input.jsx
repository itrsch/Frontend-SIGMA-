/**
 * @file Input.jsx
 * @description Komponen UI Kit Input Teks Reusable
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Mendukung ikon di sisi kiri, state error (border merah), state disabled,
 * serta mode terang/gelap (Light & Dark Mode).
 */

import { forwardRef } from 'react';

/**
 * Komponen Reusable Input Teks.
 * 
 * @param {Object} props - React props
 * @param {string} [props.id] - ID elemen input
 * @param {string} [props.name] - Nama input
 * @param {string} [props.type='text'] - Tipe input (text, email, number, dll.)
 * @param {string} props.value - Nilai state input
 * @param {Function} props.onChange - Handler perubahan nilai input
 * @param {string} [props.placeholder] - Teks placeholder
 * @param {boolean} [props.disabled] - State nonaktifkan input
 * @param {string|boolean} [props.error] - Pesan kesalahan atau boolean error
 * @param {React.ReactNode} [props.icon] - Ikon SVG di dalam input
 */
export const Input = forwardRef(
  ({ id, name, type = 'text', value, onChange, placeholder, disabled, error, icon, ...props }, ref) => {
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
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          className={`w-full px-4 py-3 text-sm rounded-xl font-medium transition-all outline-none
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
      </div>
    );
  }
);

Input.displayName = 'Input';
