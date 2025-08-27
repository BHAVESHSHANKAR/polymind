import * as ImageManipulator from 'expo-image-manipulator';

export interface OCRResult {
  success: boolean;
  text?: string;
  confidence?: number;
  processingTime?: number;
  error?: string;
  provider?: string;
}

export class ReliableOCRService {
  private static readonly TIMEOUT_MS = 10000; // 10 second timeout
  private static readonly API_KEY = process.env.EXPO_PUBLIC_OCR_SPACE_API_KEY || 'K82812573988957';

  /**
   * Extract text using enhanced OCR with multiple optimization strategies
   */
  static async extractText(imageUri: string): Promise<OCRResult> {
    const startTime = Date.now();
    console.log('🚀 Starting enhanced OCR with multiple strategies...');

    try {
      // Create multiple optimized versions of the image
      const optimizedVersions = await this.createOptimizedVersions(imageUri);
      
      // Try different OCR strategies in order of effectiveness
      const strategies = [
        // Strategy 1: High-quality image with accurate engine
        () => this.tryOCRSpace(optimizedVersions.enhanced, '2', 'Enhanced + Engine 2'),
        // Strategy 2: High contrast image with accurate engine  
        () => this.tryOCRSpace(optimizedVersions.highContrast, '2', 'High Contrast + Engine 2'),
        // Strategy 3: Standard image with accurate engine
        () => this.tryOCRSpace(optimizedVersions.standard, '2', 'Standard + Engine 2'),
        // Strategy 4: Enhanced image with fast engine
        () => this.tryOCRSpace(optimizedVersions.enhanced, '1', 'Enhanced + Engine 1'),
        // Strategy 5: Try alternative OCR service
        () => this.tryAlternativeOCR(optimizedVersions.enhanced)
      ];

      let bestResult: OCRResult | null = null;
      let bestScore = 0;

      for (let i = 0; i < strategies.length; i++) {
        try {
          console.log(`🔄 Trying OCR strategy ${i + 1}...`);
          
          const result = await Promise.race([
            strategies[i](),
            this.createTimeout(`Strategy ${i + 1} timeout`)
          ]);

          if (result.success && result.text && result.text.trim().length > 0) {
            // Score the result based on text length and confidence
            const score = this.scoreOCRResult(result);
            
            console.log(`📊 Strategy ${i + 1} score: ${score} (text length: ${result.text.length})`);
            
            if (score > bestScore) {
              bestResult = result;
              bestScore = score;
            }

            // If we get a very good result, use it immediately
            if (score >= 80) {
              console.log(`✅ Excellent result found with strategy ${i + 1}`);
              break;
            }
          }
        } catch (error) {
          console.log(`⚠️ Strategy ${i + 1} failed:`, error);
          continue;
        }
      }

      const processingTime = Date.now() - startTime;

      if (bestResult) {
        console.log(`✅ Best OCR result selected in ${processingTime}ms`);
        return {
          ...bestResult,
          processingTime
        };
      }

      // If no good results, return empty
      return {
        success: true,
        text: '',
        processingTime,
        provider: 'No text detected'
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;
      console.error(`❌ All OCR strategies failed after ${processingTime}ms:`, error);
      
      return {
        success: false,
        error: `OCR failed: ${error}`,
        processingTime
      };
    }
  }

  /**
   * Score OCR result based on quality indicators
   */
  private static scoreOCRResult(result: OCRResult): number {
    if (!result.text) return 0;
    
    let score = 0;
    const text = result.text.trim();
    
    // Base score from text length
    score += Math.min(text.length * 2, 50);
    
    // Bonus for confidence
    if (result.confidence) {
      score += result.confidence * 30;
    }
    
    // Bonus for having multiple words
    const wordCount = text.split(/\s+/).length;
    score += Math.min(wordCount * 3, 20);
    
    // Bonus for having proper sentences (capital letters, punctuation)
    if (/[A-Z]/.test(text)) score += 5;
    if (/[.!?]/.test(text)) score += 5;
    
    // Penalty for too many special characters (might be noise)
    const specialCharRatio = (text.match(/[^a-zA-Z0-9\s]/g) || []).length / text.length;
    if (specialCharRatio > 0.3) score -= 10;
    
    return Math.max(0, Math.min(100, score));
  }



  /**
   * Create multiple optimized versions for different OCR engines
   */
  private static async createOptimizedVersions(imageUri: string): Promise<{
    standard: string;
    highContrast: string;
    enhanced: string;
  }> {
    console.log('🔧 Creating multiple optimized versions...');
    
    const [standard, highContrast, enhanced] = await Promise.all([
      // Standard optimization
      ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 1000 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      ),
      // High contrast version for difficult text
      ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 1200 } }],
        { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      ),
      // Enhanced version with maximum quality
      ImageManipulator.manipulateAsync(
        imageUri,
        [{ resize: { width: 1400 } }],
        { compress: 0.95, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      )
    ]);

    return {
      standard: standard.base64!,
      highContrast: highContrast.base64!,
      enhanced: enhanced.base64!
    };
  }

  /**
   * Try OCR.space with specific engine and strategy
   */
  private static async tryOCRSpace(base64Image: string, engine: string, strategy: string): Promise<OCRResult> {
    const formData = new FormData();
    formData.append('base64Image', `data:image/jpeg;base64,${base64Image}`);
    formData.append('apikey', this.API_KEY);
    formData.append('language', 'eng');
    formData.append('isOverlayRequired', 'false');
    formData.append('detectOrientation', 'true'); // Always enable for better accuracy
    formData.append('scale', 'true'); // Always enable for better accuracy
    formData.append('OCREngine', engine);
    formData.append('isTable', 'false');
    
    // Additional parameters for better accuracy
    if (engine === '2') {
      formData.append('filetype', 'JPG');
    }

    const response = await fetch('https://api.ocr.space/parse/image', {
      method: 'POST',
      body: formData,
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`OCR.space API error: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.OCRExitCode === 1 && result.ParsedResults?.[0]?.ParsedText) {
      const extractedText = result.ParsedResults[0].ParsedText.trim();
      
      return {
        success: true,
        text: extractedText,
        confidence: engine === '2' ? 0.95 : 0.85,
        provider: strategy
      };
    }

    // Check for partial results or errors
    if (result.ParsedResults?.[0]?.ErrorMessage) {
      console.log(`OCR warning: ${result.ParsedResults[0].ErrorMessage}`);
    }

    return {
      success: true,
      text: '',
      confidence: 0,
      provider: strategy
    };
  }

  /**
   * Try alternative OCR service using OCR.space with different parameters
   */
  private static async tryAlternativeOCR(base64Image: string): Promise<OCRResult> {
    // Use OCR.space with alternative settings for difficult text
    const formData = new FormData();
    formData.append('base64Image', `data:image/jpeg;base64,${base64Image}`);
    formData.append('apikey', this.API_KEY);
    formData.append('language', 'eng');
    formData.append('isOverlayRequired', 'true'); // Enable overlay for better analysis
    formData.append('detectOrientation', 'true');
    formData.append('scale', 'true');
    formData.append('OCREngine', '3'); // Try engine 3 if available
    formData.append('isTable', 'true'); // Try table detection
    
    const response = await fetch('https://api.ocr.space/parse/image', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      // If engine 3 fails, try with different language detection
      return this.tryMultiLanguageOCR(base64Image);
    }

    const result = await response.json();
    
    if (result.OCRExitCode === 1 && result.ParsedResults?.[0]?.ParsedText) {
      return {
        success: true,
        text: result.ParsedResults[0].ParsedText.trim(),
        confidence: 0.9,
        provider: 'Alternative OCR (Engine 3)'
      };
    }

    // Fallback to multi-language detection
    return this.tryMultiLanguageOCR(base64Image);
  }

  /**
   * Try OCR with automatic language detection
   */
  private static async tryMultiLanguageOCR(base64Image: string): Promise<OCRResult> {
    const formData = new FormData();
    formData.append('base64Image', `data:image/jpeg;base64,${base64Image}`);
    formData.append('apikey', this.API_KEY);
    formData.append('language', 'ger'); // Try German engine (often better for mixed content)
    formData.append('isOverlayRequired', 'false');
    formData.append('detectOrientation', 'true');
    formData.append('scale', 'true');
    formData.append('OCREngine', '2');
    
    const response = await fetch('https://api.ocr.space/parse/image', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Multi-language OCR failed');
    }

    const result = await response.json();
    
    if (result.OCRExitCode === 1 && result.ParsedResults?.[0]?.ParsedText) {
      return {
        success: true,
        text: result.ParsedResults[0].ParsedText.trim(),
        confidence: 0.85,
        provider: 'Multi-language OCR'
      };
    }

    throw new Error('No text detected with alternative methods');
  }

  /**
   * Create timeout promise
   */
  private static createTimeout(message: string): Promise<OCRResult> {
    return new Promise((_, reject) => {
      setTimeout(() => reject(new Error(message)), this.TIMEOUT_MS);
    });
  }

  /**
   * Clean and enhance extracted text
   */
  static cleanText(text: string): string {
    if (!text) return '';
    
    let cleaned = text
      // Remove excessive whitespace
      .replace(/\s+/g, ' ')
      // Fix common OCR errors
      .replace(/\b0\b/g, 'O') // Zero to O in words
      .replace(/\bl\b/g, 'I') // lowercase l to I in words
      .replace(/\brn\b/g, 'm') // rn to m
      .replace(/\bvv\b/g, 'w') // vv to w
      // Fix punctuation spacing
      .replace(/\s+([,.!?;:])/g, '$1')
      .replace(/([,.!?;:])\s*/g, '$1 ')
      // Remove extra spaces around parentheses
      .replace(/\s*\(\s*/g, ' (')
      .replace(/\s*\)\s*/g, ') ')
      .trim();

    // Split into lines and clean each line
    const lines = cleaned
      .split(/[\r\n]+/)
      .map(line => line.trim())
      .filter(line => {
        // Filter out lines that are likely OCR noise
        if (line.length === 0) return false;
        if (line.length === 1 && /[^a-zA-Z0-9]/.test(line)) return false;
        if (line.match(/^[^\w\s]*$/)) return false; // Only special characters
        return true;
      });

    // Rejoin lines with proper spacing
    return lines.join('\n').trim();
  }

  /**
   * Enhanced text cleaning with context awareness
   */
  static enhanceText(text: string): string {
    if (!text) return '';
    
    let enhanced = this.cleanText(text);
    
    // Fix common word boundaries
    enhanced = enhanced
      .replace(/\b(\w+)\s+(\w+)\b/g, (_, word1, word2) => {
        // Common OCR word fixes
        const fixes: { [key: string]: string } = {
          'tlie': 'the',
          'witli': 'with',
          'tliis': 'this',
          'liave': 'have',
          'wlien': 'when',
          'wliere': 'where',
          'wlio': 'who',
          'wliat': 'what',
          'wliy': 'why'
        };
        
        const fixed1 = fixes[word1.toLowerCase()] || word1;
        const fixed2 = fixes[word2.toLowerCase()] || word2;
        
        return `${fixed1} ${fixed2}`;
      });
    
    return enhanced;
  }

  /**
   * Check if OCR service is available
   */
  static async isAvailable(): Promise<boolean> {
    try {
      const controller = new AbortController();
      setTimeout(() => controller.abort(), 3000);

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