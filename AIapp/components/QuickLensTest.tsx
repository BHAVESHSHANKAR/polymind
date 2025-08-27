import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, Alert } from 'react-native';

const QuickLensTest: React.FC = () => {
  
  const testDirectLensUrls = async () => {
    const testUrls = [
      'intent://#Intent;scheme=google.lens;package=com.google.ar.lens;end',
      'googlelens://',
      'googleapp://lens',
      'intent://lens/#Intent;package=com.google.ar.lens;end',
      'intent://lens/#Intent;package=com.google.android.googlequicksearchbox;end',
    ];

    let results = [];
    
    for (const url of testUrls) {
      try {
        const canOpen = await Linking.canOpenURL(url);
        results.push(`${canOpen ? '✅' : '❌'} ${url}`);
        
        if (canOpen) {
          console.log(`✅ CAN OPEN: ${url}`);
        }
      } catch (error) {
        results.push(`❌ ${url} - Error`);
      }
    }
    
    Alert.alert('Lens URL Test Results', results.join('\n\n'));
  };

  const tryOpenDirectLens = async () => {
    const urlsToTry = [
      'intent://#Intent;scheme=google.lens;package=com.google.ar.lens;end',
      'googlelens://',
      'googleapp://lens',
      'intent://lens/#Intent;package=com.google.ar.lens;end',
    ];

    for (const url of urlsToTry) {
      try {
        console.log(`🚀 Trying to open: ${url}`);
        const canOpen = await Linking.canOpenURL(url);
        
        if (canOpen) {
          await Linking.openURL(url);
          Alert.alert('Success', `Opened via: ${url}`);
          return;
        }
      } catch (error) {
        console.log(`❌ Failed: ${url}`, error);
      }
    }
    
    Alert.alert('Failed', 'Could not open any Google Lens URLs');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quick Lens Test</Text>
      
      <TouchableOpacity style={styles.button} onPress={testDirectLensUrls}>
        <Text style={styles.buttonText}>Test Which URLs Work</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={[styles.button, styles.openButton]} onPress={tryOpenDirectLens}>
        <Text style={styles.buttonText}>Try Open Lens Directly</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    margin: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#4285f4',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  openButton: {
    backgroundColor: '#34a853',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default QuickLensTest;