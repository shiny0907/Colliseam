import OpenAI from 'openai';

export type OpenAIModel = 
  | 'gpt-4-turbo-preview'
  | 'gpt-4'
  | 'gpt-3.5-turbo'
  | 'gpt-3.5-turbo-16k'
  | 'dall-e-3'
  | 'text-embedding-3-small'
  | 'text-embedding-3-large';

export const OPENAI_MODELS = {
  'gpt-4-turbo-preview': {
    name: 'GPT-4 Turbo',
    description: 'Most capable model, best for complex tasks',
    maxTokens: 128000,
    costPer1kTokens: 0.01,
  },
  'gpt-4': {
    name: 'GPT-4',
    description: 'High capability model with strong reasoning',
    maxTokens: 8192,
    costPer1kTokens: 0.03,
  },
  'gpt-3.5-turbo': {
    name: 'GPT-3.5 Turbo',
    description: 'Fast and cost-effective for simpler tasks',
    maxTokens: 4096,
    costPer1kTokens: 0.0015,
  },
  'gpt-3.5-turbo-16k': {
    name: 'GPT-3.5 Turbo 16K',
    description: 'Extended context version of GPT-3.5',
    maxTokens: 16384,
    costPer1kTokens: 0.003,
  }
};

export interface OpenAIConfig {
  model?: OpenAIModel;
  temperature?: number;
  maxTokens?: number;
}

export class OpenAIService {
  private client: OpenAI;
  private static defaultConfig: OpenAIConfig = {
    model: 'gpt-4-turbo-preview',
    temperature: 0.7,
    maxTokens: 1000,
  };

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generateCompletion(prompt: string, config: OpenAIConfig = {}) {
    const finalConfig = { ...OpenAIService.defaultConfig, ...config };

    const response = await this.client.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: finalConfig.model!,
      temperature: finalConfig.temperature,
      max_tokens: finalConfig.maxTokens,
    });

    return response.choices[0]?.message?.content;
  }

  async generateImage(prompt: string, config: { 
    size?: '1024x1024' | '1792x1024' | '1024x1792';
    quality?: 'standard' | 'hd';
    style?: 'vivid' | 'natural';
  } = {}) {
    const response = await this.client.images.generate({
      model: 'dall-e-3',
      prompt,
      size: config.size || '1024x1024',
      quality: config.quality || 'standard',
      style: config.style || 'natural',
    });

    return response.data[0].url;
  }

  async generateEmbedding(text: string, model: 'text-embedding-3-small' | 'text-embedding-3-large' = 'text-embedding-3-small') {
    const response = await this.client.embeddings.create({
      model,
      input: text,
    });

    return response.data[0].embedding;
  }

  async transcribeAudio(audioFile: File) {
    const response = await this.client.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
    });

    return response.text;
  }
}
