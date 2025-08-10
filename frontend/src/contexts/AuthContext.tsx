import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI } from '@/services/api';

const getAuthToken = (): string | null => {
  return localStorage.getItem('authToken');
};

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  isVerified: boolean;
  lastLogin?: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  signUp: (email: string, password: string, name: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(getAuthToken());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated on app load
    const checkAuth = async () => {
      try {
        if (authAPI.isAuthenticated()) {
          const response = await authAPI.getCurrentUser();
          if (response.success) {
            setUser(response.data.user);
            setToken(getAuthToken());
          } else {
            // Token is invalid, remove it
            authAPI.logout();
            setToken(null);
          }
        } else {
          setToken(null);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        authAPI.logout();
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const signUp = async (email: string, password: string, name: string) => {
    try {
      const response = await authAPI.signup({ name, email, password });
      if (response.success) {
        setUser(response.data.user);
        setToken(getAuthToken());
      }
      return { error: response.success ? null : response.message };
    } catch (error: any) {
      console.error('Signup error:', error);
      return { error: { message: error.message || 'Signup failed' } };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await authAPI.login({ email, password });
      if (response.success) {
        setUser(response.data.user);
        setToken(getAuthToken());
      }
      return { error: response.success ? null : response.message };
    } catch (error: any) {
      console.error('Login error:', error);
      return { error: { message: error.message || 'Login failed' } };
    }
  };

  const signOut = async () => {
    try {
      authAPI.logout();
      setUser(null);
      setToken(null);
    } catch (error) {
      console.error('Signout error:', error);
    }
  };

  const value = {
    user,
    token,
    signUp,
    signIn,
    signOut,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
