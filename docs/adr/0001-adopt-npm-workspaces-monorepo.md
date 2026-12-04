# ADR 0001：采用 npm workspaces 单仓库（monorepo）

- 状态：已采纳
- 日期：2026-12-04

## 背景

项目由 API 服务、Web 前端、Agent 核心库、评测套件四部分组成。Agent 核心需要被 server 与 evals 同时复用；评测数据与 CI 门禁需要独立演进。单人 + 业余时间开发，需控制工具链复杂度。

## 决策

1. 采用**单仓库 + npm workspaces**：`apps/server`、`apps/web`、`packages/agent-core`、`packages/evals`。
2. 内部包使用 `@jd/*` 命名，`main/types` 直接指向 TS 源码，开发期由 `tsx` 运行，避免构建链。
3. 依赖方向固定为 `web -> (HTTP) -> server -> agent-core`，`evals -> agent-core`，禁止反向依赖。
4. 不引入 pnpm：本机已具备 npm 11，workspaces 能力足够，减少环境准备成本。

## 备选方案

- **pnpm workspace**：安装更快、磁盘占用更低，但需额外安装 corepack/pnpm；收益不足以抵消成本。
- **多仓库**：隔离更彻底，但对单人项目增加版本对齐与联调成本。
- **单包（无 workspaces）**：最简，但无法强制包边界，evals 与 server 容易耦合。

## 后果

- 面试展示时仓库根目录即可体现工程完备度（CI、ADR、结构规则）。
- 跨包类型通过 TS 源码直连，省去构建；代价是发布产物需后续补 `tsc -b` 配置。
- 后续接入 Postgres/Langfuse 等基础设施时，仅影响 server 与 docker-compose，不触碰核心包。
