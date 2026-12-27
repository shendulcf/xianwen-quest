# 《仙问》AGY 云端部署指南（Cloud Run + Firestore）

本项目已按 **Google Antigravity Apps（Cloud Run + Firestore）** 标准做好了零改造适配：

- **单容器 / 单进程服务**：默认监听 `process.env.PORT || 8080`，生产构建后由 Express 统一提供 API 与静态前端页面，内置 `/api/health` 健康检查与滑动窗口防刷限流。
- **双模持久化存储（Firestore 事务 + 本地 JSON）**：
  - 本地运行时默认使用 `data/local-caves.json` 与 `data/local-hall.json` 持久化前辈洞府与全服飞升/陨落录；
  - 部署到 Cloud Run（检测到 `K_SERVICE` 或设置 `FIRESTORE_ENABLED=true`）时，自动切换为 **Google Cloud Firestore**：
    - `cave_legacies`：洞府遗泽碑林（使用 `runTransaction` 原子递增寻获次数并记录后辈敬香寄语）；
    - `ascension_records`：全服飞升与陨落传记（自动展示最高境界、平生判词与遗留洞府）。
- **混合 AI 天机推演**：
  - 未配置 `GEMINI_API_KEY` 时自动使用本地上下文因果推演引擎；
  - 配置环境变量 `GEMINI_API_KEY`（或在页面右上角「天机阁」临时输入）即可无缝启用 Gemini 实时生成独一无二的修仙奇遇。

## 方式一：通过 AGY Remote Agents 一键部署到 `.cloud.run`

1. 将本目录推送到你的 GitHub 仓库（或打包压缩后在 Remote Agent 中直接上传）。
2. 打开 [antigravity.google.com](https://antigravity.google.com) 或在 Antigravity App 中新建一个 **Remote Agent** 会话。
3. 连接你的仓库与 **Antigravity Apps（Google Cloud Starter Tier）**，把下面这段提示词直接发给云端 Agent：

```text
请将当前仓库《仙问》部署到 Google Cloud Run（Antigravity Apps），并启用 Firestore 数据库用于持久化「洞府遗泽录」（集合 cave_legacies）与「全服飞升录」（集合 ascension_records）：
1. 确保项目已开启 Firestore（Native 模式）并赋予 Cloud Run 默认服务账号读写权限。
2. 使用根目录的 Dockerfile 构建并部署到 Cloud Run，设置环境变量 FIRESTORE_ENABLED=true（如果我已配置 GEMINI_API_KEY 也请一并注入）。
3. 部署完成后验证 /api/status 返回 storageMode: "firestore"，验证 /api/caves 与 /api/hall 正常返回，并把公开访问的 .cloud.run 链接发给我。
```

## 方式二：本地开发与构建命令

```bash
# 开发模式（前端 Vite + 后端 tsx 热重载）
npm run dev

# 生产构建并启动（默认端口 8080，可用 PORT 覆盖）
npm run build
PORT=3188 npm run start
```
