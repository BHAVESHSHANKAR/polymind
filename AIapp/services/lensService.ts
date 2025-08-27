import { ExpoLensService } from './ExpoLensService';

export interface LensServiceResult {
  success: boolean;
  message: string;
  text?: string;
  blocks?: any[];
  isInstalled?: boolean;
}

export class LensService {

  /**
   * Check if text recognition is available
   */
  static async isGoogleLensInstalled(): Promise<boolean> {
    try {
      const availability = await ExpoLensService.getAvailabilityInfo();
      return availability.lensAppInstalled;
    } catch (error) {
      console.error('Error checking text recognition availability:', error);
      return false;
    }
  }

  /**
   * Check if text recognition is available (alias for compatibility)
   */
  static async isGoogleAppInstalled(): Promise<boolean> {
    return await LensService.isGoogleLensInstalled();
  }

  /**
   * Perform text recognition on an image using ML Kit
   */
  static async openGoogleLens(imageUri?: string): Promise<LensServiceResult> {
    console.log('🔍 Starting text recognition...');

    // Use ML Kit text recognition directly
    try {
      const result = await ExpoLensService.openGoogleLens(imageUri);
      console.log('✅ Text recognition completed');
      return result;
    } catch (error) {
      console.error('❌ Text recognition error:', error);
      return {
        success: false,
        message: `Text recognition failed: ${error}`,
        isInstalled: true,
      };
    }
  }

  /**
   * Text recognition is built-in, no need to install anything
   */
  static async openAppStoreForLens(): Promise<LensServiceResult> {
    return {
      success: true,
      message: 'Text recognition is built-in and ready to use',
      isInstalled: true,
    };
  }
}