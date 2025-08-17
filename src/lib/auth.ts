'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import fetcher from './api';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (googleToken: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Check if user is already logged in (e.g., from stored token)
        const token = localStorage.getItem('access_token');
        if (token) {
          const data = await fetcher('/api/v1/auth/users/me', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          setUser(data);
        }
      } catch (error) {
        // Token might be invalid, clear it
        localStorage.removeItem('access_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const login = async (googleToken: string) => {
    try {
      setLoading(true);
      console.log('🔐 Starting login with token:', googleToken);
      
      // Send POST request with Google token
      const response = await fetcher('/api/v1/auth/login/google', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: googleToken
        })
      });
      
      console.log('✅ Login response received:', response);
      
      // Store the access token
      localStorage.setItem('access_token', response.access_token);
      console.log('💾 Token stored:', response.access_token);
      
      // Set the user data
      setUser(response.user);
      console.log('👤 User set:', response.user);
      console.log('🏠 Current user state:', user);
      console.log('📍 Loading state:', loading);
      
    } catch (error) {
      console.error('❌ Login failed:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    // Clear stored token and user data
    localStorage.removeItem('access_token');
    setUser(null);
    
    // Optionally call backend logout endpoint
    // fetcher('/api/v1/auth/logout', { method: 'POST' }).catch(() => {});
  };

  return React.createElement(AuthContext.Provider, { 
    value: { user, loading, login, logout } 
  }, children);
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}