import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('agri_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('agri_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMe = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        setUser(res.data.data.user);
        setProfile(res.data.data.profile);
        localStorage.setItem('agri_user', JSON.stringify(res.data.data.user));
      } catch (err) {
        console.error('Failed to verify token:', err);
        logout();
      } finally {
        setLoading(false);
      }
    };

    fetchMe();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: newToken, user: userData, profile: profileData, redirectUrl } = res.data.data;
    localStorage.setItem('agri_token', newToken);
    localStorage.setItem('agri_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    setProfile(profileData);
    return { user: userData, redirectUrl };
  };

  const registerFarmer = async (formData) => {
    const res = await api.post('/auth/register/farmer', formData);
    const { token: newToken, user: userData, profile: profileData, redirectUrl } = res.data.data;
    localStorage.setItem('agri_token', newToken);
    localStorage.setItem('agri_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
    setProfile(profileData);
    return { user: userData, redirectUrl };
  };

  const registerOfficer = async (formData) => {
    const res = await api.post('/auth/register/officer', formData);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('agri_token');
    localStorage.removeItem('agri_user');
    setToken(null);
    setUser(null);
    setProfile(null);
  };

  const isFarmer = user?.role === 'FARMER';
  const isOfficer = user?.role === 'AGRICULTURAL_OFFICER';
  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        loading,
        login,
        registerFarmer,
        registerOfficer,
        logout,
        isFarmer,
        isOfficer,
        isAdmin,
        setUser,
        setProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
