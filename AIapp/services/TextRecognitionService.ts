import { ReliableOCRService } from './ReliableOCRService';

export interface TextRecognitionResult {
  success: boolean;
  text?: string;
  blocks?: any[];
  error?: string;
  provider?: string;
  processingTime?: number;
}

export class TextRecognitionService {

  /**
   * Extract text using reliable OCR service
   */
  static async recognizeText(imageUri: string): Promise<TextRecognitionResult> {
    console.log('🔍 Starting reliable text recognition...');

    try {
      const result = await ReliableOCRService.extractText(imageUri);

      return {
        success: result.success,
        text: result.text || '',
        blocks: [], // OCR.space doesn't provide detailed blocks in our implementation
        error: result.error,
        provider: result.provider,
        processingTime: result.processingTime
      };
    } catch (error) {
      console.error('❌ Text recognition failed:', error);

      return {
        success: false,
        error: `Text recognition failed: ${error}`,
        processingTime: 0
      };
    }
  }



  /**
   * Check if text recognition is available
   */
  static async isAvailable(): Promise<boolean> {
    return await ReliableOCRService.isAvailable();
  }

  /**
   * Extract text and format it nicely
   */
  static async extractFormattedText(imageUri: string): Promise<TextRecognitionResult> {
    const result = await this.recognizeText(imageUri);

    if (result.success && result.text) {
      // Use enhanced text cleaning for better results
      const enhancedText = ReliableOCRService.enhanceText(result.text);

      return {
        ...result,
        text: enhancedText,
      };
    }

    return result;
  }

  /**
   * Extract text from multiple regions/blocks
   */
  static async extractTextBlocks(imageUri: string): Promise<{
    success: boolean;
    blocks?: Array<{
      text: string;
      confidence?: number;
      boundingBox?: any;
    }>;
    error?: string;
  }> {
    try {
      const result = await this.recognizeText(imageUri);

      if (result.success && result.blocks) {
        const formattedBlocks = result.blocks.map((block: any) => ({
          text: block.ParsedText || block.text || '',
          confidence: block.TextOverlay?.HasOverlay ? 1.0 : 0.8,
          boundingBox: block.TextOverlay?.Lines || block.boundingBox || null,
        }));

        return {
          success: true,
          blocks: formattedBlocks,
        };
      }

      return {
        success: true,
        blocks: [],
      };
    } catch (error) {
      console.error('❌ Text block extraction failed:', error);
      return {
        success: false,
        error: `Text block extraction failed: ${error}`,
      };
    }
  }
}