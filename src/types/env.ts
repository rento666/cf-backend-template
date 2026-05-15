// ─── Cloudflare Worker Bindings ───────────────────────────────────────────────
// Run `npm run cf-typegen` after updating wrangler.toml to regenerate this file.

export interface Env {
  // KV Namespace
  CACHE: KVNamespace
  // D1 Database
  DB: D1Database
  // R2 Bucket
  BUCKET: R2Bucket
  // Environment Variables
  ENVIRONMENT: 'development' | 'staging' | 'production' | 'test'
  APP_NAME: string
  // Secrets (set via `wrangler secret put`)
  JWT_SECRET: string
}
