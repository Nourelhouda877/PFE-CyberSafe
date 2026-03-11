/**
 * Authentication Context
 * Provides global authentication state and methods to all components
 */

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  User,
  LoginRequest,
  RegisterRequest,
  ApiResponse,
  UserProfileResponse,
} from '../models/types';
import AuthService from '../services/AuthService';
import UserService from '../services/UserService';
import { getUserFromToken, getIdFromToken } from '../utils/token';

export interface AuthContextType {
  // State
  user: User | null;
  userProfile: UserProfileResponse | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  successMessage: string | null;

  // Actions
  login: (request: LoginRequest) => Promise<void>;
  register: (request: RegisterRequest) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  clearSuccess: () => void;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Auth Provider Component
 * Wrap your app with this to provide auth context
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Check if user is already logged in on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const parsedUser = getUserFromToken();
          if (parsedUser) {
            setUser(parsedUser as any);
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

  const login = useCallback(async (request: LoginRequest) => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await AuthService.login(request);

      // Parse user from token
      const parsedUser = getUserFromToken();
      if (parsedUser) {
        setUser(parsedUser as any);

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

  const register = useCallback(async (request: RegisterRequest) => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await AuthService.register(request);

      // Parse user from token
      const parsedUser = getUserFromToken();
      if (parsedUser) {
        setUser(parsedUser as any);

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
      setUser(getUserFromToken() as any);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors du chargement du profil'
      );
    }
  }, []);

  const value: AuthContextType = {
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

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to use Auth Context
 * Must be called within AuthProvider
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export default AuthContext;
