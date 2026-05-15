import { SELF } from 'cloudflare:test'
import { describe, it, expect } from 'vitest'

describe('Users API', () => {
  it('GET /api/v1/users returns paginated list', async () => {
    const res = await SELF.fetch('http://localhost/api/v1/users')
    expect(res.status).toBe(200)

    const body = await res.json() as Record<string, unknown>
    expect(body.success).toBe(true)
    expect(body).toHaveProperty('data')
    expect(body).toHaveProperty('meta')
  })

  it('GET /api/v1/users/:id with invalid uuid returns 422', async () => {
    const res = await SELF.fetch('http://localhost/api/v1/users/not-a-uuid')
    expect(res.status).toBe(422)
  })

  it('POST /api/v1/users with invalid body returns 422', async () => {
    const res = await SELF.fetch('http://localhost/api/v1/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'invalid-email' }),
    })
    expect(res.status).toBe(422)
  })

  it('POST /api/v1/users creates user', async () => {
    const res = await SELF.fetch('http://localhost/api/v1/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: 'test@example.com' }),
    })
    expect(res.status).toBe(201)

    const body = await res.json() as Record<string, unknown>
    expect(body.success).toBe(true)
    const data = body.data as Record<string, unknown>
    expect(data.name).toBe('Test User')
    expect(data.email).toBe('test@example.com')
  })
})
