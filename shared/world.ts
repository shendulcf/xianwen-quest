import type {
  ArtifactItem,
  DestinyTrait,
  ItemRarity,
  RealmStage,
  RegionInfo,
  SpiritRoot,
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
    flavor: '紫府元婴出窍，神念覆盖万里山河，足可开宗立派。',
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
