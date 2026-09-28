/**
 * @file Sidebar.jsx
 * @description Reusable Compact Mini Sidebar (Navigation Rail) dengan Temporary Hover Expansion
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Perilaku Utama:
 * - Always starts compact (64px / w-16) showing ONLY icons.
 * - Temporarily expands horizontally on hover/interaction (240px / w-60 overlay).
 * - Automatically collapses back to compact 64px state on mouse leave or after page navigation.
 * - Main content maintains maximum screen space (constant lg:pl-16).
 * - Active page clearly indicated in both compact and expanded states with high contrast & left bar indicator.
 * - Mobile layout uses temporary overlay drawer.
 */

import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { NAVIGATION_ITEMS } from '../../constants/navigation';
import logoImg from '../../assets/images/media_1789701912967.png';

/**
 * Komponen Compact Navigation Rail Sidebar.
 * 
 * @param {Object} props - React props
 * @param {boolean} [props.isOpen=false] - Status drawer navigasi mobile
 * @param {Function} [props.onClose] - Callback menutup drawer mobile
 * @param {Array<Object>} [props.items] - Array item navigasi (default: NAVIGATION_ITEMS)
 */
export const Sidebar = ({
  isOpen = false,
  onClose,
  items = NAVIGATION_ITEMS,
}) => {
  // State interaksi hover sementara (temporary expansion state)
  const [isHovered, setIsHovered] = useState(false);

  const { canAccessMenu, isGuest } = useAuth();

  /**
   * Handler saat item menu diklik:
   * 1. Tutup drawer mobile jika terbuka
   * 2. Langsung ciutkan sidebar kembali ke mode compact 64px
   */
  const handleNavClick = () => {
    if (onClose) onClose();
    setIsHovered(false);
  };

  // Filter item menu yang diizinkan sesuai RBAC role aktif
  const visibleMenus = items.filter((item) => {
    const permissionKey = item.permission || item.key;
    return canAccessMenu(permissionKey);
  });

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden transition-opacity duration-250 ease-in-out"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Navigation Rail Container (64px Compact default -> 240px Temporary Expansion on Hover) */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed top-0 left-0 z-50 h-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-r border-slate-200 dark:border-slate-800 transition-all duration-250 ease-in-out flex flex-col justify-between shadow-xl ${
          /* Mobile layout (Drawer) */
          isOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'
        } ${
          /* Desktop layout (64px Rail default, expands temporarily on hover) */
          isHovered ? 'lg:w-60 lg:shadow-2xl lg:shadow-slate-950/20' : 'lg:w-16'
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header & Logo Section */}
          <div className="h-16 flex items-center px-3.5 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
            <div className="flex items-center gap-3 overflow-hidden w-full">
              {/* Logo RS Citra Husada */}
              <img
                src={logoImg}
                alt="RS Citra Husada Logo"
                className="w-9 h-9 object-contain drop-shadow-sm flex-shrink-0"
              />
              
              {/* Application Brand Title (Visible only when expanded/hovered) */}
              <div
                className={`overflow-hidden transition-all duration-250 ease-in-out ${
                  isHovered
                    ? 'max-w-[200px] opacity-100 translate-x-0'
                    : 'lg:max-w-0 lg:opacity-0 lg:pointer-events-none lg:-translate-x-2'
                }`}
              >
                <h1 className="text-sm font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  SIGMA IoT
                </h1>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  RS Citra Husada
                </p>
              </div>
            </div>

            {/* Mobile Drawer Close Button */}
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

          {/* Guest Mode Indicator Badge */}
          {isGuest && (
            <div
              className={`m-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs transition-all duration-250 ease-in-out flex-shrink-0 overflow-hidden ${
                isHovered
                  ? 'max-h-20 opacity-100 p-2.5'
                  : 'lg:max-h-0 lg:opacity-0 lg:p-0 lg:m-0 lg:border-0'
              }`}
            >
              <span className="font-bold block whitespace-nowrap">Mode Guest</span>
              <span className="text-[10px] whitespace-nowrap">Akses Terbatas</span>
            </div>
          )}

          {/* Navigation Links List */}
          <nav className="p-2 space-y-1.5 flex-1 overflow-y-auto overflow-x-hidden">
            {visibleMenus.map((menu) => (
              <NavLink
                key={menu.key}
                to={menu.path}
                onClick={handleNavClick}
                title={!isHovered ? menu.label : undefined}
                className={({ isActive }) =>
                  `relative flex items-center gap-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    isHovered ? 'px-3.5 justify-start' : 'lg:px-3 lg:justify-start px-3.5'
                  } ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Active Left Indicator Bar */}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-300 dark:bg-indigo-400 rounded-r-full shadow-sm" />
                    )}

                    {/* Navigation Icon */}
                    <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                      {menu.icon}
                    </div>

                    {/* Navigation Label */}
                    <span
                      className={`whitespace-nowrap overflow-hidden transition-all duration-250 ease-in-out ${
                        isHovered
                          ? 'max-w-[200px] opacity-100 translate-x-0'
                          : 'lg:max-w-0 lg:opacity-0 lg:pointer-events-none lg:-translate-x-2'
                      }`}
                    >
                      {menu.label}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Sidebar Footer */}
          <div
            className={`border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500 text-center flex-shrink-0 overflow-hidden transition-all duration-250 ease-in-out ${
              isHovered
                ? 'max-h-12 opacity-100 p-3'
                : 'lg:max-h-0 lg:opacity-0 lg:p-0'
            }`}
          >
            Monitoring Server v1.0
          </div>
        </div>
      </aside>
    </>
  );
};
