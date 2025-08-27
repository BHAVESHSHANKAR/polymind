import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const LoginScreen: React.FC = () => {
  const { login, loginWithEmail, signupWithEmail, devLogin, isLoading } = useAuth();
  const router = useRouter();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      setIsLoggingIn(true);
      const result = await login();
      
      if (!result.success) {
        Alert.alert(
          'Login Failed',
          result.error || 'Unable to sign in with Google. Please try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert(
        'Login Error',
        'An unexpected error occurred. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleDevLogin = async () => {
    try {
      setIsLoggingIn(true);
      
      const result = await devLogin('kallurbhavesh@gmail.com');
      
      if (result.success) {
        // Navigate directly to dashboard as backup
        setTimeout(() => {
          router.replace('/(tabs)');
        }, 500);
      } else {
        Alert.alert(
          'Dev Login Failed',
          result.error || 'Development login failed',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Dev login error:', error);
      Alert.alert('Error', 'Development login failed');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleEmailAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (isSignUp) {
      if (!name) {
        Alert.alert('Error', 'Please enter your name');
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert('Error', 'Passwords do not match');
        return;
      }
      if (password.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters');
        return;
      }
    }

    try {
      setIsLoggingIn(true);
      
      let result;
      if (isSignUp) {
        result = await signupWithEmail(email, password, name);
      } else {
        result = await loginWithEmail(email, password);
      }
      
      if (!result.success) {
        // Handle account linking suggestions
        let alertMessage = result.error || 'Authentication failed. Please try again.';
        if (result.suggestion) {
          alertMessage += '\n\n' + result.suggestion;
        }
        
        Alert.alert(
          isSignUp ? 'Signup Failed' : 'Login Failed',
          alertMessage,
          [{ text: 'OK' }]
        );
      } else if (result.message) {
        // Show success message for account linking
        Alert.alert(
          'Success',
          result.message,
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Email auth error:', error);
      Alert.alert('Error', 'Authentication failed. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const toggleAuthMode = () => {
    setIsSignUp(!isSignUp);
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ffffff" />
        <Text style={styles.loadingText}>Checking authentication...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Background */}
        <View style={styles.background} />
        
        {/* Neural network background pattern */}
        <View style={styles.backgroundPattern}>
          <View style={[styles.dot, { top: 80, left: 40 }]} />
          <View style={[styles.dot, { top: 128, right: 64 }]} />
          <View style={[styles.dot, { bottom: 160, left: 80 }]} />
          <View style={[styles.dot, { bottom: 240, right: 48 }]} />
          <View style={[styles.dot, { top: height/2, left: width/4 }]} />
          <View style={[styles.dot, { top: height/3, right: width/3 }]} />
        </View>

        {/* Main content */}
        <View style={styles.contentContainer}>
          {/* Logo/Brand */}
          <View style={styles.logoContainer}>
            <View style={styles.neuralNetwork}>
              <View style={styles.networkContainer}>
                <View style={[styles.ring, styles.outerRing]} />
                <View style={[styles.ring, styles.middleRing]} />
                <View style={[styles.ring, styles.innerRing]} />
                <View style={styles.centerCore} />
                <View style={[styles.node, styles.nodeTop]} />
                <View style={[styles.node, styles.nodeBottom]} />
                <View style={[styles.node, styles.nodeLeft]} />
                <View style={[styles.node, styles.nodeRight]} />
              </View>
            </View>
          </View>

          {/* App Name */}
          <Text style={styles.title}>PolyMind</Text>
          <Text style={styles.subtitle}>Many Minds. One Answer.</Text>

          {/* Auth Mode Toggle */}
          <View style={styles.authToggleContainer}>
            <TouchableOpacity
              style={[styles.authToggleButton, !isSignUp && styles.authToggleButtonActive]}
              onPress={() => !isSignUp || toggleAuthMode()}
            >
              <Text style={[styles.authToggleText, !isSignUp && styles.authToggleTextActive]}>
                Sign In
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.authToggleButton, isSignUp && styles.authToggleButtonActive]}
              onPress={() => isSignUp || toggleAuthMode()}
            >
              <Text style={[styles.authToggleText, isSignUp && styles.authToggleTextActive]}>
                Sign Up
              </Text>
            </TouchableOpacity>
          </View>

          {/* Email/Password Form */}
          <View style={styles.formContainer}>
            {isSignUp && (
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Full Name"
                  placeholderTextColor="#9ca3af"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  autoComplete="name"
                />
              </View>
            )}

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="Email Address"
                placeholderTextColor="#9ca3af"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="Password"
                placeholderTextColor="#9ca3af"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoComplete="password"
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons 
                  name={showPassword ? "eye-outline" : "eye-off-outline"} 
                  size={20} 
                  color="#9ca3af" 
                />
              </TouchableOpacity>
            </View>

            {isSignUp && (
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={20} color="#9ca3af" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Confirm Password"
                  placeholderTextColor="#9ca3af"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoComplete="password"
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Ionicons 
                    name={showConfirmPassword ? "eye-outline" : "eye-off-outline"} 
                    size={20} 
                    color="#9ca3af" 
                  />
                </TouchableOpacity>
              </View>
            )}

            {/* Email Auth Button */}
            <TouchableOpacity
              style={[styles.emailAuthButton, isLoggingIn && styles.loginButtonDisabled]}
              onPress={handleEmailAuth}
              disabled={isLoggingIn}
            >
              {isLoggingIn ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.emailAuthButtonText}>
                  {isSignUp ? 'Create Account' : 'Sign In'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google Login Button */}
          <TouchableOpacity
            style={[styles.googleButton, isLoggingIn && styles.loginButtonDisabled]}
            onPress={handleGoogleLogin}
            disabled={isLoggingIn}
          >
            {isLoggingIn ? (
              <ActivityIndicator size="small" color="#000000" />
            ) : (
              <>
                <Ionicons name="logo-google" size={24} color="#000000" />
                <Text style={styles.googleButtonText}>Google</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Development Login Button - Only show in development */}
          {__DEV__ && (
            <TouchableOpacity
              style={[styles.devButton, isLoggingIn && styles.loginButtonDisabled]}
              onPress={handleDevLogin}
              disabled={isLoggingIn}
            >
              {isLoggingIn ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <>
                  <Ionicons name="bug-outline" size={20} color="#ffffff" />
                  <Text style={styles.devButtonText}>Dev Login (Your Google Account)</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {/* Privacy Notice */}
          <Text style={styles.privacyText}>
            By {isSignUp ? 'creating an account' : 'signing in'}, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>

        {/* Decorative elements */}
        <View style={[styles.decorativeCircle, styles.decorativeTopLeft]} />
        <View style={[styles.decorativeCircle, styles.decorativeBottomRight]} />
        <View style={[styles.decorativeCircle, styles.decorativeTopRight]} />
        <View style={[styles.decorativeCircle, styles.decorativeBottomLeft]} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollContainer: {
    flexGrow: 1,
    minHeight: height,
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000000',
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  dot: {
    position: 'absolute',
    width: 4,
    height: 4,
    backgroundColor: '#ffffff',
    borderRadius: 2,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 16,
    marginTop: 16,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logoContainer: {
    marginBottom: 32,
  },
  neuralNetwork: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  networkContainer: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderColor: '#ffffff',
    borderRadius: 1000,
  },
  outerRing: {
    width: 90,
    height: 90,
    borderWidth: 2,
    opacity: 0.3,
  },
  middleRing: {
    width: 70,
    height: 70,
    borderWidth: 1,
    opacity: 0.5,
  },
  innerRing: {
    width: 50,
    height: 50,
    borderWidth: 1,
    opacity: 0.7,
  },
  centerCore: {
    width: 30,
    height: 30,
    backgroundColor: '#ffffff',
    borderRadius: 15,
    opacity: 0.9,
  },
  node: {
    position: 'absolute',
    width: 6,
    height: 6,
    backgroundColor: '#ffffff',
    borderRadius: 3,
    opacity: 0.6,
  },
  nodeTop: {
    top: 5,
    left: '50%',
    marginLeft: -3,
  },
  nodeBottom: {
    bottom: 5,
    left: '50%',
    marginLeft: -3,
  },
  nodeLeft: {
    left: 5,
    top: '50%',
    marginTop: -3,
  },
  nodeRight: {
    right: 5,
    top: '50%',
    marginTop: -3,
  },
  title: {
    color: '#ffffff',
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: 8,
  },
  subtitle: {
    color: '#9ca3af',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '300',
    letterSpacing: 0.5,
    marginBottom: 48,
  },
  welcomeContainer: {
    marginBottom: 48,
    alignItems: 'center',
  },
  welcomeTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  welcomeText: {
    color: '#9ca3af',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 16,
  },
  authToggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 4,
    marginBottom: 32,
    minWidth: 280,
  },
  authToggleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  authToggleButtonActive: {
    backgroundColor: '#ffffff',
  },
  authToggleText: {
    color: '#9ca3af',
    fontSize: 16,
    fontWeight: '600',
  },
  authToggleTextActive: {
    color: '#000000',
  },
  formContainer: {
    width: '100%',
    maxWidth: 320,
    marginBottom: 24,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f2937',
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#374151',
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 16,
    paddingVertical: 16,
  },
  eyeIcon: {
    padding: 4,
  },
  emailAuthButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  emailAuthButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    paddingHorizontal: 32,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#374151',
  },
  dividerText: {
    color: '#9ca3af',
    fontSize: 14,
    marginHorizontal: 16,
  },
  googleButton: {
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 24,
    minWidth: 280,
    shadowColor: '#ffffff',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  googleButtonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
  devButton: {
    backgroundColor: '#ff6b35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 12,
    minWidth: 280,
  },
  devButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  privacyText: {
    color: '#6b7280',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 32,
  },
  decorativeCircle: {
    position: 'absolute',
    borderColor: '#ffffff',
    borderWidth: 1,
    borderRadius: 1000,
    opacity: 0.1,
  },
  decorativeTopLeft: {
    top: 40,
    left: 40,
    width: 60,
    height: 60,
  },
  decorativeBottomRight: {
    bottom: 40,
    right: 40,
    width: 48,
    height: 48,
  },
  decorativeTopRight: {
    top: height/4,
    right: 40,
    width: 36,
    height: 36,
  },
  decorativeBottomLeft: {
    bottom: height/4,
    left: 40,
    width: 24,
    height: 24,
  },
});

export default LoginScreen;