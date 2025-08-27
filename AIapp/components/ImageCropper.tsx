import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
  runOnJS,
  withSpring,
  clamp,
} from 'react-native-reanimated';
import * as ImageManipulator from 'expo-image-manipulator';
import { Ionicons } from '@expo/vector-icons';

interface ImageCropperProps {
  imageUri: string;
  onCropComplete: (croppedUri: string) => void;
  onCancel: () => void;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const ImageCropper: React.FC<ImageCropperProps> = ({
  imageUri,
  onCropComplete,
  onCancel,
}) => {
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Debug log
  console.log('🖼️ ImageCropper received imageUri:', imageUri);

  // Crop area coordinates (as percentages of image size)
  const cropX = useSharedValue(0.1);
  const cropY = useSharedValue(0.1);
  const cropWidth = useSharedValue(0.8);
  const cropHeight = useSharedValue(0.8);

  // Handle image load to get dimensions
  const handleImageLoad = (event: any) => {
    console.log('📷 Image loaded successfully:', event.nativeEvent.source);
    const { width, height } = event.nativeEvent.source;
    setImageSize({ width, height });
    setImageLoaded(true);
    setImageError(false);
  };

  const handleImageError = (error: any) => {
    console.error('❌ Image load error:', error);
    setImageError(true);
    setImageLoaded(false);
    Alert.alert('Image Load Error', 'Failed to load the image. Please try again.');
  };

  // Calculate display dimensions while maintaining aspect ratio
  const getDisplayDimensions = () => {
    // If image hasn't loaded yet, use default dimensions
    if (!imageSize.width || !imageSize.height) {
      const maxWidth = screenWidth - 40;
      const maxHeight = screenHeight * 0.6;
      return { width: maxWidth, height: maxHeight };
    }

    const maxWidth = screenWidth - 40;
    const maxHeight = screenHeight * 0.6;
    
    const aspectRatio = imageSize.width / imageSize.height;
    
    let displayWidth = maxWidth;
    let displayHeight = displayWidth / aspectRatio;
    
    if (displayHeight > maxHeight) {
      displayHeight = maxHeight;
      displayWidth = displayHeight * aspectRatio;
    }
    
    return { width: displayWidth, height: displayHeight };
  };

  const displayDimensions = getDisplayDimensions();

  // Gesture handlers for crop area
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      'worklet';
      const deltaX = event.translationX / displayDimensions.width;
      const deltaY = event.translationY / displayDimensions.height;
      
      const newX = clamp(cropX.value + deltaX, 0, 1 - cropWidth.value);
      const newY = clamp(cropY.value + deltaY, 0, 1 - cropHeight.value);
      
      cropX.value = newX;
      cropY.value = newY;
    })
    .onEnd(() => {
      'worklet';
      cropX.value = withSpring(cropX.value);
      cropY.value = withSpring(cropY.value);
    });

  // Resize gesture for crop area
  const resizeGesture = Gesture.Pan()
    .onUpdate((event) => {
      'worklet';
      const deltaWidth = event.translationX / displayDimensions.width;
      const deltaHeight = event.translationY / displayDimensions.height;
      
      const newWidth = clamp(cropWidth.value + deltaWidth, 0.1, 1 - cropX.value);
      const newHeight = clamp(cropHeight.value + deltaHeight, 0.1, 1 - cropY.value);
      
      cropWidth.value = newWidth;
      cropHeight.value = newHeight;
    })
    .onEnd(() => {
      'worklet';
      cropWidth.value = withSpring(cropWidth.value);
      cropHeight.value = withSpring(cropHeight.value);
    });

  // Animated styles for crop overlay
  const cropOverlayStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    left: cropX.value * displayDimensions.width,
    top: cropY.value * displayDimensions.height,
    width: cropWidth.value * displayDimensions.width,
    height: cropHeight.value * displayDimensions.height,
    borderWidth: 3,
    borderColor: '#007AFF',
    backgroundColor: 'rgba(0, 122, 255, 0.2)',
    borderRadius: 8,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 10,
  }));

  // Animated styles for overlay mask (darken non-selected areas)
  const overlayMaskStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  }));

  const handleCrop = async () => {
    if (!imageSize.width || !imageSize.height) return;

    setIsLoading(true);
    try {
      // Calculate actual crop coordinates
      const actualCropX = Math.round(cropX.value * imageSize.width);
      const actualCropY = Math.round(cropY.value * imageSize.height);
      const actualCropWidth = Math.round(cropWidth.value * imageSize.width);
      const actualCropHeight = Math.round(cropHeight.value * imageSize.height);

      // Validate crop dimensions
      if (actualCropWidth < 50 || actualCropHeight < 50) {
        Alert.alert('Invalid Selection', 'Please select a larger area for better text recognition.');
        return;
      }

      console.log('🔧 Cropping image:', {
        x: actualCropX,
        y: actualCropY,
        width: actualCropWidth,
        height: actualCropHeight
      });

      const croppedImage = await ImageManipulator.manipulateAsync(
        imageUri,
        [
          {
            crop: {
              originX: actualCropX,
              originY: actualCropY,
              width: actualCropWidth,
              height: actualCropHeight,
            },
          },
          // Enhance the cropped image for better OCR
          { resize: { width: Math.min(actualCropWidth * 2, 1200) } }
        ],
        {
          compress: 0.95,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      console.log('✅ Image cropped successfully');
      onCropComplete(croppedImage.uri);
    } catch (error) {
      console.error('❌ Crop error:', error);
      Alert.alert('Crop Failed', 'Failed to crop the image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Crop Image for Better OCR</Text>
          <Text style={styles.subtitle}>Select the text area you want to extract</Text>
        </View>

      <View style={styles.imageContainer}>
        {imageError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="image-outline" size={64} color="#666" />
            <Text style={styles.errorText}>Failed to load image</Text>
            <TouchableOpacity style={styles.retryButton} onPress={onCancel}>
              <Text style={styles.retryButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.imageWrapper}>
            <Image
              source={{ uri: imageUri }}
              style={[
                styles.image,
                {
                  width: displayDimensions.width,
                  height: displayDimensions.height,
                },
              ]}
              onLoad={handleImageLoad}
              onError={handleImageError}
              resizeMode="contain"
            />
            
            {/* Loading indicator */}
            {!imageLoaded && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Loading image...</Text>
              </View>
            )}
            
            {/* Only show overlays when image is loaded */}
            {imageLoaded && (
              <>
                {/* Overlay mask to darken non-selected areas */}
                <Animated.View style={overlayMaskStyle} />
                
                {/* Crop overlay */}
                <GestureDetector gesture={panGesture}>
                  <Animated.View style={cropOverlayStyle}>
                    {/* Grid lines for better alignment */}
                    <View style={styles.gridContainer}>
                      <View style={[styles.gridLine, styles.gridLineVertical1]} />
                      <View style={[styles.gridLine, styles.gridLineVertical2]} />
                      <View style={[styles.gridLine, styles.gridLineHorizontal1]} />
                      <View style={[styles.gridLine, styles.gridLineHorizontal2]} />
                    </View>
                    
                    <View style={styles.cropHandle}>
                      <Ionicons name="move" size={16} color="#007AFF" />
                      <Text style={styles.cropText}>Drag to move</Text>
                    </View>
                    
                    {/* Corner resize handles */}
                    <GestureDetector gesture={resizeGesture}>
                      <View style={[styles.resizeHandle, styles.bottomRightHandle]}>
                        <Ionicons name="resize" size={16} color="#fff" />
                      </View>
                    </GestureDetector>
                    
                    {/* Additional resize handles for better UX */}
                    <GestureDetector gesture={resizeGesture}>
                      <View style={[styles.resizeHandle, styles.topLeftHandle]}>
                        <View style={styles.cornerIndicator} />
                      </View>
                    </GestureDetector>
                    
                    <GestureDetector gesture={resizeGesture}>
                      <View style={[styles.resizeHandle, styles.topRightHandle]}>
                        <View style={styles.cornerIndicator} />
                      </View>
                    </GestureDetector>
                    
                    <GestureDetector gesture={resizeGesture}>
                      <View style={[styles.resizeHandle, styles.bottomLeftHandle]}>
                        <View style={styles.cornerIndicator} />
                      </View>
                    </GestureDetector>
                  </Animated.View>
                </GestureDetector>
              </>
            )}
          </View>
        )}
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={onCancel}
          disabled={isLoading}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.cropButton, (isLoading || !imageLoaded) && styles.buttonDisabled]}
          onPress={handleCrop}
          disabled={isLoading || !imageLoaded}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#ffffff" style={{ marginRight: 8 }} />
          ) : (
            <Ionicons name="crop" size={20} color="#ffffff" style={{ marginRight: 8 }} />
          )}
          <Text style={styles.cropButtonText}>
            {isLoading ? 'Processing...' : 'Crop & Extract Text'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>
          • Drag the blue area to position it over the text
        </Text>
        <Text style={styles.instructionText}>
          • Drag the corner handle to resize the selection
        </Text>
        <Text style={styles.instructionText}>
          • Tap "Crop & Extract Text" when ready
        </Text>
      </View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#E0E0E0',
    textAlign: 'center',
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  imageWrapper: {
    position: 'relative',
  },
  image: {
    borderRadius: 8,
  },
  gridContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  gridLineVertical1: {
    left: '33.33%',
    top: 0,
    bottom: 0,
    width: 1,
  },
  gridLineVertical2: {
    left: '66.66%',
    top: 0,
    bottom: 0,
    width: 1,
  },
  gridLineHorizontal1: {
    top: '33.33%',
    left: 0,
    right: 0,
    height: 1,
  },
  gridLineHorizontal2: {
    top: '66.66%',
    left: 0,
    right: 0,
    height: 1,
  },
  cropHandle: {
    position: 'absolute',
    top: -35,
    left: 0,
    right: 0,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  cropText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: 'rgba(0, 122, 255, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 4,
    textAlign: 'center',
  },
  resizeHandle: {
    position: 'absolute',
    width: 24,
    height: 24,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  bottomRightHandle: {
    bottom: -12,
    right: -12,
  },
  topLeftHandle: {
    top: -12,
    left: -12,
  },
  topRightHandle: {
    top: -12,
    right: -12,
  },
  bottomLeftHandle: {
    bottom: -12,
    left: -12,
  },
  cornerIndicator: {
    width: 8,
    height: 8,
    backgroundColor: '#fff',
    borderRadius: 4,
  },
  controls: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 15,
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  cropButton: {
    backgroundColor: '#007AFF',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  cropButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  instructions: {
    paddingHorizontal: 20,
    paddingBottom: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 8,
    marginHorizontal: 20,
    paddingTop: 15,
  },
  instructionText: {
    color: '#F0F0F0',
    fontSize: 13,
    marginBottom: 6,
    lineHeight: 18,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
});