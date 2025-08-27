const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

export class SecureStorageService {
  static async storeOpenRouterKey(apiKey: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/openrouter-key`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ apiKey }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to store API key';
        
        // Check if response is JSON
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
          } catch (parseError) {
            console.error('Failed to parse error response:', parseError);
          }
        } else {
          // If not JSON, it might be HTML (like a 401 page)
          if (response.status === 401) {
            errorMessage = 'Not authenticated. Please log in again.';
          } else {
            errorMessage = `Server error: ${response.status}`;
          }
        }
        
        throw new Error(errorMessage);
      }

      console.log('✅ OpenRouter API key stored securely in database');
    } catch (error) {
      console.error('❌ Failed to store OpenRouter API key:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to store API key securely');
    }
  }

  static async getOpenRouterKey(): Promise<string | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/openrouter-key`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          console.error('Not authenticated when retrieving API key status');
        } else {
          console.error('Failed to retrieve API key status:', response.status);
        }
        return null;
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('Invalid response format when retrieving API key status');
        return null;
      }

      const data = await response.json();
      // Note: We don't return the actual key for security, just check if it exists
      return data.hasKey ? 'key_exists' : null;
    } catch (error) {
      console.error('❌ Failed to retrieve OpenRouter API key status:', error);
      return null;
    }
  }

  static async removeOpenRouterKey(): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/openrouter-key`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to remove API key');
      }

      console.log('✅ OpenRouter API key removed from database');
    } catch (error) {
      console.error('❌ Failed to remove OpenRouter API key:', error);
      throw new Error('Failed to remove API key');
    }
  }

  static async hasOpenRouterKey(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/openrouter-key`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        return false;
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        return false;
      }

      const data = await response.json();
      return data.hasKey;
    } catch (error) {
      console.error('❌ Failed to check OpenRouter API key:', error);
      return false;
    }
  }

  static async getApiKeyForRequest(): Promise<string | null> {
    // This method will be used internally by the AI service
    // The actual key retrieval will be handled server-side for security
    return null;
  }

  // Groq API Key methods
  static async storeGroqKey(apiKey: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/groq-key`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ apiKey }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to store Groq API key';
        
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
          } catch (parseError) {
            console.error('Failed to parse error response:', parseError);
          }
        } else {
          if (response.status === 401) {
            errorMessage = 'Not authenticated. Please log in again.';
          } else {
            errorMessage = `Server error: ${response.status}`;
          }
        }
        
        throw new Error(errorMessage);
      }

      console.log('✅ Groq API key stored securely in database');
    } catch (error) {
      console.error('❌ Failed to store Groq API key:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to store Groq API key securely');
    }
  }

  static async getGroqKey(): Promise<string | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/groq-key`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          console.error('Not authenticated when retrieving Groq API key status');
        } else {
          console.error('Failed to retrieve Groq API key status:', response.status);
        }
        return null;
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('Invalid response format when retrieving Groq API key status');
        return null;
      }

      const data = await response.json();
      return data.hasKey ? 'key_exists' : null;
    } catch (error) {
      console.error('❌ Failed to retrieve Groq API key status:', error);
      return null;
    }
  }

  static async removeGroqKey(): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/groq-key`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to remove Groq API key');
      }

      console.log('✅ Groq API key removed from database');
    } catch (error) {
      console.error('❌ Failed to remove Groq API key:', error);
      throw new Error('Failed to remove Groq API key');
    }
  }

  static async hasGroqKey(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/groq-key`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        return false;
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        return false;
      }

      const data = await response.json();
      return data.hasKey;
    } catch (error) {
      console.error('❌ Failed to check Groq API key:', error);
      return false;
    }
  }

  // Gemini API Key methods
  static async storeGeminiKey(apiKey: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/gemini-key`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ apiKey }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to store Gemini API key';
        
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
          } catch (parseError) {
            console.error('Failed to parse error response:', parseError);
          }
        } else {
          if (response.status === 401) {
            errorMessage = 'Not authenticated. Please log in again.';
          } else {
            errorMessage = `Server error: ${response.status}`;
          }
        }
        
        throw new Error(errorMessage);
      }

      console.log('✅ Gemini API key stored securely in database');
    } catch (error) {
      console.error('❌ Failed to store Gemini API key:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to store Gemini API key securely');
    }
  }

  static async getGeminiKey(): Promise<string | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/gemini-key`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          console.error('Not authenticated when retrieving Gemini API key status');
        } else {
          console.error('Failed to retrieve Gemini API key status:', response.status);
        }
        return null;
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('Invalid response format when retrieving Gemini API key status');
        return null;
      }

      const data = await response.json();
      return data.hasKey ? 'key_exists' : null;
    } catch (error) {
      console.error('❌ Failed to retrieve Gemini API key status:', error);
      return null;
    }
  }

  static async removeGeminiKey(): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/gemini-key`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to remove Gemini API key');
      }

      console.log('✅ Gemini API key removed from database');
    } catch (error) {
      console.error('❌ Failed to remove Gemini API key:', error);
      throw new Error('Failed to remove Gemini API key');
    }
  }

  static async hasGeminiKey(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/gemini-key`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        return false;
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        return false;
      }

      const data = await response.json();
      return data.hasKey;
    } catch (error) {
      console.error('❌ Failed to check Gemini API key:', error);
      return false;
    }
  }
}