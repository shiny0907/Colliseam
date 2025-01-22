import OpenAI from 'openai';

export type AIProvider = 'openai' | 'groq';

export type AIModel = 
  | 'gpt-4-turbo-preview'
  | 'gpt-4'
  | 'gpt-3.5-turbo'
  | 'gpt-3.5-turbo-16k'
  | 'text-embedding-3-small'
  | 'text-embedding-3-large';

export const AI_MODELS = {
  chat: [
    {
      id: 'gpt-4-turbo-preview',
      name: 'GPT-4 Turbo',
      description: 'Most capable model, best for complex tasks',
      maxTokens: 128000,
      costPer1kTokens: 0.01,
    },
    {
      id: 'gpt-4',
      name: 'GPT-4',
      description: 'High capability model with strong reasoning',
      maxTokens: 8192,
      costPer1kTokens: 0.03,
    },
    {
      id: 'gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      description: 'Fast and cost-effective for simpler tasks',
      maxTokens: 4096,
      costPer1kTokens: 0.0015,
    },
    {
      id: 'gpt-3.5-turbo-16k',
      name: 'GPT-3.5 Turbo 16K',
      description: 'Extended context version of GPT-3.5',
      maxTokens: 16384,
      costPer1kTokens: 0.003,
    },
  ],
  embedding: [
    {
      id: 'text-embedding-3-small',
      name: 'Text Embedding 3 Small',
      description: 'Efficient embedding model',
      maxTokens: 8191,
      costPer1kTokens: 0.00002,
    },
    {
      id: 'text-embedding-3-large',
      name: 'Text Embedding 3 Large',
      description: 'Most capable embedding model',
      maxTokens: 8191,
      costPer1kTokens: 0.00013,
    },
  ],
};

export interface AIServiceConfig {
  model?: AIModel;
  temperature?: number;
  maxTokens?: number;
}

export const getAvailableModels = (type: 'chat' | 'embedding' = 'chat') => {
  return type === 'chat' ? AI_MODELS.chat : AI_MODELS.embedding;
};

export const getProviders = (): AIProvider[] => {
  return ['openai', 'groq'];
};

export class AIService {
  private static defaultConfig: AIServiceConfig = {
    model: 'gpt-4-turbo-preview',
    temperature: 0.7,
    maxTokens: 1000,
  };

  private static getClient() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key is not configured');
    }
    return new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      dangerouslyAllowBrowser: false,
    });
  }

  static getAvailableModels(type: 'chat' | 'embedding' = 'chat') {
    return AI_MODELS[type];
  }

  static async generateCompletion(
    prompt: string,
    config: AIServiceConfig = {}
  ) {
    try {
      const mergedConfig = { ...this.defaultConfig, ...config };
      const openai = this.getClient();
      
      const completion = await openai.chat.completions.create({
        messages: [{ role: 'user', content: prompt }], // @ts-ignore // ignore for now
        model: mergedConfig.model || this.defaultConfig.model,
        temperature: mergedConfig.temperature || this.defaultConfig.temperature,
        max_tokens: mergedConfig.maxTokens || this.defaultConfig.maxTokens,
      });

      return completion.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw error;
    }
  }

  static async generateEmbedding(text: string, model: AIModel = 'text-embedding-3-small') {
    try {
      const openai = this.getClient();
      const response = await openai.embeddings.create({
        model,
        input: text,
      });
      
      return response.data[0].embedding;
    } catch (error) {
      console.error('Error generating embedding:', error);
      throw error;
    }
  }
}
