/**
 * @file useTheme.js
 * @description Custom Hook untuk Mengakses Context Tema (`ThemeContext`)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 */

import { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';

/**
 * Hook kustom untuk membaca dan mengalihkan tema aplikasi (Light/Dark mode).
 * 
 * @returns {Object} Context value yang berisi (theme, setTheme, toggleTheme)
 * @throws {Error} Jika dipanggil di luar <ThemeProvider>
 */
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme harus digunakan di dalam <ThemeProvider>');
  }
  return context;
};
