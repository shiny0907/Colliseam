import { AIModel } from '../ai';

export interface CompletionConfig {
  model: AIModel;
  temperature?: number;
  maxTokens?: number;
  context?: {
    feature?: string;     // Current feature/section being used
    history?: string[];   // Previous relevant interactions
    userPreferences?: Record<string, any>;
  };
}

export interface CompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    text: string;
    index: number;
    logprobs: null;
    finish_reason: null;
  }[];
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface EmbeddingResponse {
  embedding: number[];
  usage: {
    promptTokens: number;
    totalTokens: number;
  };
}

export interface AIProviderInterface {
  generateCompletion(prompt: string, config: CompletionConfig): Promise<CompletionResponse>;
  generateEmbedding(text: string, model: AIModel): Promise<EmbeddingResponse>;
  getAvailableModels(type: 'chat' | 'embedding'): AIModel[];
}
