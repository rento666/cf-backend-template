import type { MiddlewareHandler } from 'hono'
import type { Env } from '@/types/env'
import type { AppVariables } from '@/types/context'

/**
 * Injects a unique request ID into every request.
 * The ID is set in c.var.requestId and the response header X-Request-Id.
 */
export const requestId = (): MiddlewareHandler<{
  Bindings: Env
  Variables: AppVariables
}> => {
  return async (c, next) => {
    const id = c.req.header('X-Request-Id') ?? crypto.randomUUID()
    c.set('requestId', id)
    c.header('X-Request-Id', id)
    await next()
  }
}
