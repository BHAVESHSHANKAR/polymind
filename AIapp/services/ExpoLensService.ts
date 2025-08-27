import { Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';

import { TextRecognitionService } from './TextRecognitionService';

export interface LensServiceResult {
    success: boolean;
    message: string;
    text?: string;
    blocks?: any[];
    isInstalled?: boolean;
}

export class ExpoLensService {

    /**
     * Check if text recognition is available
     */
    static async isGoogleLensAppInstalled(): Promise<boolean> {
        return await TextRecognitionService.isAvailable();
    }

    /**
     * Open camera for text recognition (replaces Google Lens functionality)
     */
    static async openGoogleLens(imageUri?: string): Promise<LensServiceResult> {
        console.log('🔍 Starting camera text recognition...');

        try {
            // Request camera permission
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert(
                    'Camera Permission Required',
                    'Please grant camera permission to take photos for text recognition.',
                    [{ text: 'OK' }]
                );
                return {
                    success: false,
                    message: 'Camera permission denied',
                    isInstalled: true,
                };
            }

            // Show options to user
            return new Promise<LensServiceResult>((resolve) => {
                Alert.alert(
                    'Extract Text from Image',
                    'Choose how you want to get the image:',
                    [
                        {
                            text: 'Take Photo',
                            onPress: async () => {
                                try {
                                    const result = await ImagePicker.launchCameraAsync({
                                        mediaTypes: ImagePicker.MediaTypeOptions.Images,
                                        allowsEditing: false, // Remove crop option
                                        quality: 0.8,
                                    });

                                    if (result.canceled) {
                                        resolve({
                                            success: false,
                                            message: 'Camera cancelled',
                                            isInstalled: true,
                                        });
                                        return;
                                    }

                                    const photoUri = result.assets[0].uri;
                                    const textResult = await ExpoLensService.processImageForText(photoUri);
                                    resolve(textResult);
                                } catch (error) {
                                    resolve({
                                        success: false,
                                        message: `Camera error: ${error}`,
                                        isInstalled: true,
                                    });
                                }
                            },
                        },
                        {
                            text: 'Choose from Gallery',
                            onPress: async () => {
                                try {
                                    const result = await ImagePicker.launchImageLibraryAsync({
                                        mediaTypes: ImagePicker.MediaTypeOptions.Images,
                                        allowsEditing: false, // Remove crop option
                                        quality: 0.8,
                                    });

                                    if (result.canceled) {
                                        resolve({
                                            success: false,
                                            message: 'Gallery cancelled',
                                            isInstalled: true,
                                        });
                                        return;
                                    }

                                    const photoUri = result.assets[0].uri;
                                    const textResult = await ExpoLensService.processImageForText(photoUri);
                                    resolve(textResult);
                                } catch (error) {
                                    resolve({
                                        success: false,
                                        message: `Gallery error: ${error}`,
                                        isInstalled: true,
                                    });
                                }
                            },
                        },
                        {
                            text: 'Cancel',
                            style: 'cancel',
                            onPress: () => resolve({
                                success: false,
                                message: 'User cancelled',
                                isInstalled: true,
                            }),
                        },
                    ]
                );
            });
        } catch (error) {
            console.error('❌ Camera setup error:', error);
            return {
                success: false,
                message: `Camera setup failed: ${error}`,
                isInstalled: true,
            };
        }
    }

    /**
     * Process an image for text recognition
     */
    private static async processImageForText(imageUri: string): Promise<LensServiceResult> {
        try {
            console.log('🔍 Processing image for text recognition...');
            const result = await TextRecognitionService.extractFormattedText(imageUri);

            if (result.success) {
                if (result.text && result.text.trim().length > 0) {
                    console.log('✅ Text recognition successful');
                    console.log('📝 Extracted text:', result.text);

                    // Show the extracted text to the user
                    Alert.alert(
                        'Text Extracted Successfully',
                        result.text,
                        [
                            {
                                text: 'Copy Text', onPress: async () => {
                                    try {
                                        await Clipboard.setStringAsync(result.text || '');
                                        console.log('✅ Text copied to clipboard');
                                        Alert.alert('Copied!', 'Text has been copied to clipboard');
                                    } catch (error) {
                                        console.error('❌ Failed to copy text:', error);
                                    }
                                }
                            },
                            { text: 'OK', style: 'default' }
                        ]
                    );

                    return {
                        success: true,
                        message: 'Text extracted successfully',
                        text: result.text,
                        blocks: result.blocks,
                        isInstalled: true,
                    };
                } else {
                    Alert.alert(
                        'No Text Found',
                        'No text was detected in the image. Try taking a clearer photo with better lighting.',
                        [{ text: 'OK', style: 'default' }]
                    );

                    return {
                        success: true,
                        message: 'No text found in image',
                        text: '',
                        isInstalled: true,
                    };
                }
            } else {
                console.error('❌ Text recognition failed:', result.error);
                Alert.alert(
                    'Text Recognition Failed',
                    result.error || 'Failed to process the image. Please try again.',
                    [{ text: 'OK', style: 'default' }]
                );

                return {
                    success: false,
                    message: result.error || 'Text recognition failed',
                    isInstalled: true,
                };
            }
        } catch (error) {
            console.error('❌ Unexpected error during text recognition:', error);
            Alert.alert(
                'Error',
                'An unexpected error occurred during text recognition.',
                [{ text: 'OK', style: 'default' }]
            );

            return {
                success: false,
                message: `Unexpected error: ${error}`,
                isInstalled: true,
            };
        }
    }



    /**
     * Get text recognition availability information
     */
    static async getAvailabilityInfo(): Promise<{
        lensAppInstalled: boolean;
        platform: string;
    }> {
        const isAvailable = await TextRecognitionService.isAvailable();

        return {
            lensAppInstalled: isAvailable,
            platform: process.env.EXPO_OS || 'unknown',
        };
    }
}