/**
 * Authentication Context (JavaScript / JSX)
 * Provides global authentication state and methods to all components
 */

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AuthService from '../services/AuthService';
import UserService from '../services/UserService';
import { getUserFromToken } from '../utils/token';

const AuthContext = createContext(undefined);

/**
 * Auth Provider Component
 * Wrap your app with this to provide auth context
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Check if user is already logged in on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const parsedUser = getUserFromToken();
          if (parsedUser) {
            setUser(parsedUser);
            // Fetch current user profile
            const profile = await UserService.getCurrentUser();
            setUserProfile(profile);
          }
        } catch (err) {
          // Token might be invalid, clear it
          localStorage.removeItem('accessToken');
        }
      }
    };

    initAuth();
  }, []);

  const login = useCallback(async (request) => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await AuthService.login(request);

      // Parse user from token
      const parsedUser = getUserFromToken();
      if (parsedUser) {
        setUser(parsedUser);

        // Fetch user profile
        const profile = await UserService.getCurrentUser();
        setUserProfile(profile);

        setSuccessMessage('Connexion réussie!');
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Erreur lors de la connexion. Veuillez vérifier vos identifiants.';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (request) => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await AuthService.register(request);

      // Parse user from token
      const parsedUser = getUserFromToken();
      if (parsedUser) {
        setUser(parsedUser);

        // Fetch user profile
        const profile = await UserService.getCurrentUser();
        setUserProfile(profile);

        setSuccessMessage('Inscription réussie!');
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Erreur lors de l\'inscription. Veuillez réessayer.';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    AuthService.logout();
    setUser(null);
    setUserProfile(null);
    setError(null);
    setSuccessMessage(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearSuccess = useCallback(() => {
    setSuccessMessage(null);
  }, []);

  const refreshUserProfile = useCallback(async () => {
    try {
      const profile = await UserService.getCurrentUser();
      setUserProfile(profile);
      setUser(getUserFromToken());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors du chargement du profil'
      );
    }
  }, []);

  const value = {
    user,
    userProfile,
    isAuthenticated: !!user && AuthService.isAuthenticated(),
    isLoading,
    error,
    successMessage,
    login,
    register,
    logout,
    clearError,
    clearSuccess,
    refreshUserProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to use Auth Context
 * Must be called within AuthProvider
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export default AuthContext;
