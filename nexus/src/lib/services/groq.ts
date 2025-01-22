import Groq from 'groq-sdk';

export type GroqModel = 
  | 'mixtral-8x7b-32768'
  | 'llama2-70b-4096'
  | 'gemma-7b-it';

export const GROQ_MODELS = {
  chat: [
    {
      id: 'mixtral-8x7b-32768',
      name: 'Mixtral 8x7B',
      description: 'Most capable model with 32k context',
      maxTokens: 32768,
      costPer1kTokens: 0.0007,
    },
    {
      id: 'llama2-70b-4096',
      name: 'LLaMA2 70B',
      description: 'High performance model',
      maxTokens: 4096,
      costPer1kTokens: 0.0007,
    },
    {
      id: 'gemma-7b-it',
      name: 'Gemma 7B',
      description: 'Efficient and capable model',
      maxTokens: 8192,
      costPer1kTokens: 0.0004,
    },
  ],
  embedding: [] // Groq currently doesn't support embeddings
} as const;

export interface GroqServiceConfig {
  model?: GroqModel;
  temperature?: number;
  maxTokens?: number;
}

export class GroqService {
  private static defaultConfig: GroqServiceConfig = {
    model: 'mixtral-8x7b-32768',
    temperature: 0.7,
    maxTokens: 1000,
  };

  private static getClient() {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('Groq API key is not configured');
    }
    return new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  static getAvailableModels() {
    return GROQ_MODELS.chat;
  }

  static async generateCompletion(
    prompt: string,
    config: GroqServiceConfig = {}
  ) {
    try {
      const mergedConfig = { ...this.defaultConfig, ...config };
      const groq = this.getClient();
      
      const completion = await groq.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: mergedConfig.model!,
        temperature: mergedConfig.temperature!,
        max_tokens: mergedConfig.maxTokens,
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Error generating Groq completion:', error);
      throw error;
    }
  }
}
