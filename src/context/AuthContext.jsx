import React, { createContext, useEffect, useState } from 'react';
import { request } from '../api/client';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const fetchCurrentUser = async (activeToken) => {
    if (!activeToken) {
      throw new Error('Missing auth token');
    }

    const response = await request('/auth/me', {
      headers: {
        Authorization: `Bearer ${activeToken}`,
      },
    });

    if (!response.ok) {
      throw new Error('Не удалось получить профиль');
    }

    const profile = await response.json();
    setUser(profile);
    localStorage.setItem('email', profile.email);
    localStorage.setItem('role', profile.role);
    return profile;
  };

  useEffect(() => {
    const savedToken = localStorage.getItem('token');

    if (!savedToken) {
      setAuthLoading(false);
      return;
    }

    const restoreSession = async () => {
      try {
        setToken(savedToken);
        await fetchCurrentUser(savedToken);
      } catch (error) {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        localStorage.removeItem('role');
      } finally {
        setAuthLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (email, password) => {
    try {
      const params = new URLSearchParams({ username: email, password });
      const response = await request('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
      });

      if (response.ok) {
        const data = await response.json();
        setToken(data.access_token);
        localStorage.setItem('token', data.access_token);
        await fetchCurrentUser(data.access_token);
        return { success: true };
      }

      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.detail || 'Неверные данные' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const register = async (email, password) => {
    try {
      const response = await request('/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        setToken(data.access_token);
        localStorage.setItem('token', data.access_token);
        await fetchCurrentUser(data.access_token);
        return { success: true };
      }

      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.detail || 'Email уже зарегистрирован' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('role');
  };

  const refreshUser = async () => {
    if (!token) {
      return null;
    }

    return fetchCurrentUser(token);
  };

  return (
    <AuthContext.Provider value={{ user, token, authLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};
