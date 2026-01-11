import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../services/authService';
import { storageService } from '../services/storageService';
import type { AppState } from '../types/AppState';

interface AuthContextType {
  isAuthenticated: boolean;
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
  setPassword: (password: string) => Promise<void>;
  login: (password: string) => Promise<boolean>;
  logout: () => void;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize state from localStorage on mount
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const appState: AppState = storageService.getAppState();
        setIsAuthenticated(appState.isAuthenticated);
        setIsInitialized(appState.isInitialized);
      } catch (err) {
        console.error('Error initializing auth state:', err);
        setError('Failed to initialize authentication');
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const handleSetPassword = async (password: string) => {
    setIsLoading(true);
    setError(null);

    try {
      await authService.setPassword(password);

      // Update state after successful password setup
      const appState = storageService.getAppState();
      setIsAuthenticated(appState.isAuthenticated);
      setIsInitialized(appState.isInitialized);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to set password';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const success = await authService.verifyPassword(password);

      if (success) {
        // Update state after successful login
        const appState = storageService.getAppState();
        setIsAuthenticated(appState.isAuthenticated);
        setIsInitialized(appState.isInitialized);
      } else {
        setError('Incorrect password');
      }

      return success;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to verify password';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    try {
      authService.logout();

      // Update state after logout
      const appState = storageService.getAppState();
      setIsAuthenticated(appState.isAuthenticated);
      setIsInitialized(appState.isInitialized);
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to logout';
      setError(errorMessage);
      console.error('Logout error:', err);
    }
  };

  const handleChangePassword = async (
    oldPassword: string,
    newPassword: string
  ): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      await authService.changePassword(oldPassword, newPassword);

      // Do NOT change authentication state - user remains authenticated
      // Only clear any errors
      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to change password';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    isAuthenticated,
    isInitialized,
    isLoading,
    error,
    setPassword: handleSetPassword,
    login: handleLogin,
    logout: handleLogout,
    changePassword: handleChangePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

