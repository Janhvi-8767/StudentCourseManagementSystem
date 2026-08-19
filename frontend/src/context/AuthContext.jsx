import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      if (savedUser && savedUser !== 'undefined') {
        const parsed = JSON.parse(savedUser);
        return parsed && parsed.role ? parsed : null;
      }
      return null;
    } catch (e) {
      console.error("Error parsing user from localStorage:", e);
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    const savedToken = localStorage.getItem('token');
    if (savedToken) {
      try {
        const savedUser = localStorage.getItem('user');
        if (!savedUser || savedUser === 'undefined') {
          // If token exists but user data is missing, clear both to avoid inconsistent state
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          return null;
        }
        const parsedUser = JSON.parse(savedUser);
        if (!parsedUser || !parsedUser.role) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          return null;
        }
        return savedToken;
      } catch (e) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return null;
      }
    }
    return null;
  });

  const [loading, setLoading] = useState(true);

  // Configure base API client
  const apiClient = axios.create({
    baseURL: 'http://localhost:8080',
  });

  // Attach token if present
  apiClient.interceptors.request.use(
    (config) => {
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Handle unauthorized response (auto logout)
  apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        logout();
      }
      return Promise.reject(error);
    }
  );

  useEffect(() => {
    // If token exists, verify validity or just set loading false
    setLoading(false);
  }, [token]);

  const login = (authToken, userDetails) => {
    setToken(authToken);
    setUser(userDetails);
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(userDetails));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, apiClient, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
