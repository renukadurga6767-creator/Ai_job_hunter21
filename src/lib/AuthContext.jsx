import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

const AuthContext = createContext();
const STORAGE_KEY = 'applyiq_profile';

function createDefaultProfile() {
  return {
    id: `local_${Date.now().toString(36)}`,
    full_name: 'Guest User',
    email: 'guest@applyiq.local',
    role: 'user',
    created_date: new Date().toISOString(),
  };
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // corrupt/unreadable storage — fall through and start fresh
  }
  const fresh = createDefaultProfile();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

/**
 * AuthProvider — this app runs entirely client-side with no auth backend.
 * "Auth" here is just a locally-stored profile (name/email) so the account
 * page and greetings have something to show; there's no real login/gate.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    setUser(loadProfile());
    setIsLoadingAuth(false);
  }, []);

  const updateProfile = useCallback((patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(loadProfile());
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isLoadingAuth,
      isAuthenticated: true,
      updateProfile,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
