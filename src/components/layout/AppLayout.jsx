/**
 * @file AppLayout.jsx
 * @description Komponen Application Shell Layout Terpusat
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Membungkus halaman aplikasi dengan Compact Mini Sidebar (Navigation Rail) 64px
 * dan Header top bar. Memaksimalkan area tampilan utama (monitoring space) secara konstan.
 */

import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

/**
 * Komponen Layout Utama Aplikasi.
 * 
 * @param {Object} props - React props
 * @param {React.ReactNode} props.children - Komponen halaman utama (contoh: Dashboard)
 */
export const AppLayout = ({ children }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300">
      {/* Compact Mini Sidebar Navigation Rail (64px) */}
      <Sidebar
        isOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
      />

      {/* Main Content Area — Maximizes screen space with constant 64px rail padding on desktop */}
      <div className="flex-1 lg:pl-16 flex flex-col min-w-0">
        <Header onToggleSidebar={() => setIsMobileOpen((prev) => !prev)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
