import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { Env } from '@/types/env'
import type { AppVariables } from '@/types/context'
import { createDb } from '@/utils/db'
import { ok, paginated, fail } from '@/utils/response'
import { UserService } from '@/services/user.service'
import {
  CreateUserSchema,
  UpdateUserSchema,
  UserIdParamSchema,
  PaginationSchema,
} from '@/schemas/validators'

const users = new Hono<{ Bindings: Env; Variables: AppVariables }>()

// GET /users?page=1&limit=20&search=
users.get(
  '/',
  zValidator('query', PaginationSchema.extend({ search: z.string().optional() })),
  async (c) => {
    const { page, limit, search } = c.req.valid('query')
    const svc = new UserService(createDb(c.env.DB))
    const { items, total } = await svc.findAll({ page, limit }, search)
    return paginated(c, items, { page, limit, total })
  },
)

// GET /users/:id
users.get(
  '/:id',
  zValidator('param', UserIdParamSchema),
  async (c) => {
    const { id } = c.req.valid('param')
    const svc = new UserService(createDb(c.env.DB))
    const user = await svc.findById(id)
    return ok(c, user)
  },
)

// POST /users
users.post(
  '/',
  zValidator('json', CreateUserSchema),
  async (c) => {
    const input = c.req.valid('json')
    const svc = new UserService(createDb(c.env.DB))
    const user = await svc.create(input)
    return ok(c, user, 201)
  },
)

// PATCH /users/:id
users.patch(
  '/:id',
  zValidator('param', UserIdParamSchema),
  zValidator('json', UpdateUserSchema),
  async (c) => {
    const { id } = c.req.valid('param')
    const input = c.req.valid('json')
    const svc = new UserService(createDb(c.env.DB))
    const user = await svc.update(id, input)
    return ok(c, user)
  },
)

// DELETE /users/:id
users.delete(
  '/:id',
  zValidator('param', UserIdParamSchema),
  async (c) => {
    const { id } = c.req.valid('param')
    const svc = new UserService(createDb(c.env.DB))
    await svc.delete(id)
    return c.json({ success: true, message: 'Deleted successfully' })
  },
)

export { users as usersRouter }
