import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import SimpleOpeningScreen from '../components/SimpleOpeningScreen';
import '../global.css';

export default function Index() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [hasNavigated, setHasNavigated] = useState(false);

  // Navigate immediately when authentication state changes (after loading is done)
  useEffect(() => {
    if (!isLoading && !hasNavigated) {
      console.log('Index - Auth state changed, navigating...', { isAuthenticated, isLoading });
      
      if (isAuthenticated) {
        console.log('Navigating to tabs');
        router.replace('/(tabs)');
        setHasNavigated(true);
      } else {
        // Wait a moment to show the opening screen, then navigate to login
        const timer = setTimeout(() => {
          console.log('Navigating to login');
          router.replace('/login');
          setHasNavigated(true);
        }, 2000);
        
        return () => clearTimeout(timer);
      }
    }
  }, [isAuthenticated, isLoading, hasNavigated, router]);

  // Fallback navigation if loading takes too long
  useEffect(() => {
    const fallbackTimer = setTimeout(() => {
      if (isLoading && !hasNavigated) {
        console.log('Fallback navigation - still loading after 5 seconds');
        router.replace('/login');
        setHasNavigated(true);
      }
    }, 5000);

    return () => clearTimeout(fallbackTimer);
  }, [isLoading, hasNavigated, router]);

  return <SimpleOpeningScreen />;
}