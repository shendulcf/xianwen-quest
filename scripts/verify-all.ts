import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getAllEncounterDefs, pickBuiltinEncounter } from '../src/game/encounters.js';
import {
  computeDerivedStats,
  createNewPlayer,
  migratePlayerState,
  refineArtifact,
  resolveEncounterChoice,
  toggleEquipItem,
} from '../src/game/engine.js';
import { pushDeeperInDelve, retreatFromDelve, startDelve } from '../src/game/delves.js';
import {
  beginTribulation,
  executeTribulationRound,
  getTribulationOptions,
} from '../src/game/tribulation.js';
import { DESTINY_TRAITS, MAX_EQUIPPED_SLOTS, SPIRIT_ROOTS } from '../shared/world.js';
import { createRateLimiter } from '../server/rateLimit.js';

const baseUrl = process.env.VERIFY_BASE_URL || 'http://127.0.0.1:3188';

function testCoreEngine() {
  // 1. 奇遇库规模、因果图完整性与全命格/全灵根覆盖校验
  const allDefs = getAllEncounterDefs();
  assert.ok(allDefs.length >= 45, `Expected >= 45 encounters, got ${allDefs.length}`);

  const dummyPlayer = createNewPlayer({
    name: '验道散人',
    originId: 'mountain-woodcutter',
    spiritRoot: SPIRIT_ROOTS[0],
    destiny: DESTINY_TRAITS[0],
  });

  const producedFlags = new Set<string>();
  const requiredFlags = new Set<string>();
  const destinyTagsUsed = new Set<string>();
  const rootTagsUsed = new Set<string>();

  for (const def of allDefs) {
    if (def.requireFlag) requiredFlags.add(def.requireFlag);
    const built = def.build(dummyPlayer);
    for (const c of built.choices) {
      if (c.successDelta.addFlag) producedFlags.add(c.successDelta.addFlag.id);
      if (c.failDelta?.addFlag) producedFlags.add(c.failDelta.addFlag.id);
      if (c.requires?.destinyTag) destinyTagsUsed.add(c.requires.destinyTag);
      if (c.requires?.spiritRootTag) rootTagsUsed.add(c.requires.spiritRootTag);
    }
  }

  for (const req of requiredFlags) {
    assert.ok(producedFlags.has(req), `Missing producer for requireFlag: ${req}`);
  }
  for (const trait of DESTINY_TRAITS) {
    assert.ok(destinyTagsUsed.has(trait.tag), `Destiny tag unused in encounters: ${trait.tag}`);
  }
  for (const root of SPIRIT_ROOTS) {
    assert.ok(rootTagsUsed.has(root.tag), `Spirit root tag unused in encounters: ${root.tag}`);
  }
  console.log(
    `[Engine 1/6] Encounter pool OK: ${allDefs.length} defs, ${requiredFlags.size} causal triggers, all 6 destinies & 5 roots covered`,
  );

  // 2. 防重冷却队列校验
  let coolPlayer = { ...dummyPlayer, recentEventIds: [] as string[] };
  const firstPick = pickBuiltinEncounter(coolPlayer);
  coolPlayer = resolveEncounterChoice(coolPlayer, firstPick, firstPick.choices[0]).nextPlayer;
  assert.equal(coolPlayer.recentEventIds[0], firstPick.id);
  const secondPick = pickBuiltinEncounter(coolPlayer);
  assert.notEqual(secondPick.id, firstPick.id, 'Cooldown should avoid immediate repeat');
  console.log('[Engine 2/6] Cooldown queue & resolveEncounterChoice OK');

  // 3. 4 槽本命灵槽 & 法宝融炼升阶校验
  let eqPlayer = { ...dummyPlayer, items: [...dummyPlayer.items], spiritStones: 500 };
  for (let i = 1; i <= 5; i += 1) {
    eqPlayer.items.push({
      id: `extra-${i}`,
      name: `测试宝剑${i}`,
      kind: '法宝',
      rarity: '灵品',
      description: '测试用',
      bonuses: { luck: 10 },
      refineLevel: 0,
    });
  }
  const baseLuck = computeDerivedStats(eqPlayer).luck;
  eqPlayer = toggleEquipItem(eqPlayer, 'extra-1').nextPlayer;
  eqPlayer = toggleEquipItem(eqPlayer, 'extra-2').nextPlayer;
  eqPlayer = toggleEquipItem(eqPlayer, 'extra-3').nextPlayer;
  assert.equal(eqPlayer.equippedItemIds.length, MAX_EQUIPPED_SLOTS);
  const equippedLuck = computeDerivedStats(eqPlayer).luck;
  assert.equal(equippedLuck, baseLuck + 30);

  // 第 5 件无法直接装备
  const overflowAttempt = toggleEquipItem(eqPlayer, 'extra-4');
  assert.equal(overflowAttempt.nextPlayer.equippedItemIds.length, MAX_EQUIPPED_SLOTS);
  assert.ok(overflowAttempt.notice?.includes('已满'));

  // 融炼升阶：把 extra-4 熔入 extra-1
  const refined = refineArtifact(eqPlayer, 'extra-1', 'extra-4');
  assert.ok(!refined.error && refined.updatedItem);
  assert.equal(refined.updatedItem?.refineLevel, 1);
  assert.equal(refined.updatedItem?.rarity, '玄品');
  assert.ok(!refined.nextPlayer.items.some((i) => i.id === 'extra-4'));
  assert.ok(computeDerivedStats(refined.nextPlayer).luck > equippedLuck);
  console.log('[Engine 3/6] 4-slot equip & artifact refining OK');

  // 4. 连环秘境（深入 & 见好就收）校验
  const delve = startDelve(eqPlayer);
  assert.equal(delve.depth, 1);
  const exited = retreatFromDelve({ ...eqPlayer, activeDelve: delve });
  assert.equal(exited.finished, true);
  assert.equal(exited.nextPlayer.activeDelve, null);
  assert.ok(exited.nextPlayer.spiritStones > eqPlayer.spiritStones);

  const pushed = pushDeeperInDelve({ ...eqPlayer, activeDelve: delve });
  assert.ok(pushed.finished || pushed.nextPlayer.activeDelve?.depth === 2);
  console.log('[Engine 4/6] Multi-step delve push & retreat OK');

  // 5. 三重雷劫临场博弈校验（含因果护道 + 丹药护道）
  let tribPlayer = {
    ...eqPlayer,
    realmIndex: 4,
    qi: 900,
    karmaFlags: {
      'fox-repaid': { id: 'fox-repaid', label: '青丘庇佑', detail: '测试因果', ageAcquired: 30 },
    },
    items: [
      ...eqPlayer.items,
      {
        id: 'test-pill',
        name: '九转护心丹',
        kind: '丹药' as const,
        rarity: '玄品' as const,
        description: '护道丹药',
        bonuses: { tribulation: 15, heart: 5 },
        consumable: true,
      },
    ],
  };
  tribPlayer = beginTribulation(tribPlayer);
  assert.equal(tribPlayer.activeTribulation?.round, 1);
  const opts1 = getTribulationOptions(tribPlayer);
  assert.ok(opts1.find((o) => o.id === 'karma')?.available);
  assert.ok(opts1.find((o) => o.id === 'pill')?.available);

  const r1 = executeTribulationRound(tribPlayer, 'karma');
  assert.equal(r1.finished, false);
  assert.equal(r1.nextPlayer.activeTribulation?.round, 2);
  assert.equal(r1.nextPlayer.activeTribulation?.usedKarmaGuard, true);

  const r2 = executeTribulationRound(r1.nextPlayer, 'pill');
  assert.equal(r2.finished, false);
  assert.equal(r2.nextPlayer.activeTribulation?.round, 3);
  assert.ok(!r2.nextPlayer.items.some((i) => i.id === 'test-pill'));

  const r3 = executeTribulationRound(r2.nextPlayer, 'artifact');
  assert.equal(r3.finished, true);
  assert.equal(r3.nextPlayer.activeTribulation, null);
  console.log('[Engine 5/6] 3-bolt tribulation (karma guard + pill + artifact) OK');

  // 6. v1 旧存档向后兼容迁移校验
  const v1Raw = { ...dummyPlayer } as Record<string, unknown>;
  delete v1Raw.equippedItemIds;
  delete v1Raw.recentEventIds;
  const migrated = migratePlayerState(v1Raw);
  assert.ok(migrated);
  assert.equal(migrated.equippedItemIds.length, 1);
  assert.deepEqual(migrated.recentEventIds, []);
  // 7. 滑动窗口防刷限流 429 校验
  const mw = createRateLimiter({ windowMs: 1000, maxRequests: 2 });
  let rlPassed = 0;
  let rlBlocked = 0;
  const fakeReq = { ip: '1.2.3.4', socket: { remoteAddress: '1.2.3.4' } } as Parameters<typeof mw>[0];
  const fakeRes = {
    status(code: number) {
      if (code === 429) rlBlocked += 1;
      return { json() {} };
    },
  } as unknown as Parameters<typeof mw>[1];
  for (let i = 0; i < 4; i += 1) {
    mw(fakeReq, fakeRes, () => {
      rlPassed += 1;
    });
  }
  assert.equal(rlPassed, 2);
  assert.equal(rlBlocked, 2);
  console.log('[Engine 7/7] Rate limiter 429 sliding window OK (2 passed, 2 blocked)');
}

async function testServerApi() {
  const status = await (await fetch(`${baseUrl}/api/status`)).json();
  assert.ok(status.caveCount >= 7 && status.hallCount >= 4, `Unexpected status: ${JSON.stringify(status)}`);
  console.log(`[Server 1/5] GET /api/status OK:`, JSON.stringify(status));

  // 创建测试洞府
  const createResp = await fetch(`${baseUrl}/api/caves`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      caveName: '验道封剑阁',
      founderName: '验道真人',
      founderRealm: '金丹初成',
      founderRealmIndex: 5,
      fate: '开辟洞天',
      regionId: 'qingyun',
      trialStyle: '剑意试锋',
      epitaph: '此剑赠与有缘后人。',
      relic: {
        id: 't-relic',
        name: '验道清风剑',
        kind: '法宝',
        rarity: '地品',
        description: '清风拂剑。',
        bonuses: { qiRate: 15 },
      },
      spiritStonesLeft: 100,
      qiEcho: 140,
    }),
  });
  assert.equal(createResp.status, 201);
  const { cave } = await createResp.json();

  // 校验 discover 严格排除 ownCaveId & 同道号自建洞府
  const discResp = await fetch(
    `${baseUrl}/api/caves/discover?region=qingyun&playerName=${encodeURIComponent('验道真人')}&ownCaveId=${encodeURIComponent(cave.id)}`,
  );
  assert.equal(discResp.status, 200);
  const { cave: discovered } = await discResp.json();
  assert.notEqual(discovered.id, cave.id, 'Must never discover own cave');
  console.log('[Server 2/5] POST /api/caves & anti-self-discover OK');

  // 并发 5 次继承 + 后辈寄语写入，校验原子锁计数不丢失
  await Promise.all(
    [1, 2, 3, 4, 5].map((n) =>
      fetch(`${baseUrl}/api/caves/${cave.id}/claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inheritorName: `道友${n}`, note: `敬香留名第${n}句` }),
      }),
    ),
  );
  const allCaves = (await (await fetch(`${baseUrl}/api/caves`)).json()).caves;
  const targetCave = allCaves.find((c: { id: string }) => c.id === cave.id);
  assert.equal(targetCave.discoveries, 5, `Expected 5 atomic discoveries, got ${targetCave.discoveries}`);
  assert.equal(targetCave.notes.length, 5);
  console.log('[Server 3/5] Concurrent claim + notes persistence OK (5/5)');

  // 飞升录写入与读取
  const hallPost = await fetch(`${baseUrl}/api/hall`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      daoName: '验道真人',
      status: 'ascended',
      realmName: '大乘圆满',
      realmIndex: 10,
      age: 500,
      spiritRootName: '紫霄天雷灵根',
      destinyName: '鸿运齐天',
      opportunitiesMet: 40,
      endingTitle: '白日飞升 · 位列仙班',
      verseSummary: '一剑劈开九重天，机缘满袖上仙班。',
      caveName: '验道封剑阁',
    }),
  });
  assert.equal(hallPost.status, 201);
  const { record: hallRec } = await hallPost.json();
  const hallList = (await (await fetch(`${baseUrl}/api/hall`)).json()).records;
  assert.ok(hallList.some((r: { id: string }) => r.id === hallRec.id));
  console.log('[Server 4/5] POST/GET /api/hall OK');

  // 清理测试创建的临时洞府与飞升录，还原干净初始数据
  const cavesFile = '/home/admin/.gemini/antigravity/scratch/jiyuan-xiuxian/data/local-caves.json';
  const hallFile = '/home/admin/.gemini/antigravity/scratch/jiyuan-xiuxian/data/local-hall.json';
  const cleanCaves = JSON.parse(fs.readFileSync(cavesFile, 'utf8')).filter(
    (c: { id: string }) => c.id !== cave.id,
  );
  const cleanHall = JSON.parse(fs.readFileSync(hallFile, 'utf8')).filter(
    (r: { id: string }) => r.id !== hallRec.id,
  );
  fs.writeFileSync(cavesFile, JSON.stringify(cleanCaves, null, 2));
  fs.writeFileSync(hallFile, JSON.stringify(cleanHall, null, 2));
  console.log('[Server 5/5] Test records cleaned up OK');
}

async function main() {
  testCoreEngine();
  await testServerApi();
  console.log('\nALL VERIFICATION CHECKS PASSED!');
}

main().catch((err) => {
  console.error('VERIFICATION FAILED:', err);
  process.exit(1);
});
