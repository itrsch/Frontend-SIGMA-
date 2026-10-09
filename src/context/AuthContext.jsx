/* eslint-disable react-refresh/only-export-components */
/**
 * @file AuthContext.jsx
 * @description Context Provider Autentikasi & Pengelolaan Sesi Pengguna
 * Sistem Monitoring Ruang Server RS Citra Husada.
 * 
 * Mengelola state token JWT, profil pengguna terautentikasi, mode Guest/Tamu,
 * serta registrasi callback otomatis saat token kadaluarsa (HTTP 401).
 */

import { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/auth/authService';
import { setUnauthorizedCallback } from '../services/api/apiClient';
import { ROLES, hasMenuPermission } from '../constants/permissions';

export const AuthContext = createContext(null);

/**
 * Provider komponen autentikasi global aplikasi.
 * 
 * @param {Object} props - React props
 * @param {React.ReactNode} props.children - Child components
 */
export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => authService.getToken());
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [loading] = useState(false);

  /**
   * Fungsi Logout pengguna dari sistem.
   * Membersihkan storage lokal dan mengosongkan state token & user.
   */
  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setToken(null);
  }, []);

  useEffect(() => {
    // Daftarkan callback 401 ke apiClient agar otomatis logout saat sesi kadaluarsa
    setUnauthorizedCallback(() => {
      logout();
    });
  }, [logout]);

  /**
   * Mengautentikasi pengguna menggunakan NIK Karyawan & Password via API Backend.
   * 
   * @param {string} nik - NIK Karyawan
   * @param {string} password - Password akun
   * @returns {Promise<Object>} Response data autentikasi (token, user, message)
   */
  const login = async (nik, password) => {
    const response = await authService.login(nik, password);
    setToken(response.token);
    setUser(response.user);
    return response;
  };

  /**
   * Mengaktifkan Mode Sesi Guest / Tamu via backend Go (NIK guest / pass guest123).
   */
  const loginAsGuest = useCallback(async () => {
    try {
      const response = await authService.login('guest', 'guest123');
      setToken(response.token);
      setUser({ ...response.user, isGuest: true });
    } catch {
      // Fallback jika backend offline
      const guestUser = {
        nik: 'guest',
        nama: 'Tamu / Guest',
        role: ROLES.GUEST,
        isGuest: true,
      };
      setUser(guestUser);
      setToken('guest-demo-token');
    }
  }, []);

  /**
   * Memeriksa apakah pengguna memiliki salah satu role yang diizinkan.
   * 
   * @param {...string} allowedRoles - Daftar role yang diperbolehkan
   * @returns {boolean} True jika role sesuai
   */
  const hasRole = useCallback(
    (...allowedRoles) => {
      if (!user || !user.role) return false;
      if (allowedRoles.length === 0) return true;
      return allowedRoles.includes(user.role);
    },
    [user]
  );

  /**
   * Memeriksa apakah role pengguna aktif memiliki izin mengakses kunci menu tertentu.
   * 
   * @param {string} menuKey - Kunci nama menu (contoh: 'dashboard', 'sensors', 'reports')
   * @returns {boolean} True jika diizinkan
   */
  const canAccessMenu = useCallback(
    (menuKey) => {
      const activeRole = user ? user.role : ROLES.GUEST;
      return hasMenuPermission(activeRole, menuKey);
    },
    [user]
  );

  const value = {
    user,
    role: user ? user.role : ROLES.GUEST,
    token,
    isAuthenticated: Boolean(user),
    isGuest: user?.isGuest || user?.role === ROLES.GUEST,
    loading,
    login,
    loginAsGuest,
    logout,
    hasRole,
    canAccessMenu,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
