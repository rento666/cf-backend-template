import { defineWorkersConfig } from '@cloudflare/vitest-pool-workers/config'

export default defineWorkersConfig({
  test: {
    poolOptions: {
      workers: {
        wrangler: { configPath: './wrangler.toml' },
        miniflare: {
          kvNamespaces: ['CACHE'],
          d1Databases: ['DB'],
          r2Buckets: ['BUCKET'],
          bindings: {
            ENVIRONMENT: 'test',
            APP_NAME: 'cf-backend-template',
            JWT_SECRET: 'test-jwt-secret-for-testing-only',
          },
        },
      },
    },
  },
})
