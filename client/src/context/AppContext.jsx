import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axiosInstance from '../utils/axios';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [role,    setRole]    = useState(() => localStorage.getItem('fin_role') || null);
  const [theme,   setTheme]   = useState(() => localStorage.getItem('fin_theme') || 'dark');
  const [loading, setLoading] = useState(true);
  const [toast,   setToast]   = useState(null); // { message, severity }

  useEffect(() => {
    axiosInstance.get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        setRole((prev) => prev || res.data.user.role);
      })
      .catch(() => { setUser(null); setRole(null); })
      .finally(() => setLoading(false));
  }, []);

  const showToast = useCallback((message, severity = 'success') => {
    setToast({ message, severity });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const login = useCallback((userData) => {
    setUser(userData);
    setRole((prev) => prev || userData.role);
  }, []);

  const logout = useCallback(async () => {
    try { await axiosInstance.post('/auth/logout'); } catch {}
    setUser(null);
    setRole(null);
    localStorage.removeItem('fin_role');
  }, []);

  const switchRole = useCallback((newRole) => {
    setRole(newRole);
    localStorage.setItem('fin_role', newRole);
    showToast(`Switched to ${newRole} mode`, 'info');
  }, [showToast]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('fin_theme', next);
      return next;
    });
  }, []);

  return (
    <AppContext.Provider value={{
      user, role, isAdmin: role === 'admin',
      theme, loading, toast,
      login, logout, switchRole, toggleTheme, showToast,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
