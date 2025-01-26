// src/lib/services/prompt_engineering/service.ts
import { AIConfig, AIMessage } from './types';
import { AI_CONFIG_GROQ } from './config';

export async function sendAIMessage(content: string, messages: AIMessage[]) {
  const response = await fetch("/api/ai", {
    method: "POST",
    body: JSON.stringify({
      prompt: content,
      config: AI_CONFIG_GROQ,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
    }),
  });

  return response;
}