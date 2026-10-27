/**
 * @file Sidebar.jsx
 * @description Komponen Menu Navigasi Samping (Sidebar)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * PANDUAN PEMELIHARAAN (UNTUK DEVELOPER):
 * 1. Menambah Menu Baru: Cukup edit file `src/config/navigation.js`. Tambahkan item baru
 *    beserta path, ikon, dan permission role-nya. Sidebar ini otomatis menyesuaikan!
 * 2. Tampilan Responsif:
 *    - Desktop (layar lebar): Bisa dikecilkan (mode ciut/collapse 64px) atau dibuka lebar (240px).
 *    - Ponsel/Tablet (layar kecil): Tampil sebagai laci geser (drawer) dengan layar gelap penutup di belakangnya.
 * 3. Keamanan Hak Akses: Setiap role (Super Admin, IT Support, Guest, dll.) hanya melihat
 *    menu yang diizinkan sesuai fungsi `canAccessMenu`.
 */

import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { NAVIGATION_ITEMS } from '../../config/navigation';
import { showConfirmToast, showSuccessToast } from '../../utils/toast';
import { Footer } from './Footer';
import logoImg from '../../assets/images/media_1789701912967.png';

/**
 * Komponen Sidebar Navigasi Utama Aplikasi
 * 
 * @param {Object} props
 * @param {boolean} [props.isOpen=false] - Apakah laci menu di ponsel sedang terbuka
 * @param {Function} [props.onClose] - Fungsi untuk menutup laci menu ponsel saat link diklik
 * @param {boolean} [props.isCollapsed=false] - Apakah menu di layar laptop sedang dikecilkan
 * @param {Function} [props.onToggleCollapse] - Tombol untuk mengecilkan / melebarkan menu desktop
 * @param {Array<Object>} [props.items] - Daftar menu navigasi
 */
export const Sidebar = ({
  isOpen = false,
  onClose,
  isCollapsed = false,
  onToggleCollapse,
  items = NAVIGATION_ITEMS,
}) => {
  const { canAccessMenu, isGuest, logout } = useAuth();

  // Saat pengguna klik salah satu menu di ponsel, tutup lacinya otomatis agar tidak menutupi layar
  const handleNavClick = () => {
    if (onClose) onClose();
  };

  // Konfirmasi sebelum keluar agar pengguna tidak sengaja ter-logout
  const handleLogout = () => {
    if (onClose) onClose();
    showConfirmToast(
      'Konfirmasi Keluar Akun',
      isGuest
        ? 'Apakah Anda ingin keluar dari Mode Tamu?'
        : 'Apakah Anda yakin ingin keluar dari sistem SIGMA?',
      () => {
        logout();
        showSuccessToast('Anda telah berhasil keluar dari sistem.', 'Sampai Jumpa!');
      },
      'Ya, Keluar'
    );
  };

  // Saring menu agar hanya menampilkan menu yang boleh dibuka oleh hak akses pengguna saat ini
  const visibleMenus = items.filter((item) => {
    const permissionKey = item.permission || item.key;
    return canAccessMenu(permissionKey);
  });

  return (
    <>
      {/* Layar gelap transparan di belakang menu ponsel (klik di luar untuk menutup menu) */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden transition-opacity duration-300 ease-in-out"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Kontainer Utama Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ease-in-out flex flex-col justify-between shadow-xl ${
          /* Tampilan di ponsel (drawer buka/tutup) */
          isOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'
        } ${
          /* Tampilan di desktop (ciut 64px atau lebar 240px) */
          isCollapsed ? 'lg:w-16' : 'lg:w-60'
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Bagian Atas: Logo Rumah Sakit dan Nama Aplikasi */}
          <div className="h-16 flex items-center justify-between px-3.5 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
            <div className="flex items-center gap-3 overflow-hidden">
              {/* Logo Resmi RS Citra Husada */}
              <img
                src={logoImg}
                alt="Logo RS Citra Husada"
                className="w-10 h-10 object-contain drop-shadow-sm flex-shrink-0 transition-transform duration-200"
              />
              
              {/* Judul Aplikasi (Disembunyikan saat sidebar dalam mode ciut di layar lebar) */}
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  !isCollapsed
                    ? 'max-w-[170px] opacity-100 translate-x-0'
                    : 'lg:max-w-0 lg:opacity-0 lg:pointer-events-none lg:-translate-x-2'
                }`}
              >
                <h1 className="text-base font-extrabold tracking-wide text-slate-900 dark:text-white whitespace-nowrap flex items-center gap-1.5 leading-tight">
                  <span>SIGMA</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-black">IoT</span>
                </h1>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap leading-tight mt-0.5">
                  RS Citra Husada
                </p>
              </div>
            </div>

            {/* Tombol ciutkan/lebarkan sidebar di layar desktop */}
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden lg:flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label={isCollapsed ? "Buka Tampilan Sidebar" : "Perkecil Tampilan Sidebar"}
              title={isCollapsed ? "Buka Sidebar" : "Perkecil Sidebar"}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zM9 4v16" />
              </svg>
            </button>

            {/* Tombol silang untuk menutup menu di ponsel */}
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              aria-label="Tutup Menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Kotak Pengingat: Muncul hanya saat sedang masuk sebagai Tamu (Mode Tamu) */}
          {isGuest && (
            <div
              className={`m-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs transition-all duration-300 ease-in-out flex-shrink-0 overflow-hidden ${
                !isCollapsed
                  ? 'max-h-20 opacity-100 p-2.5'
                  : 'lg:max-h-0 lg:opacity-0 lg:p-0 lg:m-0 lg:border-0'
              }`}
            >
              <span className="font-bold block whitespace-nowrap">Mode Tamu</span>
              <span className="text-[10px] whitespace-nowrap">Hanya melihat data</span>
            </div>
          )}

          {/* Daftar Menu Navigasi */}
          <nav className="p-2 space-y-1 flex-1 overflow-y-auto overflow-x-hidden flex flex-col justify-between">
            <div className="space-y-1">
              {visibleMenus.map((menu) => (
                <NavLink
                  key={menu.key}
                  to={menu.path}
                  onClick={handleNavClick}
                  title={isCollapsed ? menu.label : undefined}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                      !isCollapsed ? 'px-3.5 justify-start' : 'lg:px-3 lg:justify-start px-3.5'
                    } ${
                      isActive
                        ? 'bg-indigo-600 text-white border border-indigo-500/50 shadow-md shadow-indigo-600/30 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                    }`
                  }
                >
                  {/* Ikon Menu */}
                  <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                    {menu.icon}
                  </div>

                  {/* Nama Menu */}
                  <span
                    className={`whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${
                      !isCollapsed
                        ? 'max-w-[200px] opacity-100 translate-x-0'
                        : 'lg:max-w-0 lg:opacity-0 lg:pointer-events-none lg:-translate-x-2'
                    }`}
                  >
                    {menu.label}
                  </span>
                </NavLink>
              ))}
            </div>

            {/* Tombol Keluar Akun (Logout) di bagian paling bawah menu */}
            <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                title={isCollapsed ? (isGuest ? 'Keluar Mode Tamu' : 'Keluar Akun') : undefined}
                className={`w-full relative flex items-center gap-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer bg-red-600 hover:bg-red-700 text-white border border-red-600 shadow-sm ${
                  !isCollapsed ? 'px-3.5 justify-start' : 'lg:px-3 lg:justify-start px-3.5'
                }`}
              >
                {/* Ikon Keluar */}
                <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </div>

                {/* Teks Tombol Keluar */}
                <span
                  className={`whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${
                    !isCollapsed
                      ? 'max-w-[200px] opacity-100 translate-x-0'
                      : 'lg:max-w-0 lg:opacity-0 lg:pointer-events-none lg:-translate-x-2'
                  }`}
                >
                  {isGuest ? 'Keluar Mode Tamu' : 'Keluar Akun'}
                </span>
              </button>
            </div>
          </nav>

          {/* Kaki Sidebar (Footer Copyright) */}
          <div
            className={`border-t border-slate-200 dark:border-slate-800 flex-shrink-0 overflow-hidden transition-all duration-300 ease-in-out ${
              !isCollapsed
                ? 'max-h-12 opacity-100 py-2.5 px-2 flex items-center justify-center'
                : 'lg:max-h-0 lg:opacity-0 lg:p-0'
            }`}
          >
            <Footer className="text-[8.5px] xl:text-[9px] tracking-tighter whitespace-nowrap" />
          </div>
        </div>
      </aside>
    </>
  );
};
