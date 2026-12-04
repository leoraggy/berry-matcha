const cache = new Map();
const DEFAULT_TTL_MS = 300_000;

export async function getCachedRequest(key, request, ttlMs = DEFAULT_TTL_MS) {
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.promise;
  }

  const entry = { expiresAt: Number.POSITIVE_INFINITY, promise: null };
  entry.promise = Promise.resolve().then(async () => {
    try {
      const result = await request();
      if (cache.get(key) === entry) {
        entry.expiresAt = Date.now() + ttlMs;
      }
      return result;
    } catch (error) {
      if (cache.get(key) === entry) {
        cache.delete(key);
      }
      throw error;
    }
  });
  cache.set(key, entry);
  return entry.promise;
}

export function invalidateCachedRequests(prefix) {
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) {
      cache.delete(key);
    }
  }
}
