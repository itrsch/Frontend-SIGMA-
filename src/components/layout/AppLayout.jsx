
import { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { PageLoading } from '../ui/LoadingSpinner';

export const AppLayout = () => {
  const location = useLocation();
  const compactMobile = ['/dashboard', '/sensors', '/users', '/helpdesk', '/reports', '/audit-log', '/restore', '/server-access'].includes(location.pathname);
  const [mobileNotificationSlot, setMobileNotificationSlot] = useState(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300 ${compactMobile ? 'max-lg:bg-[#edf3fa] dark:max-lg:bg-slate-950' : ''}`}>
      <Sidebar
        compactMobile={compactMobile}
        notificationSlotRef={setMobileNotificationSlot}
        isOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
      />

      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
          isSidebarCollapsed ? 'lg:pl-16' : 'lg:pl-60'
        }`}
      >
        <Header
          onToggleMobileSidebar={() => setIsMobileOpen((prev) => !prev)}
          compactMobile={compactMobile}
          mobileSidebarOpen={isMobileOpen}
          mobileNotificationSlot={isMobileOpen && compactMobile ? mobileNotificationSlot : null}
          onMobileNotification={() => setIsMobileOpen(false)}
        />
        <main
          key={location.pathname}
          className={`relative flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-page-smooth focus:outline-none ${compactMobile ? 'max-sm:pt-2' : ''} ${location.pathname === '/dashboard' ? 'dashboard-content' : ''}`}
        >
          <Suspense fallback={<PageLoading label="Memuat halaman" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};
