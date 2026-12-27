import type {
  CalamityScenarioId,
  CalamityStageInfo,
  CalamityState,
  ChronicleEntry,
  PlayerState,
  TravelPace,
} from '../../shared/types.js';
import {
  CALAMITY_STAGES,
  TRAVEL_PACES,
  computeCalamityStage,
  getCalamityScenarioById,
  getDaoPathById,
  getRealmByIndex,
  getRegionById,
} from '../../shared/world.js';

export const CALAMITY_FINALE_MIN_REALM = 7; // 元婴真君及以上可触发「以身镇劫」终极试炼

export function createCalamityState(scenarioId: CalamityScenarioId = 'standard_360'): CalamityState {
  const scenario = getCalamityScenarioById(scenarioId);
  const enabled = scenario.totalYears > 0;
  return {
    enabled,
    scenarioId: scenario.id,
    totalYears: scenario.totalYears,
    remainingYears: scenario.totalYears,
    stageId: enabled ? computeCalamityStage(scenario.totalYears, scenario.totalYears) : 'prosperous',
    extensionsUsed: 0,
    maxExtensions: 3,
  };
}

export function getCalamityStageInfo(player: PlayerState): CalamityStageInfo {
  if (!player.calamity?.enabled) return CALAMITY_STAGES.prosperous;
  return CALAMITY_STAGES[player.calamity.stageId] ?? CALAMITY_STAGES.prosperous;
}

/** 根据当前大劫阶段与主修大道，计算实际灵气效率倍率 */
export function getEffectiveEraQiMultiplier(player: PlayerState): number {
  if (!player.calamity?.enabled) return 1.0;
  const stage = getCalamityStageInfo(player);
  const base = stage.qiMultiplier;
  if (base >= 1) return base;

  const penalty = 1 - base;
  if (player.daoPathId === 'body') {
    // 洪荒炼体：末法灵气衰减减半
    return Number((1 - penalty * 0.5).toFixed(2));
  }
  if (player.daoPathId === 'demon') {
    // 太古魔道：以劫养魔，末法期反而汲取劫煞增益
    return stage.id === 'apocalypse' ? 1.15 : 1.04;
  }
  if (player.daoPathId === 'alchemy') {
    // 正统丹阵：聚灵法阵缓和末法衰减
    return Number((1 - penalty * 0.65).toFixed(2));
  }
  return base;
}

export function getAdjustedTimeCost(baseYears: number, pace: TravelPace): number {
  const safeBase = Math.max(1, Math.round(baseYears));
  if (pace === 'careful') return safeBase + TRAVEL_PACES.careful.yearDelta;
  if (pace === 'haste') return Math.max(1, Math.ceil(safeBase * 0.5));
  return safeBase;
}

export interface DelayCalamityInfo {
  canDelay: boolean;
  costStones: number;
  yearsGain: number;
  remainingUses: number;
  reason?: string;
}

export function getDelayCalamityInfo(player: PlayerState): DelayCalamityInfo {
  const cal = player.calamity;
  if (!cal?.enabled) {
    return { canDelay: false, costStones: 0, yearsGain: 0, remainingUses: 0, reason: '无劫模式无需延劫' };
  }
  const remainingUses = Math.max(0, cal.maxExtensions - cal.extensionsUsed);
  const baseCosts = [140, 260, 420];
  const rawCost = baseCosts[Math.min(cal.extensionsUsed, baseCosts.length - 1)];
  const costStones = player.daoPathId === 'alchemy' ? Math.round(rawCost * 0.75) : rawCost;
  const yearsGain = (cal.extensionsUsed === 0 ? 32 : 26) + (player.daoPathId === 'alchemy' ? 6 : 0);

  if (player.status !== 'alive') {
    return { canDelay: false, costStones, yearsGain, remainingUses, reason: '此世已终' };
  }
  if (remainingUses <= 0) {
    return { canDelay: false, costStones, yearsGain, remainingUses: 0, reason: '天道反噬已达极限（每世限 3 次）' };
  }
  if (player.spiritStones < costStones) {
    return { canDelay: false, costStones, yearsGain, remainingUses, reason: `需 ${costStones} 灵石布阵` };
  }
  return { canDelay: true, costStones, yearsGain, remainingUses };
}

export interface AdvanceTimeResult {
  nextPlayer: PlayerState;
  stageChanged: boolean;
  previousStage?: CalamityStageInfo;
  currentStage: CalamityStageInfo;
  triggeredCalamityFinale: boolean;
  calamityEndedLife: boolean;
  lifespanEndedLife: boolean;
}

/** 统一推进个人寿元与世界纪元大劫倒计时，并处理时代演进、寿尽坐化与倒计时归零终局 */
export function advanceWorldTime(
  player: PlayerState,
  yearsElapsed: number,
  options?: {
    calamityYearsDelta?: number;
    allowCalamityFinale?: boolean;
  },
): AdvanceTimeResult {
  const safeYears = Math.max(0, Math.round(yearsElapsed));
  const calDelta = Math.round(options?.calamityYearsDelta ?? 0);
  const nextAge = player.age + safeYears;
  const region = getRegionById(player.currentRegion);
  const realm = getRealmByIndex(player.realmIndex, player.daoPathId);
  const finaleMinRealm = getRealmByIndex(CALAMITY_FINALE_MIN_REALM, player.daoPathId);
  const daoPath = getDaoPathById(player.daoPathId);

  let nextChronicle = [...player.chronicle];
  let nextCalamity = { ...player.calamity };
  let stageChanged = false;
  let previousStage: CalamityStageInfo | undefined;

  if (nextCalamity.enabled) {
    const prevStageInfo = CALAMITY_STAGES[nextCalamity.stageId] ?? CALAMITY_STAGES.prosperous;
    const rawRemaining = nextCalamity.remainingYears - safeYears + calDelta;
    const cappedMax = nextCalamity.totalYears + 120;
    const nextRemaining = Math.max(0, Math.min(cappedMax, rawRemaining));
    const nextStageId = computeCalamityStage(nextRemaining, nextCalamity.totalYears);

    nextCalamity = {
      ...nextCalamity,
      remainingYears: nextRemaining,
      stageId: nextStageId,
    };

    if (nextStageId !== prevStageInfo.id && nextRemaining > 0) {
      stageChanged = true;
      previousStage = prevStageInfo;
      const newStageInfo = CALAMITY_STAGES[nextStageId];
      const stageEntry: ChronicleEntry = {
        id: `era-${nextStageId}-${Date.now().toString(36)}`,
        age: nextAge,
        regionName: region.name,
        title: `纪元演进 · ${newStageInfo.name}`,
        summary: `天地气象骤变，世间步入「${newStageInfo.subtitle} · ${newStageInfo.name}」（距灭世大劫仅余 ${nextRemaining} 年）。${newStageInfo.description}`,
        tone: nextStageId === 'apocalypse' || nextStageId === 'decline' ? 'peril' : 'tribulation',
      };
      nextChronicle = [stageEntry, ...nextChronicle].slice(0, 60);
    }
  }

  let nextPlayer: PlayerState = {
    ...player,
    age: nextAge,
    calamity: nextCalamity,
    chronicle: nextChronicle,
  };

  let triggeredCalamityFinale = false;
  let calamityEndedLife = false;
  let lifespanEndedLife = false;

  // 若仍存活，先检查寿元，再检查灭世大劫归零
  if (nextPlayer.status === 'alive' && nextPlayer.age >= nextPlayer.maxAge) {
    lifespanEndedLife = true;
    nextPlayer = {
      ...nextPlayer,
      activeDelve: null,
      activeTribulation: null,
      status: 'fallen',
      endingTitle: '寿尽坐化 · 仙途留芳',
      endingSummary: `年届 ${nextPlayer.age} 岁，你以「${daoPath.name}」修至「${realm.name}」，安详坐化。一生历机缘 ${nextPlayer.opportunitiesMet} 桩，正可将至宝封入洞府留待后人。`,
    };
  } else if (
    nextPlayer.status === 'alive' &&
    nextCalamity.enabled &&
    nextCalamity.remainingYears <= 0
  ) {
    const canFightFinale =
      options?.allowCalamityFinale !== false &&
      nextPlayer.realmIndex >= CALAMITY_FINALE_MIN_REALM &&
      !nextPlayer.activeTribulation?.isCalamityFinale;

    if (canFightFinale) {
      triggeredCalamityFinale = true;
      const initIntegrity = Math.min(
        100,
        Math.max(58, 70 + Math.round((nextPlayer.heart - 20) * 0.4) + (nextPlayer.realmIndex - 7) * 6),
      );
      const finaleEntry: ChronicleEntry = {
        id: `calamity-finale-${Date.now().toString(36)}`,
        age: nextAge,
        regionName: region.name,
        title: '纪元归零 · 以身镇劫',
        summary: `大劫倒计时归零，苍穹裂开万丈赤渊！你以「${realm.name}」修为踏空而起，催动「${daoPath.name}」道韵迎向三重灭世劫波——胜则补天护世、功成飞升，败则随界同陨！`,
        tone: 'tribulation',
      };
      nextPlayer = {
        ...nextPlayer,
        activeDelve: null,
        activeTribulation: {
          targetRealmName: daoPath.calamityHeroTitle,
          isFinalAscension: true,
          isCalamityFinale: true,
          round: 1,
          integrity: initIntegrity,
          lightningBoon: 0,
          usedKarmaGuard: false,
          log: [],
        },
        chronicle: [finaleEntry, ...nextPlayer.chronicle].slice(0, 60),
      };
    } else {
      calamityEndedLife = true;
      const doomEntry: ChronicleEntry = {
        id: `calamity-doom-${Date.now().toString(36)}`,
        age: nextAge,
        regionName: region.name,
        title: '纪元崩灭 · 随界同寂',
        summary: `岁月弹指尽，苍穹崩裂、灵脉俱焚。你修至「${realm.name}」，尚不足以「${finaleMinRealm.name}」之威逆天镇劫，终随此方天地一同归寂。唯有封存洞府遗泽，留待下一纪元有缘人开启。`,
        tone: 'peril',
      };
      nextPlayer = {
        ...nextPlayer,
        activeDelve: null,
        activeTribulation: null,
        status: 'fallen',
        endingTitle: '纪元崩灭 · 随界同寂',
        endingSummary: `大劫降临时修为止步于「${realm.name}」（未达「${finaleMinRealm.name}」，无力以身镇劫）。不妨将本世珍藏封入遗府，跨越纪元赠予后来修士。`,
        chronicle: [doomEntry, ...nextPlayer.chronicle].slice(0, 60),
      };
    }
  }

  return {
    nextPlayer,
    stageChanged,
    previousStage,
    currentStage: getCalamityStageInfo(nextPlayer),
    triggeredCalamityFinale,
    calamityEndedLife,
    lifespanEndedLife,
  };
}

export function performDelayCalamity(player: PlayerState): {
  nextPlayer: PlayerState;
  headline: string;
  body: string;
  deltaSummary: string[];
  tone: ChronicleEntry['tone'];
} {
  const info = getDelayCalamityInfo(player);
  if (!info.canDelay) {
    throw new Error(info.reason || '当前无法布阵延劫');
  }
  const region = getRegionById(player.currentRegion);
  const daoPath = getDaoPathById(player.daoPathId);
  const nextRemaining = player.calamity.remainingYears + info.yearsGain;
  const nextStageId = computeCalamityStage(nextRemaining, player.calamity.totalYears);
  const headline = `镇界延劫阵 · 续命 ${info.yearsGain} 载`;
  const body =
    player.daoPathId === 'alchemy'
      ? `你以正统丹阵秘法引动地脉灵石，九转周天大阵凌空铺开，将漫天劫气硬生生推后 ${info.yearsGain} 年！`
      : `你耗费 ${info.costStones} 灵石于「${region.name}」立下镇界石碑，催动「${daoPath.shortLabel}」道韵稳住濒危灵脉，为世间争得宝贵的 ${info.yearsGain} 年生机！`;

  const entry: ChronicleEntry = {
    id: `delay-${Date.now().toString(36)}`,
    age: player.age + 1,
    regionName: region.name,
    title: headline,
    summary: body,
    tone: 'tribulation',
  };

  const preAdvanced: PlayerState = {
    ...player,
    spiritStones: player.spiritStones - info.costStones,
    karma: player.karma + 6,
    calamity: {
      ...player.calamity,
      remainingYears: nextRemaining,
      stageId: nextStageId,
      extensionsUsed: player.calamity.extensionsUsed + 1,
    },
    chronicle: [entry, ...player.chronicle].slice(0, 60),
    turnCount: player.turnCount + 1,
  };

  // 布阵耗时 1 年寿元（但不额外扣刚刚延长的劫数）
  const aged = advanceWorldTime(preAdvanced, 1, { calamityYearsDelta: 1 });

  return {
    nextPlayer: aged.nextPlayer,
    headline,
    body,
    deltaSummary: [
      `大劫延缓 +${info.yearsGain} 年`,
      `灵石 -${info.costStones}`,
      '功德 +6',
      `剩余可延劫 ${Math.max(0, info.remainingUses - 1)} 次`,
    ],
    tone: 'tribulation',
  };
}
