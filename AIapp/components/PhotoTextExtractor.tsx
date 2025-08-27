import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ActivityIndicator, 
  Image, 
  TextInput,
  ScrollView,
  Modal,
  Dimensions
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { TextRecognitionService } from '../services/TextRecognitionService';
import { ImageCropper } from './ImageCropper';

const { width, height } = Dimensions.get('window');

interface PhotoTextExtractorProps {
  onTextExtracted?: (text: string) => void;
  onTextToChat?: (text: string) => void;
  style?: any;
}

export const PhotoTextExtractor: React.FC<PhotoTextExtractorProps> = ({ 
  onTextExtracted, 
  onTextToChat,
  style 
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [showCropper, setShowCropper] = useState(false);
  const [extractedText, setExtractedText] = useState<string>('');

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

  const takePhoto = async () => {
    try {
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) return;

      console.log('📷 Opening camera...');
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false, // No crop option
        quality: 0.8,
      });

      if (result.canceled) {
        console.log('📷 Camera cancelled');
        return;
      }

      const imageUri = result.assets[0].uri;
      console.log('📷 Photo taken:', imageUri);
      
      // Show the captured image with tick option
      setCapturedImage(imageUri);
      setShowImagePreview(true);
    } catch (error) {
      console.error('❌ Camera error:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const selectFromGallery = async () => {
    try {
      console.log('🖼️ Opening gallery...');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false, // No crop option
        quality: 0.8,
      });

      if (result.canceled) {
        console.log('🖼️ Gallery cancelled');
        return;
      }

      const imageUri = result.assets[0].uri;
      console.log('🖼️ Image selected:', imageUri);
      
      // Show the selected image with tick option
      setCapturedImage(imageUri);
      setShowImagePreview(true);
    } catch (error) {
      console.error('❌ Gallery error:', error);
      Alert.alert('Error', 'Failed to select image. Please try again.');
    }
  };

  const confirmAndExtractText = async (imageUri?: string) => {
    const imageToProcess = imageUri || capturedImage;
    if (!imageToProcess) return;

    try {
      setIsProcessing(true);
      setShowImagePreview(false);
      setShowCropper(false);

      console.log('🔍 Starting fast text recognition...');
      
      // Show processing feedback
      const startTime = Date.now();
      
      const textResult = await TextRecognitionService.extractFormattedText(imageToProcess);
      
      const processingTime = Date.now() - startTime;
      console.log(`⏱️ OCR completed in ${processingTime}ms`);

      if (textResult.success) {
        if (textResult.text && textResult.text.trim().length > 0) {
          console.log('✅ Text extracted successfully');
          console.log('📝 Extracted text:', textResult.text);
          
          // Directly send to chat
          onTextToChat?.(textResult.text);
          onTextExtracted?.(textResult.text);
        } else {
          console.log('⚠️ No text found in image');
          Alert.alert(
            'No Text Found',
            'No text was detected in the image. Try taking a clearer photo with better lighting and ensure text is clearly visible.',
            [{ text: 'OK' }]
          );
        }
      } else {
        console.error('❌ Text recognition failed:', textResult.error);
        Alert.alert(
          'Text Recognition Failed',
          'Failed to process the image. This might be due to:\n• Poor image quality\n• Network issues\n• Service temporarily unavailable\n\nPlease try again with a clearer photo.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('❌ Unexpected error:', error);
      Alert.alert(
        'Error', 
        'An unexpected error occurred. Please check your internet connection and try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsProcessing(false);
      setCapturedImage(null);
    }
  };

  const showCropOption = () => {
    setShowImagePreview(false);
    setShowCropper(true);
  };

  const handleCropComplete = (croppedUri: string) => {
    confirmAndExtractText(croppedUri);
  };

  const handleCropCancel = () => {
    setShowCropper(false);
    setShowImagePreview(true);
  };

  const cancelImagePreview = () => {
    setCapturedImage(null);
    setShowImagePreview(false);
  };



  const showOptions = () => {
    Alert.alert(
      'Extract Text from Image',
      'Choose how you want to get the image:',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Gallery', onPress: selectFromGallery },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <View style={[styles.container, style]}>
      {/* Main Button */}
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
            {isProcessing ? 'Extracting Text...' : 'Extract Text'}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Processing Overlay */}
      {isProcessing && (
        <Modal
          visible={isProcessing}
          transparent={true}
          animationType="fade"
        >
          <View style={styles.processingOverlay}>
            <View style={styles.processingContainer}>
              <ActivityIndicator size="large" color="#007bff" />
              <Text style={styles.processingText}>Extracting text from image...</Text>
              <Text style={styles.processingSubtext}>This may take a few seconds</Text>
            </View>
          </View>
        </Modal>
      )}

      {/* Image Preview Modal with Tick Button */}
      <Modal
        visible={showImagePreview}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={cancelImagePreview}
      >
        <View style={styles.previewContainer}>
          <View style={styles.previewHeader}>
            <TouchableOpacity onPress={cancelImagePreview} style={styles.cancelButton}>
              <Ionicons name="close" size={24} color="#ffffff" />
            </TouchableOpacity>
            <Text style={styles.previewTitle}>Confirm Photo</Text>
            <View style={styles.placeholder} />
          </View>

          <View style={styles.imageContainer}>
            {capturedImage && (
              <Image source={{ uri: capturedImage }} style={styles.previewImage} />
            )}
          </View>

          <View style={styles.confirmButtonContainer}>
            <TouchableOpacity
              style={styles.cropButton}
              onPress={showCropOption}
              disabled={isProcessing}
            >
              <Ionicons name="crop" size={24} color="#ffffff" />
              <Text style={styles.cropButtonText}>Crop First</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => confirmAndExtractText()}
              disabled={isProcessing}
            >
              <Ionicons name="checkmark" size={32} color="#ffffff" />
              <Text style={styles.confirmButtonText}>Extract All Text</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Image Cropper Modal */}
      <Modal
        visible={showCropper}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={handleCropCancel}
      >
        {capturedImage && (
          <ImageCropper
            imageUri={capturedImage}
            onCropComplete={handleCropComplete}
            onCancel={handleCropCancel}
          />
        )}
      </Modal>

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
  previewContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: '#000000',
  },
  cancelButton: {
    padding: 8,
  },
  previewTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  previewImage: {
    width: width - 40,
    height: height * 0.6,
    resizeMode: 'contain',
  },
  confirmButtonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 50,
    alignItems: 'center',
    gap: 15,
  },
  cropButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 140,
  },
  cropButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  confirmButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 160,
  },
  confirmButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  processingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingContainer: {
    backgroundColor: '#ffffff',
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
    minWidth: 200,
  },
  processingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  processingSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default PhotoTextExtractor;