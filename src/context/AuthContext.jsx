import { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/auth/authService';
import { setUnauthorizedCallback } from '../services/api/apiClient';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => authService.getToken());
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [loading] = useState(false);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setToken(null);
  }, []);

  useEffect(() => {
    // Register 401 callback to automatically trigger logout when session expires
    setUnauthorizedCallback(() => {
      logout();
    });
  }, [logout]);

  const login = async (nik, password) => {
    const response = await authService.login(nik, password);
    setToken(response.token);
    setUser(response.user);
    return response;
  };

  const hasRole = useCallback(
    (...allowedRoles) => {
      if (!user || !user.role) return false;
      if (allowedRoles.length === 0) return true;
      return allowedRoles.includes(user.role);
    },
    [user]
  );

  const value = {
    user,
    role: user ? user.role : null,
    token,
    isAuthenticated: Boolean(token && user),
    loading,
    login,
    logout,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
