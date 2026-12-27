export type RealmRegionId =
  | 'qingyun'
  | 'yunxing'
  | 'cangming'
  | 'jiuyou'
  | 'taixu';

export type DaoPathId =
  | 'sword'
  | 'alchemy'
  | 'spell'
  | 'demon'
  | 'buddha'
  | 'yao'
  | 'body';

export type DaoSectGroup =
  | '正统仙门'
  | '太古魔道'
  | '慈悲佛门'
  | '荒古妖修'
  | '洪荒炼体';

export type CalamityScenarioId = 'standard_360' | 'extreme_180' | 'free_none';

export type CalamityStageId = 'prosperous' | 'omen' | 'decline' | 'apocalypse';

export type TravelPace = 'careful' | 'normal' | 'haste';

export type MeditationDuration = 1 | 5 | 15;

export type SceneArtId =
  | RealmRegionId
  | 'cave'
  | 'delve'
  | 'tribulation'
  | 'calamity'
  | 'ascension'
  | 'fallen';

export type ItemRarity = '凡品' | '灵品' | '玄品' | '地品' | '天品' | '仙品';
export type ItemKind = '法宝' | '功法' | '丹药' | '奇物';

export interface ArtifactItem {
  id: string;
  name: string;
  kind: ItemKind;
  rarity: ItemRarity;
  description: string;
  /** 所属大道流派标签，用于 4 槽羁绊共鸣与本命法宝呼应 */
  school?: DaoPathId;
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

export interface DaoPathInfo {
  id: DaoPathId;
  name: string;
  shortLabel: string;
  sectGroup: DaoSectGroup;
  title: string;
  description: string;
  passiveTitle: string;
  passiveSummary: string;
  calamityTrait: string;
  synergy2Desc: string;
  synergy3Desc: string;
  ascensionTitle: string;
  calamityHeroTitle: string;
  artPath: string;
  preferredRoots: string[];
  modifiers: {
    luck?: number;
    comprehension?: number;
    heart?: number;
    lifespan?: number;
    spiritStones?: number;
    karma?: number;
    qiRate?: number;
    tribulation?: number;
  };
  starterItem: ArtifactItem;
}

export interface CalamityScenarioInfo {
  id: CalamityScenarioId;
  name: string;
  tag: string;
  totalYears: number;
  summary: string;
  daoPointBonus: number;
}

export interface CalamityStageInfo {
  id: CalamityStageId;
  name: string;
  subtitle: string;
  description: string;
  qiMultiplier: number;
  delveChanceOffset: number;
  tribulationPenalty: number;
  minRatio: number;
}

export interface CalamityState {
  enabled: boolean;
  scenarioId: CalamityScenarioId;
  totalYears: number;
  remainingYears: number;
  stageId: CalamityStageId;
  extensionsUsed: number;
  maxExtensions: number;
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
  /** 倒计时归零后触发的「以身镇劫」3 回合灭世终极试炼 */
  isCalamityFinale?: boolean;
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
  /** 主修大道（正统剑道/丹阵/法术、魔道、佛门、妖修、炼体） */
  daoPathId: DaoPathId;
  spiritRoot: SpiritRoot;
  destiny: DestinyTrait;
  realmIndex: number;
  qi: number;
  age: number;
  maxAge: number;
  /** 纪元末劫状态 */
  calamity: CalamityState;
  /** 行道节奏（稳健细探 / 常态游历 / 疾行抢时） */
  travelPace: TravelPace;
  luck: number;
  comprehension: number;
  heart: number;
  karma: number;
  spiritStones: number;
  currentRegion: RealmRegionId;
  items: ArtifactItem[];
  /** 本命灵槽中正在御使的法宝/功法/奇物 ID（最多 4 件生效） */
  equippedItemIds: string[];
  /** 指定为本命法宝的装备 ID（随大境界自动温养成长） */
  natalItemId?: string;
  /** 本命法宝当前已温养成长层数（0~4） */
  natalGrowth?: number;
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
  /** 正数代表延缓大劫（增加剩余年数），负数代表加速大劫 */
  calamityYearsDelta?: number;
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
    daoPathId?: DaoPathId;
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
  category: '奇遇' | '因果' | '秘境' | '洞府遗泽' | '天机推演' | '渡劫' | '纪元异象';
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
  daoPathName?: string;
  calamityLabel?: string;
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
  daoPathName?: string;
  calamityLabel?: string;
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
