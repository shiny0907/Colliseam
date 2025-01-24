import { OpenAIModel } from './openai';
import { GroqModel } from './groq';
import { TogetherModel } from './together';

export type AIModel = OpenAIModel | GroqModel | TogetherModel;

export interface AIModelInfo {
  name: string;
  description: string;
  maxTokens: number;
  costPer1kTokens: number;
}

export interface BaseConfig {
  model?: AIModel;
  temperature?: number;
  maxTokens?: number;
}
