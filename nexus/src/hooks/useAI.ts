import { useState } from 'react';
import { 
  UnifiedAIConfig, 
  AIProvider, 
  PROVIDERS,
  UnifiedAIService 
} from '@/lib/services/unified-ai';
import { MarkdownCompletionResponse } from '@/lib/services/mdx-ai';

export interface AIResponse extends MarkdownCompletionResponse {
  isLoading?: boolean;
  error?: string | null;
}

export function useAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateCompletion = async (prompt: string, config?: UnifiedAIConfig): Promise<AIResponse> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, config }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate AI completion');
      }

      const data = await response.json();
      return {
        ...data.result,
        isLoading: false,
        error: null
      };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'An error occurred';
      setError(error);
      return {
        content: '',
        markdown: '',
        usage: {
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0
        },
        isLoading: false,
        error
      };
    } finally {
      setIsLoading(false);
    }
  };

  const getProviders = () => {
    return PROVIDERS;
  };

  return {
    generateCompletion,
    getProviders,
    isLoading,
    error,
  };
}
