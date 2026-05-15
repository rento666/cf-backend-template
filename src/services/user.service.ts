import { eq, like, sql } from 'drizzle-orm'
import type { DbClient } from '@/utils/db'
import { users } from '@/schemas/db'
import type { CreateUserInput, UpdateUserInput, PaginationInput } from '@/schemas/validators'
import { NotFoundError, ConflictError } from '@/types/errors'

export class UserService {
  constructor(private db: DbClient) {}

  async findAll(pagination: PaginationInput, search?: string) {
    const { page, limit } = pagination
    const offset = (page - 1) * limit

    const baseQuery = this.db
      .select()
      .from(users)

    const [items, [countRow]] = await Promise.all([
      search
        ? baseQuery.where(like(users.name, `%${search}%`)).limit(limit).offset(offset)
        : baseQuery.limit(limit).offset(offset),
      this.db.select({ count: sql<number>`count(*)` }).from(users),
    ])

    return {
      items,
      total: countRow?.count ?? 0,
    }
  }

  async findById(id: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1)

    if (!user) throw new NotFoundError('User')
    return user
  }

  async findByEmail(email: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1)
    return user ?? null
  }

  async create(input: CreateUserInput) {
    const existing = await this.findByEmail(input.email)
    if (existing) throw new ConflictError('Email')

    const [created] = await this.db
      .insert(users)
      .values(input)
      .returning()

    if (!created) throw new Error('Failed to create user')
    return created
  }

  async update(id: string, input: UpdateUserInput) {
    await this.findById(id) // throws if not found

    if (input.email) {
      const existing = await this.findByEmail(input.email)
      if (existing && existing.id !== id) throw new ConflictError('Email')
    }

    const [updated] = await this.db
      .update(users)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning()

    if (!updated) throw new NotFoundError('User')
    return updated
  }

  async delete(id: string) {
    await this.findById(id) // throws if not found
    await this.db.delete(users).where(eq(users.id, id))
  }
}
