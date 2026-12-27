import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { caveStore } from './caveStore.js';
import { generateAiEncounter } from './aiOracle.js';
import { createRateLimiter } from './rateLimit.js';
import type {
  CreateCavePayload,
  CreateHallPayload,
  PlayerState,
  RealmRegionId,
  SystemStatusResponse,
} from '../shared/types.js';

const app = express();
const PORT = Number(process.env.PORT || 8080);

app.set('trust proxy', 1);
app.use(express.json({ limit: '512kb' }));

const writeLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: Number(process.env.WRITE_RATE_LIMIT || 25),
  message: '刻碑立府过于频繁，请稍息片刻再试。',
});

const aiLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: Number(process.env.AI_RATE_LIMIT || 30),
  message: '窥探天机过频恐遭反噬，请稍候再试。',
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'xianwen-quest' });
});

app.get('/api/status', async (_req, res) => {
  try {
    await caveStore.init();
    const stats = await caveStore.getStats();
    const payload: SystemStatusResponse = {
      storageMode: caveStore.getMode(),
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
      caveCount: stats.caveCount,
      totalDiscoveries: stats.totalDiscoveries,
      hallCount: stats.hallCount,
    };
    res.json(payload);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Status error' });
  }
});

app.get('/api/caves', async (req, res) => {
  try {
    const region = typeof req.query.region === 'string' ? (req.query.region as RealmRegionId) : undefined;
    const caves = await caveStore.listCaves(region);
    res.json({ caves, storageMode: caveStore.getMode() });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to list caves' });
  }
});

app.get('/api/caves/discover', async (req, res) => {
  try {
    const region = (typeof req.query.region === 'string' ? req.query.region : 'qingyun') as RealmRegionId;
    const excludeRaw = typeof req.query.exclude === 'string' ? req.query.exclude : '';
    const excludeIds = excludeRaw ? excludeRaw.split(',').filter(Boolean) : [];
    const playerName = typeof req.query.playerName === 'string' ? req.query.playerName : undefined;
    const ownCaveId = typeof req.query.ownCaveId === 'string' ? req.query.ownCaveId : undefined;

    const cave = await caveStore.discoverCave({
      regionId: region,
      excludeIds,
      playerName,
      excludeOwnCaveId: ownCaveId,
    });
    if (!cave) {
      res.status(404).json({ error: '此界尚未发现你未曾踏足的前辈洞府，不妨继续游历或封宝立碑。' });
      return;
    }
    res.json({ cave });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to discover cave' });
  }
});

app.post('/api/caves', writeLimiter, async (req, res) => {
  try {
    const body = req.body as Partial<CreateCavePayload>;
    if (!body.founderName || !body.caveName || !body.relic || !body.regionId) {
      res.status(400).json({ error: '洞府信息不完整，请补全洞府名、道号与遗留宝物' });
      return;
    }
    const created = await caveStore.createCave(body as CreateCavePayload);
    res.status(201).json({ cave: created });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to create cave' });
  }
});

app.post('/api/caves/:id/claim', writeLimiter, async (req, res) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const inheritorName =
      typeof req.body?.inheritorName === 'string' ? req.body.inheritorName : '有缘道友';
    const note = typeof req.body?.note === 'string' ? req.body.note : undefined;
    const updated = await caveStore.claimCave(id, inheritorName, note);
    if (!updated) {
      res.status(404).json({ error: '未寻获此座洞府' });
      return;
    }
    res.json({ cave: updated });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to claim cave' });
  }
});

app.get('/api/hall', async (_req, res) => {
  try {
    const records = await caveStore.listHallRecords();
    res.json({ records, storageMode: caveStore.getMode() });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to list hall records' });
  }
});

app.post('/api/hall', writeLimiter, async (req, res) => {
  try {
    const body = req.body as Partial<CreateHallPayload>;
    if (!body.daoName || !body.realmName || !body.endingTitle) {
      res.status(400).json({ error: '飞升录信息不完整' });
      return;
    }
    const created = await caveStore.createHallRecord(body as CreateHallPayload);
    res.status(201).json({ record: created });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to create hall record' });
  }
});

app.post('/api/ai/encounter', aiLimiter, async (req, res) => {
  try {
    const player = req.body?.player as PlayerState | undefined;
    if (!player || !player.name || !player.currentRegion) {
      res.status(400).json({ error: '缺少修士状态信息' });
      return;
    }
    const headerKey =
      typeof req.headers['x-gemini-api-key'] === 'string'
        ? req.headers['x-gemini-api-key']
        : undefined;
    const result = await generateAiEncounter({ player, apiKey: headerKey });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'AI oracle failed' });
  }
});

const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function start() {
  await caveStore.init();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[仙问] Server running on http://0.0.0.0:${PORT} (store=${caveStore.getMode()})`);
  });
}

start();
