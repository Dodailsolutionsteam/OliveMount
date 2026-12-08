const buckets = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests = 20, windowMs = 60_000): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = (buckets.get(key) || []).filter((ts) => ts > cutoff);
  if (existing.length >= maxRequests) {
    buckets.set(key, existing);
    return { allowed: false, remaining: 0 };
  }
  existing.push(now);
  buckets.set(key, existing);
  return { allowed: true, remaining: maxRequests - existing.length };
}
