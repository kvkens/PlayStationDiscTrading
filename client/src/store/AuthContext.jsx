import { createContext, useContext, useState, useCallback } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');

  const saveAuth = useCallback((t, u) => {
    localStorage.setItem('token', t);
    localStorage.setItem('user', JSON.stringify(u));
    setToken(t);
    setUser(u);
  }, []);

  const login = useCallback(
    async (payload) => {
      const data = await api.login(payload);
      saveAuth(data.token, data.user);
      return data.user;
    },
    [saveAuth]
  );

  const register = useCallback(
    async (payload) => {
      const data = await api.register(payload);
      saveAuth(data.token, data.user);
      return data.user;
    },
    [saveAuth]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
  }, []);

  // 拉取最新用户信息（如点卡余额）
  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('token')) return null;
    const u = await api.me();
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth 必须在 AuthProvider 内使用');
  return ctx;
}
