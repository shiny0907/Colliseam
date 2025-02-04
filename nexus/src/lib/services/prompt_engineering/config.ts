// src/lib/services/prompt_engineering/config.ts
export const AI_CONFIG_GROQ = {
  model: "mixtral-8x7b-32768",
  temperature: 0.7,
  top_p: 0.95,
  frequency_penalty: 0.1,
  presence_penalty: 0.1,
  max_tokens: 4096,
  stop_sequences: ["Human:", "Assistant:"],
  system_prompt: "You are SeamAI, a helpful AI assistant focused on helping users with their projects. You are knowledgeable, precise, and always aim to provide actionable insights. When code is involved, you ensure it follows best practices and is well-documented.",
};