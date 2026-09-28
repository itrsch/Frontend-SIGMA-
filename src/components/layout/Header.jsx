/**
 * @file Header.jsx
 * @description Komponen Top Bar / Header Layout Aplikasi
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Menampilkan judul halaman dinamis sesuai rute aktif, switcher tema, ikon notifikasi,
 * badge profil pengguna (Nama & Role), serta tombol Logout.
 */

import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ThemeToggle } from '../ui/ThemeToggle';
import { Button } from '../ui/Button';
import { showConfirmToast, showSuccessToast } from '../../utils/toast';

/**
 * Pemetaan judul dan subjudul halaman berdasarkan rute (pathname)
 */
const ROUTE_INFO = {
  '/dashboard': {
    title: 'Dashboard Monitoring',
    subtitle: 'Sistem Monitoring Ruang Server — RS Citra Husada',
  },
  '/sensors': {
    title: 'Sensor & Konfigurasi',
    subtitle: 'Pemantauan Parameter Telemetri IoT Ruang Server',
  },
  '/alarms': {
    title: 'Alarm & Peringatan',
    subtitle: 'Histori & Konfirmasi Peristiwa Alarm Telemetri',
  },
  '/users': {
    title: 'User & Pengaturan RBAC',
    subtitle: 'Pengelolaan Hak Akses Karyawan & Role Pengguna',
  },
  '/reports': {
    title: 'Laporan & Rekapitulasi',
    subtitle: 'Rekap Histori Data Telemetri & Peristiwa Server',
  },
  '/helpdesk': {
    title: 'Helpdesk Insiden & SLA',
    subtitle: 'Pengelolaan Tiket Kendala & SLA Ruang Server',
  },
  '/audit-log': {
    title: 'Audit Log Aktivitas',
    subtitle: 'Catatan Jejak Aktivitas Sistem & Pengguna',
  },
};

/**
 * Komponen Header Aplikasi.
 * 
 * @param {Object} props - React props
 * @param {Function} props.onToggleSidebar - Handler untuk membuka/tutup sidebar mobile
 */
export const Header = ({ onToggleSidebar }) => {
  const { user, role, logout, isGuest } = useAuth();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  // Mengambil info halaman aktif berdasarkan pathname
  const currentRoute = ROUTE_INFO[location.pathname] || {
    title: 'Sistem Monitoring Ruang Server',
    subtitle: 'RS Citra Husada — Real-time IoT Monitoring',
  };

  // Sample data notifikasi sistem
  const notifications = [
    {
      id: 1,
      title: 'Peringatan Suhu Ruangan',
      desc: 'SUHU-01 mencapai 24.5 °C (Melebihi batas 24.0 °C)',
      time: '15 Sep 23:15',
      type: 'WARNING',
      unread: true,
    },
    {
      id: 2,
      title: 'Akses Pintu Terbuka',
      desc: 'DOOR-01 terbuka melebihi 60 detik',
      time: '15 Sep 19:22',
      type: 'WARNING',
      unread: true,
    },
    {
      id: 3,
      title: 'Gateway IoT Pulih',
      desc: 'Konektivitas IoT Gateway pulih (Latensi 14 ms)',
      time: '15 Sep 09:15',
      type: 'NORMAL',
      unread: false,
    },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  // Handler klik di luar dropdown untuk menutup popover
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

  // Mengambil nama pengguna secara dinamis dari berbagai kemungkinan key field database
  const displayName =
    user?.nama ||
    user?.name ||
    user?.nama_karyawan ||
    user?.nama_lengkap ||
    user?.full_name ||
    user?.fullname ||
    user?.username ||
    user?.user_name ||
    user?.nik ||
    'Pengguna';

  const avatarInitial = displayName.charAt(0).toUpperCase();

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

        {/* Dynamic Page Title / Breadcrumb */}
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {currentRoute.title}
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {currentRoute.subtitle}
          </p>
        </div>
      </div>

      {/* Right User Bar & Controls */}
      <div className="flex items-center gap-3">
        {/* Switcher Tema Gelap/Terang */}
        <ThemeToggle />

        {/* Icon Notifikasi & Popover Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Notifikasi"
            title="Notifikasi Sistem"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900 animate-pulse" />
            )}
          </button>

          {/* Popover Dropdown Notifikasi */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
              {/* Header Dropdown */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    Notifikasi Sistem
                  </h3>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                      {unreadCount} Baru
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-semibold"
                >
                  Tutup
                </button>
              </div>

              {/* List Notifikasi */}
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors flex items-start gap-3 ${
                      item.unread ? 'bg-indigo-50/30 dark:bg-indigo-950/10' : ''
                    }`}
                  >
                    <div
                      className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0 ${
                        item.type === 'WARNING'
                          ? 'bg-amber-500'
                          : item.type === 'CRITICAL'
                          ? 'bg-red-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                    <div className="flex-1 text-xs">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {item.title}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {item.time}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer Link */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 text-center">
                <Link
                  to="/reports"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Lihat Semua Riwayat Telemetri →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* User Info Badge (Menampilkan Nama & Role murni dari Database) */}
        <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold uppercase">
            {avatarInitial}
          </div>
          <div className="text-left text-xs">
            <div className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[160px]">
              {displayName}
            </div>
            <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium truncate max-w-[160px]">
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
