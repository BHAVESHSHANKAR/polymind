import { formatMessageWithPrompt, SYSTEM_PROMPTS } from '../config/prompts';

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
}

export interface ModelResponse {
  modelId: string;
  response: string;
  status: 'loading' | 'completed' | 'error';
  error?: string;
}

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

export class OpenRouterService {

  static readonly MODELS: AIModel[] = [
    {
      id: 'openai/gpt-4-turbo',
      name: 'GPT-4 Turbo',
      provider: 'OpenRouter',
      endpoint: '/chat/completions'
    },
    {
      id: 'openai/gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      provider: 'OpenRouter',
      endpoint: '/chat/completions'
    },
    {
      id: 'anthropic/claude-3-haiku',
      name: 'Claude 3 Haiku',
      provider: 'OpenRouter',
      endpoint: '/chat/completions'
    },
    {
      id: 'deepseek/deepseek-chat',
      name: 'DeepSeek Chat',
      provider: 'OpenRouter',
      endpoint: '/chat/completions'
    },
    {
      id: 'mistralai/mixtral-8x7b-instruct',
      name: 'Mixtral 8x7B Instruct',
      provider: 'OpenRouter',
      endpoint: '/chat/completions'
    },
    {
      id: 'llama-3.1-8b-instant',
      name: 'Llama 3.1 8B (Groq)',
      provider: 'Groq',
      endpoint: '/chat/completions'
    },
    {
      id: 'gemini-1.5-flash',
      name: 'Gemini 1.5 Flash',
      provider: 'Gemini',
      endpoint: '/chat/completions'
    },
    {
      id: 'polymind-synthesis',
      name: 'PolyMind (Best Answer)',
      provider: 'PolyMind',
      endpoint: '/synthesis'
    }
  ];

  static async sendMessage(
    message: string,
    modelId: string
  ): Promise<string> {
    try {
      // Handle PolyMind synthesis model
      if (modelId === 'polymind-synthesis') {
        return await this.handlePolyMindSynthesis(message);
      }

      // Format message with appropriate prompt
      const formattedMessage = formatMessageWithPrompt(message);

      // First check if user has API key configured
      const checkResponse = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ message: formattedMessage }),
      });

      if (!checkResponse.ok) {
        const errorData = await checkResponse.json();
        if (errorData.requiresApiKey) {
          throw new Error('OpenRouter API key not configured. Please add your API key in settings.');
        }
        throw new Error(errorData.error || 'Failed to process request');
      }

      // Make the actual request to OpenRouter via our backend
      const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          message: formattedMessage,
          modelId,
          maxTokens: 1000,
          temperature: 0.7
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      return data.response || 'No response received';
    } catch (error) {
      console.error(`Error with model ${modelId}:`, error);
      throw error;
    }
  }

  static async getAvailableModels(): Promise<AIModel[]> {
    try {
      // Check which API keys are available
      const response = await fetch(`${API_BASE_URL}/api/user/available-keys`, {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        console.error('Failed to check available API keys');
        return [];
      }

      const data = await response.json();
      const availableModels: AIModel[] = [];

      // Add models based on available API keys
      this.MODELS.forEach(model => {
        if (model.provider === 'OpenRouter' && data.hasOpenRouterKey) {
          availableModels.push(model);
        } else if (model.provider === 'Groq' && data.hasGroqKey) {
          availableModels.push(model);
        } else if (model.provider === 'Gemini' && data.hasGeminiKey) {
          availableModels.push(model);
        }
      });

      // Add PolyMind if we have at least one other model available
      if (availableModels.length > 0) {
        const polyMindModel = this.MODELS.find(m => m.provider === 'PolyMind');
        if (polyMindModel) {
          availableModels.push(polyMindModel);
        }
      }

      return availableModels;
    } catch (error) {
      console.error('Error checking available models:', error);
      return [];
    }
  }

  static async sendToAllModels(
    message: string,
    onModelUpdate: (modelResponse: ModelResponse) => void
  ): Promise<ModelResponse[]> {
    // Get only models with available API keys
    const availableModels = await this.getAvailableModels();

    if (availableModels.length === 0) {
      const errorResult: ModelResponse = {
        modelId: 'no-keys',
        response: '',
        status: 'error',
        error: 'No API keys configured. Please add API keys in Account Settings to use AI models.'
      };
      onModelUpdate(errorResult);
      return [errorResult];
    }

    // Separate PolyMind from other models
    const otherModels = availableModels.filter(model => model.provider !== 'PolyMind');
    const polyMindModel = availableModels.find(model => model.provider === 'PolyMind');

    const results: ModelResponse[] = availableModels.map(model => ({
      modelId: model.id,
      response: '',
      status: 'loading' as const
    }));

    // Initialize all available models as loading
    results.forEach(result => onModelUpdate(result));

    // Send requests to other models first
    const otherPromises = otherModels.map(async (model, index) => {
      try {
        const response = await this.sendMessage(message, model.id);
        const result: ModelResponse = {
          modelId: model.id,
          response,
          status: 'completed'
        };
        const resultIndex = availableModels.findIndex(m => m.id === model.id);
        results[resultIndex] = result;
        onModelUpdate(result);
        return result;
      } catch (error) {
        const result: ModelResponse = {
          modelId: model.id,
          response: '',
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error'
        };
        const resultIndex = availableModels.findIndex(m => m.id === model.id);
        results[resultIndex] = result;
        onModelUpdate(result);
        return result;
      }
    });

    // Wait for other models to complete
    await Promise.all(otherPromises);

    // Now handle PolyMind synthesis if available
    if (polyMindModel) {
      try {
        const polyMindResponse = await this.sendMessage(message, polyMindModel.id);
        const polyMindResult: ModelResponse = {
          modelId: polyMindModel.id,
          response: polyMindResponse,
          status: 'completed'
        };
        const polyMindIndex = availableModels.findIndex(m => m.id === polyMindModel.id);
        results[polyMindIndex] = polyMindResult;
        onModelUpdate(polyMindResult);
      } catch (error) {
        const polyMindResult: ModelResponse = {
          modelId: polyMindModel.id,
          response: '',
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error'
        };
        const polyMindIndex = availableModels.findIndex(m => m.id === polyMindModel.id);
        results[polyMindIndex] = polyMindResult;
        onModelUpdate(polyMindResult);
      }
    }

    return results;
  }

  static async handlePolyMindSynthesis(message: string): Promise<string> {
    try {
      // Get all available models except PolyMind itself
      const availableModels = await this.getAvailableModels();
      const otherModels = availableModels.filter(model => model.provider !== 'PolyMind');

      if (otherModels.length === 0) {
        return 'No AI models available for synthesis. Please configure at least one API key.';
      }

      // Get responses from all available models
      const responses: string[] = [];
      const promises = otherModels.map(async (model) => {
        try {
          const response = await this.sendMessage(message, model.id);
          return `${model.name}: ${response}`;
        } catch (error) {
          console.error(`Error from ${model.name}:`, error);
          return `${model.name}: Error occurred`;
        }
      });

      const modelResponses = await Promise.all(promises);
      
      // Use the first available model to synthesize the responses
      const synthesisModel = otherModels[0];
      const synthesisPrompt = `${SYSTEM_PROMPTS.POLYMIND_SYNTHESIS_PROMPT}

Original Question: ${message}

AI Responses to analyze:
${modelResponses.join('\n\n')}

Provide the single best answer:`;

      // Make synthesis request
      const synthesisResponse = await fetch(`${API_BASE_URL}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          message: synthesisPrompt,
          modelId: synthesisModel.id,
          maxTokens: 1500,
          temperature: 0.3
        }),
      });

      if (!synthesisResponse.ok) {
        throw new Error('Synthesis failed');
      }

      const synthesisData = await synthesisResponse.json();
      return synthesisData.response || 'Failed to generate synthesis';

    } catch (error) {
      console.error('PolyMind synthesis error:', error);
      return 'PolyMind synthesis temporarily unavailable. Please try individual models.';
    }
  }

  static getModelInfo(modelId: string): AIModel | undefined {
    return this.MODELS.find(model => model.id === modelId);
  }
}