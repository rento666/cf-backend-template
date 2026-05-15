import { drizzle } from 'drizzle-orm/d1'
import * as schema from '@/schemas/db'

/**
 * Create a Drizzle D1 client.
 * Usage: const db = createDb(c.env.DB)
 */
export function createDb(d1: D1Database) {
  return drizzle(d1, { schema })
}

export type DbClient = ReturnType<typeof createDb>
