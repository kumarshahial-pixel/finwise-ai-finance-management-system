import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('finwise_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('finwise_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('finwise_token')));
  const [darkMode, setDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('finwise_theme');
    return savedTheme === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('finwise_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('finwise_theme', 'light');
    }
  }, [darkMode]);

  const loadUser = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await authAPI.getMe();
      setUser(data.user);
      localStorage.setItem('finwise_user', JSON.stringify(data.user));
      if (data.user.themePreference === 'dark') setDarkMode(true);
      if (data.user.themePreference === 'light') setDarkMode(false);
    } catch {
      setToken(null);
      setUser(null);
      localStorage.removeItem('finwise_token');
      localStorage.removeItem('finwise_user');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    localStorage.setItem('finwise_token', data.token);
    localStorage.setItem('finwise_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const { data } = await authAPI.register(payload);
    localStorage.setItem('finwise_token', data.token);
    localStorage.setItem('finwise_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('finwise_token');
    localStorage.removeItem('finwise_user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('finwise_user', JSON.stringify(updatedUser));
    if (updatedUser.themePreference === 'dark') setDarkMode(true);
    if (updatedUser.themePreference === 'light') setDarkMode(false);
  };

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        darkMode,
        toggleDarkMode,
        setDarkMode,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
