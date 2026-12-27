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
    summary: '三百六十载后天道崩毁，历经四重时代异变。可于劫前飞升，或在踏入七阶大境（元婴/神藏/魔婴/罗汉/妖王）后以身镇劫、改天换命。',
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
    description: '苍穹裂隙已现，灵气近乎枯竭（闭关 -45%）。唯冲刺飞升，或达七阶大境（元婴/神藏/魔婴/罗汉/妖王）于归零时以身镇劫！',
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

interface RealmOverride {
  name: string;
  major: string;
  flavor: string;
}

/** 殊途同归：五大宗脉各自独立的 11 阶境界体系（索引 0~10 一一对应，数值平衡一致） */
const PATH_REALM_OVERRIDES: Partial<Record<DaoPathId, RealmOverride[]>> = {
  body: [
    { name: '锻皮初成', major: '锻皮', flavor: '初引气血洗练皮膜，肌理紧韧，寻常兵刃已难伤分毫。' },
    { name: '淬筋贯力', major: '锻皮', flavor: '周身大筋如弓弦绷响，举手投足皆带破风雷音。' },
    { name: '易髓圆满', major: '锻皮', flavor: '骨髓生霞、气血沸腾如汞，已臻凡躯肉身极致。' },
    { name: '锻骨初境', major: '锻骨', flavor: '周身骨骼泛起玉质铜光，寿元大增，正式踏入古体修门槛。' },
    { name: '铜骨圆满', major: '锻骨', flavor: '百骨齐鸣隐现龙象虚影，距换血重塑仅余一线之隔。' },
    { name: '换血初成', major: '换血', flavor: '气血化作赤金真血，一滴可压山岳，百毒与寒煞难侵。' },
    { name: '金血圆满', major: '换血', flavor: '脏腑生辉、真血九转如潮，破开肉身神藏只在朝夕。' },
    { name: '神藏武尊', major: '神藏', flavor: '肉身五大神藏洞开，气血冲霄万里，足可硬撼末世大劫。' },
    { name: '涅槃战躯', major: '涅槃', flavor: '气血焚天涅槃，断骨重生，已触洪荒不灭大道玄机。' },
    { name: '不灭金身', major: '不灭', flavor: '万法难侵、星辰难碎，一步踏出虚空随之震颤生裂。' },
    { name: '肉身成圣', major: '武圣', flavor: '洪荒圣体大成，九霄天劫已在云端蓄势，一拳破之即证武圣飞升。' },
  ],
  demon: [
    { name: '引煞初期', major: '引煞', flavor: '初纳幽冥浊煞入体，经脉微寒，方知顺天为凡、逆天成魔。' },
    { name: '聚煞中期', major: '引煞', flavor: '魔煞盘踞气海，杀意凝而不散，百步之外可慑心神。' },
    { name: '炼煞圆满', major: '引煞', flavor: '浑身魔煞充盈欲溢，只待凝结本命太古魔种。' },
    { name: '凝魔初成', major: '凝魔', flavor: '魔种扎根丹田，寿元大增，正式踏入真魔道途。' },
    { name: '魔种圆满', major: '凝魔', flavor: '魔渊暗涌成潮，魔种生纹，隐有结成魔丹之象。' },
    { name: '魔丹初成', major: '魔丹', flavor: '一颗玄冥魔丹镇丹田，吞灵炼煞，御风千里如履平地。' },
    { name: '魔丹圆满', major: '魔丹', flavor: '魔丹九转漆黑生光，碎丹化魔婴只在朝夕之间。' },
    { name: '魔婴老祖', major: '魔婴', flavor: '紫府魔婴出窍，煞威覆盖万里山河，足可开魔宗、撼末世大劫。' },
    { name: '天魔尊者', major: '天魔', flavor: '魔念与天地劫煞共振，言出煞随，万魔闻风俯首。' },
    { name: '劫魔合道', major: '劫魔', flavor: '以劫为食、吞噬虚空壁垒，举手投足皆动天象。' },
    { name: '太古魔尊', major: '魔尊', flavor: '万古魔道将成，九霄天劫已在云端蓄势，破此一关即登魔尊绝巅。' },
  ],
  buddha: [
    { name: '初定闻法', major: '禅定', flavor: '初坐蒲团息妄念，眉心生暖，方悟尘世苦海之外另有彼岸。' },
    { name: '息心禅定', major: '禅定', flavor: '灵台如明镜无尘，呼吸吐纳皆合古刹梵音节律。' },
    { name: '禅心圆满', major: '禅定', flavor: '心湖止水生莲，距证得无漏禅基仅余一念豁然。' },
    { name: '禅基初证', major: '禅基', flavor: '佛元化甘露润百脉，寿元大增，百邪与心魔难近其身。' },
    { name: '慧海圆满', major: '禅基', flavor: '慧光充盈识海，隐有金纹舍利在紫府凝聚成形。' },
    { name: '舍利初成', major: '舍利', flavor: '一颗琉璃舍利照丹田，功德加身，慈航渡厄。' },
    { name: '舍利圆满', major: '舍利', flavor: '舍利九转放毫光，降伏心魔证罗汉果位只在朝夕。' },
    { name: '金刚罗汉', major: '罗汉', flavor: '丈六金身初显，佛光普照万里山河，足可慈航镇劫。' },
    { name: '慈航菩萨', major: '菩萨', flavor: '宏愿共振天地法则，一念莲开，万劫难染清净本心。' },
    { name: '涅槃妙觉', major: '妙觉', flavor: '破除虚空妄相，洞见万古因果轮回，功德无量。' },
    { name: '大日如来', major: '佛陀', flavor: '佛果圆满在即，九霄金莲绽放，渡此大劫即证无上正觉。' },
  ],
  yao: [
    { name: '启灵初期', major: '启灵', flavor: '血脉微温初开灵智，吐纳月华，感应山川草木真意。' },
    { name: '通脉中期', major: '启灵', flavor: '妖力贯通四肢百骸，耳目通灵，可辨百里奇珍气息。' },
    { name: '启灵圆满', major: '启灵', flavor: '妖气充盈欲蜕凡胎，已至凝聚本命妖丹前夜。' },
    { name: '妖丹初结', major: '妖丹', flavor: '腹中凝出温润妖丹，寿元大增，可御妖风行千里。' },
    { name: '妖丹圆满', major: '妖丹', flavor: '妖丹莹润如月，血脉隐隐沸腾，即将褪骨化形。' },
    { name: '化形初成', major: '化形', flavor: '褪去凡兽桎梏化作道体，太古血脉灵纹流转周身。' },
    { name: '化形圆满', major: '化形', flavor: '妖躯与道体彻底圆融，太古真灵虚影呼之欲出。' },
    { name: '真灵妖王', major: '妖王', flavor: '太古真灵法相显化万里，统御万灵，足可直面末世大劫。' },
    { name: '返祖妖尊', major: '妖尊', flavor: '血脉返祖直溯洪荒，一声长啸震动天地灵脉。' },
    { name: '混元妖帝', major: '妖帝', flavor: '妖纹洞穿虚空壁垒，日月星辰皆随血脉呼吸吞吐。' },
    { name: '齐天妖圣', major: '妖圣', flavor: '太古妖圣血脉大成，直面九霄天劫，破之即证万灵之尊。' },
  ],
};

export function getRegionById(id: string): RegionInfo {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[0];
}

export function getRealmByIndex(index: number, daoPathId?: DaoPathId): RealmStage {
  const safeIdx = Math.min(Math.max(index, 0), REALM_STAGES.length - 1);
  const base = REALM_STAGES[safeIdx];
  const override = daoPathId ? PATH_REALM_OVERRIDES[daoPathId]?.[safeIdx] : undefined;
  if (!override) return base;
  return {
    ...base,
    name: override.name,
    major: override.major,
    flavor: override.flavor,
  };
}

export function getRealmStagesForPath(daoPathId?: DaoPathId): RealmStage[] {
  return REALM_STAGES.map((_, idx) => getRealmByIndex(idx, daoPathId));
}

export function getRealmLadderSummary(daoPathId?: DaoPathId): string {
  const majors: string[] = [];
  for (let i = 0; i < REALM_STAGES.length; i += 1) {
    const m = getRealmByIndex(i, daoPathId).major;
    if (!majors.includes(m)) majors.push(m);
  }
  return majors.join(' → ');
}

export function getPathCultivationTerms(daoPathId?: DaoPathId): {
  energyLabel: string;
  meditateVerb: string;
  meditateHeadline: (duration: MeditationDuration, isEpiphany: boolean) => string;
  meditateBody: (duration: MeditationDuration, realmName: string, isEpiphany: boolean) => string;
} {
  if (daoPathId === 'body') {
    return {
      energyLabel: '气血锻体',
      meditateVerb: '锻体打磨',
      meditateHeadline: (d, ep) =>
        d === 15
          ? ep
            ? '深闭锻躯十五载 · 血气通神'
            : '深闭锻躯十五载 · 筋骨如龙'
          : d === 5
            ? ep
              ? '闭关淬体五载 · 气血沸腾'
              : '闭关淬体五载 · 肉身大进'
            : ep
              ? '锻体顿悟 · 血气贯脉'
              : '打磨筋骨 · 气血微涨',
      meditateBody: (d, realmName, ep) =>
        ep
          ? `历时 ${d} 年苦熬肉身，你于极限之中破开气血枷锁，对「${realmName}」的肉身玄机豁然贯通，血气轰鸣如江河奔涌！`
          : `你于静室运转气血搬运周天 ${d} 载，锤炼筋骨皮膜，肉身根基与心境愈发沉厚。`,
    };
  }
  if (daoPathId === 'demon') {
    return {
      energyLabel: '魔元煞气',
      meditateVerb: '炼煞闭关',
      meditateHeadline: (d, ep) =>
        d === 15
          ? ep
            ? '深闭炼煞十五载 · 魔心通天'
            : '深闭炼煞十五载 · 魔威大涨'
          : d === 5
            ? ep
              ? '闭关吞煞五载 · 魔念生莲'
              : '闭关吞煞五载 · 魔渊翻涌'
            : ep
              ? '魔心顿悟 · 煞元暴涨'
              : '吐纳煞气 · 魔元渐盛',
      meditateBody: (d, realmName, ep) =>
        ep
          ? `历时 ${d} 年引天地浊煞炼心，你一念斩破桎梏，对「${realmName}」的逆天魔理洞若观火，滚滚魔元汹涌灌入气海！`
          : `你于幽室吞吐天地煞气 ${d} 载，魔元愈发凝练霸道，修为稳步攀升。`,
    };
  }
  if (daoPathId === 'buddha') {
    return {
      energyLabel: '禅心佛元',
      meditateVerb: '禅定悟法',
      meditateHeadline: (d, ep) =>
        d === 15
          ? ep
            ? '面壁十五载 · 拈花顿悟'
            : '面壁十五载 · 佛光盈海'
          : d === 5
            ? ep
              ? '坐禅五载 · 慧镜明心'
              : '坐禅五载 · 佛元日隆'
            : ep
              ? '禅定顿悟 · 心莲绽放'
              : '静坐参禅 · 妄念渐消',
      meditateBody: (d, realmName, ep) =>
        ep
          ? `历时 ${d} 年枯坐参禅，你忽闻心湖梵音大作，对「${realmName}」的般若妙谛豁然开朗，佛元金光遍照周身！`
          : `你于蒲团之上息心禅定 ${d} 载，杂念涤尽，佛元与道心同步精进。`,
    };
  }
  if (daoPathId === 'yao') {
    return {
      energyLabel: '血脉妖力',
      meditateVerb: '吐纳月华',
      meditateHeadline: (d, ep) =>
        d === 15
          ? ep
            ? '蛰伏十五载 · 血脉返祖'
            : '蛰伏十五载 · 妖力澎湃'
          : d === 5
            ? ep
              ? '浴月五载 · 真灵初鸣'
              : '浴月五载 · 妖元渐厚'
            : ep
              ? '血脉顿悟 · 月华洗髓'
              : '吞吐月华 · 妖力微盈',
      meditateBody: (d, realmName, ep) =>
        ep
          ? `历时 ${d} 年汲取日月精华，你体内太古真灵血脉骤然苏醒，对「${realmName}」的蜕变玄机了然于胸，妖力暴涨！`
          : `你于山林静处吐纳月华 ${d} 载，血脉灵纹愈发清晰，修为稳步增长。`,
    };
  }
  return {
    energyLabel: '当前境界',
    meditateVerb: '闭关吐纳',
    meditateHeadline: (d, ep) =>
      d === 15
        ? ep
          ? '深闭十五载 · 大道顿悟'
          : '深闭十五载 · 岁月如梭'
        : d === 5
          ? ep
            ? '中闭五载 · 灵台生花'
            : '中闭五载 · 气海大盈'
          : ep
            ? '静室顿悟 · 灵台生花'
            : '闭关吐纳 · 气海微盈',
    meditateBody: (d, realmName, ep) =>
      ep
        ? `历时 ${d} 年闭关运转周天，你对「${realmName}」的玄机豁然贯通，灵气如鲸吞般涌入丹田！`
        : `你于静室潜心吐纳 ${d} 载，引四方灵气入体，杂念渐消，修为稳步长进。`,
  };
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
