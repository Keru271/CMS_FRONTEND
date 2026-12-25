/**
 * Lightweight client-side in-flight request deduplication + TTL response cache.
 * Eliminates duplicate concurrent GET calls across mounted components without
 * requiring a React context provider rewrite.
 */

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const MAX_CLIENT_CACHE_ENTRIES = 200;
const responseCache = new Map<string, CacheEntry<unknown>>();
const inFlightRequests = new Map<string, Promise<unknown>>();

export function getClientCacheKey(path: string, params?: Record<string, unknown>): string {
  if (!params || Object.keys(params).length === 0) return path;
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${String(params[k] ?? '')}`)
    .join('&');
  return `${path}?${sorted}`;
}

export async function cachedRequest<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const cached = responseCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.data as T;
  }

  const existingPromise = inFlightRequests.get(key);
  if (existingPromise) {
    return existingPromise as Promise<T>;
  }

  const promise = fetcher()
    .then((data) => {
      if (responseCache.size >= MAX_CLIENT_CACHE_ENTRIES && !responseCache.has(key)) {
        const oldestKey = responseCache.keys().next().value;
        if (oldestKey !== undefined) {
          responseCache.delete(oldestKey);
        }
      }
      responseCache.set(key, {
        data,
        expiresAt: Date.now() + ttlMs,
      });
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, promise);
  return promise;
}

export function invalidateClientCache(prefixOrKey?: string): void {
  if (!prefixOrKey) {
    responseCache.clear();
    return;
  }
  for (const key of Array.from(responseCache.keys())) {
    if (key === prefixOrKey || key.startsWith(prefixOrKey)) {
      responseCache.delete(key);
    }
  }
}
