import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import LottieView from 'lottie-react-native';

const { width, height } = Dimensions.get('window');

const OpeningScreen = () => {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start animations sequence
    const animationSequence = Animated.sequence([
      // Logo zoom in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      // Text slide up with delay
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]);

    // Glow effect
    const glowAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    );

    animationSequence.start();
    glowAnimation.start();

    // Navigate to home after 3 seconds
    const timer = setTimeout(() => {
      router.replace('/(tabs)');
    }, 3000);

    return () => {
      clearTimeout(timer);
      glowAnimation.stop();
    };
  }, []);

  const glowStyle = {
    textShadowColor: glowAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['rgba(255, 255, 255, 0.3)', 'rgba(255, 255, 255, 0.8)'],
    }),
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: glowAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [5, 20],
    }),
  };

  return (
    <View className="flex-1 bg-black justify-center items-center">
      {/* Background gradient effect */}
      <View className="absolute inset-0 bg-gradient-to-b from-gray-900 to-black" />
      
      {/* Neural network background pattern */}
      <View className="absolute inset-0 opacity-10">
        <View className="absolute top-20 left-10 w-1 h-1 bg-white rounded-full" />
        <View className="absolute top-32 right-16 w-1 h-1 bg-white rounded-full" />
        <View className="absolute bottom-40 left-20 w-1 h-1 bg-white rounded-full" />
        <View className="absolute bottom-60 right-12 w-1 h-1 bg-white rounded-full" />
        <View className="absolute top-1/2 left-1/4 w-1 h-1 bg-white rounded-full" />
        <View className="absolute top-1/3 right-1/3 w-1 h-1 bg-white rounded-full" />
      </View>

      {/* Main content container */}
      <View className="items-center justify-center flex-1">
        {/* Lottie Animation */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          }}
          className="mb-8"
        >
          <View className="w-48 h-48 items-center justify-center">
            {/* AI Brain Animation */}
            <View className="items-center justify-center">
              {/* Animated neural network visualization */}
              <View className="w-40 h-40 items-center justify-center">
                {/* Outer ring */}
                <Animated.View 
                  style={{
                    transform: [{ rotate: '0deg' }],
                    opacity: fadeAnim,
                  }}
                  className="absolute w-36 h-36 border-2 border-white rounded-full opacity-30"
                />
                
                {/* Middle ring */}
                <Animated.View 
                  style={{
                    transform: [{ rotate: '120deg' }],
                    opacity: fadeAnim,
                  }}
                  className="absolute w-28 h-28 border border-white rounded-full opacity-50"
                />
                
                {/* Inner ring */}
                <Animated.View 
                  style={{
                    transform: [{ rotate: '240deg' }],
                    opacity: fadeAnim,
                  }}
                  className="absolute w-20 h-20 border border-white rounded-full opacity-70"
                />
                
                {/* Center core */}
                <Animated.View 
                  style={{
                    opacity: fadeAnim,
                    transform: [{ scale: scaleAnim }],
                  }}
                  className="w-12 h-12 bg-white rounded-full opacity-90"
                />
                
                {/* Neural nodes */}
                <View className="absolute w-2 h-2 bg-white rounded-full top-2 left-1/2 opacity-60" />
                <View className="absolute w-2 h-2 bg-white rounded-full bottom-2 left-1/2 opacity-60" />
                <View className="absolute w-2 h-2 bg-white rounded-full left-2 top-1/2 opacity-60" />
                <View className="absolute w-2 h-2 bg-white rounded-full right-2 top-1/2 opacity-60" />
                
                {/* Connection lines */}
                <View className="absolute w-px h-16 bg-white opacity-20 top-2 left-1/2" />
                <View className="absolute w-px h-16 bg-white opacity-20 bottom-2 left-1/2" />
                <View className="absolute w-16 h-px bg-white opacity-20 left-2 top-1/2" />
                <View className="absolute w-16 h-px bg-white opacity-20 right-2 top-1/2" />
              </View>
            </View>
          </View>
        </Animated.View>

        {/* App Name */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
          className="mb-4"
        >
          <Animated.Text
            style={glowStyle}
            className="text-white text-5xl font-bold text-center tracking-wider"
          >
            PolyMind
          </Animated.Text>
        </Animated.View>

        {/* Tagline */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          <Text className="text-gray-400 text-lg text-center font-light tracking-wide">
            Many Minds. One Answer.
          </Text>
        </Animated.View>

        {/* Subtle loading indicator */}
        <Animated.View
          style={{ opacity: fadeAnim }}
          className="absolute bottom-20"
        >
          <View className="flex-row space-x-2">
            <View className="w-2 h-2 bg-white rounded-full opacity-40 animate-pulse" />
            <View className="w-2 h-2 bg-white rounded-full opacity-60 animate-pulse" />
            <View className="w-2 h-2 bg-white rounded-full opacity-80 animate-pulse" />
          </View>
        </Animated.View>
      </View>

      {/* Decorative elements */}
      <View className="absolute top-10 left-10 w-20 h-20 border border-white opacity-10 rounded-full" />
      <View className="absolute bottom-10 right-10 w-16 h-16 border border-white opacity-10 rounded-full" />
      <View className="absolute top-1/4 right-10 w-12 h-12 border border-white opacity-10 rounded-full" />
      <View className="absolute bottom-1/4 left-10 w-8 h-8 border border-white opacity-10 rounded-full" />
    </View>
  );
};

export default OpeningScreen;