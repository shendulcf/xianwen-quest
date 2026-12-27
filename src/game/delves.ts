import type {
  ArtifactItem,
  ChronicleEntry,
  DelveState,
  PlayerState,
  RealmRegionId,
} from '../../shared/types.js';
import {
  TRAVEL_PACES,
  getRealmByIndex,
  getRegionById,
  inferItemSchool,
} from '../../shared/world.js';
import { computeDerivedStats } from './engine.js';
import { advanceWorldTime, getAdjustedTimeCost } from './calamity.js';

interface DelveTemplate {
  id: string;
  regionId: RealmRegionId;
  name: string;
  layers: [string, string, string];
  deepRelic: (realmIndex: number) => ArtifactItem;
}

const DELVE_TEMPLATES: Record<RealmRegionId, DelveTemplate> = {
  qingyun: {
    id: 'delve-qingyun-pill',
    regionId: 'qingyun',
    name: '青云古丹残窟',
    layers: [
      '你在藤蔓掩映的崖缝里发现一座坍塌半边的古丹门遗址。外殿丹架上散落着些许保存尚佳的灵石与聚气草，空气中飘着清甜丹香。',
      '推开布满青苔的石门进入中殿，一座未冷的紫铜丹炉下压着成箱灵晶，但炉壁阵纹忽明忽暗，随时可能引爆残留丹火！',
      '踏入最深处的丹尊秘室，玉台之上竟悬着一枚流转青光的稀世宝物，四周禁制如雷网交错，取走它便是天大造化，失手则前功尽弃！',
    ],
    deepRelic: () => ({
      id: `delve-relic-qy-${Date.now().toString(36)}`,
      name: '青云蕴灵丹炉',
      kind: '法宝',
      rarity: '玄品',
      description: '古丹门镇派小炉，随身温养即可加速灵气炼化并滋养道心。',
      bonuses: { qiRate: 16, heart: 8, luck: 6 },
    }),
  },
  yunxing: {
    id: 'delve-yunxing-sword',
    regionId: 'yunxing',
    name: '陨星剑阵深渊',
    layers: [
      '星陨大坑边缘露出一阶通往地底的青石剑梯。外层石室陈列着数块星铁原矿与前人遗落的灵石袋，剑气尚算温和。',
      '顺着剑梯深入中层剑池，数百柄残剑嗡鸣成阵，池底闪烁着大片星髓灵光，剑风割面生疼，却也藏着惊人机缘！',
      '剑池最深处矗立着一座上古剑尊玉座，座前悬浮着一卷星辉缭绕的剑道至宝，凌厉剑意已将空气割出细密裂痕！',
    ],
    deepRelic: () => ({
      id: `delve-relic-yx-${Date.now().toString(36)}`,
      name: '星陨流光剑匣',
      kind: '法宝',
      rarity: '地品',
      description: '内藏七口天外陨铁飞剑，悟剑破阵无往不利，渡劫亦可御雷。',
      bonuses: { qiRate: 20, comprehension: 14, tribulation: 12 },
    }),
  },
  cangming: {
    id: 'delve-cangming-ship',
    regionId: 'cangming',
    name: '沧溟沉龙古船',
    layers: [
      '潮汐裂开一条海底秘道，一艘百丈长的上古楼船静卧珊瑚丛中。甲板舱房里堆着满满当当的灵珠与灵石，海兽尚未察觉。',
      '下潜至中层藏宝舱，水压骤增且暗藏蜃气幻阵，但满地闪烁着龙宫制式的上品灵晶与灵液玉壶，令人心动不已！',
      '船底龙骨秘室内，一颗拳头大小的避水灵珠正照亮整座沉船，隐隐传出太古沧溟的呼唤，而一缕护船水煞也在暗中苏醒！',
    ],
    deepRelic: () => ({
      id: `delve-relic-cm-${Date.now().toString(36)}`,
      name: '沧溟镇海龙珠',
      kind: '奇物',
      rarity: '天品',
      description: '沉龙古船核心重宝，纳百川灵气于方寸，令主人在秘境中屡逢大运。',
      bonuses: { luck: 18, qiRate: 20, heart: 12 },
    }),
  },
  jiuyou: {
    id: 'delve-jiuyou-altar',
    regionId: 'jiuyou',
    name: '九幽古魔秘坛',
    layers: [
      '黑雾散开一角，露出半截埋于玄岩中的上古魔坛。外环石阶散落着精纯玄煞灵石与凝神香灰，心魔威压尚可承受。',
      '步入祭坛中圈，幽紫魂火熊熊燃起，石柱缝隙间渗出珍稀魔渊灵髓，稍有不慎便会引动怨灵反扑！',
      '登临祭坛最高处，一尊封印着上古大能感悟的漆黑灵印静静悬浮，夺之可逆天改命，败则元神受创！',
    ],
    deepRelic: () => ({
      id: `delve-relic-jy-${Date.now().toString(36)}`,
      name: '九幽镇魔古印',
      kind: '法宝',
      rarity: '天品',
      description: '以魔制魔的上古大印，镇压心魔雷劫如履平地，霸道绝伦。',
      bonuses: { heart: 20, tribulation: 20, qiRate: 18 },
    }),
  },
  taixu: {
    id: 'delve-taixu-starroad',
    regionId: 'taixu',
    name: '太虚星骸古路',
    layers: [
      '星云裂口深处浮现一条残破的仙界驿道。入口石亭中飘浮着数缕温和星砂与上古灵晶，轻轻一挥袖便可收入囊中。',
      '踏入古路中段，虚空罡风如刀削骨，但脚下每一块碎裂仙砖都蕴含磅礴大道法则，收益已然翻倍！',
      '古路尽头立着一座半塌仙门，门楣上嵌着一枚流转万丈霞光的仙界至宝，天道威压如山压顶，敢不敢伸手一搏？',
    ],
    deepRelic: () => ({
      id: `delve-relic-tx-${Date.now().toString(36)}`,
      name: '太虚鸿蒙仙鉴',
      kind: '法宝',
      rarity: '仙品',
      description: '仙门遗落的鸿蒙宝鉴，映照万千天机，飞升渡劫与吐纳皆臻极致。',
      bonuses: { qiRate: 30, luck: 18, comprehension: 18, tribulation: 24 },
    }),
  },
};

function computeDeepSuccessChance(player: PlayerState, nextDepth: 2 | 3): number {
  const derived = computeDerivedStats(player);
  const base = nextDepth === 2 ? 70 : 50;
  const statBoost =
    Math.round((derived.luck - 20) * 0.45) +
    Math.round((derived.comprehension - 20) * 0.35) +
    Math.round((derived.heart - 20) * 0.25);
  const destinyBonus =
    player.destiny.tag === 'gambler' || player.destiny.tag === 'lucky' ? 8 : 0;
  const paceBonus = TRAVEL_PACES[player.travelPace]?.delveBonus ?? 0;
  return Math.round(
    Math.max(20, Math.min(95, base + statBoost + destinyBonus + derived.delveBonus + paceBonus)),
  );
}

export function startDelve(player: PlayerState): DelveState {
  const tpl = DELVE_TEMPLATES[player.currentRegion] ?? DELVE_TEMPLATES.qingyun;
  const realm = getRealmByIndex(player.realmIndex);
  const baseQi = Math.max(35, Math.round(realm.qiRequired * 0.2));
  const baseStones = 45 + player.realmIndex * 28;

  return {
    delveId: tpl.id,
    name: tpl.name,
    regionId: player.currentRegion,
    depth: 1,
    maxDepth: 3,
    lootQi: baseQi,
    lootStones: baseStones,
    log: [`踏入「${tpl.name}」外层，先稳稳收下 ${baseQi} 修为灵机与 ${baseStones} 灵石。`],
    currentNarrative: tpl.layers[0],
    deepRiskChance: computeDeepSuccessChance(player, 2),
  };
}

export interface DelveStepResult {
  nextPlayer: PlayerState;
  finished: boolean;
  succeeded: boolean;
  headline: string;
  body: string;
  deltaSummary: string[];
  tone: ChronicleEntry['tone'];
  triggeredCalamityFinale?: boolean;
}

export function pushDeeperInDelve(player: PlayerState): DelveStepResult {
  const delve = player.activeDelve;
  if (!delve) {
    throw new Error('No active delve');
  }
  const tpl = DELVE_TEMPLATES[delve.regionId] ?? DELVE_TEMPLATES.qingyun;
  const nextDepth = (delve.depth + 1) as 2 | 3;
  const chanceNow = computeDeepSuccessChance(player, nextDepth);
  const rolled = Math.random() * 100;
  const succeeded = rolled < chanceNow;

  if (!succeeded) {
    const yearsCost = getAdjustedTimeCost(2, player.travelPace);
    const keptQi = Math.round(delve.lootQi * 0.45);
    const keptStones = Math.round(delve.lootStones * 0.45);
    const region = getRegionById(delve.regionId);
    const headline = `${delve.name} · 禁制反噬惊险脱身`;
    const body = `你试图闯入第 ${nextDepth} 层，却触发了潜藏的古修杀阵！千钧一发之际你弃去大半战利品催动遁光冲出秘境，好在保住性命，仍带回了一小部分收获。`;
    const entry: ChronicleEntry = {
      id: `delve-fail-${Date.now().toString(36)}`,
      age: player.age + yearsCost,
      regionName: region.name,
      title: headline,
      summary: body,
      tone: 'peril',
    };
    const baseNext: PlayerState = {
      ...player,
      qi: player.qi + keptQi,
      spiritStones: player.spiritStones + keptStones,
      heart: Math.max(6, player.heart - 4),
      activeDelve: null,
      chronicle: [entry, ...player.chronicle].slice(0, 60),
      turnCount: player.turnCount + 1,
      opportunitiesMet: player.opportunitiesMet + 1,
    };
    const timeRes = advanceWorldTime(baseNext, yearsCost);
    return {
      nextPlayer: timeRes.nextPlayer,
      finished: true,
      succeeded: false,
      headline,
      body,
      deltaSummary: [`带回修为 +${keptQi}`, `带回灵石 +${keptStones}`, '心境 -4', `耗时 ${yearsCost} 年`],
      tone: 'peril',
      triggeredCalamityFinale: timeRes.triggeredCalamityFinale,
    };
  }

  // 深入成功！
  const bonusQi = Math.round(delve.lootQi * (nextDepth === 2 ? 1.15 : 1.35));
  const bonusStones = Math.round(delve.lootStones * (nextDepth === 2 ? 1.1 : 1.35));
  const nextLootQi = delve.lootQi + bonusQi;
  const nextLootStones = delve.lootStones + bonusStones;

  if (nextDepth === 3) {
    const yearsCost = getAdjustedTimeCost(2, player.travelPace);
    const rawRelic = tpl.deepRelic(player.realmIndex);
    const relic: ArtifactItem = { ...rawRelic, school: inferItemSchool(rawRelic) };
    const alreadyHas = player.items.some((i) => i.name === relic.name);
    const derived = computeDerivedStats(player);
    const finalQi = Math.round((nextLootQi + (alreadyHas ? 180 : 0)) * (1 + derived.qiRateBonus / 100));
    const nextItems = alreadyHas ? [...player.items] : [...player.items, relic];
    const region = getRegionById(delve.regionId);
    const headline = `${delve.name} · 满载而归得秘宝`;
    const body = alreadyHas
      ? `你势如破竹杀穿三层禁制！最深处至宝与你已有同名宝物共鸣，化作磅礴灵力尽数融入丹田，可谓泼天大运！`
      : `你顶住重重禁制踏破最深秘室，成功将镇境至宝「${relic.name}」（${relic.rarity}${relic.kind}）与满袋灵财一举收入囊中！`;

    const entry: ChronicleEntry = {
      id: `delve-win-${Date.now().toString(36)}`,
      age: player.age + yearsCost,
      regionName: region.name,
      title: headline,
      summary: body,
      tone: 'fortune',
    };

    const baseNext: PlayerState = {
      ...player,
      qi: player.qi + finalQi,
      spiritStones: player.spiritStones + nextLootStones,
      luck: player.luck + 4,
      items: nextItems,
      activeDelve: null,
      chronicle: [entry, ...player.chronicle].slice(0, 60),
      turnCount: player.turnCount + 1,
      opportunitiesMet: player.opportunitiesMet + 1,
    };
    const timeRes = advanceWorldTime(baseNext, yearsCost);

    const deltaSummary = [`修为 +${finalQi}`, `灵石 +${nextLootStones}`, '气运 +4', `耗时 ${yearsCost} 年`];
    if (!alreadyHas) deltaSummary.push(`获宝「${relic.name}」`);

    return {
      nextPlayer: timeRes.nextPlayer,
      finished: true,
      succeeded: true,
      headline,
      body,
      deltaSummary,
      tone: 'fortune',
      triggeredCalamityFinale: timeRes.triggeredCalamityFinale,
    };
  }

  // 抵达第 2 层
  const nextDelve: DelveState = {
    ...delve,
    depth: 2,
    lootQi: nextLootQi,
    lootStones: nextLootStones,
    currentNarrative: tpl.layers[1],
    deepRiskChance: computeDeepSuccessChance(player, 3),
    log: [
      ...delve.log,
      `巧破中层禁制！暂存收获暴涨至 ${nextLootQi} 修为灵机与 ${nextLootStones} 灵石，前方隐约传出镇境至宝的波动。`,
    ],
  };

  return {
    nextPlayer: {
      ...player,
      activeDelve: nextDelve,
    },
    finished: false,
    succeeded: true,
    headline: `${delve.name} · 破入第 2 层`,
    body: tpl.layers[1],
    deltaSummary: [`暂存修为 ${nextLootQi}`, `暂存灵石 ${nextLootStones}`],
    tone: 'fortune',
  };
}

export function retreatFromDelve(player: PlayerState): DelveStepResult {
  const delve = player.activeDelve;
  if (!delve) {
    throw new Error('No active delve');
  }
  const yearsCost = getAdjustedTimeCost(1, player.travelPace);
  const derived = computeDerivedStats(player);
  const finalQi = Math.round(delve.lootQi * (1 + derived.qiRateBonus / 100));
  const region = getRegionById(delve.regionId);
  const headline = `${delve.name} · 见好就收稳妥而归`;
  const body = `你深谙「过犹不及」之道，在第 ${delve.depth} 层止步收手，带着满满战利品从容撤出秘境，道心愈发沉稳。`;
  const entry: ChronicleEntry = {
    id: `delve-exit-${Date.now().toString(36)}`,
    age: player.age + yearsCost,
    regionName: region.name,
    title: headline,
    summary: body,
    tone: 'insight',
  };

  const baseNext: PlayerState = {
    ...player,
    qi: player.qi + finalQi,
    spiritStones: player.spiritStones + delve.lootStones,
    heart: player.heart + 3,
    activeDelve: null,
    chronicle: [entry, ...player.chronicle].slice(0, 60),
    turnCount: player.turnCount + 1,
    opportunitiesMet: player.opportunitiesMet + 1,
  };
  const timeRes = advanceWorldTime(baseNext, yearsCost);

  return {
    nextPlayer: timeRes.nextPlayer,
    finished: true,
    succeeded: true,
    headline,
    body,
    deltaSummary: [`修为 +${finalQi}`, `灵石 +${delve.lootStones}`, '心境 +3', `耗时 ${yearsCost} 年`],
    tone: 'insight',
    triggeredCalamityFinale: timeRes.triggeredCalamityFinale,
  };
}
