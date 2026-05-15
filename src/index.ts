import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { HTTPException } from 'hono/http-exception'
import type { Env } from '@/types/env'
import type { AppVariables } from '@/types/context'
import { AppError } from '@/types/errors'
import { requestId } from '@/middleware/requestId'
import { logger } from '@/middleware/logger'
import { rateLimit } from '@/middleware/rateLimit'
import { healthRouter, usersRouter } from '@/routes'

// ─── Create App ───────────────────────────────────────────────────────────────
const app = new Hono<{ Bindings: Env; Variables: AppVariables }>()

// ─── Global Middleware ────────────────────────────────────────────────────────
app.use('*', requestId())
app.use('*', logger())
app.use('*', secureHeaders())
app.use(
  '*',
  cors({
    origin: (origin, c) => {
      // Dynamically allow origins based on env
      const allowed = c.env.ENVIRONMENT === 'production'
        ? ['https://yourdomain.com'] // TODO: replace with your domains
        : ['*']
      if (allowed.includes('*')) return '*'
      return allowed.includes(origin) ? origin : null
    },
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposeHeaders: ['X-Request-Id', 'X-RateLimit-Limit', 'X-RateLimit-Remaining'],
    credentials: true,
    maxAge: 86400,
  }),
)

// Global rate limit (60 req/min per IP)
app.use('/api/*', rateLimit({ windowMs: 60_000, max: 60 }))

// ─── Routes ───────────────────────────────────────────────────────────────────
app.route('/health', healthRouter)
app.route('/api/v1/users', usersRouter)

// 404 Handler
app.notFound((c) => {
  return c.json(
    { success: false, message: `Route ${c.req.method} ${new URL(c.req.url).pathname} not found`, code: 'NOT_FOUND' },
    404,
  )
})

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.onError((err, c) => {
  const requestId = c.get('requestId') ?? '-'
  const path = new URL(c.req.url).pathname

  // Hono's built-in HTTP exceptions
  if (err instanceof HTTPException) {
    return err.getResponse()
  }

  // Custom application errors
  if (err instanceof AppError) {
    return c.json(
      { success: false, message: err.message, code: err.code },
      err.status as 400 | 401 | 403 | 404 | 409 | 422 | 429,
    )
  }

  // Zod validation errors (from @hono/zod-validator)
  if (err.name === 'ZodError') {
    return c.json(
      { success: false, message: 'Validation failed', code: 'VALIDATION_ERROR', details: JSON.parse(err.message) },
      422,
    )
  }

  // Unknown errors — log and return 500
  console.error(JSON.stringify({ level: 'error', requestId, path, error: err.message, stack: err.stack }))

  return c.json(
    { success: false, message: 'Internal Server Error', code: 'INTERNAL_ERROR' },
    500,
  )
})

// ─── Export for Cloudflare Workers ───────────────────────────────────────────
export default app

// ─── Export App Type for Hono RPC Client ─────────────────────────────────────
export type AppType = typeof app
