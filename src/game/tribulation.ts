import type {
  ArtifactItem,
  ChronicleEntry,
  PlayerState,
  TribulationState,
} from '../../shared/types.js';
import {
  REALM_STAGES,
  getDaoPathById,
  getRealmByIndex,
  getRegionById,
  inferItemSchool,
} from '../../shared/world.js';
import { applyMajorBreakthroughNatalGrowth, computeDerivedStats } from './engine.js';
import { advanceWorldTime } from './calamity.js';

export type TribulationActionId = 'artifact' | 'pill' | 'karma' | 'temper';

export interface TribulationActionOption {
  id: TribulationActionId;
  label: string;
  hint: string;
  available: boolean;
  reason?: string;
  chanceLabel: string;
}

const BOLT_NAMES: Record<1 | 2 | 3, { name: string; desc: string }> = {
  1: {
    name: '第一重 · 风火裂空劫',
    desc: '乌云压顶百里，赤金风火夹杂初道天雷滚滚砸落，试炼修士护体真元与法宝根基。',
  },
  2: {
    name: '第二重 · 九幽心魔劫',
    desc: '雷云化作万千过往执念幻影扑入识海，天雷直击灵台，唯道心澄澈或善因深厚者可稳守本心。',
  },
  3: {
    name: '第三重 · 紫霄本源劫',
    desc: '苍穹裂开一线，一道凝聚天地法则的紫霄神雷轰然降世！挺过此劫，便鱼跃龙门、逆天改命！',
  },
};

const CALAMITY_BOLT_NAMES: Record<1 | 2 | 3, { name: string; desc: string }> = {
  1: {
    name: '第一劫 · 苍穹裂隙波',
    desc: '万里苍穹撕开赤红裂隙，崩碎的灵脉洪流倒灌天地！需以本命灵槽与所修大道稳住界域根基。',
  },
  2: {
    name: '第二劫 · 末法归墟潮',
    desc: '天地灵气疯狂抽离，万物生机随之凋零，无数古修陨落残念化作心魔席卷识海。',
  },
  3: {
    name: '第三劫 · 纪元寂灭雷',
    desc: '终末纪元的最后一击轰然垂落！挡下此劫便能以身补天、重开灵气盛世并功成飞升！',
  },
};

const GUARD_KARMA_KEYS = [
  'fox-repaid',
  'cleaned-blade',
  'bell-awakened',
  'demon-repaid',
  'chess-reunion',
  'granny-repaid',
  'kun-hatched',
  'smith-repaid',
];

export function getBoltMeta(round: 1 | 2 | 3, isCalamityFinale = false) {
  return isCalamityFinale ? CALAMITY_BOLT_NAMES[round] : BOLT_NAMES[round];
}

export function findKarmaGuard(player: PlayerState): { id: string; label: string } | null {
  for (const key of GUARD_KARMA_KEYS) {
    if (player.karmaFlags[key]) {
      return { id: key, label: player.karmaFlags[key].label };
    }
  }
  return null;
}

export function findTribulationPill(player: PlayerState): ArtifactItem | null {
  return (
    player.items.find((i) => i.consumable && (i.bonuses?.tribulation ?? 0) > 0) ?? null
  );
}

export function beginTribulation(player: PlayerState): PlayerState {
  const isFinalAscension = player.realmIndex >= REALM_STAGES.length - 1;
  const nextRealm = isFinalAscension ? undefined : getRealmByIndex(player.realmIndex + 1, player.daoPathId);
  const daoPath = getDaoPathById(player.daoPathId);
  const derived = computeDerivedStats(player);

  const initialIntegrity = Math.min(
    100,
    Math.max(60, 74 + Math.round((derived.heart - 20) * 0.4) + Math.round(derived.tribulationBonus * 0.4)),
  );

  const state: TribulationState = {
    targetRealmName: isFinalAscension ? daoPath.ascensionTitle : (nextRealm?.name ?? '下一大境'),
    isFinalAscension,
    isCalamityFinale: false,
    round: 1,
    integrity: initialIntegrity,
    lightningBoon: 0,
    usedKarmaGuard: false,
    log: [],
  };

  return {
    ...player,
    activeTribulation: state,
  };
}

export function getTribulationOptions(player: PlayerState): TribulationActionOption[] {
  const trib = player.activeTribulation;
  if (!trib) return [];
  const derived = computeDerivedStats(player);
  const daoPath = derived.daoPath;
  const pill = findTribulationPill(player);
  const karmaGuard = findKarmaGuard(player);

  const roundPenalty = trib.round === 1 ? 0 : trib.round === 2 ? 8 : 14;
  const finaleOffset = trib.isCalamityFinale ? Math.min(12, Math.max(-8, (player.realmIndex - 8) * 6)) : 0;

  const artifactChance = Math.round(
    Math.max(
      30,
      Math.min(
        96,
        66 -
          roundPenalty +
          finaleOffset +
          Math.round((derived.comprehension - 20) * 0.35) +
          Math.round((derived.heart - 20) * 0.3) +
          derived.tribulationBonus,
      ),
    ),
  );

  const temperBonus =
    (player.spiritRoot.tag === 'thunder' ? 18 : 0) +
    (player.daoPathId === 'body' || player.daoPathId === 'demon' ? 10 : 0);

  const temperChance = Math.round(
    Math.max(
      24,
      Math.min(
        88,
        46 -
          roundPenalty +
          finaleOffset +
          Math.round((derived.luck - 20) * 0.5) +
          temperBonus +
          Math.round(derived.tribulationBonus * 0.6),
      ),
    ),
  );

  return [
    {
      id: 'artifact',
      label: trib.isCalamityFinale
        ? `催动「${daoPath.shortLabel}」本命灵槽硬撼灭世劫波`
        : `催动「${daoPath.shortLabel}」本命灵槽法宝硬抗天雷`,
      hint: derived.natalInfo.item
        ? `以本命「${derived.natalInfo.item.name}」与流派羁绊稳健御劫`
        : '稳健应劫，依据本命灵槽加成与悟性/道心化解雷威',
      available: true,
      chanceLabel: `稳妥成算约 ${artifactChance}%`,
    },
    {
      id: 'pill',
      label: pill ? `吞服「${pill.name}」稳固神台` : '吞服护心定劫丹药',
      hint: pill
        ? '消耗该丹药，极高概率安稳渡过本重并回复 18 点道心稳固度'
        : '行囊中暂无护心/定劫丹药',
      available: Boolean(pill),
      reason: pill ? undefined : '暂无护道丹药',
      chanceLabel: '稳过 + 回稳固',
    },
    {
      id: 'karma',
      label: karmaGuard ? `唤动因果「${karmaGuard.label}」跨界护道` : '唤动过往深厚因果护道',
      hint:
        karmaGuard && !trib.usedKarmaGuard
          ? '昔日善因显化替你挡下整重劫威（每次渡劫限用 1 次，必成！）'
          : trib.usedKarmaGuard
            ? '本次渡劫已借过一次因果庇佑'
            : '尚未结成足以抗劫的深厚因果',
      available: Boolean(karmaGuard) && !trib.usedKarmaGuard,
      reason: trib.usedKarmaGuard ? '本劫已用' : karmaGuard ? undefined : '尚无护道因果',
      chanceLabel: '因果显化 · 必过',
    },
    {
      id: 'temper',
      label: trib.isCalamityFinale
        ? '逆引灭世劫煞炼体补天（高险高报）'
        : '逆行引紫霄神雷入体淬骨',
      hint:
        temperBonus > 0
          ? '灵根/大道加成！成功叠加「劫雷造化」，失败则重创道心稳固度'
          : '高风险高回报：成功叠加「雷劫造化」破境获逆天额外奖赏，失败则重创稳固度',
      available: true,
      chanceLabel: `险中求富约 ${temperChance}%`,
    },
  ];
}

export interface TribulationStepResult {
  nextPlayer: PlayerState;
  finished: boolean;
  succeeded: boolean;
  boltSucceeded: boolean;
  headline: string;
  body: string;
  deltaSummary: string[];
  tone: ChronicleEntry['tone'];
}

export function executeTribulationRound(
  player: PlayerState,
  action: TribulationActionId,
): TribulationStepResult {
  const trib = player.activeTribulation;
  if (!trib) throw new Error('No active tribulation');

  const derived = computeDerivedStats(player);
  const daoPath = derived.daoPath;
  const bolt = getBoltMeta(trib.round, Boolean(trib.isCalamityFinale));
  const options = getTribulationOptions(player);
  const chosen = options.find((o) => o.id === action);
  const roundPenalty = trib.round === 1 ? 0 : trib.round === 2 ? 8 : 14;
  const finaleOffset = trib.isCalamityFinale ? Math.min(12, Math.max(-8, (player.realmIndex - 8) * 6)) : 0;

  let nextItems = [...player.items];
  let integrity = trib.integrity;
  let lightningBoon = trib.lightningBoon;
  let usedKarmaGuard = trib.usedKarmaGuard;
  let boltSucceeded = true;
  let outcomeText = '';

  if (action === 'pill') {
    const pill = findTribulationPill(player);
    if (pill) {
      nextItems = nextItems.filter((i) => i.id !== pill.id);
      integrity = Math.min(100, integrity + 18);
      outcomeText = `你吞下「${pill.name}」，青玉丹华化作莲台护住紫府，${bolt.name}劈在光幕上寸步难进，道心稳固度大增！`;
    }
  } else if (action === 'karma') {
    const guard = findKarmaGuard(player);
    usedKarmaGuard = true;
    integrity = Math.min(100, integrity + 8);
    outcomeText = `冥冥之中「${guard?.label ?? '过往善因'}」跨越山河显化虚影，替你稳稳接下整道${bolt.name}！天地间隐约传来一声欣慰轻叹。`;
  } else if (action === 'temper') {
    const temperBonus =
      (player.spiritRoot.tag === 'thunder' ? 18 : 0) +
      (player.daoPathId === 'body' || player.daoPathId === 'demon' ? 10 : 0);
    const chance = Math.max(
      24,
      Math.min(
        88,
        46 -
          roundPenalty +
          finaleOffset +
          Math.round((derived.luck - 20) * 0.5) +
          temperBonus +
          Math.round(derived.tribulationBonus * 0.6),
      ),
    );
    boltSucceeded = Math.random() * 100 < chance;
    if (boltSucceeded) {
      lightningBoon += 1;
      integrity = Math.max(10, integrity - 6);
      outcomeText = `你竟迎着雷柱张开经脉！劫雷轰鸣淬炼周身筋骨，不仅未伤根本，反而凝成一缕稀世「紫霄劫雷造化」！`;
    } else {
      integrity = Math.max(0, integrity - 42);
      outcomeText = `劫威狂暴远超预想！经脉被雷火灼得焦黑，护体灵光剧烈震荡，道心稳固度骤降！`;
    }
  } else {
    const chance = Math.max(
      30,
      Math.min(
        96,
        66 -
          roundPenalty +
          finaleOffset +
          Math.round((derived.comprehension - 20) * 0.35) +
          Math.round((derived.heart - 20) * 0.3) +
          derived.tribulationBonus,
      ),
    );
    boltSucceeded = Math.random() * 100 < chance;
    if (boltSucceeded) {
      integrity = Math.max(12, integrity - 10);
      outcomeText = `本命灵槽中宝光齐鸣，「${daoPath.shortLabel}」道韵化作青金盾幕稳稳卸去${bolt.name}大半威势，你稳住气息静候下一重劫波。`;
    } else {
      integrity = Math.max(0, integrity - 32);
      outcomeText = `护体宝光被${bolt.name}劈开一道裂口，你咽下一口逆血强行稳住灵台，稳固度受损不轻。`;
    }
  }

  const nextLog = [
    ...trib.log,
    {
      round: trib.round,
      boltName: bolt.name,
      actionLabel: chosen?.label ?? '迎击劫雷',
      outcome: outcomeText,
      success: boltSucceeded,
    },
  ];

  const currentRealm = getRealmByIndex(player.realmIndex, player.daoPathId);
  const region = getRegionById(player.currentRegion);

  // 稳固度归零：渡劫失败
  if (integrity <= 0) {
    if (trib.isCalamityFinale) {
      const headline = '力竭镇劫 · 随界同陨';
      const body = `${outcomeText} 护体道光彻底崩碎，你以「${currentRealm.name}」之躯拼尽最后一丝神元，终究没能堵住崩裂的苍穹。虽随界同陨，你的道号与至宝仍可封为遗府流传下一纪元。`;
      const entry: ChronicleEntry = {
        id: `cfatal-${Date.now().toString(36)}`,
        age: player.age + 1,
        regionName: region.name,
        title: headline,
        summary: body,
        tone: 'peril',
      };
      return {
        nextPlayer: {
          ...player,
          age: player.age + 1,
          items: nextItems,
          activeTribulation: null,
          status: 'fallen',
          endingTitle: '力竭镇劫 · 随界同陨',
          endingSummary: `大劫归零之际以「${daoPath.name} · ${currentRealm.name}」独抗灭世三劫，虽力竭陨落，浩气长存天地！`,
          chronicle: [entry, ...player.chronicle].slice(0, 60),
        },
        finished: true,
        succeeded: false,
        boltSucceeded: false,
        headline,
        body,
        deltaSummary: ['镇劫力竭', '可封残冢洞府'],
        tone: 'peril',
      };
    }

    const fatal = trib.round === 3 && player.heart < 24;
    if (fatal) {
      const headline = '紫霄雷陨 · 道消身陨';
      const body = `${outcomeText} 护体稳固彻底崩碎，你终究没能熬过${trib.targetRealmName}的天劫，留下一缕残念可将随身法宝封为残冢洞府，警示后世有缘人。`;
      const entry: ChronicleEntry = {
        id: `tfatal-${Date.now().toString(36)}`,
        age: player.age + 1,
        regionName: region.name,
        title: headline,
        summary: body,
        tone: 'peril',
      };
      return {
        nextPlayer: {
          ...player,
          age: player.age + 1,
          items: nextItems,
          activeTribulation: null,
          status: 'fallen',
          endingTitle: '渡劫陨落 · 残冢留泽',
          endingSummary: `止步于「${currentRealm.name}」九霄天劫之下，可将残存至宝与忠告封入洞府惠及后人。`,
          chronicle: [entry, ...player.chronicle].slice(0, 60),
        },
        finished: true,
        succeeded: false,
        boltSucceeded: false,
        headline,
        body,
        deltaSummary: ['天劫陨落', '可封残冢洞府'],
        tone: 'peril',
      };
    }

    const retainedQi = Math.round(currentRealm.qiRequired * 0.72);
    const headline = '渡劫受挫 · 雷火淬骨';
    const body = `${outcomeText} 眼看难以为继，你果断散去部分真元护住性命退下雷台。虽未能破境，但在天雷余威下悟性反增！`;
    const entry: ChronicleEntry = {
      id: `tfail-${Date.now().toString(36)}`,
      age: player.age + 2,
      regionName: region.name,
      title: headline,
      summary: body,
      tone: 'peril',
    };
    const failedBase: PlayerState = {
      ...player,
      qi: retainedQi,
      comprehension: player.comprehension + 5,
      heart: Math.max(8, player.heart - 3),
      items: nextItems,
      activeTribulation: null,
      chronicle: [entry, ...player.chronicle].slice(0, 60),
    };
    const timeRes = advanceWorldTime(failedBase, 2);
    return {
      nextPlayer: timeRes.nextPlayer,
      finished: true,
      succeeded: false,
      boltSucceeded: false,
      headline,
      body,
      deltaSummary: [`修为回落至 ${retainedQi}`, '悟性 +5', '心境 -3', '耗时 2 年'],
      tone: 'peril',
    };
  }

  // 三重劫波全部渡过！
  if (trib.round === 3) {
    const boonLuck = lightningBoon * 5;
    const boonAge = lightningBoon * 18;
    let bonusItem: ArtifactItem | undefined;
    if (lightningBoon >= 2) {
      const thunderRelicName = '紫霄劫雷珠';
      if (!nextItems.some((i) => i.name === thunderRelicName)) {
        bonusItem = {
          id: `relic-thunder-${Date.now().toString(36)}`,
          name: thunderRelicName,
          kind: '奇物',
          rarity: player.realmIndex >= 7 ? '仙品' : '天品',
          school: inferItemSchool({
            id: 'tmp',
            name: thunderRelicName,
            kind: '奇物',
            rarity: '天品',
            description: '紫霄雷珠',
          }),
          description: '在天劫中以肉身引雷淬体凝成的紫霄雷珠，内蕴一丝天威。',
          bonuses: { qiRate: 22, luck: 10, tribulation: 18 },
        };
        nextItems.push(bonusItem);
      }
    }

    if (trib.isCalamityFinale) {
      const headline = `以身补天 · ${daoPath.calamityHeroTitle}`;
      const body = `${outcomeText} 三重灭世劫波尽数散于你掌下！破碎的苍穹缓缓合拢，枯竭灵脉重焕青光。你以「${daoPath.name} · ${currentRealm.name}」之姿护住此方天地，功德感天、白日飞升！`;
      const entry: ChronicleEntry = {
        id: `cwin-${Date.now().toString(36)}`,
        age: player.age + 1,
        regionName: region.name,
        title: headline,
        summary: body,
        tone: 'tribulation',
      };
      return {
        nextPlayer: {
          ...player,
          age: player.age + 1,
          luck: player.luck + boonLuck + 10,
          karma: player.karma + 40,
          items: nextItems,
          activeTribulation: null,
          status: 'ascended',
          endingTitle: daoPath.calamityHeroTitle,
          endingSummary: `大劫归零之际以「${daoPath.name} · ${currentRealm.name}」挺过三重灭世劫波，以身补天、护世飞升！`,
          chronicle: [entry, ...player.chronicle].slice(0, 60),
        },
        finished: true,
        succeeded: true,
        boltSucceeded,
        headline,
        body,
        deltaSummary: ['以身补天成功', daoPath.calamityHeroTitle, '功德 +40'],
        tone: 'tribulation',
      };
    }

    if (trib.isFinalAscension) {
      const headline = `九霄雷散 · ${daoPath.ascensionTitle}`;
      const body = `${outcomeText} 三重紫霄天劫在你脚下轰然散尽，仙门洞开、霞光万里！你以「${daoPath.name}」在 ${player.age + 1} 岁之龄功德圆满${
        player.calamity.enabled ? `（距纪元大劫尚余 ${player.calamity.remainingYears} 载）` : ''
      }，超脱此界、位列仙班！`;
      const entry: ChronicleEntry = {
        id: `tasc-${Date.now().toString(36)}`,
        age: player.age + 1,
        regionName: region.name,
        title: headline,
        summary: body,
        tone: 'tribulation',
      };
      return {
        nextPlayer: {
          ...player,
          age: player.age + 1,
          luck: player.luck + boonLuck,
          items: nextItems,
          activeTribulation: null,
          status: 'ascended',
          endingTitle: daoPath.ascensionTitle,
          endingSummary: `修「${daoPath.name}」历经 ${player.opportunitiesMet} 桩奇遇，挺过九霄三重雷劫，${daoPath.ascensionTitle}！`,
          chronicle: [entry, ...player.chronicle].slice(0, 60),
        },
        finished: true,
        succeeded: true,
        boltSucceeded,
        headline,
        body,
        deltaSummary: [
          '三重天劫功成',
          daoPath.ascensionTitle,
          ...(lightningBoon > 0 ? [`紫雷造化 ×${lightningBoon}`] : []),
        ],
        tone: 'tribulation',
      };
    }

    const nextRealm = getRealmByIndex(player.realmIndex + 1, player.daoPathId);
    const carryQi = Math.round((player.qi - currentRealm.qiRequired) * 0.45);
    const headline = `三劫功成 · 踏入${nextRealm.name}`;
    const body = `${outcomeText} 劫云散尽、天降甘霖，你正式破入「${nextRealm.name}」！${nextRealm.flavor}${
      lightningBoon > 0 ? ` 因在劫中引雷淬体 ${lightningBoon} 次，更额外获赠天道造化！` : ''
    }`;
    const entry: ChronicleEntry = {
      id: `tpass-${Date.now().toString(36)}`,
      age: player.age + 1,
      regionName: region.name,
      title: headline,
      summary: body,
      tone: 'tribulation',
    };

    const promotedBase: PlayerState = {
      ...player,
      realmIndex: nextRealm.index,
      qi: Math.max(0, carryQi),
      maxAge: player.maxAge + nextRealm.lifespanGain + boonAge,
      heart: player.heart + 6,
      luck: player.luck + 2 + boonLuck,
      items: nextItems,
      activeTribulation: null,
      chronicle: [entry, ...player.chronicle].slice(0, 60),
    };
    const { nextPlayer: withNatal, growthNote } = applyMajorBreakthroughNatalGrowth(
      promotedBase,
      player.realmIndex,
      nextRealm.index,
    );
    const timeRes = advanceWorldTime(withNatal, 1);

    const deltaSummary = [
      `晋升「${nextRealm.name}」`,
      `寿元上限 +${nextRealm.lifespanGain + boonAge}年`,
      '心境 +6',
    ];
    if (boonLuck > 0) deltaSummary.push(`气运 +${boonLuck}`);
    if (growthNote) deltaSummary.push(growthNote);
    if (bonusItem) deltaSummary.push(`凝出奇物「${bonusItem.name}」`);

    return {
      nextPlayer: timeRes.nextPlayer,
      finished: true,
      succeeded: true,
      boltSucceeded,
      headline,
      body: growthNote ? `${body} ${growthNote}！` : body,
      deltaSummary,
      tone: 'tribulation',
    };
  }

  // 进入下一重劫波
  const nextRound = (trib.round + 1) as 2 | 3;
  return {
    nextPlayer: {
      ...player,
      items: nextItems,
      activeTribulation: {
        ...trib,
        round: nextRound,
        integrity,
        lightningBoon,
        usedKarmaGuard,
        log: nextLog,
      },
    },
    finished: false,
    succeeded: true,
    boltSucceeded,
    headline: `${bolt.name} · 稳步接下`,
    body: outcomeText,
    deltaSummary: [`道心稳固 ${integrity}%`, `迎战第 ${nextRound} 重劫波`],
    tone: boltSucceeded ? 'tribulation' : 'peril',
  };
}
