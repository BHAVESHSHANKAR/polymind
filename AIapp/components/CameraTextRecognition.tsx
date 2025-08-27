import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { TextRecognitionService } from '../services/TextRecognitionService';

interface CameraTextRecognitionProps {
  onTextExtracted?: (text: string) => void;
  style?: any;
}

export const CameraTextRecognition: React.FC<CameraTextRecognitionProps> = ({ 
  onTextExtracted, 
  style 
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastExtractedText, setLastExtractedText] = useState<string>('');

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Camera Permission Required',
        'Please grant camera permission to take photos for text recognition.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const takePhotoAndExtractText = async () => {
    try {
      // Request camera permission
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) return;

      setIsProcessing(true);

      // Launch camera
      console.log('📷 Opening camera...');
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });

      if (result.canceled) {
        console.log('📷 Camera cancelled');
        setIsProcessing(false);
        return;
      }

      const imageUri = result.assets[0].uri;
      console.log('📷 Photo taken:', imageUri);

      // Extract text from the image
      console.log('🔍 Starting text recognition...');
      const textResult = await TextRecognitionService.extractFormattedText(imageUri);

      if (textResult.success) {
        if (textResult.text && textResult.text.trim().length > 0) {
          console.log('✅ Text extracted successfully');
          console.log('📝 Extracted text:', textResult.text);
          
          setLastExtractedText(textResult.text);
          onTextExtracted?.(textResult.text);

          // Show the extracted text with options
          Alert.alert(
            'Text Extracted Successfully',
            textResult.text,
            [
              {
                text: 'Copy Text',
                onPress: async () => {
                  try {
                    await Clipboard.setStringAsync(textResult.text || '');
                    Alert.alert('Copied!', 'Text has been copied to clipboard');
                  } catch (error) {
                    console.error('❌ Failed to copy text:', error);
                    Alert.alert('Error', 'Failed to copy text to clipboard');
                  }
                },
              },
              { text: 'OK', style: 'default' },
            ]
          );
        } else {
          console.log('⚠️ No text found in image');
          Alert.alert(
            'No Text Found',
            'No text was detected in the image. Try taking a clearer photo with better lighting and make sure the text is clearly visible.',
            [{ text: 'OK' }]
          );
        }
      } else {
        console.error('❌ Text recognition failed:', textResult.error);
        Alert.alert(
          'Text Recognition Failed',
          textResult.error || 'Failed to process the image. Please try again with a clearer photo.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('❌ Unexpected error:', error);
      Alert.alert(
        'Error',
        'An unexpected error occurred. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const selectFromGallery = async () => {
    try {
      setIsProcessing(true);

      // Launch image picker
      console.log('🖼️ Opening gallery...');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });

      if (result.canceled) {
        console.log('🖼️ Gallery cancelled');
        setIsProcessing(false);
        return;
      }

      const imageUri = result.assets[0].uri;
      console.log('🖼️ Image selected:', imageUri);

      // Extract text from the image
      console.log('🔍 Starting text recognition...');
      const textResult = await TextRecognitionService.extractFormattedText(imageUri);

      if (textResult.success) {
        if (textResult.text && textResult.text.trim().length > 0) {
          console.log('✅ Text extracted successfully');
          console.log('📝 Extracted text:', textResult.text);
          
          setLastExtractedText(textResult.text);
          onTextExtracted?.(textResult.text);

          // Show the extracted text with options
          Alert.alert(
            'Text Extracted Successfully',
            textResult.text,
            [
              {
                text: 'Copy Text',
                onPress: async () => {
                  try {
                    await Clipboard.setStringAsync(textResult.text || '');
                    Alert.alert('Copied!', 'Text has been copied to clipboard');
                  } catch (error) {
                    console.error('❌ Failed to copy text:', error);
                    Alert.alert('Error', 'Failed to copy text to clipboard');
                  }
                },
              },
              { text: 'OK', style: 'default' },
            ]
          );
        } else {
          console.log('⚠️ No text found in image');
          Alert.alert(
            'No Text Found',
            'No text was detected in the image. Try selecting an image with clearer text.',
            [{ text: 'OK' }]
          );
        }
      } else {
        console.error('❌ Text recognition failed:', textResult.error);
        Alert.alert(
          'Text Recognition Failed',
          textResult.error || 'Failed to process the image. Please try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('❌ Unexpected error:', error);
      Alert.alert(
        'Error',
        'An unexpected error occurred. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const showOptions = () => {
    Alert.alert(
      'Extract Text from Image',
      'Choose how you want to get the image:',
      [
        {
          text: 'Take Photo',
          onPress: takePhotoAndExtractText,
        },
        {
          text: 'Choose from Gallery',
          onPress: selectFromGallery,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={[styles.button, isProcessing && styles.buttonDisabled]}
        onPress={showOptions}
        disabled={isProcessing}
        activeOpacity={0.7}
      >
        <View style={styles.buttonContent}>
          {isProcessing ? (
            <ActivityIndicator size="small" color="#ffffff" style={styles.icon} />
          ) : (
            <Ionicons name="camera" size={20} color="#ffffff" style={styles.icon} />
          )}
          <Text style={styles.buttonText}>
            {isProcessing ? 'Processing...' : 'Extract Text'}
          </Text>
        </View>
      </TouchableOpacity>
      
      {lastExtractedText ? (
        <TouchableOpacity
          style={styles.lastTextButton}
          onPress={() => {
            Alert.alert(
              'Last Extracted Text',
              lastExtractedText,
              [
                {
                  text: 'Copy Text',
                  onPress: async () => {
                    try {
                      await Clipboard.setStringAsync(lastExtractedText);
                      Alert.alert('Copied!', 'Text has been copied to clipboard');
                    } catch (error) {
                      console.error('❌ Failed to copy text:', error);
                    }
                  },
                },
                { text: 'OK', style: 'default' },
              ]
            );
          }}
        >
          <Ionicons name="document-text" size={16} color="#666" />
          <Text style={styles.lastTextButtonText}>View Last Result</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#007bff',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 140,
  },
  buttonDisabled: {
    backgroundColor: '#6c757d',
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  lastTextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  lastTextButtonText: {
    marginLeft: 6,
    fontSize: 12,
    color: '#666',
  },
});

export default CameraTextRecognition;