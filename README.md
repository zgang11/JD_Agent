# JD Deep Research Agent

求职垂直领域的 Deep Research Agent：输入「目标公司 + 岗位 JD + 当前简历」，输出带 `[S_id]` 引用的岗位调研报告（公司背景、技能要求、面试重点、差距分析）。

技术栈：Node.js 24 + TypeScript + LangGraph.js + DeepSeek + Tavily + Fastify + Vite/Vue。

## 快速开始

```bash
# 1. 安装依赖（npm workspaces）
npm install

# 2. 配置密钥（仓库根目录，.env 不入库）
#    已从 langChain/.env 迁移；新环境复制 .env.example -> .env

# 3. 运行
npm run dev:cli      # 命令行对话（调试入口）
npm run dev:server   # Fastify API（SSE 骨架）
npm run dev:web      # Vite + Vue 前端

# 4. 质量检查
npm run typecheck
npm run test
```

## 目录结构

```
.
├── apps/
│   ├── server/                 # Fastify + SSE + HITL Resume
│   │   └── src/
│   │       ├── main.ts         # 服务入口
│   │       ├── dev-cli.ts      # CLI 调试入口（自旧 main.ts 迁移）
│   │       ├── config.ts       # env zod 校验，fail-fast
│   │       ├── routes/         # research.ts / approval.ts
│   │       └── plugins/        # sse.ts / errorHandler.ts
│   └── web/                    # Vite + Vue：进度树 / 审批卡片 / 报告视图
├── packages/
│   ├── agent-core/             # 业务核心，不依赖 server/web 框架
│   │   └── src/
│   │       ├── agent/agent.ts  # createAgent 封装（过渡期保留）
│   │       ├── config/         # 模型常量与结构化输出策略
│   │       ├── schemas/        # ResearchPlan / Source / FinalReport（zod）
│   │       ├── graph/          # state（含 reducer）/ mainGraph / 子图 / 路由
│   │       ├── nodes/          # planner / researcher / writer / reviewer
│   │       ├── guards/         # 熔断 / 引用校验 / PII 脱敏
│   │       └── tools/          # Tavily search / extract / SourceRegistry
│   └── evals/                  # 数据集 + runner + judge + 指标 + 阈值
├── docs/adr/                   # 架构决策记录
├── .github/workflows/          # ci.yml + eval.yml
└── docker-compose.yml          # W2：Postgres（本机暂无 Docker，先 SQLite）
```

## 三条硬规则

1. **依赖单向**：`web -> (HTTP) -> server -> agent-core`；`evals -> agent-core`。核心包不得引用 Fastify / Vue。
2. **契约优先**：`packages/agent-core/src/schemas` 是唯一数据结构来源，server 校验、graph 输出、eval 断言共用。
3. **目录即验收边界**：`guards/` 与 `nodes/` 的每个模块必须可独立单测；并行分支写入的 state 字段必须声明 reducer。

## 7 周开发路线（修正版）

| 周 | 交付 | 验收 |
|---|---|---|
| W0（2~3 天） | 模型结构化输出验证（providerStrategy vs toolStrategy）+ 单 Agent 基线 + eval 骨架 | 3 个 case 跑通，基线数字存档 |
| W1 | StateGraph + Send 扇出 + registry reducer + 引用校验 | 带 `[S_id]` 引用报告 |
| W2 | SQLite checkpoint + HITL + 三重熔断 + SSE | kill 进程续跑演示 |
| W3 | 20~25 条 eval + judge + 单/多 Agent A/B | 对比数据表 |
| W4 | Langfuse trace + GitHub Actions smoke 门禁 | trace 截图 + PR 拦截演示 |
| W5 | 安全：Tavily extract + 注入用例 + PII 脱敏 | 攻击样本拦截记录 |
| W6 | 前端 + Docker + README/ADR + 录屏 | 一键启动完整 demo |
| Stretch | PostgresSaver 切换、SSRF 加固、nightly 全量 | 有余力再做 |

**W0 状态**：脚手架（monorepo / CI / smoke 脚本）与 eval 骨架已完成；结构化输出策略已验证——`deepseek-flash` profile 不支持 providerStrategy，统一走 `toolStrategy(zod)`（见 `packages/agent-core/src/config/models.ts`）。剩余：3 个 case 跑通主图并归档基线指标。

## 关键决策

- 结构化输出统一走 `toolStrategy(zod)`：`deepseek-flash` 的 profile 不支持原生 JSON Schema（见 `packages/agent-core/src/config/models.ts`）
- 引用防伪造：所有来源先注册进 `sourceRegistry`（稳定 ID = URL 哈希），Writer 只允许引用已注册 ID，Reviewer 后置校验
- 本机无 Docker：checkpointer 先 SQLite，接口一致后期切 Postgres
- 评测分层：PR 只跑 smoke（约 5 条），全量放 nightly，控制成本与时长

架构决策见 `docs/adr/`；每周交付的验收标准以上表为准。
