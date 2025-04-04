// @ts-nocheck
import { LRUCache } from "lru-cache";
import { NextRequest } from "next/server";

type RateLimitOptions = {
  uniqueTokenPerInterval?: number;
  interval?: number;
  limit?: number;
};

export default function rateLimit(options?: RateLimitOptions) {
  const tokenCache = new LRUCache<string, number[]>({
    max: options?.uniqueTokenPerInterval || 500,
    ttl: options?.interval || 60000,
  });

  return {
    check: (req: NextRequest, limit?: number) => {
      const token = req.ip ?? req.headers.get("x-forwarded-for") ?? "unknown";
      const tokenCount = tokenCache.get(token) ?? [0];
      const currentUsage = tokenCount[0] ?? 0;
      const timestamp = tokenCount[1] ?? Date.now();
      const currentTimestamp = Date.now();
      const interval = options?.interval || 60000;

      if (currentUsage === 0 || currentTimestamp - timestamp > interval) {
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
