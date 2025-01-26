import Together from 'together-ai';

export type TogetherModel = string;

export const TOGETHER_MODELS = {
  'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo-128K': {
    name: 'LLaMA 3.1 8B',
    description: 'Fast and efficient model with 128K context',
    maxTokens: 128000,
    costPer1kTokens: 0.0003,
  }
};

export interface TogetherConfig {
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export class TogetherService {
  private client: Together;
  private static defaultConfig: TogetherConfig = {
    model: 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo-128K',
    temperature: 0.7,
    maxTokens: 1000,
  };

  constructor() {
    this.client = new Together({
      apiKey: process.env.TOGETHER_API_KEY!
    });
  }

  async generateCompletion(prompt: string, config: TogetherConfig & { messages?: { role: string; content: string }[]; system_prompt?: string }) {
    const finalConfig = { ...TogetherService.defaultConfig, ...config };

    const messages = config.messages || [];
    if (config.system_prompt && !messages.some(m => m.role === 'system')) {
      messages.unshift({ role: 'system', content: config.system_prompt });
    }
    if (!messages.some(m => m.role === 'user')) {
      messages.push({ role: 'user', content: prompt });
    }


    const response = await this.client.chat.completions.create({
      // @ts-ignore
      messages,
      model: finalConfig.model!,
      temperature: finalConfig.temperature,
      max_tokens: finalConfig.maxTokens,
    });


    return response.choices[0]?.message?.content;
  }
}