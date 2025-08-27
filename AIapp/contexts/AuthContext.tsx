import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService, User } from '../services/authService';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: () => Promise<{ success: boolean; error?: string }>;
  loginWithEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signupWithEmail: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string; message?: string; suggestion?: string }>;
  devLogin: (email: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<{ success: boolean; error?: string }>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth service and check authentication status
  useEffect(() => {
    initializeAuth();
  }, []);

  // Single auth check after dev login to catch state changes
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    if (!isLoading && !isAuthenticated) {
      // Check once after a short delay to catch any recent authentication
      timeoutId = setTimeout(async () => {
        const authenticated = await authService.isAuthenticated();
        if (authenticated) {
          await refreshUser();
        }
      }, 1000);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isLoading, isAuthenticated]);

  const initializeAuth = async () => {
    try {
      setIsLoading(true);
      console.log('AuthContext - Initializing auth...');

      // Initialize the auth service
      await authService.initialize();

      // Check if user is authenticated
      const authenticated = await authService.isAuthenticated();
      console.log('AuthContext - Is authenticated:', authenticated);

      if (authenticated) {
        const currentUser = await authService.getCurrentUser();
        console.log('AuthContext - Current user:', currentUser);
        if (currentUser) {
          setUser(currentUser);
          setIsAuthenticated(true);
        }
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
    } finally {
      console.log('AuthContext - Setting loading to false');
      setIsLoading(false);
    }
  };

  const login = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);

      const result = await authService.loginWithGoogle();

      if (result.success && result.user) {
        setUser(result.user);
        setIsAuthenticated(true);
        return { success: true };
      }

      return { success: false, error: result.error || 'Login failed' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Login failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithEmail = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);

      const result = await authService.loginWithEmail(email, password);

      if (result.success && result.user) {
        setUser(result.user);
        setIsAuthenticated(true);
        return { success: true };
      }

      return { success: false, error: result.error || 'Login failed' };
    } catch (error) {
      console.error('Email login error:', error);
      return { success: false, error: 'Login failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const signupWithEmail = async (email: string, password: string, name: string): Promise<{ success: boolean; error?: string; message?: string; suggestion?: string }> => {
    try {
      setIsLoading(true);

      const result = await authService.signupWithEmail(email, password, name);

      if (result.success && result.user) {
        setUser(result.user);
        setIsAuthenticated(true);
        return {
          success: true,
          message: result.message,
          suggestion: result.suggestion
        };
      }

      return {
        success: false,
        error: result.error || 'Signup failed',
        suggestion: result.suggestion
      };
    } catch (error) {
      console.error('Email signup error:', error);
      return { success: false, error: 'Signup failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);

      const result = await authService.logout();

      if (result.success) {
        setUser(null);
        setIsAuthenticated(false);
        return { success: true };
      }

      return { success: false, error: result.error || 'Logout failed' };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: 'Logout failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const devLogin = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      console.log('AuthContext - Starting dev login for:', email);

      // Import dev service dynamically
      const { devAuthService } = await import('../services/devAuthService');
      const result = await devAuthService.simulateGoogleLogin(email);

      console.log('AuthContext - Dev login result:', result);

      if (result.success && result.user) {
        console.log('AuthContext - Setting user and authenticated state');
        setUser(result.user);
        setIsAuthenticated(true);
        return { success: true };
      }

      return { success: false, error: result.error || 'Dev login failed' };
    } catch (error) {
      console.error('Dev login error:', error);
      return { success: false, error: 'Dev login failed' };
    } finally {
      console.log('AuthContext - Dev login finished, setting loading to false');
      setIsLoading(false);
    }
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const currentUser = await authService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Refresh user error:', error);
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    loginWithEmail,
    signupWithEmail,
    devLogin,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};