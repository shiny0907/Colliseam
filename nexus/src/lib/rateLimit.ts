import { LRUCache } from 'lru-cache';
import { NextRequest } from 'next/server';

type RateLimitOptions = {
  uniqueTokenPerInterval?: number;
  interval?: number;
  limit?: number;
};

export default function rateLimit(options?: RateLimitOptions) {
  const tokenCache = new LRUCache({
    max: options?.uniqueTokenPerInterval || 500,
    ttl: options?.interval || 60000,
  });

  return {
    check: (req: NextRequest, limit?: number) => {
      const token = req.ip;
      const tokenCount = (tokenCache.get(token) as number[]) || [0];
      const [currentUsage, timestamp] = tokenCount;
      const currentTimestamp = Date.now();

      if (currentUsage === 0 || currentTimestamp - timestamp > options?.interval!) {
        tokenCache.set(token, [1, currentTimestamp]);
        return {
          isLimited: false,
          remaining: (limit || options?.limit || 10) - 1,
        };
      }

      if (currentUsage >= (limit || options?.limit || 10)) {
        return {
          isLimited: true,
          remaining: 0,
        };
      }

      tokenCache.set(token, [currentUsage + 1, timestamp]);
      return {
        isLimited: false,
        remaining: (limit || options?.limit || 10) - currentUsage - 1,
      };
    },
  };
}
