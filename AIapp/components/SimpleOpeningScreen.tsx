import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Dimensions, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');

const SimpleOpeningScreen = () => {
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

    return () => {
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
    <View style={styles.container}>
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

      {/* Main content container */}
      <View style={styles.contentContainer}>
        {/* AI Animation */}
        <Animated.View
          style={[
            styles.animationContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            }
          ]}
        >
          <View style={styles.neuralNetwork}>
            {/* Animated neural network visualization */}
            <View style={styles.networkContainer}>
              {/* Outer ring */}
              <Animated.View 
                style={[
                  styles.ring,
                  styles.outerRing,
                  { opacity: fadeAnim }
                ]}
              />
              {/* Middle ring */}
              <Animated.View 
                style={[
                  styles.ring,
                  styles.middleRing,
                  { opacity: fadeAnim }
                ]}
              />
              {/* Inner ring */}
              <Animated.View 
                style={[
                  styles.ring,
                  styles.innerRing,
                  { opacity: fadeAnim }
                ]}
              />
              {/* Center core */}
              <Animated.View 
                style={[
                  styles.centerCore,
                  {
                    opacity: fadeAnim,
                    transform: [{ scale: scaleAnim }],
                  }
                ]}
              />
              {/* Neural nodes */}
              <View style={[styles.node, styles.nodeTop]} />
              <View style={[styles.node, styles.nodeBottom]} />
              <View style={[styles.node, styles.nodeLeft]} />
              <View style={[styles.node, styles.nodeRight]} />
            </View>
          </View>
        </Animated.View>

        {/* App Name */}
        <Animated.View
          style={[
            styles.titleContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }
          ]}
        >
          <Animated.Text style={[styles.title, glowStyle]}>
            PolyMind
          </Animated.Text>
        </Animated.View>

        {/* Tagline */}
        <Animated.View
          style={[
            styles.taglineContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }
          ]}
        >
          <Text style={styles.tagline}>
            Many Minds. One Answer.
          </Text>
        </Animated.View>

        {/* Loading indicator */}
        <Animated.View
          style={[styles.loadingContainer, { opacity: fadeAnim }]}
        >
          <View style={styles.loadingDots}>
            <View style={[styles.loadingDot, { opacity: 0.4 }]} />
            <View style={[styles.loadingDot, { opacity: 0.6 }]} />
            <View style={[styles.loadingDot, { opacity: 0.8 }]} />
          </View>
        </Animated.View>
      </View>

      {/* Decorative elements */}
      <View style={[styles.decorativeCircle, styles.decorativeTopLeft]} />
      <View style={[styles.decorativeCircle, styles.decorativeBottomRight]} />
      <View style={[styles.decorativeCircle, styles.decorativeTopRight]} />
      <View style={[styles.decorativeCircle, styles.decorativeBottomLeft]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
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
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  animationContainer: {
    marginBottom: 32,
  },
  neuralNetwork: {
    width: 192,
    height: 192,
    alignItems: 'center',
    justifyContent: 'center',
  },
  networkContainer: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderColor: '#ffffff',
    borderRadius: 1000,
  },
  outerRing: {
    width: 144,
    height: 144,
    borderWidth: 2,
    opacity: 0.3,
  },
  middleRing: {
    width: 112,
    height: 112,
    borderWidth: 1,
    opacity: 0.5,
  },
  innerRing: {
    width: 80,
    height: 80,
    borderWidth: 1,
    opacity: 0.7,
  },
  centerCore: {
    width: 48,
    height: 48,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    opacity: 0.9,
  },
  node: {
    position: 'absolute',
    width: 8,
    height: 8,
    backgroundColor: '#ffffff',
    borderRadius: 4,
    opacity: 0.6,
  },
  nodeTop: {
    top: 8,
    left: '50%',
    marginLeft: -4,
  },
  nodeBottom: {
    bottom: 8,
    left: '50%',
    marginLeft: -4,
  },
  nodeLeft: {
    left: 8,
    top: '50%',
    marginTop: -4,
  },
  nodeRight: {
    right: 8,
    top: '50%',
    marginTop: -4,
  },
  titleContainer: {
    marginBottom: 16,
  },
  title: {
    color: '#ffffff',
    fontSize: 48,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 2,
  },
  taglineContainer: {
    marginBottom: 32,
  },
  tagline: {
    color: '#9ca3af',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '300',
    letterSpacing: 1,
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 80,
  },
  loadingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingDot: {
    width: 8,
    height: 8,
    backgroundColor: '#ffffff',
    borderRadius: 4,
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
    width: 80,
    height: 80,
  },
  decorativeBottomRight: {
    bottom: 40,
    right: 40,
    width: 64,
    height: 64,
  },
  decorativeTopRight: {
    top: height/4,
    right: 40,
    width: 48,
    height: 48,
  },
  decorativeBottomLeft: {
    bottom: height/4,
    left: 40,
    width: 32,
    height: 32,
  },
});

export default SimpleOpeningScreen;