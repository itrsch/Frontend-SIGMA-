/**
 * @file useAuth.js
 * @description Custom Hook untuk Mengakses Context Autentikasi (`AuthContext`)
 * Sistem Monitoring Ruang Server RS Citra Husada.
 */

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Hook kustom untuk membaca dan mengelola state autentikasi pengguna.
 * 
 * @returns {Object} Context value yang berisi (user, role, token, isAuthenticated, isGuest, login, loginAsGuest, logout, hasRole, canAccessMenu)
 * @throws {Error} Jika dipanggil di luar <AuthProvider>
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam <AuthProvider>');
  }
  return context;
};
