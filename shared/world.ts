import type {
  ArtifactItem,
  CalamityScenarioId,
  CalamityScenarioInfo,
  CalamityStageId,
  CalamityStageInfo,
  DaoPathId,
  DaoPathInfo,
  DestinyTrait,
  ItemRarity,
  MeditationDuration,
  RealmStage,
  RegionInfo,
  SceneArtId,
  SpiritRoot,
  TravelPace,
} from './types.js';

export const MAX_EQUIPPED_SLOTS = 4;

export const RARITY_SEQUENCE: ItemRarity[] = ['凡品', '灵品', '玄品', '地品', '天品', '仙品'];

export const RARITY_ORDER: Record<ItemRarity, number> = {
  凡品: 1,
  灵品: 2,
  玄品: 3,
  地品: 4,
  天品: 5,
  仙品: 6,
};

export interface ReincarnationBoon {
  id: 'luck' | 'comprehension' | 'lifespan' | 'stones';
  name: string;
  cost: number;
  summary: string;
}

export const REINCARNATION_BOONS: ReincarnationBoon[] = [
  { id: 'luck', name: '先天福缘', cost: 2, summary: '初始气运 +8，更易撞见稀世奇遇' },
  { id: 'comprehension', name: '宿世灵慧', cost: 2, summary: '初始悟性 +8，参悟破阵胜算大增' },
  { id: 'lifespan', name: '长生胎息', cost: 2, summary: '初始寿元上限 +25 年，从容求道' },
  { id: 'stones', name: '前世遗财', cost: 2, summary: '初始灵石 +120，坊市捡漏游刃有余' },
];

export const SCENE_ART_MAP: Record<SceneArtId, string> = {
  qingyun: '/art/scene-qingyun.webp',
  yunxing: '/art/scene-yunxing.webp',
  cangming: '/art/scene-cangming.webp',
  jiuyou: '/art/scene-jiuyou.webp',
  taixu: '/art/scene-taixu.webp',
  cave: '/art/scene-cave.webp',
  delve: '/art/scene-delve.webp',
  tribulation: '/art/scene-tribulation.webp',
  calamity: '/art/scene-calamity.webp',
  ascension: '/art/scene-ascension.webp',
  fallen: '/art/scene-fallen.webp',
};

export const CALAMITY_SCENARIOS: CalamityScenarioInfo[] = [
  {
    id: 'standard_360',
    name: '纪元末劫',
    tag: '默认 · 360 年',
    totalYears: 360,
    summary: '三百六十载后天道崩毁，历经四重时代异变。可于劫前飞升，或在元婴之上以身镇劫、改天换命。',
    daoPointBonus: 2,
  },
  {
    id: 'extreme_180',
    name: '百岁绝境',
    tag: '高难 · 180 年',
    totalYears: 180,
    summary: '末法早至，仅余一百八十载窗口。每一步闭关与赶路皆须精打细算，证道后轮回道果额外丰厚。',
    daoPointBonus: 4,
  },
  {
    id: 'free_none',
    name: '无劫自由',
    tag: '逍遥 · 无倒计时',
    totalYears: 0,
    summary: '关闭灭世浩劫倒计时，仅受个人阳寿流年约束，从容游历五大秘境、细品因果机缘。',
    daoPointBonus: 0,
  },
];

export const CALAMITY_STAGES: Record<CalamityStageId, CalamityStageInfo> = {
  prosperous: {
    id: 'prosperous',
    name: '灵气盛世',
    subtitle: '第一纪 · 万道争鸣',
    description: '天地灵脉充盈，闭关吐纳效率 +15%，正是广积灵石与打磨道基的黄金时期。',
    qiMultiplier: 1.15,
    delveChanceOffset: 4,
    tribulationPenalty: 0,
    minRatio: 0.66,
  },
  omen: {
    id: 'omen',
    name: '天象异变',
    subtitle: '第二纪 · 星轨微斜',
    description: '远古秘境纷纷现世，奇遇与秘境收益提升，但劫气渐起，可借「镇界延劫」暂缓天倾。',
    qiMultiplier: 1.0,
    delveChanceOffset: 0,
    tribulationPenalty: 2,
    minRatio: 0.34,
  },
  decline: {
    id: 'decline',
    name: '末法潮汐',
    subtitle: '第三纪 · 灵脉枯竭',
    description: '天地灵气衰退（常规闭关效率 -25%），炼体抗末法减半、魔道反能吸煞增威，雷劫威压加剧。',
    qiMultiplier: 0.75,
    delveChanceOffset: -4,
    tribulationPenalty: 6,
    minRatio: 0.11,
  },
  apocalypse: {
    id: 'apocalypse',
    name: '终末灭世',
    subtitle: '第四纪 · 赤月裂穹',
    description: '苍穹裂隙已现，灵气近乎枯竭（闭关 -45%）。唯冲刺飞升，或达元婴以上于归零时以身镇劫！',
    qiMultiplier: 0.55,
    delveChanceOffset: -8,
    tribulationPenalty: 10,
    minRatio: 0,
  },
};

export const TRAVEL_PACES: Record<
  TravelPace,
  {
    id: TravelPace;
    name: string;
    shortDesc: string;
    yearDelta: number;
    checkBonus: number;
    delveBonus: number;
  }
> = {
  careful: {
    id: 'careful',
    name: '稳健细探',
    shortDesc: '耗时 +1 年 · 胜率 +10%',
    yearDelta: 1,
    checkBonus: 10,
    delveBonus: 8,
  },
  normal: {
    id: 'normal',
    name: '常态游历',
    shortDesc: '标准耗时与胜率',
    yearDelta: 0,
    checkBonus: 0,
    delveBonus: 0,
  },
  haste: {
    id: 'haste',
    name: '疾行抢时',
    shortDesc: '省时减半 · 胜率 -8%',
    yearDelta: -1,
    checkBonus: -8,
    delveBonus: -6,
  },
};

export const MEDITATION_OPTIONS: Array<{
  years: MeditationDuration;
  label: string;
  subtitle: string;
  efficiencyMult: number;
  epiphanyBonus: number;
}> = [
  { years: 1, label: '小闭 1 年', subtitle: '稳健养心', efficiencyMult: 1.0, epiphanyBonus: 0 },
  { years: 5, label: '中闭 5 年', subtitle: '高效冲关', efficiencyMult: 5.5, epiphanyBonus: 12 },
  { years: 15, label: '深闭 15 年', subtitle: '跨阶惊险', efficiencyMult: 17.0, epiphanyBonus: 24 },
];

export const DAO_PATHS: DaoPathInfo[] = [
  {
    id: 'sword',
    name: '正统仙门 · 剑道',
    shortLabel: '剑道',
    sectGroup: '正统仙门',
    title: '一剑破万法',
    description: '玄门正宗剑修，养三尺青锋于丹田，攻伐果决，破阵斩劫皆占先机。',
    passiveTitle: '剑心通明',
    passiveSummary: '悟性 +10、秘境探险胜率 +6%、渡劫护体 +6%',
    calamityTrait: '以锋芒破局，末法中仍凭剑意强闯秘境夺宝',
    synergy2Desc: '【剑意初鸣】悟性 +8，秘境深潜胜率 +6%',
    synergy3Desc: '【万剑归宗】悟性 +16，修炼 +16%，渡劫 +10%',
    ascensionTitle: '一剑开天 · 剑仙飞升',
    calamityHeroTitle: '剑斩末劫 · 护世剑尊',
    artPath: '/art/path-sword.webp',
    preferredRoots: ['sword', 'thunder'],
    modifiers: { comprehension: 10, tribulation: 6 },
    starterItem: {
      id: 'dao-item-sword',
      name: '青冥养剑诀',
      kind: '功法',
      rarity: '灵品',
      school: 'sword',
      description: '正统剑宗入门心法，温养剑意，破阵斩妄皆有奇效。',
      bonuses: { comprehension: 8, qiRate: 6 },
    },
  },
  {
    id: 'alchemy',
    name: '正统仙门 · 丹阵',
    shortLabel: '丹阵',
    sectGroup: '正统仙门',
    title: '丹火炼长生',
    description: '精研炼丹、阵道与聚灵法阵，闭关效率出众，寿元绵长且善布镇界延劫阵。',
    passiveTitle: '聚灵续命',
    passiveSummary: '修炼增速 +14%、初始寿元 +20 年、镇界延劫消耗 -25%',
    calamityTrait: '布阵延缓大劫成本大降，末法期稳固灵脉不坠',
    synergy2Desc: '【炉火纯青】修炼 +14%，心境 +6',
    synergy3Desc: '【周天丹阵】修炼 +28%，心境 +12，闭关额外延寿',
    ascensionTitle: '丹道大成 · 长生仙师',
    calamityHeroTitle: '周天锁劫 · 补天丹圣',
    artPath: '/art/path-alchemy.webp',
    preferredRoots: ['wood', 'water'],
    modifiers: { qiRate: 14, lifespan: 20, heart: 6 },
    starterItem: {
      id: 'dao-item-alchemy',
      name: '九转聚灵鼎谱',
      kind: '功法',
      rarity: '灵品',
      school: 'alchemy',
      description: '正统丹阵宗真传残卷，可聚四方游离灵气入丹田。',
      bonuses: { qiRate: 10, heart: 5 },
    },
  },
  {
    id: 'spell',
    name: '正统仙门 · 法术',
    shortLabel: '法术',
    sectGroup: '正统仙门',
    title: '符箓御雷霆',
    description: '玄门符箓五行与天雷道法，顺应天地法则，奇遇感应与渡劫克雷并重。',
    passiveTitle: '天法相随',
    passiveSummary: '渡劫 +10%、气运 +8、悟性 +6',
    calamityTrait: '引天象异变反哺法诀，天劫之下如鱼得水',
    synergy2Desc: '【五行流转】渡劫 +8%，气运 +8',
    synergy3Desc: '【紫霄神雷】渡劫 +18%，修炼 +15%，悟性 +10',
    ascensionTitle: '道法通玄 · 紫霄天师',
    calamityHeroTitle: '敕令星河 · 镇世道君',
    artPath: '/art/path-spell.webp',
    preferredRoots: ['thunder', 'water', 'chaos'],
    modifiers: { tribulation: 10, luck: 8, comprehension: 6 },
    starterItem: {
      id: 'dao-item-spell',
      name: '太乙五雷符箓',
      kind: '法宝',
      rarity: '灵品',
      school: 'spell',
      description: '以朱砂灵墨绘就的玄门雷符，可感天机、御天雷。',
      bonuses: { tribulation: 8, luck: 6 },
    },
  },
  {
    id: 'demon',
    name: '太古魔道',
    shortLabel: '魔道',
    sectGroup: '太古魔道',
    title: '以劫养魔心',
    description: '逆天夺运、吞灵炼煞。不拘正邪清规，业力越负煞威越盛，末法越深反而越强。',
    passiveTitle: '吞煞逆修',
    passiveSummary: '修炼增速 +18%、负业力化为修为与渡劫煞威、末法期反而获得灵煞补益',
    calamityTrait: '末法潮汐与终末灭世中汲取劫煞，逆势提速',
    synergy2Desc: '【魔煞初凝】修炼 +16%，气运 +8',
    synergy3Desc: '【万魔朝宗】修炼 +32%，秘境胜率 +10%，无视心魔反噬',
    ascensionTitle: '逆天成魔 · 万古魔尊',
    calamityHeroTitle: '吞天噬劫 · 灭世魔主',
    artPath: '/art/path-demon.webp',
    preferredRoots: ['chaos', 'thunder'],
    modifiers: { qiRate: 18, karma: -12, luck: 6 },
    starterItem: {
      id: 'dao-item-demon',
      name: '玄冥噬灵魔典',
      kind: '功法',
      rarity: '灵品',
      school: 'demon',
      description: '太古魔道残篇，化天地浊煞为己用，进境迅猛非常。',
      bonuses: { qiRate: 12, luck: 4 },
    },
  },
  {
    id: 'buddha',
    name: '慈悲佛门',
    shortLabel: '佛门',
    sectGroup: '慈悲佛门',
    title: '功德证金身',
    description: '以禅定炼心、以慈悲积德。道心坚不可摧，正功德可化金身庇护雷劫与灭世大劫。',
    passiveTitle: '不动明王',
    passiveSummary: '心境 +14、初始功德 +24、正功德大幅提升渡劫护体与深闭抗心魔',
    calamityTrait: '深闭跨劫永不入魔，功德金身大降灭世天劫威压',
    synergy2Desc: '【禅心映月】心境 +10，渡劫 +8%',
    synergy3Desc: '【丈六金身】心境 +20，渡劫 +18%，气运 +10',
    ascensionTitle: '功德圆满 · 大日如来',
    calamityHeroTitle: '慈航镇劫 · 渡世古佛',
    artPath: '/art/path-buddha.webp',
    preferredRoots: ['wood', 'water'],
    modifiers: { heart: 14, karma: 24, tribulation: 6 },
    starterItem: {
      id: 'dao-item-buddha',
      name: '金刚菩提念珠',
      kind: '法宝',
      rarity: '灵品',
      school: 'buddha',
      description: '百八颗古檀佛珠，常怀慈悲念，百邪与心魔难侵。',
      bonuses: { heart: 10, tribulation: 6 },
    },
  },
  {
    id: 'yao',
    name: '荒古妖修',
    shortLabel: '妖修',
    sectGroup: '荒古妖修',
    title: '血脉通万灵',
    description: '承太古真灵血脉，天生寿元绵长，直觉敏锐，擅于秘境寻珍与趋吉避凶。',
    passiveTitle: '真灵天嗅',
    passiveSummary: '初始寿元 +40 年、气运 +14、秘境深潜胜率 +10%',
    calamityTrait: '悠长血脉寿元与敏锐直觉，从容穿梭乱世搜刮古宝',
    synergy2Desc: '【血脉觉醒】气运 +12，秘境胜率 +8%',
    synergy3Desc: '【妖圣化形】气运 +22，修炼 +18%，渡劫 +10%',
    ascensionTitle: '血脉返祖 · 齐天妖圣',
    calamityHeroTitle: '万灵共尊 · 镇渊妖皇',
    artPath: '/art/path-yao.webp',
    preferredRoots: ['wood', 'chaos'],
    modifiers: { lifespan: 40, luck: 14 },
    starterItem: {
      id: 'dao-item-yao',
      name: '青丘真灵妖印',
      kind: '奇物',
      rarity: '灵品',
      school: 'yao',
      description: '蕴含荒古妖族灵纹的骨玉，对洞府异宝有天然感应。',
      bonuses: { luck: 10, qiRate: 6 },
    },
  },
  {
    id: 'body',
    name: '洪荒炼体',
    shortLabel: '炼体',
    sectGroup: '洪荒炼体',
    title: '肉身可成圣',
    description: '以天地为炉、血肉为鼎，不依赖外界灵气充裕与否，肉身横渡雷劫、一力破万法。',
    passiveTitle: '不灭战躯',
    passiveSummary: '初始寿元 +30 年、心境 +10、末法灵气衰减减半、渡劫护体 +12%',
    calamityTrait: '天生克制末法时代！外界灵气越枯竭，炼体优势越明显',
    synergy2Desc: '【铜皮铁骨】心境 +8，渡劫 +10%',
    synergy3Desc: '【滴血重生】心境 +16，渡劫 +20%，修炼 +16%',
    ascensionTitle: '肉身成圣 · 拳破仙门',
    calamityHeroTitle: '力挽天倾 · 不灭武圣',
    artPath: '/art/path-body.webp',
    preferredRoots: ['sword', 'thunder', 'chaos'],
    modifiers: { lifespan: 30, heart: 10, tribulation: 12 },
    starterItem: {
      id: 'dao-item-body',
      name: '太古龙象锻骨图',
      kind: '功法',
      rarity: '灵品',
      school: 'body',
      description: '以气血淬炼筋骨皮膜的古体修秘图，雷劫难伤分毫。',
      bonuses: { heart: 8, tribulation: 8 },
    },
  },
];

export const REALM_STAGES: RealmStage[] = [
  {
    index: 0,
    name: '练气初期',
    major: '练气',
    qiRequired: 100,
    lifespanGain: 0,
    baseBreakChance: 92,
    isTribulation: false,
    flavor: '初引天地灵气入体，丹田微温，方知凡尘之外尚有仙途。',
  },
  {
    index: 1,
    name: '练气中期',
    major: '练气',
    qiRequired: 180,
    lifespanGain: 15,
    baseBreakChance: 88,
    isTribulation: false,
    flavor: '灵气贯通十二正经，耳目清明，可察百步灵机。',
  },
  {
    index: 2,
    name: '练气圆满',
    major: '练气',
    qiRequired: 280,
    lifespanGain: 20,
    baseBreakChance: 76,
    isTribulation: false,
    flavor: '丹田气海充盈欲溢，距筑就道基仅余一线之隔。',
  },
  {
    index: 3,
    name: '筑基初期',
    major: '筑基',
    qiRequired: 460,
    lifespanGain: 80,
    baseBreakChance: 78,
    isTribulation: false,
    flavor: '真元化液，道基初成，寿元大增，正式踏入修真门槛。',
  },
  {
    index: 4,
    name: '筑基圆满',
    major: '筑基',
    qiRequired: 720,
    lifespanGain: 40,
    baseBreakChance: 64,
    isTribulation: true,
    flavor: '道台稳固如山，隐有结丹异象，灵云在顶盘旋不散。',
  },
  {
    index: 5,
    name: '金丹初成',
    major: '金丹',
    qiRequired: 1100,
    lifespanGain: 180,
    baseBreakChance: 72,
    isTribulation: false,
    flavor: '一颗金丹吞入腹，始知我命不由天，御风千里如履平地。',
  },
  {
    index: 6,
    name: '金丹圆满',
    major: '金丹',
    qiRequired: 1650,
    lifespanGain: 80,
    baseBreakChance: 58,
    isTribulation: true,
    flavor: '金丹九转无瑕，丹纹隐现龙虎，碎丹成婴只在朝夕。',
  },
  {
    index: 7,
    name: '元婴真君',
    major: '元婴',
    qiRequired: 2400,
    lifespanGain: 320,
    baseBreakChance: 66,
    isTribulation: false,
    flavor: '紫府元婴出窍，神念覆盖万里山河，足可开宗立派、直面末世大劫。',
  },
  {
    index: 8,
    name: '化神尊者',
    major: '化神',
    qiRequired: 3400,
    lifespanGain: 500,
    baseBreakChance: 54,
    isTribulation: true,
    flavor: '元神与天地法则共振，言出法随，已触大道玄机。',
  },
  {
    index: 9,
    name: '炼虚合道',
    major: '炼虚',
    qiRequired: 4800,
    lifespanGain: 700,
    baseBreakChance: 50,
    isTribulation: true,
    flavor: '炼虚返真，洞穿虚空壁垒，举手投足皆带星辰气象。',
  },
  {
    index: 10,
    name: '大乘圆满',
    major: '大乘',
    qiRequired: 6500,
    lifespanGain: 900,
    baseBreakChance: 46,
    isTribulation: true,
    flavor: '大道将成，九霄天劫已在云端蓄势，过此一关即登仙籍。',
  },
];

export const REGIONS: RegionInfo[] = [
  {
    id: 'qingyun',
    name: '青云山麓',
    subtitle: '坊市云集 · 奇遇初生',
    minRealmIndex: 0,
    dangerLabel: '灵机温和',
    atmosphere: '晨雾缭绕的青峰与散修坊市之间，常有古物蒙尘、灵兽出没。',
    specialties: '坊市捡漏、古茶听闻、灵兽结缘、古丹残窟',
  },
  {
    id: 'yunxing',
    name: '陨星古墟',
    subtitle: '上古剑冢 · 残阵藏珍',
    minRealmIndex: 2,
    dangerLabel: '险中求富',
    atmosphere: '万年星辰坠落所化的苍茫废墟，断剑与残阵下埋着数不尽的传承。',
    specialties: '残阵破译、剑冢试锋、古修秘府、剑阵深层',
  },
  {
    id: 'cangming',
    name: '沧溟归墟',
    subtitle: '蜃楼浮海 · 黑市暗涌',
    minRealmIndex: 4,
    dangerLabel: '诡谲莫测',
    atmosphere: '万水归流之海眼，时有蜃楼现世，散修黑市与龙宫秘宝在此交错。',
    specialties: '海上黑市、龙宫残殿、沉龙秘船、沧溟遗泽',
  },
  {
    id: 'jiuyou',
    name: '九幽魔渊',
    subtitle: '心魔试炼 · 逆天险途',
    minRealmIndex: 6,
    dangerLabel: '九死一生',
    atmosphere: '黑雾沉浮的幽深裂谷，危险与惊世大机缘并存，唯心坚者能取真金。',
    specialties: '心魔顿悟、古魔博弈、魔渊祭坛、大能残冢',
  },
  {
    id: 'taixu',
    name: '太虚天梯',
    subtitle: '星河古路 · 因果终局',
    minRealmIndex: 8,
    dangerLabel: '天道威压',
    atmosphere: '直通仙界的九重星梯，过往所种善恶因果，皆将在此显化回响。',
    specialties: '天道垂青、星骸秘路、九霄雷劫、飞升机缘',
  },
];

export const SPIRIT_ROOTS: SpiritRoot[] = [
  {
    id: 'thunder',
    name: '紫霄天雷灵根',
    element: '雷',
    description: '罕见变异灵根，破阵渡劫如鱼得水，常引天象异动。',
    qiBonus: 18,
    luckBonus: 6,
    comprehensionBonus: 8,
    tag: 'thunder',
  },
  {
    id: 'sword',
    name: '先天庚金剑骨',
    element: '金',
    description: '生来亲近剑道，遇古剑残碑易生共鸣，锋芒毕露。',
    qiBonus: 14,
    luckBonus: 5,
    comprehensionBonus: 12,
    tag: 'sword',
  },
  {
    id: 'wood',
    name: '枯荣乙木灵根',
    element: '木',
    description: '生机绵长，通晓百草灵兽心意，寿元与炼丹机缘尤深。',
    qiBonus: 12,
    luckBonus: 10,
    comprehensionBonus: 6,
    tag: 'wood',
  },
  {
    id: 'chaos',
    name: '太初混沌残灵',
    element: '混沌',
    description: '貌似驳杂实则包罗万象，常于绝境中感应上古秘宝。',
    qiBonus: 10,
    luckBonus: 14,
    comprehensionBonus: 10,
    tag: 'chaos',
  },
  {
    id: 'water',
    name: '玄冥弱水灵根',
    element: '水',
    description: '道心如镜，推演阵法与避劫保命之能冠绝同阶。',
    qiBonus: 12,
    luckBonus: 8,
    comprehensionBonus: 14,
    tag: 'water',
  },
];

export const DESTINY_TRAITS: DestinyTrait[] = [
  {
    id: 'tianji-favored',
    name: '鸿运齐天',
    title: '锦鲤附体',
    description: '走路都能踢到储物戒，开箱鉴宝屡出惊世奇物。',
    tag: 'lucky',
    modifiers: { luck: 18, spiritStones: 40 },
  },
  {
    id: 'past-life-memory',
    name: '宿慧未昧',
    title: '大能转世',
    description: '偶有前世残片掠过识海，参悟残卷与破阵事半功倍。',
    tag: 'sage',
    modifiers: { comprehension: 18, heart: 8 },
  },
  {
    id: 'kind-heart',
    name: '慈航渡厄',
    title: '广结善缘',
    description: '生来易得生灵亲近，所种善因往往在危难之际开花结果。',
    tag: 'kind',
    modifiers: { karma: 20, luck: 10, heart: 10 },
  },
  {
    id: 'rogue-gambler',
    name: '险中求道',
    title: '天命赌徒',
    description: '偏爱剑走偏锋，黑市博弈与绝境夺宝总能嗅到一线生机。',
    tag: 'gambler',
    modifiers: { luck: 14, spiritStones: 80, heart: 6 },
  },
  {
    id: 'longevity-turtle',
    name: '灵龟吐纳',
    title: '龟息长生',
    description: '不争朝夕而争万古，天生寿元悠长，稳健熬死一众天骄。',
    tag: 'longevity',
    modifiers: { lifespan: 45, heart: 14 },
  },
  {
    id: 'artifact-affinity',
    name: '器灵共鸣',
    title: '寻宝灵童',
    description: '对古修洞府与法宝器灵有天然亲和力，极易获前辈遗泽青睐。',
    tag: 'seeker',
    modifiers: { luck: 12, comprehension: 10, spiritStones: 50 },
  },
];

export const ORIGINS: { id: string; name: string; summary: string; starterItem: ArtifactItem }[] = [
  {
    id: 'mountain-woodcutter',
    name: '青峰采药童',
    summary: '自幼入深山采药，识百草、知兽语，偶然在山崖枯松下拾得一卷残篇。',
    starterItem: {
      id: 'item-herb-pouch',
      name: '青囊药篓',
      kind: '奇物',
      rarity: '灵品',
      school: 'alchemy',
      description: '隐隐散发安神草木香，闭关与游历时皆可稳固道心。',
      bonuses: { heart: 6, luck: 4 },
    },
  },
  {
    id: 'ruined-sect-heir',
    name: '没落古宗传人',
    summary: '宗门一夜倾覆，你携半块掌门玉佩逃入红尘，誓要重续断绝的道统。',
    starterItem: {
      id: 'item-jade-token',
      name: '残缺掌门令',
      kind: '法宝',
      rarity: '灵品',
      school: 'sword',
      description: '玉纹深处封存着一丝上古宗门阵道气息。',
      bonuses: { comprehension: 8, qiRate: 8 },
    },
  },
  {
    id: 'market-appraiser',
    name: '坊市鉴宝学徒',
    summary: '在青云坊市当铺摸爬滚打三年，一眼便能辨出几分真宝与赝品。',
    starterItem: {
      id: 'item-copper-mirror',
      name: '辨灵铜镜',
      kind: '法宝',
      rarity: '灵品',
      school: 'yao',
      description: '铜面微亮时，往往预示方圆三里藏有未现世的机缘。',
      bonuses: { luck: 10 },
    },
  },
  {
    id: 'wandering-scholar',
    name: '游方落魄书生',
    summary: '十年寒窗未中榜，却在破庙避雨时读懂了壁上仙人留下的半首诗。',
    starterItem: {
      id: 'item-ink-brush',
      name: '松烟判官笔',
      kind: '法宝',
      rarity: '灵品',
      school: 'spell',
      description: '沾染了一缕文气与道韵，参悟古籍残碑颇有奇效。',
      bonuses: { comprehension: 10, heart: 4 },
    },
  },
];

export function getRegionById(id: string): RegionInfo {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[0];
}

export function getRealmByIndex(index: number): RealmStage {
  return REALM_STAGES[Math.min(Math.max(index, 0), REALM_STAGES.length - 1)];
}

export function getDaoPathById(id?: string): DaoPathInfo {
  return DAO_PATHS.find((p) => p.id === id) ?? DAO_PATHS[0];
}

export function getCalamityScenarioById(id?: CalamityScenarioId): CalamityScenarioInfo {
  return CALAMITY_SCENARIOS.find((s) => s.id === id) ?? CALAMITY_SCENARIOS[0];
}

export function computeCalamityStage(remainingYears: number, totalYears: number): CalamityStageId {
  if (totalYears <= 0) return 'prosperous';
  const ratio = Math.max(0, remainingYears) / totalYears;
  if (ratio > 0.66) return 'prosperous';
  if (ratio > 0.34) return 'omen';
  if (ratio > 0.1) return 'decline';
  return 'apocalypse';
}

/** 根据物品名称、描述与属性自动推断所属七大道统，确保旧存档与 AI 奇物皆可触发羁绊 */
export function inferItemSchool(item: ArtifactItem): DaoPathId {
  if (item.school) return item.school;
  const text = `${item.name} ${item.description}`;
  if (/剑|锋|刃|斩|庚金|剑意/.test(text)) return 'sword';
  if (/魔|煞|幽|噬|血|冥|鬼|渊/.test(text)) return 'demon';
  if (/佛|禅|莲|菩提|金刚|慈|经|钟|功德/.test(text)) return 'buddha';
  if (/妖|狐|龙|凤|龟|鹤|灵兽|鳞|尾|血脉|青丘/.test(text)) return 'yao';
  if (/体|骨|血气|拳|铠|盾|战|镇岳|不灭|铁/.test(text)) return 'body';
  if (/丹|药|鼎|炉|草|阵|壶|茶|棋|囊/.test(text)) return 'alchemy';
  if (/雷|符|星|笔|印|镜|箓|法|天机|太虚/.test(text)) return 'spell';

  const b = item.bonuses ?? {};
  if ((b.tribulation ?? 0) >= 8) return 'spell';
  if ((b.heart ?? 0) >= 8) return 'buddha';
  if ((b.comprehension ?? 0) >= 8) return 'sword';
  if ((b.qiRate ?? 0) >= 8) return 'alchemy';
  if ((b.luck ?? 0) >= 8) return 'yao';
  return 'spell';
}
