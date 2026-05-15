import { Hono } from 'hono'
import type { Env } from '@/types/env'
import type { AppVariables } from '@/types/context'

const health = new Hono<{ Bindings: Env; Variables: AppVariables }>()

health.get('/', (c) => {
  return c.json({
    status: 'ok',
    app: c.env.APP_NAME,
    environment: c.env.ENVIRONMENT,
    timestamp: new Date().toISOString(),
  })
})

export { health as healthRouter }
