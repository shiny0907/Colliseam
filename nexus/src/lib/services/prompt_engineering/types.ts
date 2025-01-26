// src/lib/services/prompt_engineering/types.ts
export interface AIConfig {
  model: string;
  temperature: number;
  top_p: number;
  frequency_penalty: number;
  presence_penalty: number;
  max_tokens: number;
  stop_sequences: string[];
  system_prompt: string;
}

export interface AIMessage {
  role: string;
  content: string;
}