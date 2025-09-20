# rip-nextjs 模板

> Forward Deployed Engineer 快速搭建 AI Web/Service 应用的基线项目，整合 Next.js App Router、Better Auth、TanStack、Vercel AI SDK、ai-elements、Tailwind CSS v4 与 shadcn/ui，并提供 Hono API、Postgres + Mongo 数据层。参考 Midday `feature/assistant-v2` 分支的工程模式，适合在 5-10 分钟内拉起一个可用的 AI Chat & Workflow 原型。

## 🎯 项目目标

- 提供**单产品型** AI 应用的可复用骨架：聊天界面、工具链、知识检索与多数据库支持。
- 保持足够轻量，便于按需删减模块，但保留向复杂 SaaS 拓展的能力。
- 通过 Monorepo + Turborepo 结构，把页面、API、UI 与共享库进行模块化管理。

## 🏗️ 总体架构

```
.
├── apps/
│   ├── web/        # Next.js 14+ App Router 前端，包含聊天与仪表盘页面
│   └── api/        # Hono + Bun/Node 服务，暴露 REST/SSE/API Routes
├── packages/
│   ├── ui/         # Tailwind v4 + shadcn 组件库，复用样式与主题
│   ├── lib/        # 共享业务逻辑：Better Auth、AI Pipeline、数据访问
│   └── config/     # eslint、tsconfig、tailwind 预设
└── infra/
    └── docker/     # Postgres、Mongo、Redis 等基础设施配置
```

### 核心模块说明

- **apps/web**
  - Next.js App Router + Server Actions
  - Better Auth 中间件 & session hooks
  - TanStack Query/Router 管理数据请求与 RSC 渲染
  - Vercel `ai` + `ai-elements` 搭建聊天界面、消息流、工具触发器
  - Tailwind CSS v4 + shadcn/ui 组件

- **apps/api**
  - Hono (Node/Edge 兼容) + `@hono/zod-validator`
  - Vercel AI SDK handler：`POST /api/ai/chat` 支持 SSE/流式回复
  - 工具系统：通过 shared `packages/lib/ai/tools` 注册，支持检索、函数调用
  - Better Auth session 校验、速率限制、日志链路

- **packages/lib**
  - `auth/`：Better Auth 配置、适配 Supabase/OAuth/JWT
  - `ai/`：Pipeline、Prompt、Tool 调度、Artifacts (参考 Midday 架构)
  - `db/`：Drizzle ORM（Postgres）与 Mongoose/Drizzle Mongo 封装
  - `utils/`：日志、错误、SSE 帮助函数

- **数据库**
  - Postgres：结构化业务数据、会话概要、权限等
  - MongoDB：聊天全文、非结构化上下文、向量索引引用
  - 统一的 Repository/API 暴露给前端与后端

## ⚙️ 技术栈

| 领域 | 选型 |
| --- | --- |
| 前端 | Next.js 14 App Router · React 19 · TypeScript |
| 状态/数据 | TanStack Query · TanStack Router |
| UI | Tailwind v4 · shadcn/ui · ai-elements |
| 鉴权 | Better Auth（邮箱登录 + OAuth 示例） |
| AI | Vercel AI SDK (`ai`) · 自定义 Pipeline · 工具/Artifact 模式 |
| 后端 | Hono · Zod · Bun/Node |
| 数据库 | Postgres (Drizzle) · MongoDB (Mongoose/Drizzle Mongo) |
| 开发体验 | Turborepo · pnpm/bun · ESLint/Prettier/Biome · Vitest · Playwright |

## 🚀 快速开始

```bash
# 1. 安装依赖
pnpm install

# 2. 拉起基础设施（Postgres + Mongo + Redis）
docker compose -f infra/docker/docker-compose.yml up -d

# 3. 初始化数据库
pnpm --filter @rip/lib db:migrate

# 4. 启动开发环境
pnpm dev            # 等价于并行启动 web + api
```

> 若使用 Bun，可改为 `bun install && bun run dev`；模板脚本会在 `package.json` 中给出等价命令。

## 🔐 环境变量

- 参考 `apps/web/.env.example` 与 `apps/api/.env.example`
- 使用 `@t3-oss/env-nextjs` / `@dotenvx/dotenvx` 做类型校验
- 核心变量：数据库连接 (`DATABASE_URL`, `MONGODB_URI`)、Better Auth (`AUTH_SECRET`)、模型供应商 (`OPENAI_API_KEY` 等)

## 🤖 AI Pipeline 概览

借鉴 Midday `feature/assistant-v2` 的实现：

1. **请求入口**：`POST /api/ai/chat`
   - Zod 校验消息结构
   - 调用 `createAssistant()` 建立上下文
   - 使用 `createUIMessageStream` 统一流式输出

2. **上下文加载**
   - `packages/lib/ai/context` 注入数据库、用户、Writer
   - Redis 缓存用户/团队信息（开发环境可跳过）

3. **Prompt & Router**
   - `generateSystemPrompt()` 根据意图、时区、工具策略动态生成
   - 可选意图分类，将消息路由至不同 handler（纯聊天/检索/工具）

4. **工具调用**
   - 工具定义在 `packages/lib/ai/tools/*`
   - Zod Schema 默认参数、`forceStop` 控制
   - Artifact 流（如 burn-rate）驱动前端 Canvas 状态
   - `generateFollowupQuestions` 自动生成下一步建议

5. **输出**
   - Vercel AI SDK `streamText` + `ai-elements` 客户端接收
   - TanStack Query 订阅 SSE，保持消息 & Canvas 同步

## 📦 组件与 UI

- `packages/ui` 内预置 shadcn 组件注册脚本 (`shadcn-ui` CLI)
- Tailwind v4 使用 PostCSS 管道 + CSS Variables 主题
- Canvas/Chat/Floating Toolbar 组件支持 Storybook/Ladle 演示

## 🧪 开发与测试脚本

```bash
# 静态检查
pnpm lint
pnpm typecheck

# 单元测试（Vitest）
pnpm test

# 端到端测试（Playwright）
pnpm test:e2e

# 构建生产包
pnpm build
```

推荐启用 Husky + lint-staged：

```bash
pnpm dlx husky-init && pnpm install
```

## 📈 未来拓展

1. **知识库集成**：提供 Markdown/Notion ingest 脚本，写入向量库并在 Pipeline 中挂载。
2. **多模型路由**：示例同时调用 “快速模型 + 验证模型”，扩展流程编排能力。
3. **多租户支持（可选）**：在 Postgres 添加 org/team 表，利用 Feature Flag 管理差异化逻辑。
4. **观测性**：接入 OpenTelemetry、Sentry，统一日志与追踪。
5. **CLI 工具**：`pnpm dlx rip-cli scaffold pipeline` 形式，一键生成工具/Artifact 模板。

## 📚 参考

- [Midday AI – feature/assistant-v2](https://github.com/midday-ai/midday/tree/feature/assistant-v2)（Agent Pipeline、Artifact、工具架构）
- [Vercel ai-sdk 文档](https://sdk.vercel.ai/docs)
- [Better Auth](https://better-auth.com)
- [TanStack Query](https://tanstack.com/query/latest)
- [shadcn/ui](https://ui.shadcn.com)

---

如需商业级部署或定制咨询，欢迎联系。希望该模板能帮助 FDE 团队快速构建高质量的 AI 产品原型。
