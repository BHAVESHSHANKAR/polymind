// Development-only authentication service for mobile testing
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://10.37.63.173:3001';

export class DevAuthService {
  // Simulate Google login for development
  async simulateGoogleLogin(email: string = 'kallurbhavesh@gmail.com'): Promise<{ success: boolean; user?: any; error?: string }> {
    try {
      // For development, we'll create a test user session
      const response = await fetch(`${API_BASE_URL}/auth/dev-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ 
          email,
          name: 'Bhavesh Kallur',
          authProvider: 'google',
          isDevMode: true
        }),
      });

      const data = await response.json();

      if (response.ok) {
        return { success: true, user: data.user };
      }

      return { success: false, error: data.error || 'Dev login failed' };
    } catch (error) {
      console.error('Dev login error:', error);
      return { success: false, error: 'Dev login failed' };
    }
  }
}

export const devAuthService = new DevAuthService();