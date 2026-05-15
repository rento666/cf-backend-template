import type { Context } from 'hono'
import type { Env } from './env'

// ─── App-level Variables stored in Context ────────────────────────────────────
export interface AppVariables {
  requestId: string
  userId?: string
  userRole?: string
}

// ─── Typed Hono Context ───────────────────────────────────────────────────────
export type AppContext = Context<{ Bindings: Env; Variables: AppVariables }>
