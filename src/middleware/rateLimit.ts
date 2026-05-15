import type { MiddlewareHandler } from 'hono'
import type { Env } from '@/types/env'
import type { AppVariables } from '@/types/context'
import { AppError } from '@/types/errors'

/**
 * Rate limiting middleware using Cloudflare KV.
 * Limits requests per IP within a sliding window.
 */
export const rateLimit = (options: {
  windowMs?: number  // time window in milliseconds, default: 60_000 (1 min)
  max?: number       // max requests per window, default: 60
  keyPrefix?: string // KV key prefix, default: 'rl'
}): MiddlewareHandler<{
  Bindings: Env
  Variables: AppVariables
}> => {
  const { windowMs = 60_000, max = 60, keyPrefix = 'rl' } = options

  return async (c, next) => {
    const ip = c.req.header('CF-Connecting-IP')
      ?? c.req.header('X-Forwarded-For')?.split(',')[0]?.trim()
      ?? 'unknown'

    const windowSec = Math.floor(windowMs / 1000)
    const windowKey = Math.floor(Date.now() / windowMs)
    const kvKey = `${keyPrefix}:${ip}:${windowKey}`

    const raw = await c.env.CACHE.get(kvKey)
    const count = raw ? parseInt(raw, 10) : 0

    if (count >= max) {
      c.header('X-RateLimit-Limit', String(max))
      c.header('X-RateLimit-Remaining', '0')
      throw new AppError('Too many requests', 429, 'RATE_LIMIT_EXCEEDED')
    }

    // Increment counter
    await c.env.CACHE.put(kvKey, String(count + 1), {
      expirationTtl: windowSec * 2,
    })

    c.header('X-RateLimit-Limit', String(max))
    c.header('X-RateLimit-Remaining', String(max - count - 1))

    await next()
  }
}
