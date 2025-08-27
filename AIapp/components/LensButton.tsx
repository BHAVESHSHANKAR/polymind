import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { LensService, LensServiceResult } from '../services/lensService';

interface LensButtonProps {
  onResult?: (result: LensServiceResult) => void;
  style?: any;
  textStyle?: any;
}

export const LensButton: React.FC<LensButtonProps> = ({ 
  onResult, 
  style, 
  textStyle 
}) => {
  const [isInstalled, setIsInstalled] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    checkInstallation();
  }, []);

  const checkInstallation = async () => {
    setIsLoading(true);
    try {
      const installed = await LensService.isGoogleLensInstalled();
      setIsInstalled(installed);
    } catch (error) {
      console.error('Error checking Lens installation:', error);
      setIsInstalled(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePress = async () => {
    setIsLoading(true);
    
    try {
      // Always try to open first, regardless of installation check
      const result = await LensService.openGoogleLens();
      
      if (result.success) {
        // Successfully opened
        onResult?.(result);
      } else {
        // Not installed - show confirmation dialog before opening app store
        Alert.alert(
          'Google Lens Not Installed',
          'Google Lens is not installed on your device. Would you like to install it?',
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {
                const cancelResult = {
                  success: false,
                  message: 'User cancelled installation',
                  isInstalled: false
                };
                onResult?.(cancelResult);
              }
            },
            {
              text: 'Install',
              onPress: async () => {
                const installResult = await LensService.openAppStoreForLens();
                onResult?.(installResult);
              }
            }
          ]
        );
      }
    } catch (error) {
      const errorResult: LensServiceResult = {
        success: false,
        message: `Unexpected error: ${error}`
      };
      onResult?.(errorResult);
      Alert.alert('Error', errorResult.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getButtonText = () => {
    if (isLoading) return 'Checking...';
    if (isInstalled === null) return 'Check Lens';
    if (isInstalled) return 'Open Google Lens';
    return 'Install Google Lens';
  };

  const getButtonStyle = () => {
    const baseStyle = {
      backgroundColor: isInstalled ? '#4285f4' : '#34a853',
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      minHeight: 48,
      ...style
    };
    
    if (isLoading) {
      baseStyle.backgroundColor = '#9e9e9e';
    }
    
    return baseStyle;
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={handlePress}
      disabled={isLoading}
      activeOpacity={0.7}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {isLoading && (
          <ActivityIndicator 
            size="small" 
            color="white" 
            style={{ marginRight: 8 }} 
          />
        )}
        <Text 
          style={{
            color: 'white',
            fontSize: 16,
            fontWeight: '600',
            ...textStyle
          }}
        >
          {getButtonText()}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default LensButton;