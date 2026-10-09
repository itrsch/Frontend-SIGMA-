import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LandingPage } from './pages/landing/LandingPage';
import { Login } from './pages/auth/Login';
import { Dashboard } from './pages/dashboard/Dashboard';
import { SensorsPage } from './pages/sensors/SensorsPage';
import { UsersPage } from './pages/users/UsersPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { HelpdeskPage } from './pages/helpdesk/HelpdeskPage';
import { AuditLogPage } from './pages/audit/AuditLogPage';
import { Unauthorized } from './pages/Unauthorized';

function App() {
  return (
    <ThemeProvider>
      <Toaster richColors position="top-center" closeButton />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public Landing Page Route */}
            <Route path="/" element={<LandingPage />} />

            {/* Public Login Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected Application Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/sensors" element={<SensorsPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/helpdesk" element={<HelpdeskPage />} />
              <Route path="/audit-log" element={<AuditLogPage />} />
            </Route>

            {/* 403 Forbidden Route */}
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Fallback Redirection */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
