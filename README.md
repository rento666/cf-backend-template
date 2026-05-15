# cf-backend-template

基于 **Hono + Cloudflare Workers** 的轻量级后端 API 模板，开箱即用的可复用框架。

## 技术栈

| 层次 | 技术 |
|---|---|
| 框架 | [Hono](https://hono.dev) v4 |
| 校验 | [Zod](https://zod.dev) + @hono/zod-validator |
| 数据库 | Cloudflare D1 (SQLite) + [Drizzle ORM](https://orm.drizzle.team) |
| 缓存/限流 | Cloudflare KV |
| 文件存储 | Cloudflare R2 |
| 测试 | Vitest + @cloudflare/vitest-pool-workers |
| 构建部署 | Wrangler v3 |

## 目录结构

```
src/
├── index.ts              # 入口：全局中间件 + 路由挂载 + 错误处理
├── types/
│   ├── env.ts            # Worker Bindings 类型定义
│   ├── context.ts        # Hono Context 扩展 (Variables)
│   └── errors.ts         # 自定义错误类
├── schemas/
│   ├── db.ts             # Drizzle 数据库表定义
│   └── validators.ts     # Zod 请求校验 Schema
├── middleware/
│   ├── requestId.ts      # 请求唯一 ID 注入
│   ├── auth.ts           # JWT 认证 + 角色鉴权
│   ├── rateLimit.ts      # KV-based 限流
│   └── logger.ts         # 结构化日志
├── services/
│   └── user.service.ts   # 业务逻辑层（示例）
├── routes/
│   ├── health.ts         # /health 健康检查
│   └── users.ts          # /api/v1/users CRUD（示例）
└── utils/
    ├── response.ts       # 统一响应格式 ok / paginated / fail
    ├── cache.ts          # KV 缓存工具函数
    └── db.ts             # Drizzle 客户端工厂
migrations/
└── 0001_init.sql         # 初始数据库迁移
test/
├── health.test.ts
└── users.test.ts
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 wrangler.toml

编辑 `wrangler.toml`，替换以下占位符：
- `REPLACE_WITH_YOUR_KV_ID` → 你的 KV Namespace ID
- `REPLACE_WITH_YOUR_D1_ID` → 你的 D1 数据库 ID

创建资源的命令：
```bash
# 创建 KV
wrangler kv namespace create CACHE

# 创建 D1 数据库
wrangler d1 create cf-backend-template
```

### 3. 配置本地密钥

复制 `.dev.vars.example` 为 `.dev.vars`，填入本地开发密钥：
```bash
cp .dev.vars.example .dev.vars
```

### 4. 初始化数据库

```bash
# 本地
npm run db:migrate

# 远程
npm run db:migrate:remote
```

### 5. 本地开发

```bash
npm run dev
```

### 6. 运行测试

```bash
npm test
```

### 7. 部署

```bash
# 生产部署
npm run deploy

# Staging 部署
npm run deploy:staging
```

## 添加新的路由模块

1. 在 `src/schemas/validators.ts` 定义 Zod Schema
2. 在 `src/schemas/db.ts` 添加 Drizzle 表定义（如需要）
3. 在 `src/services/` 创建 Service 类
4. 在 `src/routes/` 创建路由文件
5. 在 `src/routes/index.ts` 导出
6. 在 `src/index.ts` 挂载路由

## 环境变量 & 密钥

| 变量 | 类型 | 说明 |
|---|---|---|
| `ENVIRONMENT` | Var | development / staging / production |
| `APP_NAME` | Var | 应用名称 |
| `JWT_SECRET` | Secret | JWT 签名密钥（用 `wrangler secret put JWT_SECRET`）|

## API 响应格式

**成功**
```json
{ "success": true, "data": { ... } }
```

**分页**
```json
{ "success": true, "data": [...], "meta": { "page": 1, "limit": 20, "total": 100, "totalPages": 5, "hasNext": true, "hasPrev": false } }
```

**错误**
```json
{ "success": false, "message": "Resource not found", "code": "NOT_FOUND" }
```
