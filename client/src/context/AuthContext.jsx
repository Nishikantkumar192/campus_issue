import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import axiosClient, { TOKEN_STORAGE_KEY } from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const persistSession = useCallback((nextToken, nextUser, unread = 0) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
    setUnreadNotifications(unread);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setUnreadNotifications(0);
  }, []);

  const refreshMe = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!activeToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await axiosClient.get('/auth/me');
      setUser(data.user);
      setUnreadNotifications(data.unreadNotifications || 0);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('cp:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('cp:unauthorized', handleUnauthorized);
  }, [logout]);

  const login = async (email, password) => {
    const { data } = await axiosClient.post('/auth/login', { email, password });
    persistSession(data.token, data.user, 0);
    await refreshMe();
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await axiosClient.post('/auth/register', payload);
    persistSession(data.token, data.user, 0);
    return data.user;
  };

  const demoLogin = async (role) => {
    const { data } = await axiosClient.post('/auth/demo-login', { role });
    persistSession(data.token, data.user, 0);
    await refreshMe();
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        unreadNotifications,
        setUnreadNotifications,
        login,
        register,
        demoLogin,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
