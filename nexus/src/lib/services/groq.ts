import Groq from 'groq-sdk';

export type GroqModel = 
  | 'mixtral-8x7b-32768'
  | 'llama2-70b-4096'
  | 'gemma-7b-it';

export const GROQ_MODELS = {
  'mixtral-8x7b-32768': {
    name: 'Mixtral 8x7B',
    description: 'Most capable model with 32k context',
    maxTokens: 32768,
    costPer1kTokens: 0.0007,
  },
  'llama2-70b-4096': {
    name: 'LLaMA2 70B',
    description: 'High performance model',
    maxTokens: 4096,
    costPer1kTokens: 0.0007,
  },
  'gemma-7b-it': {
    name: 'Gemma 7B',
    description: 'Efficient and capable model',
    maxTokens: 8192,
    costPer1kTokens: 0.0004,
  }
};

export interface GroqConfig {
  model?: GroqModel;
  temperature?: number;
  maxTokens?: number;
}

export class GroqService {
  private client: Groq;
  private static defaultConfig: GroqConfig = {
    model: 'mixtral-8x7b-32768',
    temperature: 0.7,
    maxTokens: 1000,
  };

  constructor(apiKey: string) {
    this.client = new Groq({ apiKey });
  }

  async generateCompletion(prompt: string, config: GroqConfig & { messages?: { role: string; content: string }[]; system_prompt?: string } = {}) {
    const finalConfig = { ...GroqService.defaultConfig, ...config };
    // console.log("System prompt:", config.system_prompt)

    const messages = config.messages || [];
    if (config.system_prompt && !messages.some(m => m.role === 'system')) {
      messages.unshift({ role: 'system', content: config.system_prompt });
    }
    if (!messages.some(m => m.role === 'user')) {
      messages.push({ role: 'user', content: prompt });
    }

    // console.log('GROQ Service - Final messages array:', JSON.stringify(messages, null, 2));

    const response = await this.client.chat.completions.create({
      // @ts-ignore
      messages,
      model: finalConfig.model!,
      temperature: finalConfig.temperature,
      max_tokens: finalConfig.maxTokens,
    });

    return response.choices[0]?.message?.content;
  }

  async generateStream(prompt: string, config: GroqConfig = {}) {
    const finalConfig = { ...GroqService.defaultConfig, ...config };

    const stream = await this.client.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: finalConfig.model!,
      temperature: finalConfig.temperature,
      max_tokens: finalConfig.maxTokens,
      stream: true,
    });

    return stream;
  }
}
