import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Complete the auth session for web browser
WebBrowser.maybeCompleteAuthSession();

const API_BASE_URL = 'http://10.37.63.173:3001';

export interface User {
  _id: string;
  name: string;
  email: string;
  photo?: string;
  authProvider: 'google' | 'email' | 'both';
  createdAt: string;
  lastLogin: string;
  loginCount: number;
  sessionInfo?: {
    expiresAt: string;
    lastActivity: string;
    sessionId: string;
  };
}

export interface AccountStatus {
  authProvider: 'google' | 'email' | 'both';
  availableAuthMethods: {
    email: boolean;
    google: boolean;
  };
  canAddPassword: boolean;
  canLinkGoogle: boolean;
  accountCreatedAt: string;
  lastLogin: string;
  loginCount: number;
}

class AuthService {
  private sessionCookie: string | null = null;

  // Initialize auth service
  async initialize() {
    try {
      const savedCookie = await AsyncStorage.getItem('sessionCookie');
      if (savedCookie) {
        this.sessionCookie = savedCookie;
      }
    } catch (error) {
      console.error('Failed to initialize auth service:', error);
    }
  }

  // Email/Password Signup
  async signupWithEmail(email: string, password: string, name: string): Promise<{ success: boolean; user?: User; error?: string; message?: string; suggestion?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password, name }),
      });

      const data = await response.json();

      if (response.ok) {
        // Check if this was an account linking scenario
        if (data.accountLinked) {
          return { 
            success: true, 
            user: data.user,
            message: data.message || 'Account linked successfully'
          };
        }
        return { success: true, user: data.user };
      }

      return { 
        success: false, 
        error: data.error || 'Signup failed',
        suggestion: data.suggestion
      };
    } catch (error) {
      console.error('Email signup error:', error);
      return { success: false, error: 'Signup failed' };
    }
  }

  // Email/Password Login
  async loginWithEmail(email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true, user: data.user };
      }

      return { success: false, error: data.error || 'Login failed' };
    } catch (error) {
      console.error('Email login error:', error);
      return { success: false, error: 'Login failed' };
    }
  }

  // Google OAuth login
  async loginWithGoogle(): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      // For mobile, open Google auth in browser
      const authUrl = `${API_BASE_URL}/auth/google/login?mobile=true`;
      
      console.log('Opening Google auth URL:', authUrl);

      const result = await WebBrowser.openBrowserAsync(authUrl, {
        showTitle: true,
        toolbarColor: '#000000',
        controlsColor: '#ffffff',
        browserPackage: undefined,
        showInRecents: false
      });

      console.log('Browser result:', result);

      // After the browser closes, check if user is authenticated
      // Wait a moment for any potential session to be established
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Try to get current user to verify authentication
      const user = await this.getCurrentUser();
      if (user) {
        console.log('Google login successful, user:', user.name);
        return { success: true, user };
      }

      // If no user found, authentication likely failed or was cancelled
      console.log('No user found after Google auth attempt');
      return { success: false, error: 'Authentication was cancelled or failed' };
    } catch (error) {
      console.error('Google login error:', error);
      return { success: false, error: 'Login failed' };
    }
  }

  // Alternative login method using direct API calls
  async loginWithGoogleDirect(): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      // For React Native, we'll use a different approach
      // This would typically involve using expo-auth-session or similar
      const response = await fetch(`${API_BASE_URL}/auth/session-status`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(this.sessionCookie && { 'Cookie': this.sessionCookie })
        }
      });

      const data = await response.json();
      
      if (data.isAuthenticated && data.user) {
        return { success: true, user: data.user };
      }

      return { success: false, error: 'Not authenticated' };
    } catch (error) {
      console.error('Auth check error:', error);
      return { success: false, error: 'Authentication check failed' };
    }
  }

  // Get current user
  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/user`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(this.sessionCookie && { 'Cookie': this.sessionCookie })
        }
      });

      if (response.ok) {
        const user = await response.json();
        return user;
      }

      return null;
    } catch (error) {
      console.error('Get user error:', error);
      return null;
    }
  }

  // Logout
  async logout(): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(this.sessionCookie && { 'Cookie': this.sessionCookie })
        }
      });

      if (response.ok) {
        this.sessionCookie = null;
        await AsyncStorage.removeItem('sessionCookie');
        return { success: true };
      }

      return { success: false, error: 'Logout failed' };
    } catch (error) {
      console.error('Logout error:', error);
      return { success: false, error: 'Logout failed' };
    }
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      console.log('AuthService - Checking authentication...');
      const response = await fetch(`${API_BASE_URL}/auth/session-status`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(this.sessionCookie && { 'Cookie': this.sessionCookie })
        }
      });

      console.log('AuthService - Response status:', response.status);
      const data = await response.json();
      console.log('AuthService - Response data:', data);
      return data.isAuthenticated || false;
    } catch (error) {
      console.error('Auth check error:', error);
      return false;
    }
  }

  // Update session cookie
  setSessionCookie(cookie: string) {
    this.sessionCookie = cookie;
    AsyncStorage.setItem('sessionCookie', cookie);
  }

  // Clear session
  clearSession() {
    this.sessionCookie = null;
    AsyncStorage.removeItem('sessionCookie');
  }

  // Get account status and linking options
  async getAccountStatus(): Promise<AccountStatus | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/account-status`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(this.sessionCookie && { 'Cookie': this.sessionCookie })
        }
      });

      if (response.ok) {
        return await response.json();
      }

      return null;
    } catch (error) {
      console.error('Get account status error:', error);
      return null;
    }
  }

  // Add password to Google-only account
  async addPassword(password: string): Promise<{ success: boolean; error?: string; message?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/add-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.sessionCookie && { 'Cookie': this.sessionCookie })
        },
        credentials: 'include',
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (response.ok) {
        return { 
          success: true, 
          message: data.message || 'Password added successfully' 
        };
      }

      return { 
        success: false, 
        error: data.error || 'Failed to add password' 
      };
    } catch (error) {
      console.error('Add password error:', error);
      return { success: false, error: 'Failed to add password' };
    }
  }
}

export const authService = new AuthService();