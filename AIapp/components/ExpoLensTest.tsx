import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, Linking } from 'react-native';
import { ExpoLensService } from '../services/ExpoLensService';

const ExpoLensTest: React.FC = () => {
  const [availability, setAvailability] = useState<any>(null);
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    checkAvailability();
  }, []);

  const addTestResult = (result: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${result}`]);
  };

  const checkAvailability = async () => {
    try {
      const info = await ExpoLensService.getAvailabilityInfo();
      setAvailability(info);
      addTestResult(`Availability check: ${JSON.stringify(info)}`);
    } catch (error) {
      addTestResult(`Availability check failed: ${error}`);
    }
  };

  const testOpenLens = async () => {
    setIsLoading(true);
    addTestResult('Testing Google Lens opening...');
    
    try {
      const result = await ExpoLensService.openGoogleLens();
      addTestResult(`Open Lens: ${result.success ? '✅' : '❌'} - ${result.message}`);
      
      if (result.success) {
        Alert.alert('Success', result.message);
      } else {
        Alert.alert('Failed', result.message);
      }
    } catch (error) {
      addTestResult(`Open Lens Error: ❌ - ${error}`);
      Alert.alert('Error', `${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const testGoogleAppCheck = async () => {
    addTestResult('Testing Google app installation check...');
    
    try {
      const isInstalled = await ExpoLensService.isGoogleAppInstalled();
      addTestResult(`Google app installed: ${isInstalled ? '✅' : '❌'}`);
    } catch (error) {
      addTestResult(`Google app check error: ❌ - ${error}`);
    }
  };

  const testLensAppCheck = async () => {
    addTestResult('Testing Lens app installation check...');
    
    try {
      const isInstalled = await ExpoLensService.isGoogleLensAppInstalled();
      addTestResult(`Lens app installed: ${isInstalled ? '✅' : '❌'}`);
    } catch (error) {
      addTestResult(`Lens app check error: ❌ - ${error}`);
    }
  };

  const testAllLensUrls = async () => {
    addTestResult('Testing all possible Google Lens URLs...');
    
    const testUrls = [
      'googlelens://',
      'googleapp://lens',
      'googleapp://search',
      'intent://lens/#Intent;package=com.google.ar.lens;end',
      'intent://lens/#Intent;package=com.google.android.googlequicksearchbox;end',
      'intent://search/#Intent;package=com.google.android.googlequicksearchbox;end',
      'intent://search/#Intent;package=com.google.android.googlequicksearchbox;S.query=lens;end',
      'market://details?id=com.google.ar.lens',
      'market://details?id=com.google.android.googlequicksearchbox',
    ];

    for (const url of testUrls) {
      try {
        const canOpen = await Linking.canOpenURL(url);
        addTestResult(`${canOpen ? '✅' : '❌'} ${url}`);
      } catch (error) {
        addTestResult(`❌ ${url} - Error: ${error}`);
      }
    }
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Expo Lens Service Test</Text>
      
      {availability && (
        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>Current Availability:</Text>
          <Text style={styles.infoText}>Platform: {availability.platform}</Text>
          <Text style={styles.infoText}>Google App: {availability.googleAppInstalled ? '✅' : '❌'}</Text>
          <Text style={styles.infoText}>Lens App: {availability.lensAppInstalled ? '✅' : '❌'}</Text>
          <Text style={styles.infoText}>Can Open Google Lens: {availability.canOpenGoogleAppLens ? '✅' : '❌'}</Text>
          <Text style={styles.infoText}>Can Open Standalone: {availability.canOpenStandaloneLens ? '✅' : '❌'}</Text>
        </View>
      )}
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, isLoading && styles.buttonDisabled]} 
          onPress={testOpenLens}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Opening...' : 'Test Open Lens'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={testGoogleAppCheck}>
          <Text style={styles.buttonText}>Check Google App</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={testLensAppCheck}>
          <Text style={styles.buttonText}>Check Lens App</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={testAllLensUrls}>
          <Text style={styles.buttonText}>Test All Lens URLs</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.tertiaryButton]} onPress={checkAvailability}>
          <Text style={styles.buttonText}>Refresh Availability</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.clearButton]} onPress={clearResults}>
          <Text style={styles.buttonText}>Clear Results</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resultsContainer}>
        <Text style={styles.resultsTitle}>Test Results:</Text>
        {testResults.map((result, index) => (
          <Text key={index} style={styles.resultText}>{result}</Text>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  infoContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 5,
  },
  buttonContainer: {
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#4285f4',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#34a853',
  },
  tertiaryButton: {
    backgroundColor: '#fbbc04',
  },
  clearButton: {
    backgroundColor: '#ea4335',
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    minHeight: 200,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resultText: {
    fontSize: 12,
    marginBottom: 5,
    fontFamily: 'monospace',
  },
});

export default ExpoLensTest;