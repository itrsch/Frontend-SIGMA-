import { stopIndustrialAlarmSiren, stopTabTitleFlashing } from '../services/alarmNotificationHelper';
/* eslint-disable react-refresh/only-export-components */

import { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { setUnauthorizedCallback } from '../services/apiClient';
import { storage } from '../utils/storage';
import { resetAlarmPresentation } from '../utils/alarmState';
import { readSession } from '../utils/authSession';
import { startSessionLifecycle } from '../utils/sessionLifecycle';
import { notifyUnauthorized, sessionEndMessage } from '../utils/unauthorizedSession';
import { ROLES, hasMenuPermission } from '../constants/permissions';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionNotice, setSessionNotice] = useState('');

  const clearSession = useCallback(() => {
    stopIndustrialAlarmSiren();
    stopTabTitleFlashing();
    storage.clearAll();
    setUser(null);
    setToken(null);
  }, []);

  const handleUnauthorized = useCallback((details) => {
    notifyUnauthorized(details, storage.getToken, ({ code }) => {
      setSessionNotice(sessionEndMessage(code));
      clearSession();
    });
  }, [clearSession]);

  const logout = useCallback(async () => {
    stopIndustrialAlarmSiren();
    stopTabTitleFlashing();
    setSessionNotice('');
    const request = authService.logout();
    setUser(null);
    setToken(null);
    await request;
  }, []);

  useEffect(() => {
    let active = true;
    setUnauthorizedCallback(handleUnauthorized);
    const restore = async () => {
      const session = readSession(authService.getToken(), authService.getCurrentUser());
      if (!session) {
        clearSession();
        setLoading(false);
        return;
      }
      try {
        await authService.testProtectedStatus();
        if (active && storage.getToken() === session.token && readSession(session.token, session.user)) {
          setToken(session.token);
          setUser(session.user);
        }
      } catch (error) {
        if (active && storage.getToken() === session.token) {
          if (error.status === 401 || error.status === 0) clearSession();
          else if (readSession(session.token, session.user)) {
            setToken(session.token);
            setUser(session.user);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    restore();
    return () => {
      active = false;
      setUnauthorizedCallback(null);
    };
  }, [clearSession, handleUnauthorized]);

  useEffect(() => {
    if (!token || !user) return;
    const session = readSession(token, user);
    const timer = setTimeout(() => {
      if (storage.getToken() === token) clearSession();
    }, session ? Math.min(session.expiresAt - Date.now(), 2147483647) : 0);
    const checkSession = () => {
      const stored = readSession(storage.getToken(), storage.getUser());
      if (!stored) clearSession();
      else if (stored.token !== token) {
        setToken(stored.token);
        setUser(stored.user);
      }
    };
    window.addEventListener('focus', checkSession);
    window.addEventListener('storage', checkSession);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', checkSession);
      window.removeEventListener('storage', checkSession);
    };
  }, [token, user, clearSession]);

  useEffect(() => {
    if (!token || !user) return;
    return startSessionLifecycle({
      token,
      send: authService.sendSessionEvent,
      isCurrent: () => storage.getToken() === token && Boolean(readSession(token, user)),
      onUnauthorized: handleUnauthorized,
    });
  }, [token, user, handleUnauthorized]);

  const login = async (nik, password) => {
    const response = await authService.login(nik, password);
    resetAlarmPresentation(response.user);
    setSessionNotice('');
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

  const canAccessMenu = useCallback(
    (menuKey) => {
      const activeRole = user ? user.role : ROLES.GUEST;
      return hasMenuPermission(activeRole, menuKey);
    },
    [user]
  );

  const value = {
    sessionNotice,
    user,
    role: user ? user.role : ROLES.GUEST,
    token,
    isAuthenticated: !loading && Boolean(token && user),
    isGuest: user?.isGuest || user?.role === ROLES.GUEST,
    loading,
    login,
    logout,
    hasRole,
    canAccessMenu,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
