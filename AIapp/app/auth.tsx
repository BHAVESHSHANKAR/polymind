import { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';

export default function AuthCallback() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const params = useLocalSearchParams();

  useEffect(() => {
    handleAuthCallback();
  }, []);

  const handleAuthCallback = async () => {
    try {
      // Wait a moment for the session to be established
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Refresh user data
      await refreshUser();
      
      // Navigate to main app
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Auth callback error:', error);
      // Navigate back to login on error
      router.replace('/login');
    }
  };

  return (
    <View style={{ 
      flex: 1, 
      justifyContent: 'center', 
      alignItems: 'center', 
      backgroundColor: '#000000' 
    }}>
      <ActivityIndicator size="large" color="#ffffff" />
      <Text style={{ 
        color: '#ffffff', 
        marginTop: 16, 
        fontSize: 16 
      }}>
        Completing sign in...
      </Text>
    </View>
  );
}