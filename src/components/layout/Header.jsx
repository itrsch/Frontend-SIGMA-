/**
 * @file Header.jsx
 * @description Komponen Bilah Atas (Top Bar / Header)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * PANDUAN PEMELIHARAAN (UNTUK DEVELOPER):
 * 1. Judul & Subjudul Dinamis: Membaca rute aktif via `useLocation()` dan mencocokkannya ke `ROUTE_INFO`.
 *    Jika Anda menambah halaman baru di router, tambahkan judulnya di objek `ROUTE_INFO` di bawah ini.
 * 2. Suara Alarm Web Audio: Menggunakan Web Audio API sintetis bawaan peramban (`AudioContext`).
 *    Bunyi tidak memerlukan file MP3 eksternal sehingga selalu instan dan tidak membebani kuota.
 * 3. Notifikasi Baru: Popover lonceng menampilkan peringatan terbaru dan tombol "Tes Alarm" untuk menguji suara.
 */

import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ThemeToggle } from '../ui/ThemeToggle';
import { showSuccessToast, showWarningToast } from '../../utils/toast';

/**
 * Daftar Judul dan Keterangan Halaman berdasarkan URL / Rute
 */
const ROUTE_INFO = {
  '/dashboard': {
    title: 'Dashboard Pemantauan',
    subtitle: 'Kondisi Ruang Server RS Citra Husada Terkini',
  },
  '/alarms': {
    title: 'Alarm & Peringatan',
    subtitle: 'Daftar Peringatan dan Riwayat Kejadian Ruang Server',
  },
  '/alarm': {
    title: 'Alarm & Peringatan',
    subtitle: 'Daftar Peringatan dan Riwayat Kejadian Ruang Server',
  },
  '/sensors': {
    title: 'Pengaturan Sensor',
    subtitle: 'Kelola dan Pantau Semua Sensor yang Terpasang',
  },
  '/users': {
    title: 'Manajemen Akun Staf',
    subtitle: 'Pengaturan Akses Pengguna dan Hak Akses Role',
  },
  '/reports': {
    title: 'Laporan & Rekapitulasi',
    subtitle: 'Unduh dan Lihat Catatan Riwayat Sensor',
  },
  '/helpdesk': {
    title: 'Bantuan & Penanganan Masalah',
    subtitle: 'Daftar Tiket Kendala Ruang Server',
  },
  '/audit-log': {
    title: 'Catatan Aktivitas Pengguna',
    subtitle: 'Jejak Rekam Masuk dan Tindakan di Aplikasi',
  },
};

/**
 * Memutar bunyi alarm peringatan singkat (beep 880Hz) menggunakan audio sintetis peramban
 */
const playAlarmBeepSound = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime); // Volume lembut dan nyaman (8%)

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.25); // Bunyi berdurasi 0.25 detik
  } catch (err) {
    console.log('Audio otomatis dibatasi oleh aturan peramban:', err);
  }
};

/**
 * Komponen Header Atas Aplikasi
 */
export const Header = ({ onToggleMobileSidebar, isSidebarCollapsed = false, onToggleSidebar }) => {
  const { user, role, isGuest } = useAuth();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  // Contoh data notifikasi yang ditampilkan pada lonceng
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Peringatan Suhu Ruangan',
      desc: 'Sensor SUHU-01 mencatat 26.5 °C (Mendekati batas aman)',
      time: 'Baru saja',
      type: 'WARNING',
      unread: true,
    },
    {
      id: 2,
      title: 'Pemeriksaan Rutin Server',
      desc: 'Semua 9 sensor berfungsi dan terhubung dengan normal ke sistem.',
      time: '1 jam lalu',
      type: 'INFO',
      unread: false,
    },
  ]);

  // Tutup kotak notifikasi jika pengguna mengklik di luar area popover
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Hitung berapa pesan yang belum dibaca
  const unreadCount = notifications.filter((n) => n.unread).length;

  // Tombol simulasi tes alarm untuk memeriksa apakah suara berfungsi dengan baik
  const handleSimulateIncomingAlarm = () => {
    playAlarmBeepSound();
    const newAlarm = {
      id: Date.now(),
      title: 'Uji Coba Alarm Berhasil',
      desc: 'Suara alarm dan notifikasi sistem beroperasi dengan baik.',
      time: 'Baru saja',
      type: 'WARNING',
      unread: true,
    };
    setNotifications((prev) => [newAlarm, ...prev]);
    showWarningToast('Uji coba bunyi alarm berhasil dijalankan.', 'Tes Bunyi');
  };

  // Ambil judul halaman yang sesuai dengan halaman yang sedang dibuka
  const currentRoute = ROUTE_INFO[location.pathname] || {
    title: 'Sistem Pemantauan Ruang Server',
    subtitle: 'RS Citra Husada',
  };

  // Inisial nama staf untuk lingkaran avatar
  const displayName = isGuest ? 'Tamu Publik' : user?.nama_lengkap || user?.nama || 'Petugas';
  const avatarInitial = (displayName || 'P').charAt(0).toUpperCase();

  return (
    <header className="h-16 px-4 sm:px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-30 transition-colors duration-200">
      {/* Sisi Kiri: Tombol Pembuka Menu Ponsel & Judul Halaman */}
      <div className="flex items-center gap-3">
        {/* Tombol buka menu di ponsel */}
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Buka Menu Samping"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Teks Judul & Keterangan Singkat Halaman */}
        <div className="flex flex-col text-left">
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
            {currentRoute.title}
          </h1>
          <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-tight hidden sm:block">
            {currentRoute.subtitle}
          </p>
        </div>
      </div>

      {/* Sisi Kanan: Sakelar Tema Gelap/Terang, Lonceng Notifikasi, dan Profil Singkat */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Tombol Ganti Mode Gelap / Terang */}
        <ThemeToggle />

        {/* Lonceng Notifikasi */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors relative"
            aria-label="Notifikasi Sistem"
            title="Pemberitahuan Sistem"
          >
            <svg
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
            {/* Titik merah penanda ada pesan baru */}
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {/* Kotak Popover Notifikasi Saat Lonceng Diklik */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
              {/* Header Kotak Notifikasi */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    Pemberitahuan Sistem
                  </h3>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                      {unreadCount} Baru
                    </span>
                  )}
                </div>

                {/* Tombol Coba Bunyi Alarm */}
                <button
                  type="button"
                  onClick={handleSimulateIncomingAlarm}
                  className="px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-bold transition-colors cursor-pointer"
                  title="Uji coba suara peringatan di komputer"
                >
                  ⚡ Tes Suara Alarm
                </button>
              </div>

              {/* Daftar Pesan Masuk */}
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors flex items-start gap-3 ${
                      item.unread ? 'bg-indigo-50/30 dark:bg-indigo-950/10' : ''
                    }`}
                  >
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

              {/* Tautan ke Halaman Riwayat */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 text-center">
                <Link
                  to="/reports"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Lihat Semua Riwayat Sensor →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Kotak Informasi Profil Pengguna */}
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
      </div>
    </header>
  );
};
