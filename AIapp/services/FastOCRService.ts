import * as ImageManipulator from 'expo-image-manipulator';

export interface FastOCRResult {
  success: boolean;
  text?: string;
  confidence?: number;
  processingTime?: number;
  error?: string;
}

/**
 * Fast OCR Service with multiple providers and optimizations
 */
export class FastOCRService {
  private static readonly TIMEOUT_MS = 20000; // 20 second timeout (more reasonable)
  private static readonly FALLBACK_TIMEOUT_MS = 30000; // 30 second fallback
  private static readonly MAX_IMAGE_SIZE = 800; // Slightly larger for better accuracy

  /**
   * Extract text with fallback mechanism
   */
  static async extractText(imageUri: string): Promise<FastOCRResult> {
    const startTime = Date.now();
    console.log('🚀 Starting OCR extraction with fallback...');

    try {
      // Quick image optimization
      const optimizedImage = await this.quickOptimizeImage(imageUri);
      
      // Try fast OCR first
      try {
        console.log('🔄 Attempting fast OCR...');
        const result = await Promise.race([
          this.tryFastOCR(optimizedImage),
          this.createTimeoutPromise(this.TIMEOUT_MS, 'Fast OCR timeout')
        ]);

        const processingTime = Date.now() - startTime;
        console.log(`⚡ Fast OCR completed in ${processingTime}ms`);

        return {
          ...result,
          processingTime
        };
      } catch (fastError) {
        console.log('⚠️ Fast OCR failed, trying fallback method...');
        
        // Try fallback with more generous settings
        const fallbackResult = await Promise.race([
          this.tryFallbackOCR(optimizedImage),
          this.createTimeoutPromise(this.FALLBACK_TIMEOUT_MS, 'Fallback OCR timeout')
        ]);

        const processingTime = Date.now() - startTime;
        console.log(`✅ Fallback OCR completed in ${processingTime}ms`);

        return {
          ...fallbackResult,
          processingTime
        };
      }
    } catch (error) {
      const processingTime = Date.now() - startTime;
      console.error(`❌ All OCR methods failed after ${processingTime}ms:`, error);
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'OCR processing failed',
        processingTime
      };
    }
  }

  /**
   * Quick image optimization for speed
   */
  private static async quickOptimizeImage(imageUri: string): Promise<string> {
    console.log('⚡ Optimizing image...');
    
    const manipulated = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ resize: { width: this.MAX_IMAGE_SIZE } }],
      { 
        compress: 0.7, // Better balance of size vs quality
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true 
      }
    );

    if (!manipulated.base64) {
      throw new Error('Failed to optimize image');
    }

    return manipulated.base64;
  }

  /**
   * Fast OCR using optimized OCR.space settings
   */
  private static async tryFastOCR(base64Image: string): Promise<FastOCRResult> {
    return this.makeOCRRequest(base64Image, {
      detectOrientation: 'false',
      scale: 'false',
      OCREngine: '1'
    });
  }

  /**
   * Fallback OCR with more accurate settings
   */
  private static async tryFallbackOCR(base64Image: string): Promise<FastOCRResult> {
    return this.makeOCRRequest(base64Image, {
      detectOrientation: 'true',
      scale: 'true',
      OCREngine: '2'
    });
  }

  /**
   * Make OCR request with retry logic
   */
  private static async makeOCRRequest(
    base64Image: string, 
    settings: { detectOrientation: string; scale: string; OCREngine: string }
  ): Promise<FastOCRResult> {
    const maxRetries = 2;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🔄 OCR attempt ${attempt}/${maxRetries}`);
        
        const formData = new FormData();
        formData.append('base64Image', `data:image/jpeg;base64,${base64Image}`);
        formData.append('apikey', 'helloworld');
        formData.append('language', 'eng');
        formData.append('isOverlayRequired', 'false');
        formData.append('detectOrientation', settings.detectOrientation);
        formData.append('scale', settings.scale);
        formData.append('OCREngine', settings.OCREngine);
        formData.append('isTable', 'false');

        const response = await fetch('https://api.ocr.space/parse/image', {
          method: 'POST',
          body: formData
        });

        if (!response.ok) {
          throw new Error(`OCR service error: ${response.status}`);
        }

        const result = await response.json();
        
        if (result.OCRExitCode === 1 && result.ParsedResults?.[0]) {
          const parsedText = result.ParsedResults[0].ParsedText || '';
          
          return {
            success: true,
            text: parsedText.trim(),
            confidence: settings.OCREngine === '2' ? 0.9 : 0.8
          };
        }

        return {
          success: true,
          text: '',
          confidence: 0
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        console.log(`⚠️ OCR attempt ${attempt} failed:`, lastError.message);
        
        if (attempt < maxRetries) {
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
    }

    throw lastError || new Error('OCR failed after all retries');
  }

  /**
   * Create timeout promise
   */
  private static createTimeoutPromise(timeoutMs: number, message: string): Promise<FastOCRResult> {
    return new Promise((_, reject) => {
      setTimeout(() => reject(new Error(message)), timeoutMs);
    });
  }

  /**
   * Clean and format extracted text
   */
  static cleanText(text: string): string {
    if (!text) return '';
    
    return text
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .join('\n')
      .trim();
  }

  /**
   * Check if OCR service is available
   */
  static async isAvailable(): Promise<boolean> {
    try {
      const controller = new AbortController();
      setTimeout(() => controller.abort(), 3000); // 3 second check

      const response = await fetch('https://api.ocr.space/parse/image', {
        method: 'HEAD',
        signal: controller.signal
      });
      
      return response.ok;
    } catch (error) {
      console.log('OCR service check failed:', error);
      return false;
    }
  }
}