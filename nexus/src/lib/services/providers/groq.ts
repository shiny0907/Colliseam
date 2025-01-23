import Groq from 'groq-sdk';
import { AIModel } from '../ai';
import { AIProviderInterface, CompletionConfig, CompletionResponse, EmbeddingResponse } from './base';
import { generateSystemPrompt, enhanceUserPrompt } from '../prompt-engineering';

export class GroqProvider implements AIProviderInterface {
  private client: Groq;

  constructor(apiKey: string) {
    this.client = new Groq({
      apiKey
    });
  }

  async generateCompletion(
    prompt: string,
    config: CompletionConfig
  ): Promise<CompletionResponse> {
    const systemMessage = generateSystemPrompt({
      feature: config.context?.feature,
      userPreferences: config.context?.userPreferences
    });
    
    const enhancedPrompt = enhanceUserPrompt(prompt, config.context);
    
    const response = await this.client.chat.completions.create({
      model: config.model,
      messages: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: enhancedPrompt }
      ],
      temperature: config.temperature,
      max_tokens: config.maxTokens,
    });

    return {
      id: response.id,
      object: 'text_completion',
      created: Date.now(),
      model: response.model,
      choices: [{
        text: response.choices[0].message.content || '',
        index: 0,
        logprobs: null,
        finish_reason: null
      }],
      usage: {
        promptTokens: response.usage?.prompt_tokens || 0,
        completionTokens: response.usage?.completion_tokens || 0,
        totalTokens: response.usage?.total_tokens || 0,
      },
    };
  }

  async generateEmbedding(text: string, model: AIModel): Promise<EmbeddingResponse> {
    // Note: As of now, Groq doesn't support embeddings
    // This is a placeholder for when they add embedding support
    throw new Error('Embedding generation is not supported by Groq');
  }

  getAvailableModels(type: 'chat' | 'embedding'): AIModel[] {
    // Return only chat models since Groq doesn't support embeddings yet
    return type === 'chat' 
      ? ['gpt-4', 'gpt-3.5-turbo']  // Add actual Groq models when available
      : [];
  }
}
