/* eslint-disable react-refresh/only-export-components */
/**
 * @file ThemeContext.jsx
 * @description Context Provider Pengelola Tema Tampilan (Light & Dark Mode)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Mengelola state tema, sinkronisasi class 'dark' & atribut 'data-theme' pada documentElement,
 * serta persistensi preferensi tema ke localStorage.
 */

import { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext(null);

const THEME_KEY = 'sigma_theme';

/**
 * Provider komponen tema global aplikasi.
 * 
 * @param {Object} props - React props
 * @param {React.ReactNode} props.children - Child components
 */
export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        return savedTheme;
      }
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    // Sinkronkan atribut data-theme dan class 'dark' pada <html> untuk Tailwind v4
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      console.error('Gagal menyimpan preferensi tema:', e);
    }
  }, [theme]);

  /**
   * Mengalihkan tema aktif antara Mode Terang ('light') dan Mode Gelap ('dark').
   */
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
