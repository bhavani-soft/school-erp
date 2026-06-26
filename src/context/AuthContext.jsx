import React, { createContext, useState, useContext } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("school_erp_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [error, setError] = useState(null);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await api.post('/login', { email, password });
      if (res.data.status === 'success') {
        const userSession = res.data.user;
        const token = res.data.token;
        setUser(userSession);
        localStorage.setItem("school_erp_user", JSON.stringify(userSession));
        localStorage.setItem("school_erp_token", token);
        
        // If logged in user belongs to a specific school, set it as the active context
        if (userSession.schoolId && userSession.schoolId !== 'ALL') {
          localStorage.setItem("active_school_id", userSession.schoolId);
        }
        return userSession;
      } else {
        setError(res.data.message || "Invalid credentials.");
        return null;
      }
    } catch (err) {
      console.error("Authentication failed:", err);
      setError(err.response?.data?.message || "Connection to authentication backend failed.");
      return null;
    }
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } catch (err) {
      console.warn("Server-side logout failed:", err.message);
    }
    setUser(null);
    localStorage.removeItem("school_erp_user");
    localStorage.removeItem("school_erp_token");
    localStorage.removeItem("active_school_id");
  };

  return (
    <AuthContext.Provider value={{
      user,
      error,
      isAuthenticated: !!user,
      login,
      logout,
      role: user ? user.role : null
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
