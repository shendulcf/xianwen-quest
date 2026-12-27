import type { PlayerState, ReincarnationState } from '../../shared/types.js';
import {
  getCalamityScenarioById,
  getDaoPathById,
  getRealmByIndex,
} from '../../shared/world.js';

const REINCARNATION_KEY = 'jiyuan_xiuxian_reincarnation_v1';

const DEFAULT_REINCARNATION: ReincarnationState = {
  daoPoints: 0,
  livesCompleted: 0,
  ascensions: 0,
  highestRealmIndex: 0,
  discoveredEncounterIds: [],
};

export function loadReincarnation(): ReincarnationState {
  if (typeof window === 'undefined') return { ...DEFAULT_REINCARNATION };
  try {
    const raw = localStorage.getItem(REINCARNATION_KEY);
    if (!raw) return { ...DEFAULT_REINCARNATION };
    const parsed = JSON.parse(raw) as Partial<ReincarnationState>;
    return {
      daoPoints: Number(parsed.daoPoints) || 0,
      livesCompleted: Number(parsed.livesCompleted) || 0,
      ascensions: Number(parsed.ascensions) || 0,
      highestRealmIndex: Number(parsed.highestRealmIndex) || 0,
      discoveredEncounterIds: Array.isArray(parsed.discoveredEncounterIds)
        ? parsed.discoveredEncounterIds
        : [],
    };
  } catch {
    return { ...DEFAULT_REINCARNATION };
  }
}

export function saveReincarnation(state: ReincarnationState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(REINCARNATION_KEY, JSON.stringify(state));
  } catch {
    // 忽略存储限制
  }
}

export function recordEncounterDiscovered(encounterId: string): ReincarnationState {
  const cur = loadReincarnation();
  if (cur.discoveredEncounterIds.includes(encounterId)) return cur;
  const next: ReincarnationState = {
    ...cur,
    discoveredEncounterIds: [...cur.discoveredEncounterIds, encounterId],
  };
  saveReincarnation(next);
  return next;
}

export function computeEarnedDaoPoints(player: PlayerState): number {
  const realmPoints = Math.max(1, Math.floor((player.realmIndex + 1) / 2));
  const oppPoints = Math.floor(player.opportunitiesMet / 10);
  const karmaBonus = Object.keys(player.karmaFlags).length >= 3 ? 1 : 0;
  const ascendBonus = player.status === 'ascended' ? 4 : 0;
  const calamityBonus =
    player.status === 'ascended' && player.calamity?.enabled
      ? getCalamityScenarioById(player.calamity.scenarioId).daoPointBonus
      : 0;
  return realmPoints + oppPoints + karmaBonus + ascendBonus + calamityBonus;
}

export function settleLifeToReincarnation(player: PlayerState): {
  nextState: ReincarnationState;
  earnedPoints: number;
} {
  const cur = loadReincarnation();
  const earnedPoints = computeEarnedDaoPoints(player);
  const nextState: ReincarnationState = {
    daoPoints: cur.daoPoints + earnedPoints,
    livesCompleted: cur.livesCompleted + 1,
    ascensions: cur.ascensions + (player.status === 'ascended' ? 1 : 0),
    highestRealmIndex: Math.max(cur.highestRealmIndex, player.realmIndex),
    discoveredEncounterIds: Array.from(
      new Set([...cur.discoveredEncounterIds, ...player.seenEventIds]),
    ),
  };
  saveReincarnation(nextState);
  return { nextState, earnedPoints };
}

export function spendDaoPoints(cost: number): ReincarnationState {
  const cur = loadReincarnation();
  const next: ReincarnationState = {
    ...cur,
    daoPoints: Math.max(0, cur.daoPoints - cost),
  };
  saveReincarnation(next);
  return next;
}

/** 生成四句平生机缘判词（七言意象） */
export function generateLifeVerse(player: PlayerState): string[] {
  const realm = getRealmByIndex(player.realmIndex, player.daoPathId);
  const daoPath = getDaoPathById(player.daoPathId);
  const karmaCount = Object.keys(player.karmaFlags).length;

  const line1 = `${daoPath.shortLabel}立心踏青云，${player.spiritRoot.element}行灵根映星河。`;
  const line2 =
    karmaCount >= 3
      ? `半生结下${karmaCount}重善果，万里逢凶皆化吉。`
      : `游历${player.opportunitiesMet}桩天地奇遇，一念风雷自纵横。`;
  const line3 =
    player.status === 'ascended'
      ? `年届${player.age}破九霄劫，${realm.name}功德圆。`
      : player.calamity?.enabled && player.calamity.remainingYears <= 0
        ? `纪元末劫天倾日，${realm.name}孤身问苍穹。`
        : `修至${realm.name}历${player.age}载，青崖独坐笑浮生。`;
  const line4 = player.publishedCaveName
    ? `留得「${player.publishedCaveName}」在人间，静候后世有缘人。`
    : player.status === 'ascended'
      ? '霞光万里仙门启，殊途同归证长生。'
      : '一缕道韵归山海，来世重逢再问仙。';

  return [line1, line2, line3, line4];
}

export function formatShareSummary(player: PlayerState, verse: string[]): string {
  const realm = getRealmByIndex(player.realmIndex, player.daoPathId);
  const daoPath = getDaoPathById(player.daoPathId);
  const scenario = getCalamityScenarioById(player.calamity?.scenarioId);
  const statusLabel = player.status === 'ascended' ? (player.endingTitle || '白日飞升') : (player.endingTitle || '寿尽/陨落留芳');
  return [
    `【仙问 · 平生判词】`,
    `道号：${player.name}（${statusLabel}）`,
    `大道：${daoPath.name} ｜ 剧本：${scenario.name}`,
    `境界：${realm.name} ｜ 享年：${player.age} 岁 ｜ 历机缘：${player.opportunitiesMet} 桩`,
    `灵根：${player.spiritRoot.name} ｜ 命格：${player.destiny.name}`,
    ...(player.publishedCaveName ? [`遗留洞府：${player.publishedCaveName}`] : []),
    '',
    ...verse,
  ].join('\n');
}
