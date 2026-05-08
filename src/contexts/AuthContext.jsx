import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const signIn = (email, password) => {
    if (email === 'demo@company.com' && password === 'demo123') {
      const userData = {
        email: email,
        name: 'Demo Employee',
        id: 'demo-user'
      };
      
      localStorage.setItem('currentUser', JSON.stringify(userData));
      setUser(userData);
      return true;
    }
    return false;
  };

  const signOut = () => {
    localStorage.removeItem('currentUser');
    setUser(null);
  };

  const value = {
    user,
    signIn,
    signOut,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};