import { SELF } from 'cloudflare:test'
import { describe, it, expect } from 'vitest'

describe('Health Check', () => {
  it('GET /health returns 200', async () => {
    const res = await SELF.fetch('http://localhost/health')
    expect(res.status).toBe(200)

    const body = await res.json() as Record<string, unknown>
    expect(body.status).toBe('ok')
    expect(body.environment).toBe('test')
  })
})
