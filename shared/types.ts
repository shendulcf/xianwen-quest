export type RealmRegionId =
  | 'qingyun'
  | 'yunxing'
  | 'cangming'
  | 'jiuyou'
  | 'taixu';

export type ItemRarity = '凡品' | '灵品' | '玄品' | '地品' | '天品' | '仙品';
export type ItemKind = '法宝' | '功法' | '丹药' | '奇物';

export interface ArtifactItem {
  id: string;
  name: string;
  kind: ItemKind;
  rarity: ItemRarity;
  description: string;
  bonuses?: {
    qiRate?: number;
    luck?: number;
    comprehension?: number;
    heart?: number;
    tribulation?: number;
  };
  consumable?: boolean;
  /** 若由前辈洞府继承而来，记录原主道号 */
  inheritedFrom?: string;
  /** 灵炉淬炼升阶层数（0~3） */
  refineLevel?: number;
}

export interface SpiritRoot {
  id: string;
  name: string;
  element: string;
  description: string;
  qiBonus: number;
  luckBonus: number;
  comprehensionBonus: number;
  tag: string;
}

export interface DestinyTrait {
  id: string;
  name: string;
  title: string;
  description: string;
  tag: string;
  modifiers: {
    luck?: number;
    comprehension?: number;
    heart?: number;
    lifespan?: number;
    spiritStones?: number;
    karma?: number;
  };
}

export interface RealmStage {
  index: number;
  name: string;
  major: string;
  qiRequired: number;
  lifespanGain: number;
  baseBreakChance: number;
  isTribulation: boolean;
  flavor: string;
}

export interface RegionInfo {
  id: RealmRegionId;
  name: string;
  subtitle: string;
  minRealmIndex: number;
  dangerLabel: string;
  atmosphere: string;
  specialties: string;
}

export interface KarmaRecord {
  id: string;
  label: string;
  detail: string;
  ageAcquired: number;
}

export interface ChronicleEntry {
  id: string;
  age: number;
  regionName: string;
  title: string;
  summary: string;
  tone: 'fortune' | 'peril' | 'insight' | 'legacy' | 'tribulation' | 'neutral';
}

export interface TribulationState {
  targetRealmName: string;
  isFinalAscension: boolean;
  round: 1 | 2 | 3;
  integrity: number; // 道心与护体稳固度 0..100
  lightningBoon: number; // 引雷淬体累计造化层数
  usedKarmaGuard: boolean;
  log: Array<{
    round: number;
    boltName: string;
    actionLabel: string;
    outcome: string;
    success: boolean;
  }>;
}

export interface DelveState {
  delveId: string;
  name: string;
  regionId: RealmRegionId;
  depth: 1 | 2 | 3;
  maxDepth: 3;
  lootQi: number;
  lootStones: number;
  lootItem?: ArtifactItem;
  log: string[];
  currentNarrative: string;
  deepRiskChance: number; // 继续深入的成功概率 %
}

export interface PlayerState {
  id: string;
  name: string;
  origin: string;
  spiritRoot: SpiritRoot;
  destiny: DestinyTrait;
  realmIndex: number;
  qi: number;
  age: number;
  maxAge: number;
  luck: number;
  comprehension: number;
  heart: number;
  karma: number;
  spiritStones: number;
  currentRegion: RealmRegionId;
  items: ArtifactItem[];
  /** 本命灵槽中正在御使的法宝/功法/奇物 ID（最多 4 件生效） */
  equippedItemIds: string[];
  karmaFlags: Record<string, KarmaRecord>;
  seenEventIds: string[];
  /** 最近触发的奇遇防重队列（最多 8 条） */
  recentEventIds: string[];
  visitedCaveIds: string[];
  /** 本世已封存的洞府 ID（每世限封 1 座，且探索时排除自身） */
  publishedCaveId?: string;
  publishedCaveName?: string;
  chronicle: ChronicleEntry[];
  status: 'alive' | 'ascended' | 'fallen';
  endingTitle?: string;
  endingSummary?: string;
  endingVerse?: string[];
  legacyPublished?: boolean;
  hallSubmitted?: boolean;
  reincarnationSettled?: boolean;
  activeTribulation?: TribulationState | null;
  activeDelve?: DelveState | null;
  turnCount: number;
  opportunitiesMet: number;
}

export interface ReincarnationState {
  daoPoints: number;
  livesCompleted: number;
  ascensions: number;
  highestRealmIndex: number;
  discoveredEncounterIds: string[];
}

export interface StatDelta {
  qi?: number;
  age?: number;
  maxAge?: number;
  luck?: number;
  comprehension?: number;
  heart?: number;
  karma?: number;
  spiritStones?: number;
  addItem?: ArtifactItem;
  addFlag?: { id: string; label: string; detail: string };
  removeFlag?: string;
  consumeItemId?: string;
}

export interface EncounterChoice {
  id: string;
  label: string;
  hint: string;
  requires?: {
    minLuck?: number;
    minComprehension?: number;
    minHeart?: number;
    minStones?: number;
    hasFlag?: string;
    spiritRootTag?: string;
    destinyTag?: string;
    minKarma?: number;
    maxKarma?: number;
    hasItemId?: string;
  };
  check?: {
    stat: 'luck' | 'comprehension' | 'heart';
    difficulty: number;
  };
  successText: string;
  successDelta: StatDelta;
  successTone?: ChronicleEntry['tone'];
  failText?: string;
  failDelta?: StatDelta;
  failTone?: ChronicleEntry['tone'];
}

export interface ActiveEncounter {
  id: string;
  title: string;
  category: '奇遇' | '因果' | '秘境' | '洞府遗泽' | '天机推演' | '渡劫';
  regionId: RealmRegionId;
  narrative: string;
  choices: EncounterChoice[];
  source: 'builtin' | 'cave' | 'ai-gemini' | 'ai-local';
  caveData?: CaveLegacy;
}

export type CaveFate = '飞升遗泽' | '坐化秘府' | '渡劫残冢' | '开辟洞天';

export interface CaveNote {
  author: string;
  message: string;
  createdAt: string;
}

export interface CaveLegacy {
  id: string;
  caveName: string;
  founderName: string;
  founderRealm: string;
  founderRealmIndex: number;
  fate: CaveFate;
  regionId: RealmRegionId;
  trialStyle: '心境问心' | '阵道推演' | '气运感应' | '剑意试锋';
  epitaph: string;
  relic: ArtifactItem;
  spiritStonesLeft: number;
  qiEcho: number;
  discoveries: number;
  inheritors: string[];
  notes?: CaveNote[];
  createdAt: string;
  isSeeded?: boolean;
}

export interface CreateCavePayload {
  caveName: string;
  founderName: string;
  founderRealm: string;
  founderRealmIndex: number;
  fate: CaveFate;
  regionId: RealmRegionId;
  trialStyle: CaveLegacy['trialStyle'];
  epitaph: string;
  relic: ArtifactItem;
  spiritStonesLeft: number;
  qiEcho: number;
}

export interface HallRecord {
  id: string;
  daoName: string;
  status: 'ascended' | 'fallen';
  realmName: string;
  realmIndex: number;
  age: number;
  spiritRootName: string;
  destinyName: string;
  opportunitiesMet: number;
  endingTitle: string;
  verseSummary: string;
  caveName?: string;
  createdAt: string;
  isSeeded?: boolean;
}

export interface CreateHallPayload {
  daoName: string;
  status: 'ascended' | 'fallen';
  realmName: string;
  realmIndex: number;
  age: number;
  spiritRootName: string;
  destinyName: string;
  opportunitiesMet: number;
  endingTitle: string;
  verseSummary: string;
  caveName?: string;
}

export interface AiEncounterResponse {
  encounter: ActiveEncounter;
  mode: 'gemini' | 'local-oracle';
  modelUsed?: string;
  notice?: string;
}

export interface SystemStatusResponse {
  storageMode: 'firestore' | 'local-json';
  aiConfigured: boolean;
  caveCount: number;
  totalDiscoveries: number;
  hallCount: number;
}
