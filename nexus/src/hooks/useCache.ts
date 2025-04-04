import { useState } from "react";

/**
 * Hook for managing cache operations
 */
export function useCache() {
  const [isClearing, setIsClearing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  /**
   * Clear GitHub cache
   * @param installationId Optional GitHub installation ID
   */
  const clearGithubCache = async (installationId?: string) => {
    setIsClearing(true);
    setError(null);
    
    try {
      const response = await fetch('/api/cache/clear', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'github',
          installationId,
        }),
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to clear GitHub cache');
      }
      
      return await response.json();
    } catch (err: any) {
      setError(err.message || 'An error occurred while clearing GitHub cache');
      throw err;
    } finally {
      setIsClearing(false);
    }
  };
  
  /**
   * Clear all user cache
   */
  const clearAllCache = async () => {
    setIsClearing(true);
    setError(null);
    
    try {
      const response = await fetch('/api/cache/clear', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'all',
        }),
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to clear all cache');
      }
      
      return await response.json();
    } catch (err: any) {
      setError(err.message || 'An error occurred while clearing all cache');
      throw err;
    } finally {
      setIsClearing(false);
    }
  };
  
  return {
    clearGithubCache,
    clearAllCache,
    isClearing,
    error,
  };
}
