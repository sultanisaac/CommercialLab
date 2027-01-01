import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { getUpstashCredentials } from "@/lib/db/store";

interface MemoryBucket {
  count: number;
  resetAt: number;
}

const globalRate = globalThis as unknown as {
  __commercialLabBuckets?: Map<string, MemoryBucket>;
};

export async function checkRateLimit(
  identifier: string,
  bucket: string,
  limit = 20,
  windowSeconds = 60
): Promise<{ success: boolean; remaining: number }> {
  const creds = getUpstashCredentials();

  if (creds) {
    try {
      const redis = new Redis({ url: creds.url, token: creds.token });
      const rl = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
        prefix: `cl_rl:${bucket}`,
      });
      const res = await rl.limit(identifier);
      return { success: res.success, remaining: res.remaining };
    } catch {
      // Fallback to local limiter if Redis rate limit call fails
    }
  }

  if (!globalRate.__commercialLabBuckets) {
    globalRate.__commercialLabBuckets = new Map();
  }
  const key = `${bucket}:${identifier}`;
  const now = Date.now();
  const existing = globalRate.__commercialLabBuckets.get(key);
  if (!existing || now > existing.resetAt) {
    globalRate.__commercialLabBuckets.set(key, {
      count: 1,
      resetAt: now + windowSeconds * 1000,
    });
    return { success: true, remaining: limit - 1 };
  }
  if (existing.count >= limit) {
    return { success: false, remaining: 0 };
  }
  existing.count += 1;
  return { success: true, remaining: limit - existing.count };
}

