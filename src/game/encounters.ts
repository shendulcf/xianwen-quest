import type {
  ActiveEncounter,
  CalamityStageId,
  EncounterChoice,
  PlayerState,
  RealmRegionId,
} from '../../shared/types.js';
import { getRealmByIndex } from '../../shared/world.js';
import { EXTRA_ENCOUNTER_POOL } from './encountersExtra.js';
import { DAO_CALAMITY_ENCOUNTER_POOL } from './encountersDaoCalamity.js';

export interface BuiltinEncounterDef {
  id: string;
  title: string;
  category: ActiveEncounter['category'];
  regions: RealmRegionId[];
  minRealm?: number;
  maxRealm?: number;
  weight: number;
  repeatable?: boolean;
  /** 若指定则要求拥有该因果才触发 */
  requireFlag?: string;
  /** 若指定则拥有该因果时不再触发 */
  forbidFlag?: string;
  /** 若指定则仅在开启大劫且处于对应时代阶段时触发 */
  requireCalamityStages?: CalamityStageId[];
  build: (player: PlayerState) => Omit<ActiveEncounter, 'id' | 'regionId' | 'source'>;
}

function qiUnit(player: PlayerState, mult = 1): number {
  const realm = getRealmByIndex(player.realmIndex);
  return Math.max(25, Math.round(realm.qiRequired * 0.22 * mult));
}

export const ENCOUNTER_POOL: BuiltinEncounterDef[] = [
  // ============ 青云山麓：初入仙途与伏笔因果 ============
  {
    id: 'qy-white-fox',
    title: '山涧雪狐遇险',
    category: '因果',
    regions: ['qingyun'],
    weight: 16,
    forbidFlag: 'saved-fox',
    build: (p) => ({
      title: '山涧雪狐遇险',
      category: '因果',
      narrative:
        '青云山涧松雾未散，你听见灌木深处传来细微呜咽。拨开藤蔓一看，竟是一尾额间生有银月印记的雪狐被玄铁捕兽夹死死咬住后腿，它琥珀般的双瞳通人性般望着你。',
      choices: [
        {
          id: 'save',
          label: '以灵气化去禁制，为雪狐包扎疗伤',
          hint: '耗费少许灵力与时间，种下深厚善缘（后续大机缘伏笔）',
          successText:
            '你以温和灵力震断玄铁夹，又敷上随身草药。雪狐舔了舔你的手背，回头三步一拜后跃入云海，临去前口中吐出一枚温润狐尾玉佩。',
          successDelta: {
            qi: qiUnit(p, 0.45),
            karma: 12,
            luck: 4,
            age: 1,
            addFlag: {
              id: 'saved-fox',
              label: '青丘雪狐之恩',
              detail: '曾于青云山涧救下一尾额带银月印的灵狐。',
            },
            addItem: {
              id: 'item-fox-jade',
              name: '银月狐纹佩',
              kind: '奇物',
              rarity: '灵品',
              description: '带着淡淡雪松清香，危难之际隐有灵光微颤。',
              bonuses: { luck: 8, heart: 4 },
            },
          },
          successTone: 'fortune',
        },
        {
          id: 'wood-heal',
          label: '催动乙木生机为其重塑筋骨',
          hint: '乙木灵根专属：直接唤醒雪狐血脉灵性',
          requires: { spiritRootTag: 'wood' },
          successText:
            '青翠木灵之气涌入雪狐伤处，伤口顷刻愈合如初！雪狐惊喜低鸣，竟将一缕青丘本源灵气反哺于你，你的修为与寿元双双大进。',
          successDelta: {
            qi: qiUnit(p, 1.35),
            maxAge: 12,
            karma: 16,
            luck: 6,
            age: 1,
            addFlag: {
              id: 'saved-fox',
              label: '青丘雪狐之恩',
              detail: '以乙木生机彻底治愈青丘灵狐，结下极深血脉善缘。',
            },
          },
          successTone: 'fortune',
        },
        {
          id: 'pass',
          label: '山野精怪因果难测，静静离去',
          hint: '保全自身，心境微定',
          successText: '你叹了口气，深知修仙界一步一劫，不愿多生枝节，整理衣襟继续赶路。',
          successDelta: { heart: 3, qi: qiUnit(p, 0.25), age: 1 },
          successTone: 'neutral',
        },
      ],
    }),
  },
  {
    id: 'qy-rusty-bell',
    title: '青云坊市蒙尘摊',
    category: '因果',
    regions: ['qingyun', 'yunxing'],
    weight: 15,
    forbidFlag: 'rusty-bell',
    build: (p) => ({
      title: '青云坊市蒙尘摊',
      category: '因果',
      narrative:
        '夕阳斜照在青云坊市角落，一名打盹的驼背老摊主脚边摆着几件破铜烂铁。你路过时，一只布满绿锈的青铜小铃忽然极轻微地嗡鸣了一声，旁人毫无察觉，唯独你识海微微发凉。',
      choices: [
        {
          id: 'buy',
          label: '不动声色花 45 灵石买下锈铃',
          hint: '消耗 45 灵石，收入奇物并埋下古宗认主因果',
          requires: { minStones: 45 },
          successText:
            '老摊主眯眼笑了一声，收下灵石后顺口道：「此物沉睡三百年，今日倒碰见耳朵灵的。」小铃入袖后沉甸甸的，内壁隐约刻着古篆残纹。',
          successDelta: {
            spiritStones: -45,
            luck: 4,
            age: 1,
            addFlag: {
              id: 'rusty-bell',
              label: '古宗锈铃',
              detail: '在青云坊市角落淘得一只会低鸣的青铜古铃。',
            },
            addItem: {
              id: 'item-rusty-bell',
              name: '青铜残铃',
              kind: '奇物',
              rarity: '玄品',
              description: '锈迹斑斑却隐有宗门大阵余韵，似在等待某处故地共鸣。',
              bonuses: { luck: 6, comprehension: 6 },
            },
          },
          successTone: 'fortune',
        },
        {
          id: 'bargain',
          label: '以鉴宝眼力拆穿来历，顺带淘走整筐杂物',
          hint: '气运判定，成功可低价捡大漏',
          check: { stat: 'luck', difficulty: 24 },
          successText:
            '你佯装看中旁边的废剑，顺手把青铜铃当添头一并拿下，不仅只花了 15 灵石，还在破剑鞘夹层里抖出两枚上品聚灵丹！',
          successDelta: {
            spiritStones: -15,
            qi: qiUnit(p, 0.9),
            luck: 5,
            age: 1,
            addFlag: {
              id: 'rusty-bell',
              label: '古宗锈铃',
              detail: '以妙手捡漏自坊市淘得青铜古铃。',
            },
            addItem: {
              id: 'item-rusty-bell',
              name: '青铜残铃',
              kind: '奇物',
              rarity: '玄品',
              description: '锈迹斑斑却隐有宗门大阵余韵，似在等待某处故地共鸣。',
              bonuses: { luck: 6, comprehension: 6 },
            },
          },
          successTone: 'fortune',
          failText: '老摊主精明得很，见你眼神不对立刻坐地起价，你只好摇摇头作罢。',
          failDelta: { comprehension: 1, age: 1 },
          failTone: 'neutral',
        },
        {
          id: 'ignore',
          label: '坊市多赝品，转身去茶楼打听消息',
          hint: '稳妥积攒少许见闻与灵石',
          successText: '你在茶楼听散修们闲聊秘境近况，顺手替人辨认了一株灵草赚了点茶钱。',
          successDelta: { spiritStones: 30, comprehension: 2, age: 1 },
          successTone: 'neutral',
        },
      ],
    }),
  },
  {
    id: 'qy-tea-chess',
    title: '古槐茶摊半盘残局',
    category: '因果',
    regions: ['qingyun'],
    weight: 14,
    forbidFlag: 'tea-chess',
    build: (p) => ({
      title: '古槐茶摊半盘残局',
      category: '因果',
      narrative:
        '青石驿道旁的老槐树下，一名白发麻衣老者独坐石桌前，桌上摆着一盘黑白交错、杀机暗藏的珍珑残局。茶壶里冒出的热气竟隐隐聚成八卦形状。老者抬眸看你：「小友，可愿代这白子寻一条活路？」',
      choices: [
        {
          id: 'solve',
          label: '凝神推演棋局，落子破局',
          hint: '悟性判定，破局可得仙人暗赠机缘与重要因果',
          check: { stat: 'comprehension', difficulty: 24 },
          successText:
            '你枯坐半日，终以一着“倒脱靴”绝处逢生！老者抚掌大笑，将茶杯中剩余半盏灵茶推给你，饮下后浑身暖流奔涌，抬头再看时槐树下只余一枚白玉棋子。',
          successDelta: {
            qi: qiUnit(p, 1.35),
            comprehension: 6,
            heart: 5,
            age: 2,
            addFlag: {
              id: 'tea-chess',
              label: '槐下残局之约',
              detail: '曾替白发高人解开珍珑棋局，得其青眼相待。',
            },
            addItem: {
              id: 'item-white-stone',
              name: '太乙白玉子',
              kind: '奇物',
              rarity: '玄品',
              description: '触手生温的围棋白子，蕴含一丝上界弈道玄机。',
              bonuses: { comprehension: 10, tribulation: 6 },
            },
          },
          successTone: 'insight',
          failText:
            '你苦思良久终差半目落败，但老者笑言「胜负在棋外」，随手点拨你两句吐纳法门，亦让你受益匪浅。',
          failDelta: {
            qi: qiUnit(p, 0.7),
            comprehension: 3,
            heart: 3,
            age: 1,
            addFlag: {
              id: 'tea-chess',
              label: '槐下残局之约',
              detail: '曾陪白发高人手谈一局，虽败犹荣。',
            },
          },
          failTone: 'insight',
        },
        {
          id: 'chat',
          label: '自认棋艺不精，为老者斟茶问山川奇闻',
          hint: '心境与气运双增，零风险',
          successText:
            '老者欣然受茶，与你畅谈古今奇人异事，临别前留下一袋灵石权作茶资，叮嘱你「他日登天梯时莫忘回头看一眼」。',
          successDelta: {
            spiritStones: 65,
            heart: 5,
            luck: 3,
            age: 1,
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'qy-stone-gamble',
    title: '坊市原石赌玉坊',
    category: '奇遇',
    regions: ['qingyun', 'cangming'],
    weight: 13,
    repeatable: true,
    build: (p) => {
      const cost = 50 + p.realmIndex * 20;
      return {
        title: '坊市原石赌玉坊',
        category: '奇遇',
        narrative:
          '赌玉坊内人声鼎沸，高台上陈列着刚从灵矿深处挖出的三块封灵原石：一块表皮如墨隐隐发烫，一块生满青苔却重逾百斤，还有一块平平无奇却引得周围灵气微微打旋。',
        choices: [
          {
            id: 'cut-high',
            label: `豪掷 ${cost} 灵石切开那块引动灵气的朴素原石`,
            hint: '气运判定，切出极品灵髓或护心宝丹则一夜暴富',
            requires: { minStones: cost },
            check: { stat: 'luck', difficulty: 26 + p.realmIndex * 3 },
            successText:
              '一刀落石，霞光冲破屋顶！石心竟裹着一块罕见的「万年灵乳玉」，不仅直接助你修为暴涨，余料更被坊主高价回购！',
            successDelta: {
              spiritStones: cost * 2,
              qi: qiUnit(p, 1.4),
              luck: 4,
              age: 1,
            },
            successTone: 'fortune',
            failText:
              '一刀切开满室灰白，仅在边缘刮出几粒碎灵晶，围观散修发出一阵惋惜叹息。',
            failDelta: {
              spiritStones: -Math.round(cost * 0.7),
              heart: -2,
              age: 1,
            },
            failTone: 'peril',
          },
          {
            id: 'cut-safe',
            label: '只花 20 灵石买边角废料练手感应',
            hint: '小成本稳赚不亏，提升眼力与灵石',
            requires: { minStones: 20 },
            successText:
              '你在废石堆里竟挑出一块夹杂火铜砂的矿心，转手卖给炼器师净赚一笔，眼力亦增长不少。',
            successDelta: {
              spiritStones: 45,
              comprehension: 2,
              luck: 2,
              age: 1,
            },
            successTone: 'fortune',
          },
          {
            id: 'watch',
            label: '冷眼旁观他人切石，体悟灵气走势',
            hint: '零花费增长悟性与心境',
            successText: '看着旁人一悲一喜，你反而静下心来摸清了几分灵石矿脉的聚散规律。',
            successDelta: {
              comprehension: 3,
              heart: 3,
              qi: qiUnit(p, 0.35),
              age: 1,
            },
            successTone: 'insight',
          },
        ],
      };
    },
  },
  {
    id: 'qy-cliff-spring',
    title: '绝壁灵泉初现',
    category: '奇遇',
    regions: ['qingyun', 'yunxing'],
    weight: 12,
    repeatable: true,
    build: (p) => ({
      title: '绝壁灵泉初现',
      category: '奇遇',
      narrative:
        '一场暴雨冲塌了半边山壁，露出一泓乳白色灵泉，泉眼咕嘟冒着淡青色灵雾，泉畔一株七叶冰莲正含苞待放，只是不远处隐约盘踞着两条赤鳞灵蛇。',
      choices: [
        {
          id: 'take-lotus',
          label: '趁灵蛇蜕皮之际巧取七叶冰莲',
          hint: '气运或悟性判定，得冰莲可延寿并大涨修为',
          check: { stat: 'luck', difficulty: 24 + p.realmIndex * 2 },
          successText:
            '你屏息凝神踏雾而行，指尖一勾便摘下完整冰莲！入口即化作凛冽甘露，不仅修为大增，寿元也绵延十余载。',
          successDelta: {
            qi: qiUnit(p, 1.3),
            maxAge: 14,
            heart: 4,
            age: 1,
          },
          successTone: 'fortune',
          failText:
            '刚摘下两片花瓣便惊动灵蛇，你急忙御风脱身，虽受了点轻伤，仍靠两片灵瓣稳进一截修为。',
          failDelta: {
            qi: qiUnit(p, 0.55),
            heart: -3,
            age: 1,
          },
          failTone: 'peril',
        },
        {
          id: 'soak',
          label: '不惊灵蛇，只在下游引灵泉水打坐吐纳',
          hint: '稳健修炼，大幅积攒修为并稳固道心',
          successText:
            '下游泉水虽略逊源头，但胜在温和绵长。你于崖下打坐三日，经脉如被清溪涤荡，灵气饱满非常。',
          successDelta: {
            qi: qiUnit(p, 0.95),
            heart: 4,
            age: 2,
          },
          successTone: 'insight',
        },
      ],
    }),
  },
  {
    id: 'qy-pill-explosion',
    title: '废丹房里的奇异丹香',
    category: '奇遇',
    regions: ['qingyun', 'yunxing'],
    weight: 11,
    repeatable: true,
    build: (p) => ({
      title: '废丹房里的奇异丹香',
      category: '奇遇',
      narrative:
        '荒废的宗门外院飘出一缕焦苦中带着清甜的怪香。推门进去，一座炸裂的青铜丹炉残骸里，竟在厚厚药灰下压着一枚流转着三道金纹的完整丹药。',
      choices: [
        {
          id: 'refine',
          label: '以神识甄别药性后收作渡劫护心丹',
          hint: '悟性判定，成功获得渡劫护心灵丹',
          check: { stat: 'comprehension', difficulty: 22 + p.realmIndex * 2 },
          successText:
            '你辨出这竟是误打误撞炼成的「九转护心丹」！小心地封入玉瓶，日后破境渡劫时可凭此丹大幅提高胜算。',
          successDelta: {
            comprehension: 3,
            age: 1,
            addItem: {
              id: `pill-heart-${Date.now().toString(36)}`,
              name: '九转护心丹',
              kind: '丹药',
              rarity: '玄品',
              description: '危急破境或渡劫时自动护持道心，大幅提升破境成算。',
              bonuses: { tribulation: 14, heart: 6 },
              consumable: true,
            },
          },
          successTone: 'fortune',
          failText:
            '丹药刚离炉灰便散去一半药气，你顺势一口吞服，倒也化作一股炽热真元汇入气海。',
          failDelta: {
            qi: qiUnit(p, 0.8),
            age: 1,
          },
          failTone: 'neutral',
        },
        {
          id: 'swallow',
          label: '趁热一口吞服，直接炼化丹力',
          hint: '立刻换取大量修为，但略微考验心境',
          successText:
            '丹力在腹中轰然化开，你紧守灵台运转周天，一举将狂暴药力化作精纯修为。',
          successDelta: {
            qi: qiUnit(p, 1.2),
            heart: 2,
            age: 1,
          },
          successTone: 'fortune',
        },
      ],
    }),
  },

  // ============ 陨星古墟：剑冢、残阵与因果开花 ============
  {
    id: 'yx-broken-blade',
    title: '孤崖无名断剑',
    category: '因果',
    regions: ['yunxing'],
    weight: 16,
    forbidFlag: 'cleaned-blade',
    build: (p) => ({
      title: '孤崖无名断剑',
      category: '因果',
      narrative:
        '陨星古墟风沙猎猎，一柄半截插在黑岩中的古剑已被尘土掩埋大半，剑柄系着一条早已褪色的红绳。经过此处的修士嫌它灵性尽失，唯独你走近时听见一声极轻的叹息。',
      choices: [
        {
          id: 'clean',
          label: '拂去尘沙，以清酒与灵气拭净剑身',
          hint: '种下剑冢大因果，未来九幽/渡劫将得跨界护道',
          successText:
            '你静坐半日，拭去千年尘埃。断剑竟发出一声清越龙吟，一缕不灭剑意顺着指尖没入你识海，随后整柄断剑化作青烟消散，只在石上留下「有缘再逢」四字。',
          successDelta: {
            qi: qiUnit(p, 1.15),
            comprehension: 6,
            karma: 10,
            age: 2,
            addFlag: {
              id: 'cleaned-blade',
              label: '无名剑魄相许',
              detail: '曾在陨星古墟拭净无名断剑，得一缕不灭剑魄暗中随行。',
            },
          },
          successTone: 'insight',
        },
        {
          id: 'sword-reson',
          label: '以先天庚金剑骨与断剑共鸣',
          hint: '剑骨专属：直接传承残存上古剑诀',
          requires: { spiritRootTag: 'sword' },
          successText:
            '两道剑意刹那交鸣，万丈寒芒直冲云霄！古剑将生前最后一式「斩星剑诀」毫无保留地烙入你骨髓！',
          successDelta: {
            qi: qiUnit(p, 1.8),
            comprehension: 10,
            age: 2,
            addFlag: {
              id: 'cleaned-blade',
              label: '无名剑魄相许',
              detail: '以先天剑骨唤醒古剑遗志，尽得斩星剑意。',
            },
            addItem: {
              id: 'item-star-slash-manual',
              name: '太古斩星剑诀',
              kind: '功法',
              rarity: '地品',
              description: '一剑出而群星低垂，修炼进境与破劫锋芒皆为上乘。',
              bonuses: { qiRate: 22, comprehension: 12, tribulation: 12 },
            },
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'yx-fox-return',
    title: '青丘白衣客踏雾而来',
    category: '因果',
    regions: ['yunxing', 'cangming', 'jiuyou'],
    weight: 26,
    requireFlag: 'saved-fox',
    forbidFlag: 'fox-repaid',
    build: (p) => ({
      title: '青丘白衣客踏雾而来',
      category: '因果',
      narrative:
        '前方残阵忽生杀机，数道空间裂刃封死了你的退路！千钧一发之际，一阵冷梅暗香掠过，一名额间带银月印的白衣女子挥袖定住裂刃，盈盈一礼：「恩公别来无恙？当年青云山涧一救，小狐铭记至今。」',
      choices: [
        {
          id: 'accept-gift',
          label: '拱手致谢，接受青丘灵族的秘传谢礼',
          hint: '昔日善因开花结果：必得地品功法与大笔机缘',
          successText:
            '白衣灵狐笑吟吟递上一枚青丘玉简与一盏续命灵露：「此法可令恩公逢凶化吉。」言罢化作一团银光消散，你的气运与修为瞬间飙升！',
          successDelta: {
            qi: qiUnit(p, 1.75),
            luck: 10,
            maxAge: 25,
            heart: 8,
            age: 1,
            addFlag: {
              id: 'fox-repaid',
              label: '青丘庇佑',
              detail: '受青丘灵狐厚报，气运绵长，劫数自消三分。',
            },
            addItem: {
              id: 'item-qingqiu-step',
              name: '青丘幻月步',
              kind: '功法',
              rarity: '地品',
              description: '青丘狐族不传之秘，令修士游历秘境如入无人之境，奇遇频生。',
              bonuses: { luck: 16, qiRate: 14, tribulation: 8 },
            },
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'yx-star-array',
    title: '残缺周天星斗阵',
    category: '秘境',
    regions: ['yunxing'],
    weight: 14,
    repeatable: true,
    build: (p) => ({
      title: '残缺周天星斗阵',
      category: '秘境',
      narrative:
        '星陨大坑底部，一座运转了不知多少万年的星斗大阵缺了两枚阵眼石，每逢子夜便向四周喷涌纯净星髓，但阵纹失衡之处亦时有雷弧炸响。',
      choices: [
        {
          id: 'fix-array',
          label: '推演阵图补全缺口，独享整座星髓池',
          hint: '悟性判定，成功收获惊人修为与高阶灵石',
          check: { stat: 'comprehension', difficulty: 30 + p.realmIndex * 3 },
          successText:
            '你循着星宿轨迹以灵石填补阵眼，大阵轰然复原，漫天星辉尽数灌入你气海！阵心更浮出一枚璀璨星核！',
          successDelta: {
            qi: qiUnit(p, 1.85),
            spiritStones: 180 + p.realmIndex * 30,
            comprehension: 5,
            age: 2,
          },
          successTone: 'fortune',
          failText:
            '阵眼稍偏半寸，雷弧骤起将你掀翻数丈，好在退得及时，只损了些心神，也捞到几块星髓碎晶。',
          failDelta: {
            qi: qiUnit(p, 0.55),
            heart: -5,
            age: 2,
          },
          failTone: 'peril',
        },
        {
          id: 'thunder-absorb',
          label: '以紫霄天雷灵根硬引逸散星雷淬体',
          hint: '天雷灵根专属：化险为夷，极速拔升修为',
          requires: { spiritRootTag: 'thunder' },
          successText:
            '别人避之不及的星雷落在你身上却如沐春风！狂暴雷意被你尽数炼入紫府，气海豁然拓宽一倍！',
          successDelta: {
            qi: qiUnit(p, 2.1),
            luck: 4,
            heart: 6,
            age: 2,
          },
          successTone: 'fortune',
        },
        {
          id: 'edge-collect',
          label: '守在外围稳妥接引逸散星雾',
          hint: '稳赚修为，无任何反噬风险',
          successText: '你安稳盘坐于安全线外，整整吸纳了七夜星辉，修为扎实推进。',
          successDelta: {
            qi: qiUnit(p, 1.05),
            heart: 3,
            age: 2,
          },
          successTone: 'insight',
        },
      ],
    }),
  },
  {
    id: 'yx-wounded-demon',
    title: '石窟里的重伤魔修',
    category: '因果',
    regions: ['yunxing', 'cangming'],
    weight: 15,
    forbidFlag: 'spared-demon',
    build: (p) => ({
      title: '石窟里的重伤魔修',
      category: '因果',
      narrative:
        '避雨入窟时，你撞见一名黑袍染血的魔道散修靠壁喘息，他身边散落着一只封着禁制的紫金储物匣。他冷笑抬头：「正道伪君子，要杀要抢，给个痛快。」',
      choices: [
        {
          id: 'spare',
          label: '留下一瓶伤药转身离去，不乘人之危',
          hint: '虽放过眼前财宝，却埋下「血月还债」惊人因果',
          successText:
            '那魔修愣了半晌，盯着你的背影低声道：「记着，我叫厉寒舟。欠你这条命，迟早百倍奉还。」',
          successDelta: {
            karma: 10,
            heart: 6,
            luck: 3,
            age: 1,
            addFlag: {
              id: 'spared-demon',
              label: '厉寒舟之诺',
              detail: '曾在石窟饶过重伤魔修厉寒舟一命。',
            },
          },
          successTone: 'insight',
        },
        {
          id: 'take-box',
          label: '修仙界弱肉强食，夺其紫金储物匣',
          hint: '立获丰厚灵石与魔道秘法，但增业力煞气',
          successText:
            '你出手如电制住对方，夺得紫金匣，内有大笔灵石与一卷霸道的《血煞凝元录》，只是心头多了一缕挥之不去的煞气。',
          successDelta: {
            spiritStones: 280,
            qi: qiUnit(p, 1.1),
            karma: -18,
            age: 1,
            addFlag: {
              id: 'spared-demon',
              label: '结仇魔修',
              detail: '曾夺去重伤魔修的紫金匣。',
            },
          },
          successTone: 'peril',
        },
      ],
    }),
  },

  // ============ 沧溟归墟：黑市、龙宫与锈铃认主 ============
  {
    id: 'cm-bell-awakens',
    title: '黑市暗潮·古宗残铃认主',
    category: '因果',
    regions: ['cangming', 'jiuyou'],
    weight: 28,
    requireFlag: 'rusty-bell',
    forbidFlag: 'bell-awakened',
    build: (p) => ({
      title: '黑市暗潮·古宗残铃认主',
      category: '因果',
      narrative:
        '沧溟蜃楼黑市的深巷里，你袖中的青铜残铃骤然震动，绿锈片片剥落，露出内里璀璨金光！阁楼之上，一名独臂老者霍然起身，声音微颤：「三百年了……太霄宗护山神铃，竟择了你为主！」',
      choices: [
        {
          id: 'inherit-sect',
          label: '接过太霄宗残存宝库玉钥',
          hint: '昔日青云坊市 45 灵石捡漏终成滔天大机缘！',
          successText:
            '老者郑重向你行礼，将太霄宗秘藏的「太霄镇魂钟」与海量灵石尽数托付，只望你能将太霄道统带向九重天梯！',
          successDelta: {
            qi: qiUnit(p, 2.0),
            spiritStones: 480,
            luck: 8,
            comprehension: 6,
            age: 2,
            addFlag: {
              id: 'bell-awakened',
              label: '太霄宗隔代传人',
              detail: '青铜残铃唤醒上古宗门宝库，尽得太霄镇魂钟。',
            },
            addItem: {
              id: 'item-taixiao-bell',
              name: '太霄镇魂钟',
              kind: '法宝',
              rarity: '天品',
              description: '上古太霄宗镇宗重宝，钟声一响可定心魔、御九霄天雷。',
              bonuses: { heart: 18, tribulation: 18, qiRate: 18 },
            },
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'cm-mirage-auction',
    title: '蜃楼午夜秘密拍卖会',
    category: '奇遇',
    regions: ['cangming'],
    weight: 15,
    repeatable: true,
    build: (p) => {
      const bid = 220 + p.realmIndex * 35;
      return {
        title: '蜃楼午夜秘密拍卖会',
        category: '奇遇',
        narrative:
          '海雾散开，一座通体由珊瑚与琉璃筑成的海上蜃楼凭空浮现。压轴拍品是一只封印着太古龙息的玄冰匣，台下数名金丹元婴老怪正竞相出价。',
        choices: [
          {
            id: 'bid-win',
            label: `豪掷 ${bid} 灵石压过全场，拍下玄冰龙息匣`,
            hint: '消耗灵石换取巨额修为、延寿与高阶异宝',
            requires: { minStones: bid },
            successText:
              '一锤定音！你于密室启封玄冰匣，一道纯正沧溟蛟龙精气冲入经脉，不仅修为突飞猛进，更得一枚龙鳞护身！',
            successDelta: {
              spiritStones: -bid,
              qi: qiUnit(p, 2.15),
              maxAge: 28,
              luck: 5,
              age: 2,
              addItem: {
                id: `item-dragon-scale-${Date.now().toString(36)}`,
                name: '沧溟逆鳞甲',
                kind: '法宝',
                rarity: '地品',
                description: '真龙褪下的护心逆鳞炼成，水火不侵，渡劫可抗三道紫雷。',
                bonuses: { tribulation: 14, heart: 10 },
              },
            },
            successTone: 'fortune',
          },
          {
            id: 'trade-intel',
            label: '暗中与角落的神秘鲛人换取海眼藏宝图',
            hint: '气运判定，低投入博取沧溟宝藏',
            check: { stat: 'luck', difficulty: 34 + p.realmIndex * 3 },
            successText:
              '鲛人赠你的海图竟真指向一艘上古沉舟！你在珊瑚丛中起出成箱灵石与残篇丹方，满载而归。',
            successDelta: {
              spiritStones: 360 + p.realmIndex * 40,
              qi: qiUnit(p, 0.9),
              luck: 4,
              age: 2,
            },
            successTone: 'fortune',
            failText:
              '按图寻去时宝库早已被海兽掏空大半，你只捡回几枚珍珠灵石聊以慰藉。',
            failDelta: {
              spiritStones: 70,
              age: 2,
            },
            failTone: 'neutral',
          },
          {
            id: 'mingle',
            label: '在席间结交散修奇人，以茶会友',
            hint: '增长心境与悟性，零风险',
            successText: '你与一位深藏不露的炼丹师相谈甚欢，获赠几句结丹凝婴的独门要诀。',
            successDelta: {
              comprehension: 5,
              heart: 5,
              qi: qiUnit(p, 0.75),
              age: 1,
            },
            successTone: 'insight',
          },
        ],
      };
    },
  },
  {
    id: 'cm-sea-palace',
    title: '归墟潮退·龙宫残碑',
    category: '秘境',
    regions: ['cangming'],
    weight: 14,
    repeatable: true,
    build: (p) => ({
      title: '归墟潮退·龙宫残碑',
      category: '秘境',
      narrative:
        '百年一遇的大退潮露出海底青玉长阶，尽头矗立着一座刻满上古水行道纹的龙宫石碑，碑前还漂浮着三颗明灭不定的避水灵珠。',
      choices: [
        {
          id: 'comprehend-stele',
          label: '静立碑前参悟上古潮汐大道',
          hint: '悟性判定，悟透则境界瓶颈松动',
          check: { stat: 'comprehension', difficulty: 34 + p.realmIndex * 3 },
          successText:
            '潮涨潮落间，你竟从残碑中悟出「灵气如潮、生生不息」之真意，气海翻涌，修为与悟性双双暴涨！',
          successDelta: {
            qi: qiUnit(p, 1.7),
            comprehension: 8,
            heart: 6,
            age: 2,
          },
          successTone: 'insight',
          failText: '海水很快倒灌回流，你只记下半幅水纹，但也足以让吐纳之速精进不少。',
          failDelta: {
            qi: qiUnit(p, 0.8),
            comprehension: 3,
            age: 2,
          },
          failTone: 'insight',
        },
        {
          id: 'water-claim',
          label: '以玄冥弱水灵根收服三颗定海灵珠',
          hint: '弱水灵根专属：全数收入囊中',
          requires: { spiritRootTag: 'water' },
          successText:
            '三颗灵珠如游鱼归海般投入你掌心，不仅化作滔天修为，更洗炼出一颗无瑕道心！',
          successDelta: {
            qi: qiUnit(p, 2.0),
            heart: 12,
            spiritStones: 240,
            age: 2,
          },
          successTone: 'fortune',
        },
      ],
    }),
  },

  // ============ 九幽魔渊：险中求大机缘、心魔与魔修还恩 ============
  {
    id: 'jy-demon-repay',
    title: '血月夜·厉寒舟还命',
    category: '因果',
    regions: ['jiuyou', 'taixu'],
    weight: 28,
    requireFlag: 'spared-demon',
    forbidFlag: 'demon-repaid',
    build: (p) => {
      const wasKind = p.karmaFlags['spared-demon']?.label === '厉寒舟之诺';
      if (wasKind) {
        return {
          title: '血月夜·厉寒舟还命',
          category: '因果',
          narrative:
            '九幽血月当空，你正被一头化神期古魔残魂围困。忽有一道赤红刀芒劈开黑雾，当年那个重伤魔修如今已是一方魔尊！他将一只漆黑玉盒扔进你怀里，冷笑转身：「扯平了，别死在天劫里！」',
          choices: [
            {
              id: 'open-box',
              label: '收下厉寒舟的漆黑玉盒',
              hint: '当年一念仁善换来天品避劫秘宝与海量修为',
              successText:
                '盒中竟是魔渊深处千年一结的「九幽避劫果」与一枚玄魔护道令！服下灵果后寿元大涨，修为直冲云霄！',
              successDelta: {
                qi: qiUnit(p, 2.2),
                maxAge: 40,
                luck: 8,
                age: 1,
                addFlag: {
                  id: 'demon-repaid',
                  label: '魔尊还恩',
                  detail: '厉寒舟以九幽秘宝偿还昔日救命之恩。',
                },
                addItem: {
                  id: 'item-demon-token',
                  name: '血月护道令',
                  kind: '法宝',
                  rarity: '天品',
                  description: '魔尊厉寒舟亲手炼制，可震慑心魔、硬抗数重天雷。',
                  bonuses: { tribulation: 20, qiRate: 18, luck: 8 },
                },
              },
              successTone: 'fortune',
            },
          ],
        };
      }
      return {
        title: '血月夜·旧敌寻仇',
        category: '因果',
        narrative:
          '血雾翻涌，当年被你夺走储物匣的魔修竟奇迹存活并修成魔功，此刻挡在你身前冷声喝问：「昔日夺宝之仇，今日便拿你道基来还！」',
        choices: [
          {
            id: 'fight-out',
            label: '正面迎战，以绝对悟性与道心破其魔功',
            hint: '心境判定，胜则反夺其魔道结晶',
            check: { stat: 'heart', difficulty: 45 },
            successText:
              '你道心稳如磐石，反借对方魔念磨砺己身，一举击退强敌并夺得一枚精纯魔源晶！',
            successDelta: {
              qi: qiUnit(p, 1.8),
              heart: 8,
              age: 2,
              addFlag: { id: 'demon-repaid', label: '斩断魔劫', detail: '于九幽魔渊击退昔日宿敌。' },
            },
            successTone: 'fortune',
            failText: '一番苦战后你借遁符脱身，虽伤及元气，却也彻底了结了这段恩怨。',
            failDelta: {
              heart: -8,
              spiritStones: -150,
              age: 2,
              addFlag: { id: 'demon-repaid', label: '旧怨两清', detail: '付出代价化解了魔渊旧怨。' },
            },
            failTone: 'peril',
          },
        ],
      };
    },
  },
  {
    id: 'jy-heart-mirror',
    title: '九幽问心古镜',
    category: '秘境',
    regions: ['jiuyou'],
    weight: 16,
    repeatable: true,
    build: (p) => ({
      title: '九幽问心古镜',
      category: '秘境',
      narrative:
        '幽谷深处悬着一面裂成三瓣的青铜古镜，镜中映出的不是你如今的容貌，而是你内心最深处的执念与欲望。镜缘浮着古字：「照见本心者，得千年道果；迷失其中者，心神受损。」',
      choices: [
        {
          id: 'face-mirror',
          label: '直视镜中执念，斩却虚妄',
          hint: '心境判定，成功后道心通透、修为暴涨',
          check: { stat: 'heart', difficulty: 38 + p.realmIndex * 3 },
          successText:
            '你坦然凝视镜中万般幻象，轻笑一声挥袖拂散。古镜轰然共鸣，降下一道纯净紫金神光洗练元神！',
          successDelta: {
            qi: qiUnit(p, 2.0),
            heart: 12,
            comprehension: 8,
            age: 2,
          },
          successTone: 'insight',
          failText:
            '幻象勾起过往遗憾，让你一时失神，好在咬破舌尖强行挣脱，心境虽震却也看清了自身破绽。',
          failDelta: {
            heart: -6,
            comprehension: 4,
            qi: qiUnit(p, 0.5),
            age: 2,
          },
          failTone: 'peril',
        },
        {
          id: 'sword-guard',
          label: '唤出昔日无名剑魄，一剑斩碎镜中魔影',
          hint: '「无名剑魄相许」因果专属：必胜并获天大造化！',
          requires: { hasFlag: 'cleaned-blade' },
          successText:
            '识海深处传来一声清越剑鸣！无名断剑虚影横空斩落，镜中魔影应声化作漫天灵雨反哺你身，你的元神瞬间凝实如仙！',
          successDelta: {
            qi: qiUnit(p, 2.4),
            heart: 14,
            comprehension: 10,
            age: 1,
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'jy-blood-fruit',
    title: '渊底千年玄朱果',
    category: '奇遇',
    regions: ['jiuyou'],
    weight: 14,
    repeatable: true,
    build: (p) => ({
      title: '渊底千年玄朱果',
      category: '奇遇',
      narrative:
        '魔渊绝壁缝隙中竟长着一株沐浴地火的千年古树，枝头挂着三枚赤红如霞的玄朱圣果，果香百里可闻，四周已有隐晦的妖兽低吼声迫近。',
      choices: [
        {
          id: 'snatch-all',
          label: '御风疾掠，一口气摘尽三枚圣果',
          hint: '气运判定，成功则修为寿元双重暴涨',
          check: { stat: 'luck', difficulty: 42 + p.realmIndex * 3 },
          successText:
            '你身法如电，在古兽扑来前一息将三枚玄朱果尽数收入玉盒！服下后浑身如浴涅槃圣火，寿元大增！',
          successDelta: {
            qi: qiUnit(p, 2.2),
            maxAge: 45,
            luck: 5,
            age: 2,
          },
          successTone: 'fortune',
          failText:
            '妖兽怒啸震落山石，你仓促间只抢下一枚玄朱果便火速遁走，好在一枚也足以抵得上数十年苦修！',
          failDelta: {
            qi: qiUnit(p, 1.0),
            maxAge: 12,
            heart: -4,
            age: 2,
          },
          failTone: 'peril',
        },
        {
          id: 'take-one',
          label: '只采最外侧一枚便抽身而退',
          hint: '知足常乐，稳获丰厚修为与功德',
          successText: '你不贪绝户之利，摘得一枚熟透圣果从容离去，连守护古兽也未曾追击。',
          successDelta: {
            qi: qiUnit(p, 1.35),
            maxAge: 18,
            karma: 6,
            heart: 4,
            age: 1,
          },
          successTone: 'fortune',
        },
      ],
    }),
  },

  // ============ 太虚天梯：因果终局、仙官重逢与星河奇遇 ============
  {
    id: 'tx-chess-reunion',
    title: '星河古亭·槐下故人重逢',
    category: '因果',
    regions: ['taixu'],
    weight: 30,
    requireFlag: 'tea-chess',
    forbidFlag: 'chess-reunion',
    build: (p) => ({
      title: '星河古亭·槐下故人重逢',
      category: '因果',
      narrative:
        '踏上太虚天梯第七重时，云海之间赫然出现一座古亭，亭中白发老者正煮茶微笑，竟是当年青云山麓古槐树下与你手谈残局的高人！他轻叩棋盘：「小友果然走到此处了，且饮这最后半盏仙茶。」',
      choices: [
        {
          id: 'drink-immortal-tea',
          label: '拜谢前辈，饮尽仙茶接引星辉',
          hint: '青云初遇终成仙缘：获仙品奇物与海量修为！',
          successText:
            '一盏仙茶入喉，过往修行百般迷障尽数烟消云散！老者将一方「太虚星河棋盘」赠予你，笑道：「渡劫那日，老夫在南天门外候你。」',
          successDelta: {
            qi: qiUnit(p, 2.5),
            comprehension: 15,
            heart: 15,
            luck: 12,
            maxAge: 80,
            age: 1,
            addFlag: {
              id: 'chess-reunion',
              label: '仙官青眼',
              detail: '于太虚天梯重逢古槐仙人，得赐仙茶与星河棋盘。',
            },
            addItem: {
              id: 'item-star-goban',
              name: '太虚星河棋盘',
              kind: '法宝',
              rarity: '仙品',
              description: '仙官亲赐，可演天机、镇雷劫，令飞升之路坦途倍增。',
              bonuses: { qiRate: 30, comprehension: 20, tribulation: 24, luck: 12 },
            },
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'tx-star-river',
    title: '太虚星河古渡',
    category: '秘境',
    regions: ['taixu'],
    weight: 16,
    repeatable: true,
    build: (p) => ({
      title: '太虚星河古渡',
      category: '秘境',
      narrative:
        '星河如练横亘天梯之前，河面漂浮着历代大能飞升时遗落的法则碎片与星砂。一叶无桨孤舟静泊岸边，舟头挂着一盏不灭青灯。',
      choices: [
        {
          id: 'sail-deep',
          label: '乘舟驶入星河深处，采撷上界法则碎片',
          hint: '悟性判定，悟道成则修为暴增',
          check: { stat: 'comprehension', difficulty: 48 + p.realmIndex * 2 },
          successText:
            '星河碎影倒映在你瞳孔之中，你抬手捕住一缕金色法则，刹那间肉身与元神皆染上一层淡淡仙辉！',
          successDelta: {
            qi: qiUnit(p, 2.3),
            comprehension: 10,
            heart: 8,
            age: 2,
          },
          successTone: 'fortune',
          failText:
            '星河罡风骤烈，孤舟险些倾覆，你稳住舵手返回岸边，虽未取到核心碎片，也淬炼了一身元神。',
          failDelta: {
            qi: qiUnit(p, 1.0),
            heart: 4,
            age: 2,
          },
          failTone: 'insight',
        },
        {
          id: 'chaos-devour',
          label: '以混沌残灵海纳百川，共鸣整条星河',
          hint: '混沌灵根专属：吞纳漫天星砂',
          requires: { spiritRootTag: 'chaos' },
          successText:
            '混沌灵根竟与太虚本源同频共振！整段星河倒卷而来，化作磅礴仙灵之气灌满丹田！',
          successDelta: {
            qi: qiUnit(p, 2.8),
            luck: 10,
            maxAge: 40,
            age: 2,
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'tx-karma-mirror',
    title: '天道功德金莲现',
    category: '奇遇',
    regions: ['taixu', 'jiuyou'],
    weight: 14,
    repeatable: true,
    build: (p) => ({
      title: '天道功德金莲现',
      category: '奇遇',
      narrative:
        '九天霞光忽开一线，一朵由纯粹天道法则凝成的功德金莲自虚空垂落。莲瓣微微舒展，似在称量你一路行来的因果、心性与气运。',
      choices: [
        {
          id: 'accept-blessing',
          label: '敞开心神，任由天道金莲映照平生',
          hint: '功德正值越高收益越逆天，若煞气深重亦可趁机洗心',
          successText:
            p.karma >= 15
              ? '金莲大放光明！天道感念你一路行善积德，降下紫气东来三万里，修为、气运、寿元齐齐暴涨！'
              : '金莲垂落清辉，为你涤去一路征伐积累的戾气与心魔，识海瞬间清凉通透，修为稳步跃升。',
          successDelta:
            p.karma >= 15
              ? {
                  qi: qiUnit(p, 2.4),
                  luck: 10,
                  maxAge: 50,
                  heart: 10,
                  age: 1,
                }
              : {
                  qi: qiUnit(p, 1.3),
                  karma: 18,
                  heart: 10,
                  age: 1,
                },
          successTone: 'fortune',
        },
      ],
    }),
  },

  // ============ 全域随机奇遇（处处皆机缘） ============
  {
    id: 'any-meteor-drop',
    title: '天外星火坠前路',
    category: '奇遇',
    regions: ['qingyun', 'yunxing', 'cangming', 'jiuyou', 'taixu'],
    weight: 10,
    repeatable: true,
    build: (p) => ({
      title: '天外星火坠前路',
      category: '奇遇',
      narrative:
        '晴空万里，却有一道青金色流火划破长空，不偏不倚坠落在你前方百丈山谷之中。烟尘散尽，坑底一块尚带余温的玄铁里隐约嵌着一缕精纯灵火。',
      choices: [
        {
          id: 'claim-fire',
          label: '以真元包裹玄铁，炼化天外灵火',
          hint: '气运判定，成则获大量修为与灵石',
          check: { stat: 'luck', difficulty: 24 + p.realmIndex * 3 },
          successText:
            '灵火顺着经脉运转一圈，不仅未伤分毫，反将你体内驳杂灵气烧炼得精纯无比，玄铁卖相亦极佳！',
          successDelta: {
            qi: qiUnit(p, 1.45),
            spiritStones: 90 + p.realmIndex * 25,
            luck: 3,
            age: 1,
          },
          successTone: 'fortune',
          failText: '星火过于炽烈灼伤了袖袍，你果断放弃灵火，只带走几块天外玄铁换作灵石。',
          failDelta: {
            spiritStones: 60 + p.realmIndex * 15,
            age: 1,
          },
          failTone: 'neutral',
        },
        {
          id: 'refine-body',
          label: '借余温静坐淬体，稳步吐纳',
          hint: '稳妥增进修为与寿元',
          successText: '你在陨坑旁打坐调息，借天外阳火驱散经脉寒气，浑身舒泰，寿元微延。',
          successDelta: {
            qi: qiUnit(p, 0.85),
            maxAge: 6,
            heart: 3,
            age: 1,
          },
          successTone: 'insight',
        },
      ],
    }),
  },
  {
    id: 'any-wandering-merchant',
    title: '云游异宝货郎',
    category: '奇遇',
    regions: ['qingyun', 'yunxing', 'cangming', 'jiuyou'],
    weight: 11,
    repeatable: true,
    build: (p) => {
      const price = 80 + p.realmIndex * 30;
      const choices: EncounterChoice[] = [
        {
          id: 'buy-pill',
          label: `花 ${price} 灵石买下「定劫清心丹」`,
          hint: '备战大境界破境渡劫的神器，提升 15% 渡劫成算',
          requires: { minStones: price },
          successText:
            '货郎笑眯眯递上青瓷小瓶：「道友识货，雷云压顶时此丹可抵半条命！」',
          successDelta: {
            spiritStones: -price,
            age: 1,
            addItem: {
              id: `pill-trib-${Date.now().toString(36)}`,
              name: '定劫清心丹',
              kind: '丹药',
              rarity: p.realmIndex >= 5 ? '地品' : '玄品',
              description: '破境渡劫时自动护持元神，大幅稳固天劫成算。',
              bonuses: { tribulation: 15, heart: 5 },
              consumable: true,
            },
          },
          successTone: 'fortune',
        },
        {
          id: 'buy-elixir',
          label: `花 ${Math.round(price * 0.85)} 灵石买下「松鹤延年露」`,
          hint: '立即增加 22 年寿元与少许修为',
          requires: { minStones: Math.round(price * 0.85) },
          successText:
            '灵露清甜微凉，一饮而尽后白发转青，气血充盈，寿元足足增添二十二载！',
          successDelta: {
            spiritStones: -Math.round(price * 0.85),
            maxAge: 22,
            qi: qiUnit(p, 0.55),
            age: 1,
          },
          successTone: 'fortune',
        },
        {
          id: 'chat-merchant',
          label: '囊中羞涩，与货郎交换一路秘闻',
          hint: '零消费提升气运与悟性',
          successText:
            '货郎倒也不恼，与你闲聊半个时辰，顺口告诉你附近几处灵气充沛的幽谷方位。',
          successDelta: {
            luck: 3,
            comprehension: 2,
            qi: qiUnit(p, 0.45),
            age: 1,
          },
          successTone: 'neutral',
        },
      ];

      return {
        title: '云游异宝货郎',
        category: '奇遇',
        narrative:
          '山道拐角处忽闻清脆拨浪鼓声，一名背着紫竹药箱的神秘货郎笑吟吟拦住去路，打开箱盖刹那宝光流转：「路过便是缘，道友可要挑两件保命增寿的稀罕物？」',
        choices,
      };
    },
  },
];

export function getAllEncounterDefs(): BuiltinEncounterDef[] {
  return [...ENCOUNTER_POOL, ...EXTRA_ENCOUNTER_POOL, ...DAO_CALAMITY_ENCOUNTER_POOL];
}

export function pickBuiltinEncounter(player: PlayerState): ActiveEncounter {
  const allDefs = getAllEncounterDefs();
  const recentSet = new Set(player.recentEventIds || []);

  const baseCandidates = allDefs.filter((def) => {
    if (!def.regions.includes(player.currentRegion)) return false;
    if (def.minRealm !== undefined && player.realmIndex < def.minRealm) return false;
    if (def.maxRealm !== undefined && player.realmIndex > def.maxRealm) return false;
    if (def.requireFlag && !player.karmaFlags[def.requireFlag]) return false;
    if (def.forbidFlag && player.karmaFlags[def.forbidFlag]) return false;
    if (def.requireCalamityStages) {
      if (!player.calamity?.enabled) return false;
      if (!def.requireCalamityStages.includes(player.calamity.stageId)) return false;
    }
    if (!def.repeatable && player.seenEventIds.includes(def.id)) return false;
    return true;
  });

  // 优先避开最近 8 次已见事件，大幅降低连续重复感
  const freshCandidates = baseCandidates.filter((d) => !recentSet.has(d.id));
  const candidates = freshCandidates.length > 0 ? freshCandidates : baseCandidates;

  const pool =
    candidates.length > 0
      ? candidates
      : allDefs.filter(
          (d) => d.repeatable && d.regions.includes(player.currentRegion) && !recentSet.has(d.id),
        );

  const fallbackPool =
    pool.length > 0
      ? pool
      : allDefs.filter((d) => d.repeatable && d.regions.includes(player.currentRegion));

  const finalPool = fallbackPool.length > 0 ? fallbackPool : allDefs.filter((d) => d.repeatable);

  const totalWeight = finalPool.reduce((sum, d) => sum + d.weight, 0);
  let roll = Math.random() * totalWeight;
  let selected = finalPool[0];
  for (const def of finalPool) {
    roll -= def.weight;
    if (roll <= 0) {
      selected = def;
      break;
    }
  }

  const built = selected.build(player);
  return {
    id: selected.id,
    regionId: player.currentRegion,
    source: 'builtin',
    ...built,
  };
}
