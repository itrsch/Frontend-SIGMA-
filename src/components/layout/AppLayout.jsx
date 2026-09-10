/**
 * @file AppLayout.jsx
 * @description Komponen Application Shell Layout Terpusat
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Membungkus halaman aplikasi di dalam Sidebar navigasi dinamis dan Header top bar.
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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300">
      {/* Sidebar Navigation */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <Header onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
