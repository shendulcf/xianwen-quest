import type {
  ActiveEncounter,
  ArtifactItem,
  CaveLegacy,
  ChronicleEntry,
  DestinyTrait,
  EncounterChoice,
  PlayerState,
  SpiritRoot,
} from '../../shared/types.js';
import {
  MAX_EQUIPPED_SLOTS,
  ORIGINS,
  RARITY_ORDER,
  RARITY_SEQUENCE,
  REALM_STAGES,
  getRealmByIndex,
  getRegionById,
} from '../../shared/world.js';

const SAVE_KEY = 'jiyuan_xiuxian_save_v1';
const GEMINI_KEY_STORAGE = 'jiyuan_xiuxian_gemini_key';

export interface DerivedStats {
  luck: number;
  comprehension: number;
  heart: number;
  qiRateBonus: number;
  tribulationBonus: number;
}

export function getEffectiveItemBonuses(item: ArtifactItem): NonNullable<ArtifactItem['bonuses']> {
  const mult = 1 + (item.refineLevel ?? 0) * 0.25;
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
  let luck = player.luck + player.spiritRoot.luckBonus;
  let comprehension = player.comprehension + player.spiritRoot.comprehensionBonus;
  let heart = player.heart;
  let qiRateBonus = player.spiritRoot.qiBonus;
  let tribulationBonus = 0;

  const equippedSet = new Set((player.equippedItemIds || []).slice(0, MAX_EQUIPPED_SLOTS));

  for (const item of player.items) {
    if (item.consumable) continue;
    if (!equippedSet.has(item.id)) continue;
    const eff = getEffectiveItemBonuses(item);
    luck += eff.luck ?? 0;
    comprehension += eff.comprehension ?? 0;
    heart += eff.heart ?? 0;
    qiRateBonus += eff.qiRate ?? 0;
    tribulationBonus += eff.tribulation ?? 0;
  }

  if (player.karmaFlags['fox-repaid']) tribulationBonus += 6;
  if (player.karmaFlags['chess-reunion']) tribulationBonus += 8;
  if (player.karmaFlags['granny-repaid']) heart += 5;
  if (player.karma >= 25) luck += 5;

  return { luck, comprehension, heart, qiRateBonus, tribulationBonus };
}

export function createNewPlayer(params: {
  name: string;
  originId: string;
  spiritRoot: SpiritRoot;
  destiny: DestinyTrait;
  boonIds?: Array<'luck' | 'comprehension' | 'lifespan' | 'stones'>;
}): PlayerState {
  const origin = ORIGINS.find((o) => o.id === params.originId) ?? ORIGINS[0];
  const m = params.destiny.modifiers;
  const boons = new Set(params.boonIds ?? []);
  const starterItem: ArtifactItem = { ...origin.starterItem, refineLevel: 0 };

  const boonNote =
    boons.size > 0
      ? `宿世轮回道果加持（${boons.size} 项），`
      : '';

  return {
    id: `dao-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: params.name.trim() || '青崖道人',
    origin: origin.name,
    spiritRoot: params.spiritRoot,
    destiny: params.destiny,
    realmIndex: 0,
    qi: 18,
    age: 16,
    maxAge: 88 + (m.lifespan ?? 0) + (boons.has('lifespan') ? 25 : 0),
    luck: 18 + (m.luck ?? 0) + (boons.has('luck') ? 8 : 0),
    comprehension: 18 + (m.comprehension ?? 0) + (boons.has('comprehension') ? 8 : 0),
    heart: 20 + (m.heart ?? 0),
    karma: m.karma ?? 0,
    spiritStones: 60 + (m.spiritStones ?? 0) + (boons.has('stones') ? 120 : 0),
    currentRegion: 'qingyun',
    items: [starterItem],
    equippedItemIds: [starterItem.id],
    karmaFlags: {},
    seenEventIds: [],
    recentEventIds: [],
    visitedCaveIds: [],
    chronicle: [
      {
        id: 'init-entry',
        age: 16,
        regionName: '青云山麓',
        title: '初入仙途',
        summary: `${boonNote}你以「${origin.name}」之身觉醒${params.spiritRoot.name}，身负「${params.destiny.name}」命格，自青云山麓踏上漫漫问仙路。`,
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

export function toggleEquipItem(
  player: PlayerState,
  itemId: string,
): { nextPlayer: PlayerState; notice?: string } {
  const item = player.items.find((i) => i.id === itemId);
  if (!item || item.consumable) {
    return { nextPlayer: player, notice: '消耗品丹药无需放入本命灵槽，渡劫时会自动或手动生效。' };
  }

  const current = [...(player.equippedItemIds || [])];
  if (current.includes(itemId)) {
    return {
      nextPlayer: {
        ...player,
        equippedItemIds: current.filter((id) => id !== itemId),
      },
      notice: `已将「${item.name}」收回储物戒。`,
    };
  }

  if (current.length >= MAX_EQUIPPED_SLOTS) {
    return {
      nextPlayer: player,
      notice: `本命灵槽已满（最多同时御使 ${MAX_EQUIPPED_SLOTS} 件），请先卸下一件再换装。`,
    };
  }

  return {
    nextPlayer: {
      ...player,
      equippedItemIds: [...current, itemId],
    },
    notice: `已将「${item.name}」纳入本命灵槽御使。`,
  };
}

export function getRefineCost(target: ArtifactItem): number {
  const rarityRank = RARITY_ORDER[target.rarity] ?? 1;
  const level = target.refineLevel ?? 0;
  return 60 + rarityRank * 40 + level * 55;
}

export function refineArtifact(
  player: PlayerState,
  targetId: string,
  sacrificeId: string,
): { nextPlayer: PlayerState; updatedItem?: ArtifactItem; error?: string } {
  if (targetId === sacrificeId) {
    return { nextPlayer: player, error: '主宝与祭品不可为同一件法宝。' };
  }
  const target = player.items.find((i) => i.id === targetId && !i.consumable);
  const sacrifice = player.items.find((i) => i.id === sacrificeId && !i.consumable);
  if (!target || !sacrifice) {
    return { nextPlayer: player, error: '请选择两件可融炼的非消耗法宝或奇物。' };
  }
  const currentLevel = target.refineLevel ?? 0;
  if (currentLevel >= 3) {
    return { nextPlayer: player, error: '此宝已淬炼至极境（三重），无法继续融炼。' };
  }
  const cost = getRefineCost(target);
  if (player.spiritStones < cost) {
    return { nextPlayer: player, error: `灵炉淬宝需 ${cost} 灵石，当前灵石不足。` };
  }

  const rarityIdx = RARITY_SEQUENCE.indexOf(target.rarity);
  const nextRarity =
    rarityIdx >= 0 && rarityIdx < RARITY_SEQUENCE.length - 1
      ? RARITY_SEQUENCE[rarityIdx + 1]
      : target.rarity;

  const updatedItem: ArtifactItem = {
    ...target,
    rarity: nextRarity,
    refineLevel: currentLevel + 1,
    description: `${target.description.replace(/（已融炼.*?）/g, '')}（已融炼 ${currentLevel + 1} 重）`,
  };

  const nextItems = player.items
    .filter((i) => i.id !== sacrificeId)
    .map((i) => (i.id === targetId ? updatedItem : i));

  const nextEquipped = (player.equippedItemIds || []).filter((id) => id !== sacrificeId);
  const region = getRegionById(player.currentRegion);
  const entry: ChronicleEntry = {
    id: `ref-${Date.now().toString(36)}`,
    age: player.age,
    regionName: region.name,
    title: `灵炉淬宝 · ${updatedItem.name}升阶`,
    summary: `你以「${sacrifice.name}」为材、耗费 ${cost} 灵石催动灵炉，将「${updatedItem.name}」淬炼至第 ${updatedItem.refineLevel} 重（${updatedItem.rarity}）！`,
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
    updatedItem,
  };
}

export function buildCaveEncounter(cave: CaveLegacy, player: PlayerState): ActiveEncounter {
  const trialStat: 'heart' | 'comprehension' | 'luck' =
    cave.trialStyle === '心境问心'
      ? 'heart'
      : cave.trialStyle === '阵道推演' || cave.trialStyle === '剑意试锋'
        ? 'comprehension'
        : 'luck';

  const difficulty = Math.max(18, 22 + Math.min(cave.founderRealmIndex, player.realmIndex + 2) * 3);
  const alreadyHasRelic = player.items.some((i) => i.name === cave.relic.name);

  return {
    id: `cave-enc-${cave.id}`,
    title: `前人洞府·${cave.caveName}`,
    category: '洞府遗泽',
    regionId: cave.regionId,
    source: 'cave',
    caveData: cave,
    narrative: `灵识微动间，你穿过一层近乎消散的隐匿禁制，步入一座古朴石室。石壁上留着「${cave.founderName}」（${cave.founderRealm} · ${cave.fate}）生前手书的遗言：\n「${cave.epitaph}」\n案头青光流转，静置着前辈遗留的${cave.relic.rarity}${cave.relic.kind}「${cave.relic.name}」，四周还设有「${cave.trialStyle}」考验。`,
    choices: [
      {
        id: 'accept-trial',
        label: `恭敬行礼，接受「${cave.trialStyle}」继承衣钵`,
        hint: `通过考验即可完整承袭「${cave.relic.name}」与前辈灵气余韵`,
        check: { stat: trialStat, difficulty },
        successText: alreadyHasRelic
          ? `你圆满通过「${cave.trialStyle}」！案头宝物与你已有同名奇物产生共鸣，化作磅礴修为与灵石尽数融入己身，你亦在洞府石碑上刻下了自己的道号。`
          : `禁制缓缓开启，前辈虚影含笑颔首！你郑重接过「${cave.relic.name}」与 ${cave.spiritStonesLeft} 灵石，并吸纳了洞府中残留的道韵，于石碑刻名致敬。`,
        successDelta: {
          qi: cave.qiEcho + (alreadyHasRelic ? 120 : 0),
          spiritStones: cave.spiritStonesLeft,
          comprehension: 4,
          karma: 6,
          age: 2,
          ...(alreadyHasRelic ? {} : { addItem: { ...cave.relic } }),
        },
        successTone: 'legacy',
        failText: `「${cave.trialStyle}」威压比预想更盛，你未能触及核心宝物，但前辈残阵并未伤人，反而降下一缕温和灵气嘉勉你的诚意。`,
        failDelta: {
          qi: Math.round(cave.qiEcho * 0.55),
          spiritStones: Math.round(cave.spiritStonesLeft * 0.4),
          comprehension: 2,
          age: 2,
        },
        failTone: 'insight',
      },
      {
        id: 'bow-and-study',
        label: '只祭拜前辈并参悟壁上字迹，不取重宝',
        hint: '零风险收获修为、心境与丰厚功德，同样留名洞府碑',
        successText: `你向${cave.founderName}衣冠冢深深三拜，静坐细读壁上感悟。临行时道心澄明，获益良多。`,
        successDelta: {
          qi: Math.round(cave.qiEcho * 0.8),
          heart: 8,
          karma: 10,
          comprehension: 3,
          age: 1,
        },
        successTone: 'legacy',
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
  return { ok: true };
}

export function estimateChoiceChance(
  choice: EncounterChoice,
  derived: DerivedStats,
): number | null {
  if (!choice.check) return null;
  const statVal =
    choice.check.stat === 'luck'
      ? derived.luck
      : choice.check.stat === 'comprehension'
        ? derived.comprehension
        : derived.heart;
  const raw = 56 + (statVal - choice.check.difficulty) * 2.4;
  return Math.round(Math.max(18, Math.min(96, raw)));
}

export interface ResolutionOutcome {
  nextPlayer: PlayerState;
  succeeded: boolean;
  resultText: string;
  deltaSummary: string[];
  tone: ChronicleEntry['tone'];
  claimedCaveId?: string;
  claimedCaveName?: string;
}

function summarizeDelta(
  delta: EncounterChoice['successDelta'],
  actualQi: number,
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
  const chance = estimateChoiceChance(choice, derived);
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
  let autoEquipped = false;

  if (delta.consumeItemId) {
    nextItems = nextItems.filter((i) => i.id !== delta.consumeItemId);
    nextEquipped = nextEquipped.filter((id) => id !== delta.consumeItemId);
  }

  if (delta.addItem) {
    const exists = nextItems.some((i) => i.name === delta.addItem?.name && !delta.addItem?.consumable);
    if (!exists) {
      const added: ArtifactItem = { ...delta.addItem, refineLevel: delta.addItem.refineLevel ?? 0 };
      nextItems.push(added);
      if (!added.consumable && nextEquipped.length < MAX_EQUIPPED_SLOTS) {
        nextEquipped.push(added.id);
        autoEquipped = true;
      }
    }
  }

  const nextFlags = { ...player.karmaFlags };
  if (delta.addFlag) {
    nextFlags[delta.addFlag.id] = {
      id: delta.addFlag.id,
      label: delta.addFlag.label,
      detail: delta.addFlag.detail,
      ageAcquired: player.age + (delta.age ?? 1),
    };
  }
  if (delta.removeFlag) {
    delete nextFlags[delta.removeFlag];
  }

  const nextAge = player.age + (delta.age ?? 1);
  const nextMaxAge = Math.max(nextAge, player.maxAge + (delta.maxAge ?? 0));
  const region = getRegionById(encounter.regionId);

  const entry: ChronicleEntry = {
    id: `log-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    age: nextAge,
    regionName: region.name,
    title: encounter.title,
    summary: resultText,
    tone,
  };

  const nextRecent =
    encounter.source === 'builtin'
      ? [encounter.id, ...(player.recentEventIds || []).filter((id) => id !== encounter.id)].slice(0, 8)
      : player.recentEventIds || [];

  let nextPlayer: PlayerState = {
    ...player,
    qi: Math.max(0, player.qi + qiGain),
    age: nextAge,
    maxAge: nextMaxAge,
    luck: Math.max(5, player.luck + (delta.luck ?? 0)),
    comprehension: Math.max(5, player.comprehension + (delta.comprehension ?? 0)),
    heart: Math.max(5, player.heart + (delta.heart ?? 0)),
    karma: player.karma + (delta.karma ?? 0),
    spiritStones: Math.max(0, player.spiritStones + (delta.spiritStones ?? 0)),
    items: nextItems,
    equippedItemIds: nextEquipped,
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

  if (nextPlayer.age >= nextPlayer.maxAge && nextPlayer.status === 'alive') {
    const realm = getRealmByIndex(nextPlayer.realmIndex);
    nextPlayer = {
      ...nextPlayer,
      status: 'fallen',
      endingTitle: '寿尽坐化 · 仙途留芳',
      endingSummary: `年届 ${nextPlayer.age} 岁，你止步于「${realm.name}」。一生历机缘 ${nextPlayer.opportunitiesMet} 桩，正可将平生至宝封入洞府，留待后世有缘人！`,
    };
  }

  return {
    nextPlayer,
    succeeded,
    resultText,
    deltaSummary: summarizeDelta(delta, qiGain, autoEquipped),
    tone,
    claimedCaveId: encounter.caveData?.id,
    claimedCaveName: encounter.caveData?.caveName,
  };
}

export function meditateOnce(player: PlayerState): {
  nextPlayer: PlayerState;
  headline: string;
  body: string;
  deltaSummary: string[];
  tone: ChronicleEntry['tone'];
} {
  const derived = computeDerivedStats(player);
  const realm = getRealmByIndex(player.realmIndex);
  const epiphanyChance = Math.min(35, 10 + derived.comprehension * 0.35);
  const isEpiphany = Math.random() * 100 < epiphanyChance;

  const baseQi = Math.max(30, Math.round(realm.qiRequired * (isEpiphany ? 0.34 : 0.19)));
  const qiGain = Math.round(baseQi * (1 + derived.qiRateBonus / 100));
  const heartGain = isEpiphany ? 5 : 3;
  const compGain = isEpiphany ? 3 : 0;
  const ageCost = isEpiphany ? 2 : 1;

  const nextAge = player.age + ageCost;
  const region = getRegionById(player.currentRegion);
  const headline = isEpiphany ? '静室顿悟 · 灵台生花' : '闭关吐纳 · 气海微盈';
  const body = isEpiphany
    ? `闭关运转大周天之际，你忽然灵光乍现，对「${realm.name}」的运转玄机豁然贯通，天地灵气如鲸吞般涌入丹田！`
    : `你于清幽静室调息吐纳，引四方灵气入体，杂念渐消，修为与心境皆稳步长进。`;

  const entry: ChronicleEntry = {
    id: `med-${Date.now().toString(36)}`,
    age: nextAge,
    regionName: region.name,
    title: headline,
    summary: body,
    tone: isEpiphany ? 'fortune' : 'insight',
  };

  let nextPlayer: PlayerState = {
    ...player,
    qi: player.qi + qiGain,
    age: nextAge,
    heart: player.heart + heartGain,
    comprehension: player.comprehension + compGain,
    chronicle: [entry, ...player.chronicle].slice(0, 60),
    turnCount: player.turnCount + 1,
  };

  if (nextPlayer.age >= nextPlayer.maxAge) {
    nextPlayer = {
      ...nextPlayer,
      status: 'fallen',
      endingTitle: '坐化蒲团 · 功德圆满',
      endingSummary: `你在闭关静室中安详坐化，享年 ${nextPlayer.age} 岁，修至「${realm.name}」。不妨将随身法宝与感悟封作洞府遗泽，惠及后人。`,
    };
  }

  const deltaSummary = [`修为 +${qiGain}`, `心境 +${heartGain}`];
  if (compGain > 0) deltaSummary.push(`悟性 +${compGain}`);

  return {
    nextPlayer,
    headline,
    body,
    deltaSummary,
    tone: isEpiphany ? 'fortune' : 'insight',
  };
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
    return {
      nextPlayer: {
        ...player,
        realmIndex: info.nextRealm.index,
        qi: Math.max(0, carryQi),
        age: player.age + 1,
        maxAge: player.maxAge + info.nextRealm.lifespanGain,
        heart: player.heart + 5,
        luck: player.luck + 2,
        chronicle: [entry, ...player.chronicle].slice(0, 60),
      },
      succeeded: true,
      headline,
      body,
      deltaSummary: [
        `晋升「${info.nextRealm.name}」`,
        `寿元上限 +${info.nextRealm.lifespanGain}年`,
        '心境 +5',
      ],
      tone: 'tribulation',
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
  return {
    nextPlayer: {
      ...player,
      qi: retainedQi,
      age: player.age + 2,
      comprehension: player.comprehension + 4,
      heart: Math.max(8, player.heart - 2),
      chronicle: [entry, ...player.chronicle].slice(0, 60),
    },
    succeeded: false,
    headline,
    body,
    deltaSummary: [`修为回落至 ${retainedQi}`, '悟性 +4', '心境 -2'],
    tone: 'peril',
  };
}

/** 将 v1 旧存档无缝迁移至 v2 数据结构 */
export function migratePlayerState(raw: Partial<PlayerState>): PlayerState | null {
  if (!raw || typeof raw.name !== 'string' || typeof raw.realmIndex !== 'number') {
    return null;
  }
  const items = Array.isArray(raw.items)
    ? raw.items.map((it) => ({ ...it, refineLevel: it.refineLevel ?? 0 }))
    : [];

  const equippedItemIds = Array.isArray(raw.equippedItemIds)
    ? raw.equippedItemIds.filter((id) => items.some((it) => it.id === id && !it.consumable)).slice(0, MAX_EQUIPPED_SLOTS)
    : items
        .filter((it) => !it.consumable)
        .slice(0, MAX_EQUIPPED_SLOTS)
        .map((it) => it.id);

  return {
    ...(raw as PlayerState),
    items,
    equippedItemIds,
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
