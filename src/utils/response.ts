import type { Context } from 'hono'
import type { AppVariables } from '@/types/context'
import type { Env } from '@/types/env'

type C = Context<{ Bindings: Env; Variables: AppVariables }>

// ─── Standard Success Response ────────────────────────────────────────────────
export function ok<T>(c: C, data: T, status: 200 | 201 = 200) {
  return c.json({ success: true as const, data }, status)
}

// ─── Paginated Success Response ───────────────────────────────────────────────
export function paginated<T>(
  c: C,
  data: T[],
  meta: { page: number; limit: number; total: number },
) {
  return c.json({
    success: true as const,
    data,
    meta: {
      ...meta,
      totalPages: Math.ceil(meta.total / meta.limit),
      hasNext: meta.page * meta.limit < meta.total,
      hasPrev: meta.page > 1,
    },
  })
}

// ─── Error Response ───────────────────────────────────────────────────────────
export function fail(
  c: C,
  message: string,
  status: 400 | 401 | 403 | 404 | 409 | 422 | 500 = 400,
  code = 'ERROR',
) {
  return c.json({ success: false as const, message, code }, status)
}
