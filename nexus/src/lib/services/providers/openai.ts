import OpenAI from 'openai';
import { AIModel } from '../ai';
import { AIProviderInterface, CompletionConfig, CompletionResponse, EmbeddingResponse } from './base';
import { generateSystemPrompt, enhanceUserPrompt } from '../prompt-engineering';

export class OpenAIProvider implements AIProviderInterface {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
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
      model: config.model,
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
    const response = await this.client.embeddings.create({
      model,
      input: text,
    });

    return {
      embedding: response.data[0].embedding,
      usage: {
        promptTokens: response.usage.prompt_tokens,
        totalTokens: response.usage.total_tokens,
      },
    };
  }

  getAvailableModels(type: 'chat' | 'embedding'): AIModel[] {
    // Return the appropriate models based on type
    return type === 'chat' 
      ? ['gpt-4-turbo-preview', 'gpt-4', 'gpt-3.5-turbo', 'gpt-3.5-turbo-16k']
      : ['text-embedding-3-small', 'text-embedding-3-large'];
  }
}
