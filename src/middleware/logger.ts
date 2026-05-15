import type { MiddlewareHandler } from 'hono'
import type { Env } from '@/types/env'
import type { AppVariables } from '@/types/context'

/**
 * Request logger middleware.
 * Logs method, path, status, and duration for every request.
 */
export const logger = (): MiddlewareHandler<{
  Bindings: Env
  Variables: AppVariables
}> => {
  return async (c, next) => {
    const start = Date.now()
    const { method } = c.req
    const path = new URL(c.req.url).pathname

    await next()

    const duration = Date.now() - start
    const status = c.res.status
    const requestId = c.get('requestId') ?? '-'

    // In Workers, console.log goes to Cloudflare Logpush / tail
    console.log(
      JSON.stringify({
        level: status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info',
        requestId,
        method,
        path,
        status,
        duration,
        timestamp: new Date().toISOString(),
      }),
    )
  }
}
