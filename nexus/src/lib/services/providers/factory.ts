import { AIProvider } from '../ai';
import { AIProviderInterface } from './base';
import { OpenAIProvider } from './openai';
import { GroqProvider } from './groq';

export class AIProviderFactory {
  static createProvider(type: AIProvider, apiKey: string): AIProviderInterface {
    switch (type) {
      case 'openai':
        return new OpenAIProvider(apiKey);
      case 'groq':
        return new GroqProvider(apiKey);
      default:
        throw new Error(`Unsupported AI provider: ${type}`);
    }
  }
}
