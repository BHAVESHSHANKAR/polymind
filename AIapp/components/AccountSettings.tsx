import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, Alert, StyleSheet, ScrollView } from 'react-native';
import { authService, AccountStatus } from '../services/authService';
import { SecureStorageService } from '../services/secureStorageService';

interface AccountSettingsProps {
  onClose: () => void;
}

export default function AccountSettings({ onClose }: AccountSettingsProps) {
  const [accountStatus, setAccountStatus] = useState<AccountStatus | null>(null);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [openRouterKey, setOpenRouterKey] = useState('');
  const [hasOpenRouterKey, setHasOpenRouterKey] = useState(false);
  const [keyLoading, setKeyLoading] = useState(false);
  const [groqKey, setGroqKey] = useState('');
  const [hasGroqKey, setHasGroqKey] = useState(false);
  const [groqKeyLoading, setGroqKeyLoading] = useState(false);
  const [geminiKey, setGeminiKey] = useState('');
  const [hasGeminiKey, setHasGeminiKey] = useState(false);
  const [geminiKeyLoading, setGeminiKeyLoading] = useState(false);

  useEffect(() => {
    loadAccountStatus();
    checkOpenRouterKey();
    checkGroqKey();
    checkGeminiKey();
  }, []);

  const loadAccountStatus = async () => {
    const status = await authService.getAccountStatus();
    setAccountStatus(status);
  };

  const checkOpenRouterKey = async () => {
    try {
      const hasKey = await SecureStorageService.hasOpenRouterKey();
      setHasOpenRouterKey(hasKey);
    } catch (error) {
      console.error('Error checking OpenRouter key:', error);
    }
  };

  const checkGroqKey = async () => {
    try {
      const hasKey = await SecureStorageService.hasGroqKey();
      setHasGroqKey(hasKey);
    } catch (error) {
      console.error('Error checking Groq key:', error);
    }
  };

  const checkGeminiKey = async () => {
    try {
      const hasKey = await SecureStorageService.hasGeminiKey();
      setHasGeminiKey(hasKey);
    } catch (error) {
      console.error('Error checking Gemini key:', error);
    }
  };

  const handleAddPassword = async () => {
    if (!password.trim()) {
      Alert.alert('Error', 'Please enter a password');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const result = await authService.addPassword(password);
      
      if (result.success) {
        Alert.alert('Success', result.message || 'Password added successfully');
        setPassword('');
        await loadAccountStatus(); // Refresh status
      } else {
        Alert.alert('Error', result.error || 'Failed to add password');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add password');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOpenRouterKey = async () => {
    if (!openRouterKey.trim()) {
      Alert.alert('Error', 'Please enter your OpenRouter API key');
      return;
    }

    if (!openRouterKey.startsWith('sk-or-')) {
      Alert.alert('Error', 'Invalid OpenRouter API key format. Key should start with "sk-or-"');
      return;
    }

    setKeyLoading(true);
    try {
      await SecureStorageService.storeOpenRouterKey(openRouterKey.trim());
      Alert.alert('Success', 'OpenRouter API key saved successfully');
      setOpenRouterKey('');
      setHasOpenRouterKey(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to save API key. Please try again.');
    } finally {
      setKeyLoading(false);
    }
  };

  const handleRemoveOpenRouterKey = async () => {
    Alert.alert(
      'Remove API Key',
      'Are you sure you want to remove your OpenRouter API key? You will not be able to use AI features until you add a new key.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setKeyLoading(true);
            try {
              await SecureStorageService.removeOpenRouterKey();
              Alert.alert('Success', 'OpenRouter API key removed successfully');
              setHasOpenRouterKey(false);
            } catch (error) {
              Alert.alert('Error', 'Failed to remove API key. Please try again.');
            } finally {
              setKeyLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleSaveGroqKey = async () => {
    if (!groqKey.trim()) {
      Alert.alert('Error', 'Please enter your Groq API key');
      return;
    }

    if (!groqKey.startsWith('gsk_')) {
      Alert.alert('Error', 'Invalid Groq API key format. Key should start with "gsk_"');
      return;
    }

    setGroqKeyLoading(true);
    try {
      await SecureStorageService.storeGroqKey(groqKey.trim());
      Alert.alert('Success', 'Groq API key saved successfully');
      setGroqKey('');
      setHasGroqKey(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to save Groq API key. Please try again.');
    } finally {
      setGroqKeyLoading(false);
    }
  };

  const handleRemoveGroqKey = async () => {
    Alert.alert(
      'Remove Groq API Key',
      'Are you sure you want to remove your Groq API key? You will not be able to use Groq models until you add a new key.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setGroqKeyLoading(true);
            try {
              await SecureStorageService.removeGroqKey();
              Alert.alert('Success', 'Groq API key removed successfully');
              setHasGroqKey(false);
            } catch (error) {
              Alert.alert('Error', 'Failed to remove Groq API key. Please try again.');
            } finally {
              setGroqKeyLoading(false);
            }
          }
        }
      ]
    );
  };

  const handleSaveGeminiKey = async () => {
    if (!geminiKey.trim()) {
      Alert.alert('Error', 'Please enter your Gemini API key');
      return;
    }

    if (!geminiKey.startsWith('AIza')) {
      Alert.alert('Error', 'Invalid Gemini API key format. Key should start with "AIza"');
      return;
    }

    setGeminiKeyLoading(true);
    try {
      await SecureStorageService.storeGeminiKey(geminiKey.trim());
      Alert.alert('Success', 'Gemini API key saved successfully');
      setGeminiKey('');
      setHasGeminiKey(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to save Gemini API key. Please try again.');
    } finally {
      setGeminiKeyLoading(false);
    }
  };

  const handleRemoveGeminiKey = async () => {
    Alert.alert(
      'Remove Gemini API Key',
      'Are you sure you want to remove your Gemini API key? You will not be able to use Gemini models until you add a new key.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setGeminiKeyLoading(true);
            try {
              await SecureStorageService.removeGeminiKey();
              Alert.alert('Success', 'Gemini API key removed successfully');
              setHasGeminiKey(false);
            } catch (error) {
              Alert.alert('Error', 'Failed to remove Gemini API key. Please try again.');
            } finally {
              setGeminiKeyLoading(false);
            }
          }
        }
      ]
    );
  };

  if (!accountStatus) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Loading account settings...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Account Settings</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeButtonText}>×</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Authentication Methods</Text>
        
        <View style={styles.authMethod}>
          <Text style={styles.methodLabel}>Email/Password:</Text>
          <Text style={[styles.methodStatus, accountStatus.availableAuthMethods.email ? styles.enabled : styles.disabled]}>
            {accountStatus.availableAuthMethods.email ? 'Enabled' : 'Disabled'}
          </Text>
        </View>

        <View style={styles.authMethod}>
          <Text style={styles.methodLabel}>Google OAuth:</Text>
          <Text style={[styles.methodStatus, accountStatus.availableAuthMethods.google ? styles.enabled : styles.disabled]}>
            {accountStatus.availableAuthMethods.google ? 'Enabled' : 'Disabled'}
          </Text>
        </View>

        <Text style={styles.providerText}>
          Current Provider: <Text style={styles.providerValue}>{accountStatus.authProvider}</Text>
        </Text>
      </View>

      {accountStatus.canAddPassword && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add Password Authentication</Text>
          <Text style={styles.description}>
            Add a password to your Google account for additional login options.
          </Text>
          
          <TextInput
            style={styles.input}
            placeholder="Enter new password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />
          
          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleAddPassword}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Adding Password...' : 'Add Password'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>OpenRouter API Key</Text>
        <Text style={styles.description}>
          Add your OpenRouter API key to enable AI features with multiple models (Gemini, GPT, Claude).
          Get your free API key at openrouter.ai
        </Text>
        
        {hasOpenRouterKey ? (
          <View>
            <View style={styles.keyStatus}>
              <Text style={[styles.methodStatus, styles.enabled]}>✓ API Key Configured</Text>
            </View>
            <TouchableOpacity 
              style={[styles.button, styles.removeButton, keyLoading && styles.buttonDisabled]} 
              onPress={handleRemoveOpenRouterKey}
              disabled={keyLoading}
            >
              <Text style={[styles.buttonText, styles.removeButtonText]}>
                {keyLoading ? 'Removing...' : 'Remove API Key'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <TextInput
              style={styles.input}
              placeholder="Enter your OpenRouter API key (sk-or-...)"
              value={openRouterKey}
              onChangeText={setOpenRouterKey}
              secureTextEntry
              editable={!keyLoading}
              autoCapitalize="none"
              autoCorrect={false}
            />
            
            <TouchableOpacity 
              style={[styles.button, keyLoading && styles.buttonDisabled]} 
              onPress={handleSaveOpenRouterKey}
              disabled={keyLoading}
            >
              <Text style={styles.buttonText}>
                {keyLoading ? 'Saving...' : 'Save API Key'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Groq API Key</Text>
        <Text style={styles.description}>
          Add your Groq API key to enable fast Llama 3.1 8B model (free tier available).
          Get your free API key at console.groq.com
        </Text>
        
        {hasGroqKey ? (
          <View>
            <View style={styles.keyStatus}>
              <Text style={[styles.methodStatus, styles.enabled]}>✓ Groq API Key Configured</Text>
            </View>
            <TouchableOpacity 
              style={[styles.button, styles.removeButton, groqKeyLoading && styles.buttonDisabled]} 
              onPress={handleRemoveGroqKey}
              disabled={groqKeyLoading}
            >
              <Text style={[styles.buttonText, styles.removeButtonText]}>
                {groqKeyLoading ? 'Removing...' : 'Remove Groq API Key'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <TextInput
              style={styles.input}
              placeholder="Enter your Groq API key (gsk_...)"
              value={groqKey}
              onChangeText={setGroqKey}
              secureTextEntry
              editable={!groqKeyLoading}
              autoCapitalize="none"
              autoCorrect={false}
            />
            
            <TouchableOpacity 
              style={[styles.button, groqKeyLoading && styles.buttonDisabled]} 
              onPress={handleSaveGroqKey}
              disabled={groqKeyLoading}
            >
              <Text style={styles.buttonText}>
                {groqKeyLoading ? 'Saving...' : 'Save Groq API Key'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Google Gemini API Key</Text>
        <Text style={styles.description}>
          Add your Google Gemini API key to enable Gemini 2.5 Flash model (free tier available).
          Get your free API key at ai.google.dev
        </Text>
        
        {hasGeminiKey ? (
          <View>
            <View style={styles.keyStatus}>
              <Text style={[styles.methodStatus, styles.enabled]}>✓ Gemini API Key Configured</Text>
            </View>
            <TouchableOpacity 
              style={[styles.button, styles.removeButton, geminiKeyLoading && styles.buttonDisabled]} 
              onPress={handleRemoveGeminiKey}
              disabled={geminiKeyLoading}
            >
              <Text style={[styles.buttonText, styles.removeButtonText]}>
                {geminiKeyLoading ? 'Removing...' : 'Remove Gemini API Key'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <TextInput
              style={styles.input}
              placeholder="Enter your Gemini API key (AIza...)"
              value={geminiKey}
              onChangeText={setGeminiKey}
              secureTextEntry
              editable={!geminiKeyLoading}
              autoCapitalize="none"
              autoCorrect={false}
            />
            
            <TouchableOpacity 
              style={[styles.button, geminiKeyLoading && styles.buttonDisabled]} 
              onPress={handleSaveGeminiKey}
              disabled={geminiKeyLoading}
            >
              <Text style={styles.buttonText}>
                {geminiKeyLoading ? 'Saving...' : 'Save Gemini API Key'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Information</Text>
        <Text style={styles.infoText}>Account created: {new Date(accountStatus.accountCreatedAt).toLocaleDateString()}</Text>
        <Text style={styles.infoText}>Last login: {new Date(accountStatus.lastLogin).toLocaleDateString()}</Text>
        <Text style={styles.infoText}>Total logins: {accountStatus.loginCount}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: '#666',
  },
  section: {
    marginBottom: 25,
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  authMethod: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  methodLabel: {
    fontSize: 16,
    color: '#666',
  },
  methodStatus: {
    fontSize: 16,
    fontWeight: '500',
  },
  enabled: {
    color: '#4CAF50',
  },
  disabled: {
    color: '#f44336',
  },
  providerText: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
  },
  providerValue: {
    fontWeight: '600',
    color: '#333',
    textTransform: 'capitalize',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  keyStatus: {
    padding: 10,
    backgroundColor: '#e8f5e8',
    borderRadius: 6,
    marginBottom: 15,
  },
  removeButton: {
    backgroundColor: '#f44336',
  },
  removeButtonText: {
    color: '#fff',
  },
});