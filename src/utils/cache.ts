import type { KVNamespace } from '@cloudflare/workers-types'

// ─── KV Cache Wrapper ─────────────────────────────────────────────────────────

/**
 * Get a cached value. Returns null if not found or expired.
 */
export async function cacheGet<T>(kv: KVNamespace, key: string): Promise<T | null> {
  const raw = await kv.get(key, 'json')
  return raw as T | null
}

/**
 * Set a cached value with optional TTL (seconds).
 */
export async function cacheSet<T>(
  kv: KVNamespace,
  key: string,
  value: T,
  ttlSeconds?: number,
): Promise<void> {
  await kv.put(key, JSON.stringify(value), {
    expirationTtl: ttlSeconds,
  })
}

/**
 * Delete a cached value.
 */
export async function cacheDel(kv: KVNamespace, key: string): Promise<void> {
  await kv.delete(key)
}

/**
 * Cache-aside pattern: get from cache or compute and store.
 */
export async function cacheAside<T>(
  kv: KVNamespace,
  key: string,
  fn: () => Promise<T>,
  ttlSeconds = 300,
): Promise<T> {
  const cached = await cacheGet<T>(kv, key)
  if (cached !== null) return cached
  const value = await fn()
  await cacheSet(kv, key, value, ttlSeconds)
  return value
}
