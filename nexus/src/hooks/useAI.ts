import { useState } from 'react';
import { 
  UnifiedAIConfig, 
  AIProvider, 
  PROVIDERS,
  UnifiedAIService 
} from '@/lib/services/unified-ai';

export function useAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateCompletion = async (prompt: string, config?: UnifiedAIConfig) => {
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
      return data.result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const getProviders = () => {
    return PROVIDERS;
  };

  const getAvailableModels = (provider: AIProvider, type: 'chat' | 'embedding' = 'chat') => {
    return UnifiedAIService.getAvailableModels(provider, type);
  };

  return {
    generateCompletion,
    getProviders,
    getAvailableModels,
    isLoading,
    error,
  };
}
