# 仙问（Xianwen Quest）

一款东方水墨风格的因果奇遇与洞府传承修仙文字游戏，基于 React 19 + Vite + Express 5 + TypeScript 构建，支持本地畅玩与 Google Cloud Run + Firestore 云端部署。

- **线上试玩**：https://xiuxian.cloud.run

## 核心特色

- **因果奇遇与秘境探索**：游历青云、云星、沧溟、九幽、太虚五大秘境，灵根、命格、法宝与过往因果交织演化。
- **三重雷劫与境界飞升**：从练气到大乘渡劫，完整经历功法炼器、机缘抉择与飞升/转世轮回。
- **跨玩家洞府遗泽录 & 全服飞升录**：通过 Google Cloud Firestore 持久化前辈封存的洞府遗宝、后辈敬香留言与飞升传记（本地运行时自动回退至 `data/` JSON 文件）。
- **混合 AI 天机推演**：未配置密钥时使用内置上下文因果推演引擎；在页面右上角「天机阁」填入 `GEMINI_API_KEY`（或后端注入环境变量）即可启用 Gemini 实时生成奇遇。

## 本地开发

```bash
npm install
npm run dev
```

生产构建与启动：

```bash
npm run build
npm run start
```

## 云端部署

详见 [DEPLOY_TO_AGY_CLOUD.md](./DEPLOY_TO_AGY_CLOUD.md)。在 Google Cloud Run 环境中支持设置：

- `FIRESTORE_ENABLED=true`：启用 Cloud Firestore 持久化
- `FIRESTORE_DATABASE_ID=<database-id>`：指定命名 Firestore Enterprise 数据库（如 `jiyuan-xiuxian-db`）
- `GEMINI_API_KEY`（可选）：启用服务端默认 Gemini 天机推演
