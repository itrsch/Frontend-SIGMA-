/**
 * @file ProtectedRoute.jsx
 * @description Komponen Guard Rute Terproteksi & Pengontrol Akses RBAC
 */

import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LoadingSpinner } from '../ui/LoadingSpinner';

/**
 * Komponen Guard Rute React Router.
 * 
 * @param {Object} props 
 * @param {Array<string>} [props.allowedRoles=[]] 
 * @param {React.ReactNode} [props.children] 
 */
export const ProtectedRoute = ({ allowedRoles = [], children }) => {
  const { isAuthenticated, loading, hasRole } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner label="Memeriksa sesi pengguna..." />;
  }

  // Jika tidak terautentikasi (bukan user JWT & bukan Guest), arahkan ke /login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Jika role pengguna tidak termasuk dalam allowedRoles, arahkan ke 403 Forbidden
  if (allowedRoles.length > 0 && !hasRole(...allowedRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children ? children : <Outlet />;
};
