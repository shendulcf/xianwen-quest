import type { BuiltinEncounterDef } from './encounters.js';
import { getRealmByIndex } from '../../shared/world.js';
import type { PlayerState } from '../../shared/types.js';

function qiUnit(player: PlayerState, mult = 1): number {
  const realm = getRealmByIndex(player.realmIndex);
  return Math.max(30, Math.round(realm.qiRequired * 0.24 * mult));
}

/** 纪元末劫异象与七大道统专属奇遇池（含流派神兵、延劫奇缘与殊途同归抉择） */
export const DAO_CALAMITY_ENCOUNTER_POOL: BuiltinEncounterDef[] = [
  {
    id: 'cal-sky-fissure-stele',
    title: '天裂古碑 · 镇界遗刻',
    category: '纪元异象',
    regions: ['qingyun', 'yunxing', 'cangming', 'jiuyou', 'taixu'],
    weight: 18,
    requireCalamityStages: ['omen', 'decline', 'apocalypse'],
    repeatable: true,
    build: (p) => ({
      title: '天裂古碑 · 镇界遗刻',
      category: '纪元异象',
      narrative:
        '暮色低垂之际，苍穹骤然划过一道细微赤痕，脚下地脉随之震颤。一座不知尘封了几代纪元的残破镇界石碑破土而出，碑身灵纹明灭不定，仿佛正等待修士以真元或灵石续接脉络。',
      choices: [
        {
          id: 'mend-stele',
          label: '注入灵石与功德修补镇界古碑（延缓大劫）',
          hint: '消耗 80 灵石，为世间延缓纪元大劫 +22 年，并获天道功德与修为回馈',
          requires: { minStones: 80 },
          successText:
            '古碑吸收灵石精粹后焕发温润金光，一道清气冲天而起将赤痕抚平少许！冥冥之中天道垂青，此界大劫被推后二十二载。',
          successDelta: {
            spiritStones: -80,
            calamityYearsDelta: 22,
            karma: 14,
            qi: qiUnit(p, 1.3),
            heart: 5,
            age: 1,
          },
          successTone: 'tribulation',
        },
        {
          id: 'alchemy-mend',
          label: '【丹阵秘法】以周天阵纹重构古碑灵脉',
          hint: '丹阵道统专属：无需灵石，延缓大劫 +28 年并悟得古阵精髓',
          requires: { daoPathId: 'alchemy' },
          successText:
            '你指尖丹火化作千道细密阵纹嵌入碑身，残碑轰鸣复原！天地灵脉大振，纪元大劫被硬生生推迟二十八载，你也借机参透古阵玄机。',
          successDelta: {
            calamityYearsDelta: 28,
            qi: qiUnit(p, 1.6),
            comprehension: 8,
            karma: 18,
            age: 1,
          },
          successTone: 'fortune',
        },
        {
          id: 'siphon-rift',
          label: '趁裂隙初开，强行汲取逸散的纪元劫气',
          hint: '高风险高收益：修为暴涨，但大劫会提前 8 年',
          check: { stat: 'heart', difficulty: 24 + p.realmIndex * 3 },
          successText:
            '狂暴劫气灌入经脉，你强行炼化其本源灵韵，修为瞬间暴涨一大截！只是天穹赤痕随之悄然拓宽了一分。',
          successDelta: {
            qi: qiUnit(p, 2.2),
            calamityYearsDelta: -8,
            karma: -10,
            age: 1,
          },
          successTone: 'peril',
          failText:
            '劫气煞意反噬识海，你急忙抽身撤离，只得少许散逸修为却伤了心境。',
          failDelta: {
            qi: qiUnit(p, 0.7),
            heart: -5,
            calamityYearsDelta: -6,
            age: 1,
          },
          failTone: 'peril',
        },
      ],
    }),
  },
  {
    id: 'dao-sword-monolith',
    title: '孤峰试剑碑',
    category: '奇遇',
    regions: ['qingyun', 'yunxing'],
    weight: 14,
    forbidFlag: 'sword-monolith-cleared',
    build: (p) => ({
      title: '孤峰试剑碑',
      category: '奇遇',
      narrative:
        '云海孤峰之上立着一面三丈青玄剑碑，碑面留有七道深可见骨的上古剑痕。风过处剑吟铮铮，令过往修士丹田真元隐隐震动。',
      choices: [
        {
          id: 'sword-resonate',
          label: '【剑道共鸣】以本命剑意和鸣古碑七痕',
          hint: '剑道专属：稳获玄品剑道法宝「太白剑匣」与大量悟性',
          requires: { daoPathId: 'sword' },
          successText:
            '你并指如剑遥点碑面，七道上古剑意瞬间归附于你！石碑轰然裂开，露出尘封千年的玄品剑道重宝「太白剑匣」！',
          successDelta: {
            qi: qiUnit(p, 1.5),
            comprehension: 8,
            age: 1,
            addFlag: {
              id: 'sword-monolith-cleared',
              label: '剑碑留名',
              detail: '于孤峰剑碑领悟上古七剑意，获太白剑匣。',
            },
            addItem: {
              id: 'item-taibai-scabbard',
              name: '太白剑匣',
              kind: '法宝',
              rarity: '玄品',
              school: 'sword',
              description: '内蕴三尺太白剑气，破阵与渡劫皆添无匹锋芒。',
              bonuses: { comprehension: 12, qiRate: 12, tribulation: 10 },
            },
          },
          successTone: 'fortune',
        },
        {
          id: 'comprehend-monolith',
          label: '静坐碑前参悟剑痕轨迹',
          hint: '悟性检定：不论所修何道，成则悟性大增并获剑道法宝',
          check: { stat: 'comprehension', difficulty: 24 + p.realmIndex * 3 },
          successText:
            '你以自身道韵映照七道剑痕，他山之石可以攻玉！不仅修为精进，更从碑底拾得一枚「残星剑穗」。',
          successDelta: {
            qi: qiUnit(p, 1.3),
            comprehension: 6,
            age: 2,
            addFlag: {
              id: 'sword-monolith-cleared',
              label: '剑碑悟道',
              detail: '参悟孤峰剑碑残意，心有所得。',
            },
            addItem: {
              id: 'item-star-tassel',
              name: '残星剑穗',
              kind: '奇物',
              rarity: '玄品',
              school: 'sword',
              description: '沾染古剑宗星辉的剑穗，佩戴可提悟性与破阵锋芒。',
              bonuses: { comprehension: 10, luck: 6 },
            },
          },
          successTone: 'insight',
          failText: '剑意凌厉逼人，你强观半日只觉眉心刺痛，退后调息虽未获宝亦磨砺了几分心神。',
          failDelta: {
            qi: qiUnit(p, 0.6),
            heart: 3,
            age: 1,
          },
          failTone: 'neutral',
        },
      ],
    }),
  },
  {
    id: 'dao-demon-buddha-ruin',
    title: '魔佛古刹 · 善恶一念',
    category: '因果',
    regions: ['cangming', 'jiuyou'],
    weight: 16,
    forbidFlag: 'demon-buddha-choice',
    build: (p) => ({
      title: '魔佛古刹 · 善恶一念',
      category: '因果',
      narrative:
        '浓雾散尽，一座半边金光万丈、半边黑煞滔天的上古废刹静静伫立。正殿莲台之上镇压着一尊漆黑魔印，而残破佛龛中仍余一缕不灭禅灯。',
      choices: [
        {
          id: 'buddha-purify',
          label: '【佛门/高功德】诵经续亮禅灯，度化殿中魔煞',
          hint: '佛门专属或功德 ≥ 20：获地品佛门至宝「大日琉璃钵」与海量功德',
          requires: { minKarma: 20 },
          successText:
            '禅音浩荡回荡废刹，漫天魔煞化作漫天金雨消散！莲台之下浮出一尊地品「大日琉璃钵」，功德金光冲霄！',
          successDelta: {
            qi: qiUnit(p, 1.7),
            heart: 12,
            karma: 24,
            age: 2,
            addFlag: {
              id: 'demon-buddha-choice',
              label: '古刹续灯',
              detail: '度化魔佛古刹煞气，获大日琉璃钵。',
            },
            addItem: {
              id: 'item-glass-bowl',
              name: '大日琉璃钵',
              kind: '法宝',
              rarity: '地品',
              school: 'buddha',
              description: '上古佛门护道圣器，渡劫与心魔试炼时自生金身光幕。',
              bonuses: { heart: 16, tribulation: 18, luck: 8 },
            },
          },
          successTone: 'fortune',
        },
        {
          id: 'demon-absorb',
          label: '【魔道/逆修】掀翻莲台，强行吞噬镇压的太古魔印',
          hint: '折损功德，但可直接获得地品魔道重宝「血煞镇魂印」与巨额修为',
          successText:
            '你一把抓碎腐朽莲台，漆黑魔印瞬间认主化作滚滚煞元灌入气海！修为暴涨，魔道威势大增！',
          successDelta: {
            qi: qiUnit(p, 2.0),
            karma: -24,
            luck: 6,
            age: 1,
            addFlag: {
              id: 'demon-buddha-choice',
              label: '古刹夺魔印',
              detail: '强行炼化魔佛古刹中镇压的太古魔印。',
            },
            addItem: {
              id: 'item-blood-seal',
              name: '血煞镇魂印',
              kind: '法宝',
              rarity: '地品',
              school: 'demon',
              description: '凝聚万载劫煞的太古魔宝，吞灵进境极快。',
              bonuses: { qiRate: 24, luck: 10, tribulation: 10 },
            },
          },
          successTone: 'peril',
        },
        {
          id: 'balance-meditate',
          label: '坐于魔佛分界线上参悟「善恶同源」',
          hint: '心境检定：成则悟透混元真意，全属性提升',
          check: { stat: 'heart', difficulty: 32 + p.realmIndex * 3 },
          successText:
            '一念成魔、一念成佛，你于黑雾金光交汇处豁然明悟「殊途同归」之理，道心与修为双双暴涨！',
          successDelta: {
            qi: qiUnit(p, 1.8),
            heart: 10,
            comprehension: 10,
            luck: 8,
            age: 2,
            addFlag: {
              id: 'demon-buddha-choice',
              label: '魔佛同源',
              detail: '在魔佛古刹悟出殊途同归之境。',
            },
          },
          successTone: 'insight',
          failText: '魔音与梵唱在耳畔交锋，你险些心神失守，急忙退出古刹调息。',
          failDelta: {
            qi: qiUnit(p, 0.7),
            heart: -3,
            age: 1,
          },
          failTone: 'peril',
        },
      ],
    }),
  },
  {
    id: 'dao-body-stone-forest',
    title: '洪荒锻骨石林',
    category: '秘境',
    regions: ['yunxing', 'cangming', 'jiuyou'],
    weight: 14,
    forbidFlag: 'body-forest-passed',
    build: (p) => ({
      title: '洪荒锻骨石林',
      category: '秘境',
      narrative:
        '前方十里荒原重力暴增十倍，无数太古神兽骸骨化作巨石林立，空气中几乎没有灵气，唯有澎湃气血威压冲刷肉身。',
      choices: [
        {
          id: 'body-march',
          label: '【炼体专属】褪去护体灵光，以肉身硬闯石林核心',
          hint: '洪荒炼体专属：稳获地品炼体至宝「镇岳战骨甲」与延寿',
          requires: { daoPathId: 'body' },
          successText:
            '重力如山压落，你的筋骨发出龙吟虎啸般轰鸣，反借重压洗髓伐毛！石林尽头一具太古战骨甲自动融于你身！',
          successDelta: {
            qi: qiUnit(p, 1.8),
            maxAge: 35,
            heart: 10,
            age: 2,
            addFlag: {
              id: 'body-forest-passed',
              label: '石林锻圣躯',
              detail: '以肉身横穿洪荒锻骨石林，得镇岳战骨甲。',
            },
            addItem: {
              id: 'item-mountain-armor',
              name: '镇岳战骨甲',
              kind: '法宝',
              rarity: '地品',
              school: 'body',
              description: '洪荒体修遗留战甲，无视末法虚弱，渡劫护体惊人。',
              bonuses: { heart: 14, tribulation: 20, qiRate: 14 },
            },
          },
          successTone: 'fortune',
        },
        {
          id: 'endure-gravity',
          label: '咬牙在重力场中打磨筋骨三载',
          hint: '心境检定：成则获玄品炼体奇物「龙象气血珠」与延寿',
          check: { stat: 'heart', difficulty: 28 + p.realmIndex * 3 },
          successText:
            '汗如雨下间你硬生生扛过十倍重压，肉身根基陡然厚重数倍，并在石缝间拾得一枚「龙象气血珠」！',
          successDelta: {
            qi: qiUnit(p, 1.3),
            maxAge: 20,
            heart: 6,
            age: 2,
            addFlag: {
              id: 'body-forest-passed',
              label: '重压炼骨',
              detail: '在洪荒石林磨砺气血，得龙象气血珠。',
            },
            addItem: {
              id: 'item-dragon-blood-bead',
              name: '龙象气血珠',
              kind: '奇物',
              rarity: '玄品',
              school: 'body',
              description: '蕴含磅礴太古气血，可大幅稳固渡劫护体。',
              bonuses: { heart: 10, tribulation: 12 },
            },
          },
          successTone: 'fortune',
          failText: '重力过于恐怖，你仅行出百步便膝骨作响，只得退回外围调息，倒也略增几分耐力。',
          failDelta: {
            qi: qiUnit(p, 0.6),
            heart: 2,
            age: 1,
          },
          failTone: 'neutral',
        },
      ],
    }),
  },
  {
    id: 'dao-yao-spirit-spring',
    title: '青丘妖皇蜕鳞泉',
    category: '奇遇',
    regions: ['qingyun', 'cangming'],
    weight: 14,
    forbidFlag: 'yao-spring-visited',
    build: (p) => ({
      title: '青丘妖皇蜕鳞泉',
      category: '奇遇',
      narrative:
        '深林月色下隐藏着一口银雾缭绕的古泉，泉底沉着一片流光溢彩的太古真灵蜕鳞，周围灵狐白鹿俯首朝拜，灵气如潮。',
      choices: [
        {
          id: 'yao-bloodline',
          label: '【妖修专属】沐泉引动太古真灵血脉共鸣',
          hint: '荒古妖修专属：获地品妖修奇物「九尾天狐玉髓」与寿元大增',
          requires: { daoPathId: 'yao' },
          successText:
            '泉水化作银色真灵虚影环绕你周身，你的血脉枷锁轰然冲开一层！真灵蜕鳞凝成「九尾天狐玉髓」落入掌心！',
          successDelta: {
            qi: qiUnit(p, 1.7),
            luck: 12,
            maxAge: 45,
            age: 2,
            addFlag: {
              id: 'yao-spring-visited',
              label: '蜕鳞浴泉',
              detail: '在青丘蜕鳞泉引动真灵血脉，获九尾天狐玉髓。',
            },
            addItem: {
              id: 'item-fox-marrow',
              name: '九尾天狐玉髓',
              kind: '奇物',
              rarity: '地品',
              school: 'yao',
              description: '荒古妖皇蜕鳞所化，令寻珍气运与秘境直觉臻至化境。',
              bonuses: { luck: 18, qiRate: 16, tribulation: 10 },
            },
          },
          successTone: 'fortune',
        },
        {
          id: 'offer-stones-spring',
          label: '奉上灵果灵石与群灵共沐月华',
          hint: '气运检定：友好结缘，有望获灵兽馈赠妖道奇物',
          check: { stat: 'luck', difficulty: 24 + p.realmIndex * 3 },
          successText:
            '灵狐白鹿欣然接纳你的善意，领头白鹿衔来一枚晶莹「灵犀避尘角」赠予你，并为你引渡一缕延寿清泉。',
          successDelta: {
            qi: qiUnit(p, 1.25),
            luck: 7,
            maxAge: 18,
            karma: 8,
            age: 1,
            addFlag: {
              id: 'yao-spring-visited',
              label: '百灵结善',
              detail: '于蜕鳞泉与山中灵兽共沐月华，获赠灵犀角。',
            },
            addItem: {
              id: 'item-spirit-horn',
              name: '灵犀避尘角',
              kind: '奇物',
              rarity: '玄品',
              school: 'yao',
              description: '可通灵兽心意、感秘境吉凶，大幅增添气运。',
              bonuses: { luck: 12, heart: 6 },
            },
          },
          successTone: 'fortune',
          failText: '群灵对你颇为警惕，只许你在泉边汲取一瓢清露，修为略涨。',
          failDelta: {
            qi: qiUnit(p, 0.7),
            maxAge: 8,
            age: 1,
          },
          failTone: 'insight',
        },
      ],
    }),
  },
  {
    id: 'dao-spell-thunder-altar',
    title: '紫霄遗坛 · 五雷符印',
    category: '奇遇',
    regions: ['yunxing', 'taixu'],
    weight: 14,
    forbidFlag: 'thunder-altar-claimed',
    build: (p) => ({
      title: '紫霄遗坛 · 五雷符印',
      category: '奇遇',
      narrative:
        '雷云常年盘踞的绝壁之巅，竟有一座以星辰砂刻画的玄门祈雷古坛。坛心悬浮着一枚紫金雷印，每逢电闪便发出清越道音。',
      choices: [
        {
          id: 'spell-claim',
          label: '【法术专属】掐动五雷法诀接引紫金雷印',
          hint: '法术道统专属：稳获地品法术重宝「紫霄敕雷印」',
          requires: { daoPathId: 'spell' },
          successText:
            '法诀既成，满天雷弧化作驯服的紫龙环绕你身！那枚地品「紫霄敕雷印」主动飞入紫府，今后渡劫如履平地！',
          successDelta: {
            qi: qiUnit(p, 1.7),
            comprehension: 8,
            luck: 8,
            age: 1,
            addFlag: {
              id: 'thunder-altar-claimed',
              label: '敕雷传人',
              detail: '于紫霄遗坛收服紫霄敕雷印。',
            },
            addItem: {
              id: 'item-zixiao-seal',
              name: '紫霄敕雷印',
              kind: '法宝',
              rarity: '地品',
              school: 'spell',
              description: '玄门上古敕雷圣印，大幅克制天劫与灭世劫雷。',
              bonuses: { tribulation: 22, comprehension: 12, qiRate: 14 },
            },
          },
          successTone: 'fortune',
        },
        {
          id: 'comprehend-altar',
          label: '临摹古坛星辰雷纹以参造化',
          hint: '悟性检定：成则修为暴增并获玄品雷符',
          check: { stat: 'comprehension', difficulty: 28 + p.realmIndex * 3 },
          successText:
            '你凝神推演雷纹脉络，竟成功拓印下一道「玄雷护道符」，更悟得借雷淬元之法！',
          successDelta: {
            qi: qiUnit(p, 1.4),
            comprehension: 6,
            age: 2,
            addFlag: {
              id: 'thunder-altar-claimed',
              label: '雷纹拓印',
              detail: '临摹紫霄遗坛星辰雷纹有所斩获。',
            },
            addItem: {
              id: 'item-thunder-talisman',
              name: '玄雷护道符',
              kind: '法宝',
              rarity: '玄品',
              school: 'spell',
              description: '拓自上古雷坛的护道灵符，可分担天雷威压。',
              bonuses: { tribulation: 14, luck: 6 },
            },
          },
          successTone: 'insight',
          failText: '一缕残雷劈落将玉简震碎，你急忙退避，但雷鸣余韵仍助你提纯了些许真元。',
          failDelta: {
            qi: qiUnit(p, 0.75),
            heart: -2,
            age: 1,
          },
          failTone: 'peril',
        },
      ],
    }),
  },
  {
    id: 'cal-time-hourglass',
    title: '末法遗宝 · 岁阴残漏',
    category: '纪元异象',
    regions: ['cangming', 'jiuyou', 'taixu'],
    weight: 16,
    requireCalamityStages: ['decline', 'apocalypse'],
    forbidFlag: 'time-hourglass-used',
    build: (p) => ({
      title: '末法遗宝 · 岁阴残漏',
      category: '纪元异象',
      narrative:
        '末法狂风卷起万里灰雾，一座半截陷入虚空裂隙的古时沙漏浮现半空。沙漏中仅剩最后半捧银色光阴砂，似可用来延缓灭世大劫，或化为己用瞬间冲关！',
      choices: [
        {
          id: 'invert-hourglass',
          label: '倒转岁阴残漏，为天地逆流三十五载光阴',
          hint: '大劫延缓 +35 年，功德暴涨，获天道垂青',
          successText:
            '银砂倒流回天穹！濒临崩塌的灵脉刹那稳固，纪元大劫硬生生被推迟三十五载！天道降下一缕紫气护你周全。',
          successDelta: {
            calamityYearsDelta: 35,
            karma: 22,
            luck: 10,
            qi: qiUnit(p, 1.5),
            age: 1,
            addFlag: {
              id: 'time-hourglass-used',
              label: '逆转岁阴',
              detail: '曾倒转岁阴残漏为苍生续命三十五载。',
            },
          },
          successTone: 'tribulation',
        },
        {
          id: 'refine-hourglass',
          label: '将光阴银砂尽数炼入丹田，瞬间冲刺境界！',
          hint: '海量修为与寿元 +30 年，且不消耗大劫时间',
          successText:
            '你在银砂包裹下宛若于一息之间枯坐三十载！修为狂飙突进，寿元亦添三十春，而外界仅过一刹！',
          successDelta: {
            qi: qiUnit(p, 2.8),
            maxAge: 30,
            comprehension: 8,
            calamityYearsDelta: 5,
            age: 1,
            addFlag: {
              id: 'time-hourglass-used',
              label: '炼化光阴砂',
              detail: '炼化岁阴残漏中的银砂，一息冲关。',
            },
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
];
