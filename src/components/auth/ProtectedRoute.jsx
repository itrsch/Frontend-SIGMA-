/**
 * @file ProtectedRoute.jsx
 * @description Komponen Guard Rute Terproteksi & Pengontrol Akses RBAC
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Memastikan rute terproteksi hanya dapat diakses pengguna terautentikasi (atau Guest),
 * serta melakukan validasi hak akses role sebelum mengizinkan render halaman.
 */

import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LoadingSpinner } from '../ui/LoadingSpinner';

/**
 * Komponen Guard Rute React Router.
 * 
 * @param {Object} props - React props
 * @param {Array<string>} [props.allowedRoles=[]] - Array role yang diizinkan
 * @param {React.ReactNode} [props.children] - Child elements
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
