import { MENU_PERMISSIONS } from './constants/permissions';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { AlarmsPage } from './pages/AlarmsPage';
import { SensorsPage } from './pages/SensorsPage';
import { UsersPage } from './pages/UsersPage';
import { ReportsPage } from './pages/ReportsPage';
import { HelpdeskPage } from './pages/HelpdeskPage';
import { AuditLogPage } from './pages/AuditLogPage';
import { Unauthorized } from './pages/Unauthorized';

function App() {
  return (
    <ErrorBoundary>
    <ThemeProvider>
      <Toaster richColors position="top-right" closeButton />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public Landing Page Route */}
            <Route path="/" element={<LandingPage />} />

            {/* Public Login Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected Application Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.dashboard}><Dashboard /></ProtectedRoute>} />
              <Route path="/alarms" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.alarms}><AlarmsPage /></ProtectedRoute>} />
              <Route path="/alarm" element={<Navigate to="/alarms" replace />} />
              <Route path="/sensors" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.sensors}><SensorsPage /></ProtectedRoute>} />
              <Route path="/users" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.users}><UsersPage /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.reports}><ReportsPage /></ProtectedRoute>} />
              <Route path="/helpdesk" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.helpdesk}><HelpdeskPage /></ProtectedRoute>} />
              <Route path="/audit-log" element={<ProtectedRoute allowedRoles={MENU_PERMISSIONS.auditLog}><AuditLogPage /></ProtectedRoute>} />
            </Route>

            {/* 403 Forbidden Route */}
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Fallback Redirection */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
