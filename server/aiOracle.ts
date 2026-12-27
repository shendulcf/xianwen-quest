import type {
  ActiveEncounter,
  AiEncounterResponse,
  ArtifactItem,
  PlayerState,
} from '../shared/types.js';
import { CALAMITY_STAGES, getDaoPathById, getRealmByIndex, getRegionById } from '../shared/world.js';

interface OracleRequestContext {
  player: PlayerState;
  apiKey?: string;
}

function buildLocalOracleEncounter(player: PlayerState): ActiveEncounter {
  const region = getRegionById(player.currentRegion);
  const realm = getRealmByIndex(player.realmIndex, player.daoPathId);
  const karmaEntries = Object.values(player.karmaFlags);
  const latestKarma = karmaEntries[karmaEntries.length - 1];
  const prizedItem = player.items[player.items.length - 1];
  const qiScale = Math.max(45, Math.round(realm.qiRequired * 0.24));
  const stoneScale = Math.max(40, (player.realmIndex + 1) * 45);
  const id = `oracle-local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const scenes: Array<() => ActiveEncounter> = [
    () => {
      const resonanceTarget = prizedItem ? `腰间「${prizedItem.name}」` : `${player.spiritRoot.name}`;
      const karmaLine = latestKarma
        ? `你忽然想起昔日种下的「${latestKarma.label}」因果，仿佛有一条无形金线在暗处牵引。`
        : `冥冥之中似有天机垂青，周遭灵气竟凝成细碎金雨向你聚拢。`;

      const rewardRelic: ArtifactItem = {
        id: `oracle-item-${Date.now().toString(36)}`,
        name: `${region.name.slice(0, 2)}天机灵玉`,
        kind: '奇物',
        rarity: player.realmIndex >= 6 ? '天品' : player.realmIndex >= 3 ? '地品' : '玄品',
        description: `于${region.name}天象异变时凝成，内蕴一丝顺应${player.spiritRoot.element}行之灵韵。`,
        bonuses: {
          luck: 8 + Math.min(10, player.realmIndex),
          comprehension: 6 + Math.min(8, player.realmIndex),
        },
      };

      return {
        id,
        title: `${region.name}·星落问天机`,
        category: '天机推演',
        regionId: player.currentRegion,
        source: 'ai-local',
        narrative: `行至${region.name}深处，苍穹忽现一道青金裂隙，${resonanceTarget}竟自行轻颤清鸣。裂隙之下浮现三缕流光：一缕沉重如古钟，一缕灵动如星砂，还有一缕裹挟着微弱的雷意。${karmaLine}`,
        choices: [
          {
            id: 'c1',
            label: `以${player.spiritRoot.element}行灵力牵引星砂`,
            hint: '顺应自身灵根吸纳天机（高悟性收益更厚）',
            check: { stat: 'comprehension', difficulty: 24 + player.realmIndex * 4 },
            successText: `星砂入体刹那，你对${realm.name}的瓶颈豁然开朗，经脉间灵光大盛，更在余辉中凝出一枚温润天机灵玉！`,
            successDelta: {
              qi: Math.round(qiScale * 1.45),
              comprehension: 4,
              luck: 3,
              age: 2,
              addItem: rewardRelic,
              addFlag: {
                id: `oracle-star-${player.currentRegion}`,
                label: `${region.name}观星得契`,
                detail: `曾在${region.name}星裂奇象中借灵根接引天机。`,
              },
            },
            successTone: 'fortune',
            failText: '星砂流转过疾，你未能完全捕捉其轨迹，但残余灵气依然洗刷经脉，修为稳进一截。',
            failDelta: {
              qi: Math.round(qiScale * 0.7),
              comprehension: 2,
              age: 2,
            },
            failTone: 'insight',
          },
          {
            id: 'c2',
            label: '掷出灵石布下聚灵小阵，强吞三缕流光',
            hint: `消耗 ${Math.round(stoneScale * 0.6)} 灵石，以气运搏一场惊天大造化`,
            requires: { minStones: Math.round(stoneScale * 0.6) },
            check: { stat: 'luck', difficulty: 28 + player.realmIndex * 4 },
            successText: '聚灵阵轰然亮起，三缕流光竟被你一口气炼化入丹田！灵石虽耗，但修为暴涨，气运亦随之攀升！',
            successDelta: {
              spiritStones: -Math.round(stoneScale * 0.6),
              qi: Math.round(qiScale * 2.1),
              luck: 5,
              maxAge: 8,
              age: 2,
            },
            successTone: 'fortune',
            failText: '三缕流光相互冲撞震碎了阵盘，你急忙收手护住丹田，好在保住了一半灵气，只是心神略疲。',
            failDelta: {
              spiritStones: -Math.round(stoneScale * 0.6),
              qi: Math.round(qiScale * 0.55),
              heart: -3,
              age: 2,
            },
            failTone: 'peril',
          },
          {
            id: 'c3',
            label: '负手静观天象消散，铭记其道韵',
            hint: '稳健稳心境，不贪险利，获功德与悟性',
            successText: '你不争不抢，只将裂隙生灭之律印于识海。片刻后天穹合拢，一缕清风拂过眉心，道心愈发澄澈。',
            successDelta: {
              qi: Math.round(qiScale * 0.6),
              heart: 6,
              comprehension: 3,
              karma: 5,
              age: 1,
            },
            successTone: 'insight',
          },
        ],
      };
    },
    () => {
      const visitorTitle =
        player.karma >= 15
          ? '身披青衫的游方卦师'
          : player.karma <= -10
            ? '提着幽蓝魂灯的诡面货郎'
            : '骑着白鹿的盲眼老道';
      const itemMention = prizedItem
        ? `他目光似穿透你的袖袍，轻笑道：「道友怀中那件『${prizedItem.name}』，沾着几分不凡因果啊。」`
        : `他停步嗅了嗅山风，轻笑道：「${player.name}道友身怀${player.spiritRoot.name}，此行合该有一场转折。」`;

      return {
        id,
        title: `雾中偶遇·${visitorTitle.slice(-4)}`,
        category: '天机推演',
        regionId: player.currentRegion,
        source: 'ai-local',
        narrative: `${region.name}忽起一阵不知来处的白雾，一名${visitorTitle}迎面缓步走来。${itemMention}他自袖中取出两枚未刻字的玉筹，邀你以一缕念头换一桩隐秘机缘。`,
        choices: [
          {
            id: 'c1',
            label: '虚心请教破境之机，以礼相待',
            hint: '稳获大量悟性与功德，若道心稳固可得长生点拨',
            check: { stat: 'heart', difficulty: 22 + player.realmIndex * 3 },
            successText: `${visitorTitle}抚须颔首，随手一指点在你眉心。霎时间如醍醐灌顶，不仅灵气暴涨，连寿元都绵长了几分。`,
            successDelta: {
              qi: Math.round(qiScale * 1.25),
              comprehension: 5,
              maxAge: 10,
              karma: 6,
              age: 1,
            },
            successTone: 'insight',
            failText: '对方只留下一句似是而非的偈语便隐入雾中，你细细咀嚼良久，仍有所得。',
            failDelta: {
              qi: Math.round(qiScale * 0.65),
              comprehension: 2,
              age: 1,
            },
            failTone: 'neutral',
          },
          {
            id: 'c2',
            label: '直言想换一场横财与奇遇线报',
            hint: '凭气运博取丰厚灵石与高阶秘宝线索',
            check: { stat: 'luck', difficulty: 25 + player.realmIndex * 4 },
            successText: '对方大笑三声，抛给你一只封印完好的青铜灵匣！匣中不仅藏着大批上品灵石，还有一张指引灵脉的残图。',
            successDelta: {
              spiritStones: stoneScale * 2,
              luck: 5,
              qi: Math.round(qiScale * 0.5),
              age: 1,
            },
            successTone: 'fortune',
            failText: '对方扔来一块沉甸甸的石匣，打开一看多半是灵气散尽的废矿，唯独底部压着几块尚可用的灵石。',
            failDelta: {
              spiritStones: Math.round(stoneScale * 0.5),
              age: 1,
            },
            failTone: 'neutral',
          },
          {
            id: 'c3',
            label: '反客为主，以神识反推对方来历',
            hint: '高悟性反制天机，成功则收获惊人修为与因果印记',
            check: { stat: 'comprehension', difficulty: 30 + player.realmIndex * 4 },
            successText: '你一语道破对方乃上古残灵所化！那身影微怔片刻，化作漫天金莲没入你丹田，临散前叹道：「好一个通透后辈！」',
            successDelta: {
              qi: Math.round(qiScale * 1.9),
              comprehension: 6,
              heart: 5,
              age: 2,
              addFlag: {
                id: 'oracle-saw-through',
                label: '洞穿天机幻相',
                detail: '曾一眼看破雾中神秘旅人的真实身份，得其金莲馈赠。',
              },
            },
            successTone: 'fortune',
            failText: '神识刚触及对方袖袍便如泥牛入海，反震得你气血翻涌，急忙退后三步才稳住身形。',
            failDelta: {
              heart: -5,
              qi: Math.round(qiScale * 0.3),
              age: 2,
            },
            failTone: 'peril',
          },
        ],
      };
    },
  ];

  const picked = scenes[Math.floor(Math.random() * scenes.length)];
  return picked();
}

function sanitizeGeminiEncounter(raw: unknown, player: PlayerState): ActiveEncounter | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.title !== 'string' || typeof obj.narrative !== 'string' || !Array.isArray(obj.choices)) {
    return null;
  }

  const realm = getRealmByIndex(player.realmIndex, player.daoPathId);
  const maxQiGain = Math.max(120, Math.round(realm.qiRequired * 0.65));
  const clamp = (val: unknown, min: number, max: number): number | undefined => {
    if (typeof val !== 'number' || !Number.isFinite(val)) return undefined;
    return Math.round(Math.max(min, Math.min(max, val)));
  };

  const choices = obj.choices
    .slice(0, 3)
    .map((c, idx) => {
      if (!c || typeof c !== 'object') return null;
      const item = c as Record<string, unknown>;
      if (typeof item.label !== 'string' || typeof item.successText !== 'string') return null;
      const sDelta = (item.successDelta && typeof item.successDelta === 'object'
        ? item.successDelta
        : {}) as Record<string, unknown>;
      const fDelta = (item.failDelta && typeof item.failDelta === 'object'
        ? item.failDelta
        : {}) as Record<string, unknown>;

      const checkObj =
        item.check && typeof item.check === 'object'
          ? (item.check as Record<string, unknown>)
          : null;
      const validStat: 'luck' | 'comprehension' | 'heart' | null =
        checkObj &&
        (checkObj.stat === 'luck' || checkObj.stat === 'comprehension' || checkObj.stat === 'heart')
          ? checkObj.stat
          : null;

      return {
        id: `ai-c-${idx + 1}`,
        label: item.label.slice(0, 36),
        hint: typeof item.hint === 'string' ? item.hint.slice(0, 60) : '随心抉择，自负因果',
        ...(validStat
          ? {
              check: {
                stat: validStat,
                difficulty: clamp(checkObj?.difficulty, 15, 95) ?? 35,
              },
            }
          : {}),
        successText: item.successText.slice(0, 220),
        successDelta: {
          qi: clamp(sDelta.qi, -maxQiGain, maxQiGain),
          spiritStones: clamp(sDelta.spiritStones, -300, 500),
          luck: clamp(sDelta.luck, -8, 12),
          comprehension: clamp(sDelta.comprehension, -6, 12),
          heart: clamp(sDelta.heart, -10, 12),
          karma: clamp(sDelta.karma, -15, 15),
          maxAge: clamp(sDelta.maxAge, -10, 25),
          age: clamp(sDelta.age, 1, 5) ?? 2,
        },
        successTone: 'fortune' as const,
        ...(typeof item.failText === 'string'
          ? {
              failText: item.failText.slice(0, 200),
              failDelta: {
                qi: clamp(fDelta.qi, -Math.round(maxQiGain * 0.4), Math.round(maxQiGain * 0.5)),
                spiritStones: clamp(fDelta.spiritStones, -200, 100),
                heart: clamp(fDelta.heart, -10, 5),
                luck: clamp(fDelta.luck, -5, 3),
                age: clamp(fDelta.age, 1, 5) ?? 2,
              },
              failTone: 'peril' as const,
            }
          : {}),
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  if (choices.length < 2) return null;

  return {
    id: `oracle-gemini-${Date.now().toString(36)}`,
    title: obj.title.slice(0, 26),
    category: '天机推演',
    regionId: player.currentRegion,
    narrative: obj.narrative.slice(0, 320),
    choices,
    source: 'ai-gemini',
  };
}

export async function generateAiEncounter(
  ctx: OracleRequestContext,
): Promise<AiEncounterResponse> {
  const effectiveKey = (ctx.apiKey || process.env.GEMINI_API_KEY || '').trim();
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  if (!effectiveKey) {
    return {
      encounter: buildLocalOracleEncounter(ctx.player),
      mode: 'local-oracle',
      notice: '当前未配置 Gemini API Key，已由本地天机因果引擎为你动态推演专属奇遇。',
    };
  }

  const realm = getRealmByIndex(ctx.player.realmIndex, ctx.player.daoPathId);
  const region = getRegionById(ctx.player.currentRegion);
  const daoPath = getDaoPathById(ctx.player.daoPathId);
  const calamityLine = ctx.player.calamity?.enabled
    ? `${CALAMITY_STAGES[ctx.player.calamity.stageId]?.name ?? '纪元末劫'}（距灭世大劫余 ${ctx.player.calamity.remainingYears} 年）`
    : '无劫自由纪元';
  const karmaList = Object.values(ctx.player.karmaFlags)
    .slice(-5)
    .map((k) => k.label)
    .join('、');
  const itemList = ctx.player.items
    .slice(-5)
    .map((i) => `${i.name}(${i.rarity}${i.kind})`)
    .join('、');

  const prompt = `你是一款东方水墨修仙文字游戏《仙问》的天机推演官。请根据以下修士当前状态，创作一段充满惊喜与抉择张力的原创修仙奇遇。

修士信息：
- 道号：${ctx.player.name}（出身：${ctx.player.origin}）
- 主修大道：${daoPath.name}（${daoPath.title}）
- 纪元大劫：${calamityLine}
- 境界：${realm.name}（修为 ${ctx.player.qi}/${realm.qiRequired}）
- 灵根：${ctx.player.spiritRoot.name}；命格：${ctx.player.destiny.name}
- 属性：气运 ${ctx.player.luck}、悟性 ${ctx.player.comprehension}、心境 ${ctx.player.heart}、功德业力 ${ctx.player.karma}、灵石 ${ctx.player.spiritStones}
- 当前所在地域：${region.name}（${region.atmosphere}）
- 随身法宝奇物：${itemList || '无'}
- 近期因果印记：${karmaList || '初入仙途，尚无深重因果'}

要求：
1. 文风典雅克制、有画面感与机缘爽感，不要使用破折号（——）或现代网络热梗。
2. 必须紧扣修士的灵根、法宝、地域或因果至少两项。
3. 严格输出 JSON，包含字段：
{
  "title": "8-14字标题",
  "narrative": "90-170字奇遇正文",
  "choices": [
    {
      "label": "选项标题（20字内）",
      "hint": "简短风险或机缘提示（30字内）",
      "check": { "stat": "luck"|"comprehension"|"heart", "difficulty": 25 },
      "successText": "成功剧情（50-110字）",
      "successDelta": { "qi": 80, "spiritStones": 50, "luck": 3, "comprehension": 2, "heart": 2, "karma": 4, "maxAge": 5, "age": 2 },
      "failText": "失败剧情（40-90字，若无需判定可省略check与failText）",
      "failDelta": { "qi": 20, "heart": -3, "age": 2 }
    }
  ]
}
给 3 个风格迥异的选项（如：搏大机缘、借灵根/法宝巧取、稳健修心）。`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(effectiveKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.9,
            responseMimeType: 'application/json',
          },
        }),
      },
    );
    clearTimeout(timer);

    if (!resp.ok) {
      throw new Error(`Gemini HTTP ${resp.status}`);
    }

    const data = (await resp.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('Empty Gemini response');
    }
    const parsed = JSON.parse(rawText);
    const encounter = sanitizeGeminiEncounter(parsed, ctx.player);
    if (!encounter) {
      throw new Error('Invalid encounter schema');
    }

    return {
      encounter,
      mode: 'gemini',
      modelUsed: model,
    };
  } catch (err) {
    console.warn('[AiOracle] Gemini call failed, falling back to local oracle:', err);
    return {
      encounter: buildLocalOracleEncounter(ctx.player),
      mode: 'local-oracle',
      notice: 'Gemini 天机接口暂不可达，已自动回退至本地因果推演引擎。',
    };
  }
}
