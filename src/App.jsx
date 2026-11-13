import { lazy, Suspense } from 'react';
import { MENU_PERMISSIONS } from './constants/permissions';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Route Lazy Loading untuk optimasi performa dan pemangkasan initial bundle size
const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const SensorsPage = lazy(() => import('./pages/SensorsPage').then((m) => ({ default: m.SensorsPage })));
const UsersPage = lazy(() => import('./pages/UsersPage').then((m) => ({ default: m.UsersPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const HelpdeskPage = lazy(() => import('./pages/HelpdeskPage').then((m) => ({ default: m.HelpdeskPage })));
const AuditLogPage = lazy(() => import('./pages/AuditLogPage').then((m) => ({ default: m.AuditLogPage })));
const RestorePage = lazy(() => import('./pages/RestorePage').then((m) => ({ default: m.RestorePage })));
const FingerAccessPage = lazy(() => import('./pages/FingerAccessPage').then((m) => ({ default: m.FingerAccessPage })));
const Unauthorized = lazy(() => import('./pages/Unauthorized').then((m) => ({ default: m.Unauthorized })));

const PageFallback = () => (
  <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 border-2 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Memuat antarmuka...</span>
    </div>
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <Toaster richColors position="top-right" closeButton />
        <BrowserRouter>
          <AuthProvider>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                {/* Public Landing Page Route */}
                <Route path="/" element={<LandingPage />} />

                {/* Public Login Route */}
                <Route path="/login" element={<Login />} />

                {/* Protected Application Routes */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/dashboard" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.dashboard}><Dashboard /></ProtectedRoute>} />
                  <Route path="/alarms" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/alarm" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/sensors" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.sensors}><SensorsPage /></ProtectedRoute>} />
                  <Route path="/users" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.users}><UsersPage /></ProtectedRoute>} />
                  <Route path="/reports" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.reports}><ReportsPage /></ProtectedRoute>} />
                  <Route path="/helpdesk" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.helpdesk}><HelpdeskPage /></ProtectedRoute>} />
                  <Route path="/audit-log" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.auditLog}><AuditLogPage /></ProtectedRoute>} />
                  <Route path="/restore" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.restore}><RestorePage /></ProtectedRoute>} />
                  <Route path="/finger-access" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.fingerAccess}><FingerAccessPage /></ProtectedRoute>} />
                </Route>

                {/* 403 Forbidden Route */}
                <Route path="/unauthorized" element={<Unauthorized />} />

                {/* Fallback Redirection */}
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
