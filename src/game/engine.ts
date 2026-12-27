import type {
  ActiveEncounter,
  ArtifactItem,
  CalamityScenarioId,
  CaveLegacy,
  ChronicleEntry,
  DaoPathId,
  DaoPathInfo,
  DestinyTrait,
  EncounterChoice,
  MeditationDuration,
  PlayerState,
  RealmRegionId,
  SpiritRoot,
  TravelPace,
} from '../../shared/types.js';
import {
  CALAMITY_STAGES,
  MAX_EQUIPPED_SLOTS,
  MEDITATION_OPTIONS,
  ORIGINS,
  RARITY_ORDER,
  RARITY_SEQUENCE,
  REALM_STAGES,
  TRAVEL_PACES,
  getDaoPathById,
  getRealmByIndex,
  getRegionById,
  inferItemSchool,
} from '../../shared/world.js';
import {
  advanceWorldTime,
  createCalamityState,
  getAdjustedTimeCost,
  getEffectiveEraQiMultiplier,
} from './calamity.js';

const SAVE_KEY = 'jiyuan_xiuxian_save_v1';
const GEMINI_KEY_STORAGE = 'jiyuan_xiuxian_gemini_key';

export interface ActiveSynergy {
  school: DaoPathId;
  shortLabel: string;
  tier: 2 | 3;
  count: number;
  title: string;
  summary: string;
}

export interface NatalInfo {
  item?: ArtifactItem;
  growth: number;
  resonant: boolean;
}

export interface DerivedStats {
  luck: number;
  comprehension: number;
  heart: number;
  qiRateBonus: number;
  tribulationBonus: number;
  delveBonus: number;
  daoPath: DaoPathInfo;
  synergies: ActiveSynergy[];
  isDualPath: boolean;
  dualPathLabel?: string;
  natalInfo: NatalInfo;
  effectiveEraQiMult: number;
}

export function getEffectiveItemBonuses(
  item: ArtifactItem,
  natalGrowth = 0,
): NonNullable<ArtifactItem['bonuses']> {
  const mult = 1 + (item.refineLevel ?? 0) * 0.25 + natalGrowth * 0.2;
  const b = item.bonuses ?? {};
  return {
    qiRate: b.qiRate ? Math.ceil(b.qiRate * mult) : 0,
    luck: b.luck ? Math.ceil(b.luck * mult) : 0,
    comprehension: b.comprehension ? Math.ceil(b.comprehension * mult) : 0,
    heart: b.heart ? Math.ceil(b.heart * mult) : 0,
    tribulation: b.tribulation ? Math.ceil(b.tribulation * mult) : 0,
  };
}

export function computeDerivedStats(player: PlayerState): DerivedStats {
  const daoPath = getDaoPathById(player.daoPathId);
  let luck = player.luck + player.spiritRoot.luckBonus;
  let comprehension = player.comprehension + player.spiritRoot.comprehensionBonus;
  let heart = player.heart;
  let qiRateBonus = player.spiritRoot.qiBonus + (daoPath.modifiers.qiRate ?? 0);
  let tribulationBonus = daoPath.modifiers.tribulation ?? 0;
  let delveBonus = 0;

  // 各大道动态核心被动
  if (player.daoPathId === 'sword') {
    delveBonus += 6;
  } else if (player.daoPathId === 'yao') {
    delveBonus += 10;
  } else if (player.daoPathId === 'demon' && player.karma < 0) {
    const sha = Math.min(60, Math.abs(player.karma));
    qiRateBonus += Math.round(sha * 0.45);
    tribulationBonus += Math.round(sha * 0.22);
  } else if (player.daoPathId === 'buddha' && player.karma > 0) {
    const merit = Math.min(80, player.karma);
    tribulationBonus += Math.round(merit * 0.25);
    heart += Math.round(merit * 0.15);
  }

  const equippedSet = new Set((player.equippedItemIds || []).slice(0, MAX_EQUIPPED_SLOTS));
  const schoolCounts = new Map<DaoPathId, number>();
  let natalItem: ArtifactItem | undefined;
  const natalGrowth = Math.max(0, Math.min(4, player.natalGrowth ?? 0));

  for (const item of player.items) {
    if (item.consumable) continue;
    if (!equippedSet.has(item.id)) continue;
    const isNatal = item.id === player.natalItemId;
    if (isNatal) natalItem = item;
    const eff = getEffectiveItemBonuses(item, isNatal ? natalGrowth : 0);
    luck += eff.luck ?? 0;
    comprehension += eff.comprehension ?? 0;
    heart += eff.heart ?? 0;
    qiRateBonus += eff.qiRate ?? 0;
    tribulationBonus += eff.tribulation ?? 0;

    const school = inferItemSchool(item);
    schoolCounts.set(school, (schoolCounts.get(school) ?? 0) + 1);
  }

  // 本命法宝呼应特效
  let natalResonant = false;
  if (natalItem) {
    const natalSchool = inferItemSchool(natalItem);
    natalResonant =
      natalSchool === player.daoPathId ||
      daoPath.preferredRoots.includes(player.spiritRoot.tag);
    if (natalResonant) {
      qiRateBonus += 8 + natalGrowth * 3;
      tribulationBonus += 6 + natalGrowth * 2;
    }
  }

  // 4 槽流派共鸣（2 件小共鸣 / 3~4 件大共鸣）
  const synergies: ActiveSynergy[] = [];
  for (const [school, count] of schoolCounts.entries()) {
    if (count < 2) continue;
    const info = getDaoPathById(school);
    const tier: 2 | 3 = count >= 3 ? 3 : 2;
    if (school === 'sword') {
      if (tier === 2) {
        comprehension += 8;
        delveBonus += 6;
      } else {
        comprehension += 16;
        qiRateBonus += 16;
        tribulationBonus += 10;
      }
    } else if (school === 'alchemy') {
      if (tier === 2) {
        qiRateBonus += 14;
        heart += 6;
      } else {
        qiRateBonus += 28;
        heart += 12;
      }
    } else if (school === 'spell') {
      if (tier === 2) {
        tribulationBonus += 8;
        luck += 8;
      } else {
        tribulationBonus += 18;
        qiRateBonus += 15;
        comprehension += 10;
      }
    } else if (school === 'demon') {
      if (tier === 2) {
        qiRateBonus += 16;
        luck += 8;
      } else {
        qiRateBonus += 32;
        delveBonus += 10;
      }
    } else if (school === 'buddha') {
      if (tier === 2) {
        heart += 10;
        tribulationBonus += 8;
      } else {
        heart += 20;
        tribulationBonus += 18;
        luck += 10;
      }
    } else if (school === 'yao') {
      if (tier === 2) {
        luck += 12;
        delveBonus += 8;
      } else {
        luck += 22;
        qiRateBonus += 18;
        tribulationBonus += 10;
      }
    } else if (school === 'body') {
      if (tier === 2) {
        heart += 8;
        tribulationBonus += 10;
      } else {
        heart += 16;
        tribulationBonus += 20;
        qiRateBonus += 16;
      }
    }

    const rawDesc = tier === 3 ? info.synergy3Desc : info.synergy2Desc;
    const titleMatch = rawDesc.match(/【([^】]+)】/);
    synergies.push({
      school,
      shortLabel: info.shortLabel,
      tier,
      count,
      title: titleMatch ? titleMatch[1] : `${info.shortLabel}共鸣`,
      summary: rawDesc.replace(/【[^】]+】/, '').trim(),
    });
  }

  // 2+2 混元双修共鸣（如剑体双修、魔佛同源）
  const tier2Schools = synergies.filter((s) => s.tier === 2);
  let isDualPath = false;
  let dualPathLabel: string | undefined;
  if (tier2Schools.length === 2) {
    isDualPath = true;
    dualPathLabel = `${tier2Schools[0].shortLabel}${tier2Schools[1].shortLabel}双修`;
    qiRateBonus += 10;
    luck += 6;
    tribulationBonus += 6;
  }

  if (player.karmaFlags['fox-repaid']) tribulationBonus += 6;
  if (player.karmaFlags['chess-reunion']) tribulationBonus += 8;
  if (player.karmaFlags['granny-repaid']) heart += 5;
  if (player.karma >= 25) luck += 5;

  // 大劫阶段对渡劫与秘境的修正
  const eraStage = player.calamity?.enabled ? CALAMITY_STAGES[player.calamity.stageId] : undefined;
  if (eraStage) {
    delveBonus += eraStage.delveChanceOffset;
    const penaltyReduction = player.daoPathId === 'buddha' || player.daoPathId === 'body' ? 0.5 : 1;
    tribulationBonus -= Math.round(eraStage.tribulationPenalty * penaltyReduction);
  }

  return {
    luck,
    comprehension,
    heart,
    qiRateBonus,
    tribulationBonus,
    delveBonus,
    daoPath,
    synergies,
    isDualPath,
    dualPathLabel,
    natalInfo: {
      item: natalItem,
      growth: natalGrowth,
      resonant: natalResonant,
    },
    effectiveEraQiMult: getEffectiveEraQiMultiplier(player),
  };
}

export function createNewPlayer(params: {
  name: string;
  originId: string;
  daoPathId: DaoPathId;
  calamityScenarioId?: CalamityScenarioId;
  spiritRoot: SpiritRoot;
  destiny: DestinyTrait;
  boonIds?: Array<'luck' | 'comprehension' | 'lifespan' | 'stones'>;
}): PlayerState {
  const origin = ORIGINS.find((o) => o.id === params.originId) ?? ORIGINS[0];
  const daoPath = getDaoPathById(params.daoPathId);
  const calamity = createCalamityState(params.calamityScenarioId ?? 'standard_360');
  const m = params.destiny.modifiers;
  const dm = daoPath.modifiers;
  const boons = new Set(params.boonIds ?? []);

  const originStarter: ArtifactItem = {
    ...origin.starterItem,
    school: inferItemSchool(origin.starterItem),
    refineLevel: 0,
  };
  const daoStarter: ArtifactItem = {
    ...daoPath.starterItem,
    school: daoPath.id,
    refineLevel: 0,
  };

  const boonNote =
    boons.size > 0
      ? `宿世轮回道果加持（${boons.size} 项），`
      : '';
  const calamityNote = calamity.enabled
    ? `天机示警：距此界纪元大劫仅余 ${calamity.totalYears} 载。`
    : '此世天道平和，无灭世大劫之虞。';

  return {
    id: `dao-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: params.name.trim() || '青崖道人',
    origin: origin.name,
    daoPathId: daoPath.id,
    spiritRoot: params.spiritRoot,
    destiny: params.destiny,
    realmIndex: 0,
    qi: 18,
    age: 16,
    maxAge: 88 + (m.lifespan ?? 0) + (dm.lifespan ?? 0) + (boons.has('lifespan') ? 25 : 0),
    calamity,
    travelPace: 'normal',
    luck: 18 + (m.luck ?? 0) + (dm.luck ?? 0) + (boons.has('luck') ? 8 : 0),
    comprehension:
      18 + (m.comprehension ?? 0) + (dm.comprehension ?? 0) + (boons.has('comprehension') ? 8 : 0),
    heart: 20 + (m.heart ?? 0) + (dm.heart ?? 0),
    karma: (m.karma ?? 0) + (dm.karma ?? 0),
    spiritStones: 60 + (m.spiritStones ?? 0) + (dm.spiritStones ?? 0) + (boons.has('stones') ? 120 : 0),
    currentRegion: 'qingyun',
    items: [daoStarter, originStarter],
    equippedItemIds: [daoStarter.id, originStarter.id],
    natalItemId: daoStarter.id,
    natalGrowth: 0,
    karmaFlags: {},
    seenEventIds: [],
    recentEventIds: [],
    visitedCaveIds: [],
    chronicle: [
      {
        id: 'init-entry',
        age: 16,
        regionName: '青云山麓',
        title: `初入仙途 · 立道${daoPath.shortLabel}`,
        summary: `${boonNote}你以「${origin.name}」之身立志修习「${daoPath.name}」，觉醒${params.spiritRoot.name}，身负「${params.destiny.name}」命格。${calamityNote}`,
        tone: 'insight',
      },
    ],
    status: 'alive',
    activeTribulation: null,
    activeDelve: null,
    turnCount: 0,
    opportunitiesMet: 0,
  };
}

export function setTravelPace(player: PlayerState, pace: TravelPace): PlayerState {
  return { ...player, travelPace: pace };
}

export function bindNatalItem(
  player: PlayerState,
  itemId: string,
): { nextPlayer: PlayerState; notice: string } {
  const item = player.items.find((i) => i.id === itemId);
  if (!item || item.consumable) {
    return { nextPlayer: player, notice: '消耗品不可定为本命法宝。' };
  }
  if (player.natalItemId === itemId) {
    return { nextPlayer: player, notice: `「${item.name}」已是你的本命法宝。` };
  }
  const equipped = [...(player.equippedItemIds || [])];
  if (!equipped.includes(itemId)) {
    if (equipped.length >= MAX_EQUIPPED_SLOTS) {
      equipped[equipped.length - 1] = itemId;
    } else {
      equipped.push(itemId);
    }
  }
  const schoolInfo = getDaoPathById(inferItemSchool(item));
  const matchesPath = inferItemSchool(item) === player.daoPathId;
  return {
    nextPlayer: {
      ...player,
      equippedItemIds: equipped,
      natalItemId: itemId,
      natalGrowth: 0,
    },
    notice: `已将「${item.name}」（${schoolInfo.shortLabel}）定为本命法宝${
      matchesPath ? '，与本道共鸣生辉！' : '，随大境界突破自动温养成长。'
    }`,
  };
}

export function applyMajorBreakthroughNatalGrowth(
  player: PlayerState,
  prevRealmIndex: number,
  nextRealmIndex: number,
): { nextPlayer: PlayerState; growthNote?: string } {
  if (!player.natalItemId) return { nextPlayer: player };
  const prevMajor = getRealmByIndex(prevRealmIndex).major;
  const nextMajor = getRealmByIndex(nextRealmIndex).major;
  if (prevMajor === nextMajor) return { nextPlayer: player };
  const curGrowth = Math.max(0, Math.min(4, player.natalGrowth ?? 0));
  if (curGrowth >= 4) return { nextPlayer: player };
  const natalItem = player.items.find((i) => i.id === player.natalItemId);
  if (!natalItem) return { nextPlayer: player };
  const nextGrowth = curGrowth + 1;
  return {
    nextPlayer: { ...player, natalGrowth: nextGrowth },
    growthNote: `本命「${natalItem.name}」温养至第 ${nextGrowth} 重`,
  };
}

export function toggleEquipItem(
  player: PlayerState,
  itemId: string,
): { nextPlayer: PlayerState; notice?: string } {
  const item = player.items.find((i) => i.id === itemId);
  if (!item || item.consumable) {
    return { nextPlayer: player, notice: '消耗品丹药无需放入本命灵槽，渡劫时会自动或手动生效。' };
  }
  const equipped = [...(player.equippedItemIds || [])];
  const idx = equipped.indexOf(itemId);
  if (idx >= 0) {
    if (itemId === player.natalItemId) {
      return { nextPlayer: player, notice: '本命法宝常驻灵槽护体，若需卸下请先改绑其他本命法宝。' };
    }
    equipped.splice(idx, 1);
    return {
      nextPlayer: { ...player, equippedItemIds: equipped },
      notice: `已将「${item.name}」收入储物戒。`,
    };
  }
  if (equipped.length >= MAX_EQUIPPED_SLOTS) {
    return {
      nextPlayer: player,
      notice: `本命灵槽已满（最多御使 ${MAX_EQUIPPED_SLOTS} 件），请先卸下一件或前往灵炉淬炼。`,
    };
  }
  equipped.push(itemId);
  return {
    nextPlayer: { ...player, equippedItemIds: equipped },
    notice: `已将「${item.name}」祭入本命灵槽，灵韵与流派羁绊立时生效！`,
  };
}

export function getRefineCost(target: ArtifactItem): number {
  const level = target.refineLevel ?? 0;
  const rarityFactor = RARITY_ORDER[target.rarity] ?? 1;
  return 70 + rarityFactor * 45 + level * 85;
}

export function refineArtifact(
  player: PlayerState,
  targetId: string,
  fodderId: string,
): {
  nextPlayer: PlayerState;
  error?: string;
  updatedItem?: ArtifactItem;
} {
  if (targetId === fodderId) {
    return { nextPlayer: player, error: '主宝与灵材不可为同一件法宝。' };
  }
  const target = player.items.find((i) => i.id === targetId);
  const fodder = player.items.find((i) => i.id === fodderId);
  if (!target || !fodder || target.consumable || fodder.consumable) {
    return { nextPlayer: player, error: '仅非消耗品法宝/功法/奇物可入灵炉淬炼。' };
  }
  if (fodder.id === player.natalItemId) {
    return { nextPlayer: player, error: '本命法宝与道身相连，不可作为辅材融毁。' };
  }
  const curLevel = target.refineLevel ?? 0;
  if (curLevel >= 3) {
    return { nextPlayer: player, error: `「${target.name}」已淬炼至最高 +3 境，器灵圆融无瑕。` };
  }
  const cost = getRefineCost(target);
  if (player.spiritStones < cost) {
    return { nextPlayer: player, error: `催动灵炉淬炼需 ${cost} 灵石，当前家底尚缺。` };
  }

  const nextLevel = curLevel + 1;
  const curRarityIdx = RARITY_SEQUENCE.indexOf(target.rarity);
  const upgradedRarity =
    curRarityIdx >= 0 && curRarityIdx < RARITY_SEQUENCE.length - 1
      ? RARITY_SEQUENCE[curRarityIdx + 1]
      : target.rarity;

  const updatedTarget: ArtifactItem = {
    ...target,
    school: inferItemSchool(target),
    refineLevel: nextLevel,
    rarity: upgradedRarity,
  };

  const nextItems = player.items
    .filter((i) => i.id !== fodderId)
    .map((i) => (i.id === targetId ? updatedTarget : i));
  const nextEquipped = (player.equippedItemIds || []).filter((id) => id !== fodderId);
  if (!nextEquipped.includes(targetId) && nextEquipped.length < MAX_EQUIPPED_SLOTS) {
    nextEquipped.push(targetId);
  }

  const region = getRegionById(player.currentRegion);
  const promoted = upgradedRarity !== target.rarity;
  const headline = promoted
    ? `灵炉蜕变 ·「${target.name}」晋升${upgradedRarity}`
    : `灵炉淬炼 ·「${target.name}」+${nextLevel}`;
  const body = `你引地火融炼「${fodder.name}」精华注入「${target.name}」，器身霞光暴涨，所有加成显著跃升！${
    promoted ? `更在器灵共鸣下破格跃迁为「${upgradedRarity}」重宝！` : ''
  }`;

  const entry: ChronicleEntry = {
    id: `refine-${Date.now().toString(36)}`,
    age: player.age,
    regionName: region.name,
    title: headline,
    summary: body,
    tone: 'fortune',
  };

  return {
    nextPlayer: {
      ...player,
      spiritStones: player.spiritStones - cost,
      items: nextItems,
      equippedItemIds: nextEquipped,
      chronicle: [entry, ...player.chronicle].slice(0, 60),
    },
    updatedItem: updatedTarget,
  };
}

export function buildCaveEncounter(cave: CaveLegacy, player: PlayerState): ActiveEncounter {
  const trialStat: 'luck' | 'comprehension' | 'heart' =
    cave.trialStyle === '阵道推演'
      ? 'comprehension'
      : cave.trialStyle === '气运感应'
        ? 'luck'
        : 'heart';

  const difficulty = Math.max(16, 18 + cave.founderRealmIndex * 3);
  const relicWithSchool: ArtifactItem = {
    ...cave.relic,
    school: inferItemSchool(cave.relic),
  };

  return {
    id: `cave-${cave.id}`,
    title: `寻获前辈洞府 · ${cave.caveName}`,
    category: '洞府遗泽',
    regionId: cave.regionId,
    source: 'cave',
    caveData: cave,
    narrative: `拨开重重云雾，一座隐匿山腹的古修洞府豁然显现。石门之上刻着「${cave.caveName}」四字，乃「${cave.founderRealm}」前辈【${cave.founderName}】（${cave.fate}）所留。碑前残字隐约可见：“${cave.epitaph}”。阵眼之中封存着一件「${relicWithSchool.rarity}${relicWithSchool.kind} · ${relicWithSchool.name}」与 ${cave.spiritStonesLeft} 灵石，正等待有缘人通过「${cave.trialStyle}」考验。`,
    choices: [
      {
        id: 'cave-trial',
        label: `恭行弟子礼，正面接受「${cave.trialStyle}」传承考验`,
        hint: `核心检定（${trialStat === 'luck' ? '气运' : trialStat === 'comprehension' ? '悟性' : '心境'}）· 成功将完整继承前辈遗宝与全额修为灌顶`,
        check: { stat: trialStat, difficulty },
        successText: `石碑微震，一道温和神念拂过你的眉心：“后生可畏，吾道不孤。”禁制应声而开，「${relicWithSchool.name}」化作流光落入你掌心，满室灵韵尽数归你所有！`,
        successDelta: {
          qi: cave.qiEcho,
          spiritStones: cave.spiritStonesLeft,
          luck: 4,
          heart: 4,
          karma: 5,
          age: 2,
          addItem: relicWithSchool,
          addFlag: {
            id: `inherited-${cave.id}`,
            label: `承「${cave.founderName}」遗泽`,
            detail: `曾于${getRegionById(cave.regionId).name}通过${cave.caveName}考验，继承「${relicWithSchool.name}」。`,
          },
        },
        successTone: 'legacy',
        failText: `洞府考验颇为严苛，你虽未令石碑完全认可，前辈残留神念仍感念你的诚意，赐下部分灵石与一道感悟灵光助你稳固境界。`,
        failDelta: {
          qi: Math.round(cave.qiEcho * 0.55),
          spiritStones: Math.round(cave.spiritStonesLeft * 0.6),
          comprehension: 3,
          age: 2,
        },
        failTone: 'insight',
      },
      {
        id: 'cave-bow',
        label: '焚香祭拜，只取灵石感悟，将重宝留予更契合的有缘人',
        hint: '无需检定，稳获丰厚功德、心境与部分灵气回响',
        successText: `你向石碑三揖焚香，轻声祝祷前辈大道永恒。洞府仿佛生出感应，石壁渗出一缕温和清气洗练你的识海，功德无量。`,
        successDelta: {
          qi: Math.round(cave.qiEcho * 0.65),
          spiritStones: Math.round(cave.spiritStonesLeft * 0.45),
          heart: 7,
          karma: 12,
          luck: 3,
          age: 1,
        },
        successTone: 'legacy',
      },
      {
        id: 'cave-force',
        label: '以力破巧，直接轰碎洞府外层禁制强取宝物',
        hint: `高风险 · 需自身修为或气运过人（当前${getRealmByIndex(player.realmIndex).name}），折损功德但有机会强夺遗宝`,
        check: { stat: 'luck', difficulty: difficulty + 8 },
        successText: `轰然一声巨响，外层古阵碎裂！你在阵法反噬前一把摄走「${relicWithSchool.name}」与灵石，虽背负些许因果业力，实力却立竿见影地暴涨。`,
        successDelta: {
          qi: Math.round(cave.qiEcho * 0.4),
          spiritStones: cave.spiritStonesLeft,
          karma: -12,
          age: 1,
          addItem: relicWithSchool,
        },
        successTone: 'peril',
        failText: `古阵反噬之力远超预料！一道凌厉剑气逼退你的身形，你只来得及抓走一小撮灵石便狼狈退去。`,
        failDelta: {
          spiritStones: Math.round(cave.spiritStonesLeft * 0.25),
          heart: -5,
          karma: -6,
          age: 2,
        },
        failTone: 'peril',
      },
    ],
  };
}

export function isChoiceAvailable(
  choice: EncounterChoice,
  player: PlayerState,
  derived: DerivedStats,
): { ok: boolean; reason?: string } {
  const req = choice.requires;
  if (!req) return { ok: true };
  if (req.minStones !== undefined && player.spiritStones < req.minStones) {
    return { ok: false, reason: `需 ${req.minStones} 灵石` };
  }
  if (req.minLuck !== undefined && derived.luck < req.minLuck) {
    return { ok: false, reason: `需气运 ${req.minLuck}` };
  }
  if (req.minComprehension !== undefined && derived.comprehension < req.minComprehension) {
    return { ok: false, reason: `需悟性 ${req.minComprehension}` };
  }
  if (req.minHeart !== undefined && derived.heart < req.minHeart) {
    return { ok: false, reason: `需心境 ${req.minHeart}` };
  }
  if (req.minKarma !== undefined && player.karma < req.minKarma) {
    return { ok: false, reason: `需功德 ≥ ${req.minKarma}` };
  }
  if (req.maxKarma !== undefined && player.karma > req.maxKarma) {
    return { ok: false, reason: `需煞气更重` };
  }
  if (req.hasFlag && !player.karmaFlags[req.hasFlag]) {
    return { ok: false, reason: '未结此因果' };
  }
  if (req.hasItemId && !player.items.some((i) => i.id === req.hasItemId)) {
    return { ok: false, reason: '缺少对应宝物' };
  }
  if (req.spiritRootTag && player.spiritRoot.tag !== req.spiritRootTag) {
    return { ok: false, reason: '需特定灵根' };
  }
  if (req.destinyTag && player.destiny.tag !== req.destinyTag) {
    return { ok: false, reason: '需特定命格' };
  }
  if (req.daoPathId && player.daoPathId !== req.daoPathId) {
    return { ok: false, reason: `需修「${getDaoPathById(req.daoPathId).shortLabel}」` };
  }
  return { ok: true };
}

export function estimateChoiceChance(
  choice: EncounterChoice,
  derived: DerivedStats,
  pace: TravelPace = 'normal',
): number | null {
  if (!choice.check) return null;
  const statVal =
    choice.check.stat === 'luck'
      ? derived.luck
      : choice.check.stat === 'comprehension'
        ? derived.comprehension
        : derived.heart;
  const paceBonus = TRAVEL_PACES[pace]?.checkBonus ?? 0;
  const raw = 56 + (statVal - choice.check.difficulty) * 2.4 + paceBonus;
  return Math.round(Math.max(15, Math.min(97, raw)));
}

export interface ResolutionOutcome {
  nextPlayer: PlayerState;
  succeeded: boolean;
  resultText: string;
  deltaSummary: string[];
  tone: ChronicleEntry['tone'];
  claimedCaveId?: string;
  claimedCaveName?: string;
  triggeredCalamityFinale?: boolean;
}

function summarizeDelta(
  delta: EncounterChoice['successDelta'],
  actualQi: number,
  actualYears: number,
  autoEquipped: boolean,
): string[] {
  const parts: string[] = [];
  if (actualQi !== 0) parts.push(`修为 ${actualQi > 0 ? '+' : ''}${actualQi}`);
  if (delta.spiritStones) {
    parts.push(`灵石 ${delta.spiritStones > 0 ? '+' : ''}${delta.spiritStones}`);
  }
  if (delta.luck) parts.push(`气运 ${delta.luck > 0 ? '+' : ''}${delta.luck}`);
  if (delta.comprehension) {
    parts.push(`悟性 ${delta.comprehension > 0 ? '+' : ''}${delta.comprehension}`);
  }
  if (delta.heart) parts.push(`心境 ${delta.heart > 0 ? '+' : ''}${delta.heart}`);
  if (delta.karma) parts.push(`功德 ${delta.karma > 0 ? '+' : ''}${delta.karma}`);
  if (delta.maxAge) parts.push(`寿元上限 +${delta.maxAge}年`);
  if (delta.calamityYearsDelta) {
    parts.push(
      delta.calamityYearsDelta > 0
        ? `大劫延缓 +${delta.calamityYearsDelta}年`
        : `大劫迫近 ${delta.calamityYearsDelta}年`,
    );
  }
  if (actualYears > 0) parts.push(`耗时 ${actualYears} 年`);
  if (delta.addItem) {
    parts.push(
      `获宝「${delta.addItem.name}」${autoEquipped ? '（已自动御使）' : delta.addItem.consumable ? '' : '（已存储物戒）'}`,
    );
  }
  if (delta.addFlag) parts.push(`结因果「${delta.addFlag.label}」`);
  return parts;
}

export function resolveEncounterChoice(
  player: PlayerState,
  encounter: ActiveEncounter,
  choice: EncounterChoice,
): ResolutionOutcome {
  const derived = computeDerivedStats(player);
  const chance = estimateChoiceChance(choice, derived, player.travelPace);
  const succeeded = chance === null ? true : Math.random() * 100 < chance;

  const delta = succeeded || !choice.failDelta ? choice.successDelta : choice.failDelta;
  const resultText =
    succeeded || !choice.failText ? choice.successText : choice.failText;
  const tone =
    succeeded || !choice.failTone
      ? choice.successTone ?? 'fortune'
      : choice.failTone;

  const qiGain =
    delta.qi && delta.qi > 0
      ? Math.round(delta.qi * (1 + derived.qiRateBonus / 100))
      : delta.qi ?? 0;

  let nextItems = [...player.items];
  let nextEquipped = [...(player.equippedItemIds || [])];
  let nextNatalId = player.natalItemId;
  let autoEquipped = false;

  if (delta.consumeItemId) {
    nextItems = nextItems.filter((i) => i.id !== delta.consumeItemId);
    nextEquipped = nextEquipped.filter((id) => id !== delta.consumeItemId);
    if (nextNatalId === delta.consumeItemId) nextNatalId = undefined;
  }

  if (delta.addItem) {
    const exists = nextItems.some((i) => i.name === delta.addItem?.name && !delta.addItem?.consumable);
    if (!exists) {
      const added: ArtifactItem = {
        ...delta.addItem,
        school: inferItemSchool(delta.addItem),
        refineLevel: delta.addItem.refineLevel ?? 0,
      };
      nextItems.push(added);
      if (!added.consumable && nextEquipped.length < MAX_EQUIPPED_SLOTS) {
        nextEquipped.push(added.id);
        autoEquipped = true;
      }
    }
  }

  const actualYears = getAdjustedTimeCost(delta.age ?? 1, player.travelPace);
  const nextFlags = { ...player.karmaFlags };
  if (delta.addFlag) {
    nextFlags[delta.addFlag.id] = {
      id: delta.addFlag.id,
      label: delta.addFlag.label,
      detail: delta.addFlag.detail,
      ageAcquired: player.age + actualYears,
    };
  }
  if (delta.removeFlag) {
    delete nextFlags[delta.removeFlag];
  }

  const nextMaxAge = Math.max(player.age + actualYears, player.maxAge + (delta.maxAge ?? 0));
  const region = getRegionById(encounter.regionId);

  const entry: ChronicleEntry = {
    id: `log-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    age: player.age + actualYears,
    regionName: region.name,
    title: encounter.title,
    summary: resultText,
    tone,
  };

  const nextRecent =
    encounter.source === 'builtin'
      ? [encounter.id, ...(player.recentEventIds || []).filter((id) => id !== encounter.id)].slice(0, 8)
      : player.recentEventIds || [];

  const updatedBase: PlayerState = {
    ...player,
    qi: Math.max(0, player.qi + qiGain),
    maxAge: nextMaxAge,
    luck: Math.max(5, player.luck + (delta.luck ?? 0)),
    comprehension: Math.max(5, player.comprehension + (delta.comprehension ?? 0)),
    heart: Math.max(5, player.heart + (delta.heart ?? 0)),
    karma: player.karma + (delta.karma ?? 0),
    spiritStones: Math.max(0, player.spiritStones + (delta.spiritStones ?? 0)),
    items: nextItems,
    equippedItemIds: nextEquipped,
    natalItemId: nextNatalId,
    karmaFlags: nextFlags,
    seenEventIds:
      encounter.source === 'builtin'
        ? Array.from(new Set([...player.seenEventIds, encounter.id]))
        : player.seenEventIds,
    recentEventIds: nextRecent,
    visitedCaveIds:
      encounter.caveData
        ? Array.from(new Set([...player.visitedCaveIds, encounter.caveData.id]))
        : player.visitedCaveIds,
    chronicle: [entry, ...player.chronicle].slice(0, 60),
    turnCount: player.turnCount + 1,
    opportunitiesMet: player.opportunitiesMet + 1,
  };

  const timeRes = advanceWorldTime(updatedBase, actualYears, {
    calamityYearsDelta: delta.calamityYearsDelta,
  });

  return {
    nextPlayer: timeRes.nextPlayer,
    succeeded,
    resultText,
    deltaSummary: summarizeDelta(delta, qiGain, actualYears, autoEquipped),
    tone,
    claimedCaveId: encounter.caveData?.id,
    claimedCaveName: encounter.caveData?.caveName,
    triggeredCalamityFinale: timeRes.triggeredCalamityFinale,
  };
}

/** 跨区游历：显式消耗时间（受行道节奏影响） */
export function travelToRegion(
  player: PlayerState,
  targetRegionId: RealmRegionId,
): {
  nextPlayer: PlayerState;
  yearsSpent: number;
  triggeredCalamityFinale: boolean;
} {
  if (player.currentRegion === targetRegionId) {
    return { nextPlayer: player, yearsSpent: 0, triggeredCalamityFinale: false };
  }
  const yearsSpent = getAdjustedTimeCost(2, player.travelPace);
  const targetRegion = getRegionById(targetRegionId);
  const entry: ChronicleEntry = {
    id: `travel-${Date.now().toString(36)}`,
    age: player.age + yearsSpent,
    regionName: targetRegion.name,
    title: `御风远行 · 抵${targetRegion.name}`,
    summary: `历时 ${yearsSpent} 载御风跋涉，你抵达「${targetRegion.name}」。${targetRegion.atmosphere}`,
    tone: 'neutral',
  };
  const moved: PlayerState = {
    ...player,
    currentRegion: targetRegionId,
    chronicle: [entry, ...player.chronicle].slice(0, 60),
  };
  const timeRes = advanceWorldTime(moved, yearsSpent);
  return {
    nextPlayer: timeRes.nextPlayer,
    yearsSpent,
    triggeredCalamityFinale: timeRes.triggeredCalamityFinale,
  };
}

export function meditateForYears(
  player: PlayerState,
  duration: MeditationDuration = 1,
): {
  nextPlayer: PlayerState;
  headline: string;
  body: string;
  deltaSummary: string[];
  tone: ChronicleEntry['tone'];
  triggeredCalamityFinale?: boolean;
} {
  const opt = MEDITATION_OPTIONS.find((m) => m.years === duration) ?? MEDITATION_OPTIONS[0];
  const derived = computeDerivedStats(player);
  const realm = getRealmByIndex(player.realmIndex);
  const eraMult = derived.effectiveEraQiMult;

  const epiphanyChance = Math.min(55, 10 + derived.comprehension * 0.35 + opt.epiphanyBonus);
  const isEpiphany = Math.random() * 100 < epiphanyChance;

  const perYearBase = Math.max(28, Math.round(realm.qiRequired * (isEpiphany ? 0.3 : 0.19)));
  let qiGain = Math.round(perYearBase * opt.efficiencyMult * (1 + derived.qiRateBonus / 100) * eraMult);
  let heartGain = duration === 15 ? (isEpiphany ? 11 : 7) : duration === 5 ? (isEpiphany ? 7 : 5) : isEpiphany ? 5 : 3;
  const compGain = isEpiphany ? (duration === 15 ? 6 : duration === 5 ? 4 : 3) : duration === 15 ? 2 : 0;

  // 丹阵大共鸣闭关延寿
  const hasAlchemyTier3 = derived.synergies.some((s) => s.school === 'alchemy' && s.tier === 3);
  const bonusMaxAge = hasAlchemyTier3 ? (duration === 15 ? 6 : duration === 5 ? 2 : 0) : 0;

  // 深闭 15 年若跨越大劫时代阈值，触发惊醒与心魔/劫气检定
  const prevStageId = player.calamity.stageId;
  const willCrossStage =
    duration === 15 &&
    player.calamity.enabled &&
    player.calamity.remainingYears > 15 &&
    CALAMITY_STAGES[prevStageId]?.id !==
      CALAMITY_STAGES[
        (() => {
          const nextRem = Math.max(0, player.calamity.remainingYears - 15);
          const ratio = nextRem / Math.max(1, player.calamity.totalYears);
          if (ratio > 0.66) return 'prosperous';
          if (ratio > 0.34) return 'omen';
          if (ratio > 0.1) return 'decline';
          return 'apocalypse';
        })()
      ]?.id;

  let interruptionNote = '';
  let tone: ChronicleEntry['tone'] = isEpiphany ? 'fortune' : 'insight';

  if (willCrossStage) {
    const immune =
      player.daoPathId === 'buddha' ||
      derived.synergies.some((s) => s.school === 'demon' && s.tier === 3) ||
      derived.heart >= 46;
    if (immune) {
      interruptionNote =
        ' 深闭途中天象骤变，劫气席卷静室，幸而你道心稳固如铁，顺势借劫气磨砺元神，反添一分精进！';
      heartGain += 3;
    } else {
      qiGain = Math.round(qiGain * 0.72);
      heartGain = -4;
      tone = 'peril';
      interruptionNote =
        ' 深闭途中突逢纪元天象巨变，你被滚滚劫气惊醒，真元震荡折损约三成修为与些许心境！';
    }
  }

  const region = getRegionById(player.currentRegion);
  const headline =
    duration === 15
      ? isEpiphany
        ? '深闭十五载 · 大道顿悟'
        : '深闭十五载 · 岁月如梭'
      : duration === 5
        ? isEpiphany
          ? '中闭五载 · 灵台生花'
          : '中闭五载 · 气海大盈'
        : isEpiphany
          ? '静室顿悟 · 灵台生花'
          : '闭关吐纳 · 气海微盈';

  const eraNote =
    player.calamity.enabled && eraMult !== 1
      ? `（${CALAMITY_STAGES[player.calamity.stageId].name}灵气倍率 ×${eraMult.toFixed(2)}）`
      : '';

  const body =
    (isEpiphany
      ? `历时 ${duration} 年闭关运转周天，你对「${realm.name}」的玄机豁然贯通，灵气如鲸吞般涌入丹田！${eraNote}`
      : `你于静室潜心吐纳 ${duration} 载，引四方灵气入体，杂念渐消，修为稳步长进。${eraNote}`) +
    interruptionNote;

  const entry: ChronicleEntry = {
    id: `med-${Date.now().toString(36)}`,
    age: player.age + duration,
    regionName: region.name,
    title: headline,
    summary: body,
    tone,
  };

  const preTimePlayer: PlayerState = {
    ...player,
    qi: player.qi + qiGain,
    maxAge: player.maxAge + bonusMaxAge,
    heart: Math.max(5, player.heart + heartGain),
    comprehension: player.comprehension + compGain,
    chronicle: [entry, ...player.chronicle].slice(0, 60),
    turnCount: player.turnCount + 1,
  };

  const timeRes = advanceWorldTime(preTimePlayer, duration);

  const deltaSummary = [
    `修为 +${qiGain}`,
    `心境 ${heartGain >= 0 ? '+' : ''}${heartGain}`,
    `耗时 ${duration} 年`,
  ];
  if (compGain > 0) deltaSummary.push(`悟性 +${compGain}`);
  if (bonusMaxAge > 0) deltaSummary.push(`丹阵延寿 +${bonusMaxAge}年`);

  return {
    nextPlayer: timeRes.nextPlayer,
    headline,
    body,
    deltaSummary,
    tone,
    triggeredCalamityFinale: timeRes.triggeredCalamityFinale,
  };
}

export function meditateOnce(player: PlayerState) {
  return meditateForYears(player, 1);
}

export function getBreakthroughInfo(player: PlayerState): {
  canBreak: boolean;
  isFinalAscension: boolean;
  requiresTribulation: boolean;
  chance: number;
  consumablePill?: ArtifactItem;
  currentRealm: ReturnType<typeof getRealmByIndex>;
  nextRealm?: ReturnType<typeof getRealmByIndex>;
} {
  const currentRealm = getRealmByIndex(player.realmIndex);
  const isFinalAscension = player.realmIndex >= REALM_STAGES.length - 1;
  const nextRealm = isFinalAscension ? undefined : getRealmByIndex(player.realmIndex + 1);
  const derived = computeDerivedStats(player);

  const consumablePill = player.items.find((i) => i.consumable && (i.bonuses?.tribulation ?? 0) > 0);
  const pillBonus = consumablePill?.bonuses?.tribulation ?? 0;

  const statBonus =
    Math.round((derived.heart - 18) * 0.45) +
    Math.round((derived.luck - 18) * 0.3) +
    derived.tribulationBonus +
    pillBonus;

  const chance = Math.round(Math.max(25, Math.min(98, currentRealm.baseBreakChance + statBonus)));

  return {
    canBreak: player.status === 'alive' && player.qi >= currentRealm.qiRequired,
    isFinalAscension,
    requiresTribulation: currentRealm.isTribulation || isFinalAscension,
    chance,
    consumablePill,
    currentRealm,
    nextRealm,
  };
}

/** 仅用于小境界平滑破境；大境界渡劫请调用 tribulation.ts 三重雷劫引擎 */
export function attemptSmallBreakthrough(player: PlayerState): {
  nextPlayer: PlayerState;
  succeeded: boolean;
  headline: string;
  body: string;
  deltaSummary: string[];
  tone: ChronicleEntry['tone'];
  triggeredCalamityFinale?: boolean;
} {
  const info = getBreakthroughInfo(player);
  const rolled = Math.random() * 100;
  const succeeded = rolled < info.chance;
  const region = getRegionById(player.currentRegion);

  if (succeeded && info.nextRealm) {
    const carryQi = Math.round((player.qi - info.currentRealm.qiRequired) * 0.45);
    const headline = `破境功成 · 晋升${info.nextRealm.name}`;
    const body = `丹田轰鸣如惊蛰春雷，瓶颈应声而破！你正式踏入「${info.nextRealm.name}」，${info.nextRealm.flavor}`;
    const entry: ChronicleEntry = {
      id: `brk-${Date.now().toString(36)}`,
      age: player.age + 1,
      regionName: region.name,
      title: headline,
      summary: body,
      tone: 'tribulation',
    };
    const broken: PlayerState = {
      ...player,
      realmIndex: info.nextRealm.index,
      qi: Math.max(0, carryQi),
      maxAge: player.maxAge + info.nextRealm.lifespanGain,
      heart: player.heart + 5,
      luck: player.luck + 2,
      chronicle: [entry, ...player.chronicle].slice(0, 60),
    };
    const { nextPlayer: withNatal, growthNote } = applyMajorBreakthroughNatalGrowth(
      broken,
      player.realmIndex,
      info.nextRealm.index,
    );
    const timeRes = advanceWorldTime(withNatal, 1);

    return {
      nextPlayer: timeRes.nextPlayer,
      succeeded: true,
      headline,
      body: growthNote ? `${body} ${growthNote}！` : body,
      deltaSummary: [
        `晋升「${info.nextRealm.name}」`,
        `寿元上限 +${info.nextRealm.lifespanGain}年`,
        '心境 +5',
        ...(growthNote ? [growthNote] : []),
      ],
      tone: 'tribulation',
      triggeredCalamityFinale: timeRes.triggeredCalamityFinale,
    };
  }

  const retainedQi = Math.round(info.currentRealm.qiRequired * 0.7);
  const headline = '破境未果 · 蓄势再冲';
  const body = '冲关最后一步灵气略显虚浮，未能一举破境。好在护住根本，经此一遭反而摸清了瓶颈脉络，悟性略有增长。';
  const entry: ChronicleEntry = {
    id: `bfail-${Date.now().toString(36)}`,
    age: player.age + 2,
    regionName: region.name,
    title: headline,
    summary: body,
    tone: 'peril',
  };
  const failedState: PlayerState = {
    ...player,
    qi: retainedQi,
    comprehension: player.comprehension + 4,
    heart: Math.max(8, player.heart - 2),
    chronicle: [entry, ...player.chronicle].slice(0, 60),
  };
  const timeRes = advanceWorldTime(failedState, 2);

  return {
    nextPlayer: timeRes.nextPlayer,
    succeeded: false,
    headline,
    body,
    deltaSummary: [`修为回落至 ${retainedQi}`, '悟性 +4', '心境 -2', '耗时 2 年'],
    tone: 'peril',
    triggeredCalamityFinale: timeRes.triggeredCalamityFinale,
  };
}

function inferDaoPathFromLegacySave(raw: Partial<PlayerState>): DaoPathId {
  if (raw.daoPathId) return raw.daoPathId;
  const tag = raw.spiritRoot?.tag;
  if (tag === 'sword') return 'sword';
  if (tag === 'thunder') return 'spell';
  if (tag === 'wood') return 'alchemy';
  if (tag === 'chaos') return 'demon';
  if (tag === 'water') return 'buddha';
  return 'sword';
}

/** 将 v1/v2 旧存档无缝迁移至新版数据结构（补全纪元末劫、七大道统与流派标签） */
export function migratePlayerState(raw: Partial<PlayerState>): PlayerState | null {
  if (!raw || typeof raw.name !== 'string' || typeof raw.realmIndex !== 'number') {
    return null;
  }
  const items = Array.isArray(raw.items)
    ? raw.items.map((it) => ({
        ...it,
        school: inferItemSchool(it),
        refineLevel: it.refineLevel ?? 0,
      }))
    : [];

  const equippedItemIds = Array.isArray(raw.equippedItemIds)
    ? raw.equippedItemIds
        .filter((id) => items.some((it) => it.id === id && !it.consumable))
        .slice(0, MAX_EQUIPPED_SLOTS)
    : items
        .filter((it) => !it.consumable)
        .slice(0, MAX_EQUIPPED_SLOTS)
        .map((it) => it.id);

  const daoPathId = inferDaoPathFromLegacySave(raw);
  const calamity = raw.calamity
    ? raw.calamity
    : createCalamityState('standard_360');
  const natalItemId =
    raw.natalItemId && items.some((it) => it.id === raw.natalItemId && !it.consumable)
      ? raw.natalItemId
      : equippedItemIds[0];

  return {
    ...(raw as PlayerState),
    daoPathId,
    calamity,
    travelPace: raw.travelPace ?? 'normal',
    items,
    equippedItemIds,
    natalItemId,
    natalGrowth: raw.natalGrowth ?? 0,
    recentEventIds: Array.isArray(raw.recentEventIds) ? raw.recentEventIds : [],
    seenEventIds: Array.isArray(raw.seenEventIds) ? raw.seenEventIds : [],
    visitedCaveIds: Array.isArray(raw.visitedCaveIds) ? raw.visitedCaveIds : [],
    activeTribulation: raw.activeTribulation ?? null,
    activeDelve: raw.activeDelve ?? null,
  };
}

export function loadSavedPlayer(): PlayerState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return migratePlayerState(JSON.parse(raw) as Partial<PlayerState>);
  } catch {
    return null;
  }
}

export function savePlayer(player: PlayerState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(player));
  } catch {
    // 忽略配额错误
  }
}

export function clearSavedPlayer(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SAVE_KEY);
}

export function loadUserGeminiKey(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
}

export function saveUserGeminiKey(key: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = key.trim();
  if (trimmed) {
    localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
  } else {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
  }
}
