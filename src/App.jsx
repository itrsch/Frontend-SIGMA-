import Wave from './components/ui/Wave';
import { lazy, Suspense } from 'react';
import { MENU_PERMISSIONS } from './constants/permissions';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

const AppLayout = lazy(() => import('./components/layout/AppLayout').then((m) => ({ default: m.AppLayout })));

// Muat modul rute saat dibutuhkan untuk mengurangi ukuran bundel awal.
const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const SensorsPage = lazy(() => import('./pages/SensorsPage').then((m) => ({ default: m.SensorsPage })));
const UsersPage = lazy(() => import('./pages/UsersPage').then((m) => ({ default: m.UsersPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const HelpdeskPage = lazy(() => import('./pages/HelpdeskPage').then((m) => ({ default: m.HelpdeskPage })));
const AuditLogPage = lazy(() => import('./pages/AuditLogPage').then((m) => ({ default: m.AuditLogPage })));
const RestorePage = lazy(() => import('./pages/RestorePage').then((m) => ({ default: m.RestorePage })));
const ServerAccessPage = lazy(() => import('./pages/ServerAccessPage').then((m) => ({ default: m.ServerAccessPage })));
const Unauthorized = lazy(() => import('./pages/Unauthorized').then((m) => ({ default: m.Unauthorized })));

const PageFallback = () => (
  <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
    <Wave size={36} label="Memuat antarmuka" />
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <Toaster richColors position="top-right" closeButton style={{ fontFamily: "var(--font-sans)" }} />
        <BrowserRouter>
          <AuthProvider>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />

                <Route path="/login" element={<Login />} />

                <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                  <Route path="/dashboard" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.dashboard}><Dashboard /></ProtectedRoute>} />
                  <Route path="/alarms" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/alarm" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/sensors" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.sensors}><SensorsPage /></ProtectedRoute>} />
                  <Route path="/users" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.users}><UsersPage /></ProtectedRoute>} />
                  <Route path="/reports" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.reports}><ReportsPage /></ProtectedRoute>} />
                  <Route path="/helpdesk" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.helpdesk}><HelpdeskPage /></ProtectedRoute>} />
                  <Route path="/audit-log" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.auditLog}><AuditLogPage /></ProtectedRoute>} />
                  <Route path="/restore" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.restore}><RestorePage /></ProtectedRoute>} />
                  <Route path="/finger-access" element={<Navigate to="/server-access" replace />} />
                  <Route path="/server-access" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.serverAccess}><ServerAccessPage /></ProtectedRoute>} />
                </Route>

                <Route path="/unauthorized" element={<Unauthorized />} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
