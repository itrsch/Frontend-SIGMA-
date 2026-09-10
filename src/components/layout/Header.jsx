/**
 * @file Header.jsx
 * @description Komponen Top Bar / Header Layout Aplikasi
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Menampilkan judul aplikasi, switcher tema, badge profil pengguna (NIK & Role),
 * serta tombol Logout / Keluar Guest.
 */

import { useAuth } from '../../hooks/useAuth';
import { ThemeToggle } from '../ui/ThemeToggle';
import { Button } from '../ui/Button';
import { showConfirmToast, showSuccessToast } from '../../utils/toast';

/**
 * Komponen Header Aplikasi.
 * 
 * @param {Object} props - React props
 * @param {Function} props.onToggleSidebar - Handler untuk membuka/tutup sidebar mobile
 */
export const Header = ({ onToggleSidebar }) => {
  const { user, role, logout, isGuest } = useAuth();

  const handleLogout = () => {
    showConfirmToast(
      'Konfirmasi Logout',
      isGuest
        ? 'Apakah Anda ingin keluar dari Mode Guest?'
        : 'Apakah Anda yakin ingin keluar dari akun ini?',
      () => {
        logout();
        showSuccessToast('Berhasil keluar.', 'Logout');
      }
    );
  };

  return (
    <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between transition-colors">
      <div className="flex items-center gap-4">
        {/* Mobile Hamburger Menu Toggle */}
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Buka Menu"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Page Title / Breadcrumb */}
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Sistem Monitoring Ruang Server
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            RS Citra Husada — Real-time IoT Monitoring
          </p>
        </div>
      </div>

      {/* Right User Bar & Controls */}
      <div className="flex items-center gap-3">
        <ThemeToggle />

        {/* User Info Badge */}
        <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">
            {user?.nama ? user.nama.charAt(0) : 'U'}
          </div>
          <div className="text-left text-xs">
            <div className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[120px]">
              {user?.nama || user?.nik || 'Pengguna'}
            </div>
            <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium truncate max-w-[120px]">
              {role}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <Button
          variant="danger"
          onClick={handleLogout}
          className="px-3 py-2 text-xs"
        >
          {isGuest ? 'Keluar Guest' : 'Logout'}
        </Button>
      </div>
    </header>
  );
};
