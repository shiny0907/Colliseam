import { AIService, AIModel, AI_MODELS } from './ai';
import { GroqService, GroqModel, GROQ_MODELS } from './groq';

export type AIProvider = 'openai' | 'groq';

export interface UnifiedAIConfig {
  provider: AIProvider;
  model?: AIModel | GroqModel;
  temperature?: number;
  maxTokens?: number;
}

export interface AIResponse {
  content: string;
  model?: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export const PROVIDERS = {
  openai: {
    name: 'OpenAI',
    description: 'Powerful and versatile AI models',
    models: AI_MODELS,
  },
  groq: {
    name: 'Groq',
    description: 'Ultra-fast inference with competitive pricing',
    models: GROQ_MODELS,
  },
} as const;

export class UnifiedAIService {
  private static defaultConfig: UnifiedAIConfig = {
    provider: 'groq',
    model: 'mixtral-8x7b-32768',
    temperature: 0.7,
    maxTokens: 1000,
  };

  static getProviders() {
    return PROVIDERS;
  }

  static getAvailableModels(provider: AIProvider, type: 'chat' | 'embedding' = 'chat') {
    return provider === 'openai' 
      ? AI_MODELS[type]
      : GROQ_MODELS[type] || [];
  }

  async generateCompletion(
    prompt: string,
    config: UnifiedAIConfig = {
      provider: 'groq'
    }
  ): Promise<AIResponse> {
    const mergedConfig = { ...UnifiedAIService.defaultConfig, ...config };

    try {
      if (mergedConfig.provider === 'openai' && !process.env.OPENAI_API_KEY) {
        console.warn('OpenAI API key not configured, falling back to Groq');
        mergedConfig.provider = 'groq';
        mergedConfig.model = 'mixtral-8x7b-32768';
      }

      if (mergedConfig.provider === 'openai') {
        const content = await AIService.generateCompletion(prompt, {
          model: mergedConfig.model as AIModel,
          temperature: mergedConfig.temperature,
          maxTokens: mergedConfig.maxTokens,
        });
        
        return {
          content,
          model: mergedConfig.model?.toString(),
          usage: {
            promptTokens: 0, // TODO: Get actual prompt token count from OpenAI response
            completionTokens: 0, // TODO: Get actual completion token count from OpenAI response
            totalTokens: 0, // TODO: Get actual token count from OpenAI response
          },
        };
      } else {
        const content = await GroqService.generateCompletion(prompt, {
          model: mergedConfig.model as GroqModel,
          temperature: mergedConfig.temperature,
          maxTokens: mergedConfig.maxTokens,
        });
        
        return { // @ts-expect-error
          content,
          model: mergedConfig.model?.toString(),
          usage: {
            promptTokens: 0, // TODO: Get actual prompt token count from Groq response
            completionTokens: 0, // TODO: Get actual completion token count from Groq response
            totalTokens: 0, // TODO: Get actual token count from Groq response
          },
        };
      }
    } catch (error) {
      console.error('AI Service error:', error);
      throw error;
    }
  }
}
