
import { NavLink } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { getRoleStyle, getInitials } from '../../utils/roleColor';
import { useAuth } from '../../hooks/useAuth';
import { NAVIGATION_ITEMS } from '../../config/navigation';
import { showSuccessToast } from '../../utils/toast';
import { showLogoutConfirmation } from '../../utils/swal';
import { Footer } from './Footer';
import logoImg from '../../assets/images/media_1789701912967.png';

export const Sidebar = ({
  isOpen = false,
  onClose,
  isCollapsed = false,
  onToggleCollapse,
  items = NAVIGATION_ITEMS,
  compactMobile,
  notificationSlotRef,
}) => {
  const { canAccessMenu, isGuest, logout, user, role } = useAuth();
  const { toggleTheme } = useTheme();
  const displayName = isGuest ? 'Tamu Publik' : user?.nama_lengkap || user?.nama || user?.name || 'Petugas';
  const displayRole = isGuest ? 'Guest' : user?.role || role || 'Staf';

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  // Minta konfirmasi agar pengguna tidak keluar tanpa sengaja.
  const handleLogout = async () => {
    if (onClose) onClose();
    if (await showLogoutConfirmation()) {
      await logout();
      showSuccessToast('Anda telah berhasil keluar dari sistem.', 'Sampai Jumpa!');
    }
  };

  const visibleMenus = items.filter((item) => {
    const permissionKey = item.permission || item.key;
    return canAccessMenu(permissionKey);
  });

  return (
    <>
      {isOpen && (
        <div
          className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 ease-in-out ${compactMobile ? "bg-slate-900/10" : "bg-slate-900/60 backdrop-blur-sm"}`}
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed top-0 left-0 z-40 h-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ease-in-out flex flex-col justify-between ${compactMobile ? 'max-lg:max-w-[82vw] max-lg:rounded-br-3xl max-lg:bg-white max-lg:shadow-xl dark:max-lg:bg-slate-900' : ''} ${
          isOpen ? 'translate-x-0 w-64' : 'max-lg:invisible -translate-x-full lg:translate-x-0'
        } ${
          isCollapsed ? 'lg:w-16' : 'lg:w-60'
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          <div className="h-16 flex items-center justify-between px-3.5 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
            <div className="flex items-center gap-3 overflow-hidden">
              <img
                src={logoImg}
                alt="Logo RS Citra Husada"
                className="w-10 h-10 object-contain drop-shadow-sm flex-shrink-0 transition-transform duration-200"
              />
              
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  !isCollapsed
                    ? 'max-w-[170px] opacity-100 translate-x-0'
                    : 'lg:max-w-0 lg:opacity-0 lg:pointer-events-none lg:-translate-x-2'
                }`}
              >
                <h1 className="text-base font-extrabold tracking-wide text-slate-900 dark:text-white whitespace-nowrap flex items-center gap-1.5 leading-tight max-lg:text-ui-title">
                  <span>SIGMA</span>
                  <span className="text-blue-600 dark:text-blue-400 font-black">IoT</span>
                </h1>
                <p className="text-ui-body font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap leading-tight mt-0.5 max-lg:text-ui-body">
                  RS Citra Husada
                </p>
              </div>
            </div>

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


          {compactMobile && (
            <div className="mx-3 mt-2 flex items-center gap-2 rounded-xl bg-blue-50 p-2 dark:bg-slate-800 lg:hidden">
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${getRoleStyle(displayRole).avatar}`}>
                {getInitials(displayName)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold max-lg:text-ui-body">{displayName}</p>
                <p className="truncate text-ui-meta text-slate-500 dark:text-slate-400">{displayRole}</p>
              </div>
            </div>
          )}
          <nav className="p-2 space-y-1 flex-1 overflow-y-auto overflow-x-hidden flex flex-col justify-between">
            <div className="flex-1 space-y-1">
              {visibleMenus.map((menu) => (
                <NavLink
                  key={menu.key}
                  to={menu.path}
                  onClick={handleNavClick}
                  title={isCollapsed ? menu.label : undefined}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer border ${
                      !isCollapsed ? 'px-3.5 justify-start' : 'lg:px-3 lg:justify-start px-3.5'
                    } ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-500/50   font-bold'
                        : 'border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                    }`
                  }
                >
                  <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                    {menu.icon}
                  </div>

                  <span
                    className={`whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${
                      !isCollapsed
                        ? 'max-w-[200px] opacity-100 translate-x-0'
                        : 'lg:max-w-0 lg:opacity-0 lg:pointer-events-none lg:-translate-x-2'
                    }`}
                  >
                    {menu.label}
                  </span>
                  {compactMobile && menu.key !== 'dashboard' && (
                    <svg className="ml-auto size-3 shrink-0 text-slate-400 lg:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="m9 5 7 7-7 7" />
                    </svg>
                  )}
                </NavLink>
              ))}
            </div>

            {compactMobile && (
              <div className="mt-2 space-y-1 border-t border-slate-200 pt-2 dark:border-slate-800 lg:hidden">
                {!isGuest && <div ref={notificationSlotRef} />}
                <button type="button" onClick={toggleTheme} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">
                  <span className="w-5 text-center text-base leading-none text-amber-500" aria-hidden="true">&#9728;</span>
                  Tema
                </button>
              </div>
            )}
            <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={handleLogout}
                title={isCollapsed ? (isGuest ? 'Keluar Mode Tamu' : 'Keluar Akun') : undefined}
                className={`w-full relative flex items-center gap-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer bg-red-600 hover:bg-red-700 text-white border border-red-600  ${
                  !isCollapsed ? 'px-3.5 justify-start' : 'lg:px-3 lg:justify-start px-3.5'
                }`}
              >
                <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </div>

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
