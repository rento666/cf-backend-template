import type { MiddlewareHandler } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { verify } from 'hono/jwt'
import type { Env } from '@/types/env'
import type { AppVariables } from '@/types/context'
import { UnauthorizedError } from '@/types/errors'

type JwtPayload = {
  sub: string
  role: string
  exp: number
}

/**
 * JWT authentication middleware.
 * Expects: Authorization: Bearer <token>
 * Sets c.var.userId and c.var.userRole on success.
 */
export const jwtAuth = (): MiddlewareHandler<{
  Bindings: Env
  Variables: AppVariables
}> => {
  return async (c, next) => {
    const authHeader = c.req.header('Authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing or invalid Authorization header')
    }

    const token = authHeader.slice(7)
    try {
      const payload = await verify(token, c.env.JWT_SECRET) as JwtPayload
      c.set('userId', payload.sub)
      c.set('userRole', payload.role)
    } catch {
      throw new UnauthorizedError('Invalid or expired token')
    }

    await next()
  }
}

/**
 * Role-based access control middleware.
 * Must be used after jwtAuth.
 */
export const requireRole = (
  ...roles: string[]
): MiddlewareHandler<{
  Bindings: Env
  Variables: AppVariables
}> => {
  return async (c, next) => {
    const role = c.get('userRole')
    if (!role || !roles.includes(role)) {
      throw new HTTPException(403, { message: 'Insufficient permissions' })
    }
    await next()
  }
}
