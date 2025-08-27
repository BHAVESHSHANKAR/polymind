import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Animated,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ModelResponseCardProps {
  modelName: string;
  modelId: string;
  response: string;
  status: 'loading' | 'completed' | 'error';
  error?: string;
  timestamp: Date;
  isExpanded: boolean;
  onToggleExpanded: () => void;
}

export default function ModelResponseCard({
  modelName,
  modelId,
  response,
  status,
  error,
  timestamp,
  isExpanded,
  onToggleExpanded,
}: ModelResponseCardProps) {
  const [animation] = useState(new Animated.Value(0));

  // Update animation when isExpanded prop changes
  React.useEffect(() => {
    const toValue = isExpanded ? 1 : 0;
    Animated.timing(animation, {
      toValue,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [isExpanded]);

  const getStatusIcon = () => {
    switch (status) {
      case 'loading':
        return <ActivityIndicator size="small" color="#3b82f6" />;
      case 'completed':
        return <Ionicons name="checkmark-circle" size={20} color="#10b981" />;
      case 'error':
        return <Ionicons name="close-circle" size={20} color="#ef4444" />;
      default:
        return null;
    }
  };

  const getProviderColor = () => {
    if (modelId.includes('deepseek')) return '#8b5cf6';
    if (modelId.includes('llama')) return '#f59e0b';
    if (modelId.includes('gemini')) return '#3b82f6';
    if (modelId.includes('claude')) return '#ff6b6b';
    if (modelId.includes('gpt')) return '#10b981';
    if (modelId.includes('mixtral')) return '#f97316';
    if (modelId.includes('polymind')) return '#ec4899';
    return '#6b7280';
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={styles.container}>
      {/* Header Bar */}
      <TouchableOpacity
        style={[
          styles.header, 
          { 
            borderLeftColor: getProviderColor(),
            backgroundColor: isExpanded ? '#374151' : '#1f2937'
          }
        ]}
        onPress={onToggleExpanded}
        activeOpacity={0.7}
      >
        <View style={styles.leftSection}>
          <View style={[styles.providerDot, { backgroundColor: getProviderColor() }]} />
          <Text style={styles.modelName}>{modelName}</Text>
          <Text style={styles.timestamp}>{formatTime(timestamp)}</Text>
        </View>
        
        <View style={styles.rightSection}>
          {getStatusIcon()}
          <Animated.View
            style={{
              transform: [{
                rotate: animation.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '180deg'],
                }),
              }],
              marginLeft: 8,
            }}
          >
            <Ionicons 
              name="chevron-down" 
              size={20} 
              color="#9ca3af" 
            />
          </Animated.View>
        </View>
      </TouchableOpacity>

      {/* Expandable Content */}
      <Animated.View
        style={[
          styles.content,
          {
            maxHeight: animation.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 300], // Increased max height for better scrolling
            }),
            opacity: animation,
          },
        ]}
      >
        <View style={styles.responseContainer}>
          {status === 'error' ? (
            <ScrollView 
              style={styles.scrollContainer}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              <Text style={styles.errorText}>
                {error || 'An error occurred while processing your request.'}
              </Text>
            </ScrollView>
          ) : status === 'loading' ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#6b7280" />
              <Text style={styles.loadingText}>Generating response...</Text>
            </View>
          ) : (
            <ScrollView 
              style={styles.scrollContainer}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
              persistentScrollbar={true}
            >
              <Text style={styles.responseText} selectable={true}>
                {response}
              </Text>
            </ScrollView>
          )}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderLeftWidth: 4,
    backgroundColor: '#1f2937',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  providerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  modelName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f9fafb',
    flex: 1,
  },
  timestamp: {
    fontSize: 12,
    color: '#9ca3af',
    marginLeft: 8,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    overflow: 'hidden',
  },
  responseContainer: {
    padding: 16,
    paddingTop: 0,
    backgroundColor: '#111827',
  },
  scrollContainer: {
    maxHeight: 250, // Fixed height for scrolling
  },
  responseText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#e5e7eb',
    paddingBottom: 8, // Add padding for better scrolling
  },
  errorText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#fca5a5',
    fontStyle: 'italic',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  loadingText: {
    fontSize: 15,
    color: '#9ca3af',
    marginLeft: 8,
    fontStyle: 'italic',
  },
});