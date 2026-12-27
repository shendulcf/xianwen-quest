import type { BuiltinEncounterDef } from './encounters.js';
import type { PlayerState } from '../../shared/types.js';
import { getRealmByIndex } from '../../shared/world.js';

function qiUnit(player: PlayerState, mult = 1): number {
  const realm = getRealmByIndex(player.realmIndex);
  return Math.max(25, Math.round(realm.qiRequired * 0.22 * mult));
}

export const EXTRA_ENCOUNTER_POOL: BuiltinEncounterDef[] = [
  // ============ 青云山麓新增（含新因果起点 + 命格专属） ============
  {
    id: 'qy-smith-debt',
    title: '寒窑里的落魄炼器师',
    category: '因果',
    regions: ['qingyun'],
    weight: 16,
    forbidFlag: 'helped-smith',
    build: (p) => ({
      title: '寒窑里的落魄炼器师',
      category: '因果',
      narrative:
        '青云镇外寒风卷雪，一座破旧锻炉前，满手焦痕的炼器师正盯着熄灭的炭火长叹。他身旁摆着一柄差最后一道火候的青铜胚剑，因缺一笔灵石买火精石，眼看十年心血就要作废。',
      choices: [
        {
          id: 'fund-smith',
          label: '慷慨解囊赠予 55 灵石助其开炉',
          hint: '结下炼器宗师善缘，日后高阶地域必有神兵厚报',
          requires: { minStones: 55 },
          successText:
            '炼器师眼眶微热，郑重记下你的道号：「道友大恩，欧冶铭记于心！他日此剑成器，必亲手奉上！」',
          successDelta: {
            spiritStones: -55,
            karma: 12,
            luck: 4,
            age: 1,
            addFlag: {
              id: 'helped-smith',
              label: '寒窑赠炭之恩',
              detail: '曾资助落魄炼器师欧冶购买火精石续炉锻兵。',
            },
          },
          successTone: 'insight',
        },
        {
          id: 'seeker-guide',
          label: '凭器灵共鸣指点胚剑火候脉络',
          hint: '「器灵共鸣」命格专属：零花费赢得宗师折服并获赠灵器',
          requires: { destinyTag: 'seeker' },
          successText:
            '你侧耳细听剑胚低鸣，一语点出风口偏斜三分的症结！炼器师豁然开朗，当场将一块珍藏的「赤铜护心镜」赠予你，并许诺日后为你锻一柄绝世好剑。',
          successDelta: {
            comprehension: 5,
            karma: 14,
            age: 1,
            addFlag: {
              id: 'helped-smith',
              label: '寒窑赠炭之恩',
              detail: '以器灵共鸣点破炼器师瓶颈，结下深厚器道之缘。',
            },
            addItem: {
              id: 'item-forge-mirror',
              name: '赤铜护心镜',
              kind: '法宝',
              rarity: '玄品',
              description: '炼器师亲手打磨的护身宝镜，可稳固心神、微增渡劫成算。',
              bonuses: { heart: 8, tribulation: 8 },
            },
          },
          successTone: 'fortune',
        },
        {
          id: 'leave-smith',
          label: '道不同不相为谋，留下一句勉励便去',
          hint: '稳妥积攒少许心境',
          successText: '你叹了口气，深知自己亦囊中羞涩，拱手道别后继续前行。',
          successDelta: { heart: 2, qi: qiUnit(p, 0.3), age: 1 },
          successTone: 'neutral',
        },
      ],
    }),
  },
  {
    id: 'qy-water-granny',
    title: '荒道枯井边的讨水老妪',
    category: '因果',
    regions: ['qingyun', 'yunxing'],
    weight: 15,
    forbidFlag: 'water-granny',
    build: (p) => ({
      title: '荒道枯井边的讨水老妪',
      category: '因果',
      narrative:
        '烈日炙烤着荒凉古道，一位白发蹒跚的瞎眼老妪坐在干涸石井旁，手中捧着一只缺口粗陶碗，沙哑低问：「过路的仙师，可有一口清水润润喉咙？」奇怪的是，她脚下竟不落影子。',
      choices: [
        {
          id: 'give-water',
          label: '取出水囊注入一缕温和灵气递予老妪',
          hint: '种下幽冥善因，九幽险境将有神秘回响',
          successText:
            '老妪喝罢微笑，轻轻拍了拍你的手背：「好孩子，阴司路冷，这口热茶婆婆替你记着。」你再一眨眼，枯井边只余一缕淡淡檀香。',
          successDelta: {
            karma: 14,
            heart: 5,
            luck: 3,
            age: 1,
            addFlag: {
              id: 'water-granny',
              label: '荒道一碗清泉',
              detail: '曾在烈日荒道赠水予无影老妪，隐约结下幽冥善缘。',
            },
          },
          successTone: 'insight',
        },
        {
          id: 'kind-blessing',
          label: '以慈航渡厄之心为老妪诵经祈福并赠灵露',
          hint: '「慈航渡厄」命格专属：功德大增并获延寿回馈',
          requires: { destinyTag: 'kind' },
          successText:
            '老妪闻声合十长揖，一朵幽白彼岸花虚影在你眉心一闪而逝，你顿觉神魂凝实、寿元绵长，功德气象大盛！',
          successDelta: {
            karma: 24,
            maxAge: 18,
            heart: 8,
            qi: qiUnit(p, 1.0),
            age: 1,
            addFlag: {
              id: 'water-granny',
              label: '荒道一碗清泉',
              detail: '以慈航善心款待无影老妪，得幽冥引路人厚记。',
            },
          },
          successTone: 'fortune',
        },
        {
          id: 'guard-away',
          label: '见其无影心生警觉，御风绕道而行',
          hint: '稳健避险，心境微进',
          successText: '你不敢轻触诡异因果，绕过荒道疾行十里，回头已不见枯井踪影。',
          successDelta: { heart: 3, qi: qiUnit(p, 0.35), age: 1 },
          successTone: 'neutral',
        },
      ],
    }),
  },
  {
    id: 'qy-bamboo-rain',
    title: '青峰春雷灵笋雨',
    category: '奇遇',
    regions: ['qingyun'],
    weight: 13,
    repeatable: true,
    build: (p) => ({
      title: '青峰春雷灵笋雨',
      category: '奇遇',
      narrative:
        '一场青色灵雨淋过翠竹林，土层下接连冒出泛着玉光的千年玉笋，空气中弥漫着清冽灵气，更有几只通灵山雀正啄食最嫩的笋尖。',
      choices: [
        {
          id: 'lucky-dig',
          label: '顺着直觉往最偏僻的竹根下一挖',
          hint: '「鸿运齐天」命格专属：直接撞出埋藏百年的玉髓笋王',
          requires: { destinyTag: 'lucky' },
          successText:
            '铲尖竟当啷撞上一枚碧绿如玉的「翠竹灵心」！不仅让你修为大涨，还连带挖出一小袋前人藏下的灵石。',
          successDelta: {
            qi: qiUnit(p, 1.55),
            spiritStones: 110,
            luck: 4,
            age: 1,
          },
          successTone: 'fortune',
        },
        {
          id: 'gather-bamboo',
          label: '采摘灵笋熬煮灵膳，滋养经脉',
          hint: '稳步增进修为与寿元',
          successText: '灵笋入口清甜化作暖流游走百脉，你的气海充盈不少，精气神焕然一新。',
          successDelta: {
            qi: qiUnit(p, 0.95),
            maxAge: 6,
            age: 1,
          },
          successTone: 'fortune',
        },
        {
          id: 'sell-bamboo',
          label: '细心采撷带回青云坊市售卖',
          hint: '稳赚一笔灵石家底',
          successText: '坊市酒楼掌柜见这批灵笋灵气十足，爽快给出了高价。',
          successDelta: {
            spiritStones: 85 + p.realmIndex * 15,
            age: 1,
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'qy-temple-mural',
    title: '山神破庙褪色壁画',
    category: '奇遇',
    regions: ['qingyun'],
    weight: 12,
    build: (p) => ({
      title: '山神破庙褪色壁画',
      category: '奇遇',
      narrative:
        '夜宿山神破庙时，烛火映照斑驳泥墙，剥落的灰皮下隐约露出一幅古修吐纳行功图，只是年代久远，线条断断续续难以连贯。',
      choices: [
        {
          id: 'sage-decode',
          label: '借宿世残忆补全壁画失传行功路线',
          hint: '「宿慧未昧」命格专属：直接悟出玄品心法！',
          requires: { destinyTag: 'sage' },
          successText:
            '识海深处似有一声古钟回荡，你竟不假思索补全了缺失的七处窍穴！完整功法浮现眼前，修为与悟性一飞冲天！',
          successDelta: {
            qi: qiUnit(p, 1.6),
            comprehension: 8,
            age: 1,
            addItem: {
              id: 'item-mural-manual',
              name: '青云行气古图',
              kind: '功法',
              rarity: '玄品',
              description: '自破庙古壁补全的上古吐纳秘图，行气圆融无滞。',
              bonuses: { qiRate: 16, comprehension: 10 },
            },
          },
          successTone: 'insight',
        },
        {
          id: 'study-mural',
          label: '挑灯临摹壁画残纹至天明',
          hint: '悟性判定，成则大涨悟性与修为',
          check: { stat: 'comprehension', difficulty: 22 },
          successText: '虽只参透十之三四，已足够让你行功效率提升一截，天亮时丹田暖意融融。',
          successDelta: {
            qi: qiUnit(p, 1.1),
            comprehension: 5,
            age: 1,
          },
          successTone: 'insight',
          failText: '壁画实在残缺过甚，看久了头晕目眩，只好收神静睡一觉。',
          failDelta: { heart: 2, qi: qiUnit(p, 0.3), age: 1 },
          failTone: 'neutral',
        },
      ],
    }),
  },
  {
    id: 'qy-crane-letter',
    title: '迷路灵鹤衔青简',
    category: '奇遇',
    regions: ['qingyun', 'yunxing'],
    weight: 11,
    repeatable: true,
    build: (p) => ({
      title: '迷路灵鹤衔青简',
      category: '奇遇',
      narrative:
        '一只翅羽折损的传信白鹤跌落在你脚边，喙中紧衔一封未封蜡的青玉简，看样子是从某位高人洞府飞出的灵信。',
      choices: [
        {
          id: 'heal-crane',
          label: '替白鹤接骨送回云端，不窥他人机密',
          hint: '积攒功德，白鹤主人隔空传音赠礼',
          successText:
            '白鹤展翅长鸣而去。半炷香后，天边飘落一枚温润灵石袋与一缕神念：「小友品性端方，此物权作谢礼。」',
          successDelta: {
            spiritStones: 95 + p.realmIndex * 20,
            karma: 10,
            luck: 3,
            age: 1,
          },
          successTone: 'fortune',
        },
        {
          id: 'peek-scroll',
          label: '忍不住偷瞥一眼青玉简上所录秘术',
          hint: '速获悟性与修为，但略损功德',
          successText: '简中竟录着一门偏门御风小术，你默记两句便放飞白鹤，修为略进却心头微愧。',
          successDelta: {
            qi: qiUnit(p, 1.15),
            comprehension: 4,
            karma: -6,
            age: 1,
          },
          successTone: 'insight',
        },
      ],
    }),
  },

  // ============ 陨星古墟新增（含炼器师还恩 + 长生/赌徒/器灵分支） ============
  {
    id: 'yx-smith-repay',
    title: '星火冲霄·欧冶奉神兵',
    category: '因果',
    regions: ['yunxing', 'cangming'],
    weight: 28,
    requireFlag: 'helped-smith',
    forbidFlag: 'smith-repaid',
    build: (p) => ({
      title: '星火冲霄·欧冶奉神兵',
      category: '因果',
      narrative:
        '陨星古墟地火脉旁，一道赤金剑气直贯云霄！当年寒窑里满脸炭灰的炼器师欧冶如今神采奕奕，双手捧着一柄缠绕星火的宝剑大步迎上：「道友！昔日寒窑赠炭之恩，欧冶以天外星铁重铸十载，此剑今日归主！」',
      choices: [
        {
          id: 'claim-blade',
          label: '郑重接过「赤霄惊鸿剑」并共饮星火酒',
          hint: '昔日寒窑善因开花：必得地品神兵与海量修为',
          successText:
            '宝剑入手轻鸣如凤唳，与你灵气水乳交融！欧冶畅笑告辞，临行前还塞给你一袋上品灵石作路费。',
          successDelta: {
            qi: qiUnit(p, 1.65),
            spiritStones: 260,
            luck: 6,
            age: 1,
            addFlag: {
              id: 'smith-repaid',
              label: '神兵认主',
              detail: '受炼器宗师欧冶厚报，获赠星铁神兵赤霄惊鸿剑。',
            },
            addItem: {
              id: 'item-chixiao-sword',
              name: '赤霄惊鸿剑',
              kind: '法宝',
              rarity: '地品',
              description: '欧冶借星陨地火锻成十载，剑出惊鸿，可破阵亦可斩劫雷。',
              bonuses: { qiRate: 20, comprehension: 10, tribulation: 14 },
            },
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'yx-ancient-seal-wait',
    title: '百年灵乳封石台',
    category: '奇遇',
    regions: ['yunxing', 'cangming'],
    weight: 14,
    build: (p) => ({
      title: '百年灵乳封石台',
      category: '奇遇',
      narrative:
        '石洞深处有一座上古青玉封禁阵，阵心石臼正一滴一滴汇聚着稀世「地心玉髓」，但禁制虽已摇摇欲坠，强行破开仍需极强修为，唯有再等十数载才会自然消散。',
      choices: [
        {
          id: 'turtle-wait',
          label: '施展龟息吐纳枯坐十载，坐等禁制自然瓦解',
          hint: '「灵龟吐纳」命格专属：熬穿禁制零损耗吞尽整池玉髓！',
          requires: { destinyTag: 'longevity' },
          successText:
            '别人熬不起这十二载光阴，对你却如弹指一挥间！禁制碎裂刹那，满池地心玉髓归你一人独享，寿元反增三十载，修为狂飙！',
          successDelta: {
            qi: qiUnit(p, 2.3),
            maxAge: 32,
            heart: 10,
            age: 12,
          },
          successTone: 'fortune',
        },
        {
          id: 'force-seal',
          label: '以悟性寻找阵脚薄弱处强开一缝',
          hint: '悟性判定，成则捞取大半灵乳',
          check: { stat: 'comprehension', difficulty: 30 + p.realmIndex * 2 },
          successText: '你精准点在三处灵纹接缝上，禁制裂开半尺，顺利引出半葫芦地心玉髓！',
          successDelta: {
            qi: qiUnit(p, 1.5),
            maxAge: 14,
            age: 2,
          },
          successTone: 'fortune',
          failText: '禁制余威反震，震得你虎口发麻，只好收集石壁渗出的几滴灵露离开。',
          failDelta: {
            qi: qiUnit(p, 0.5),
            heart: -3,
            age: 2,
          },
          failTone: 'peril',
        },
      ],
    }),
  },
  {
    id: 'yx-star-beast-horn',
    title: '星兽蜕角现灵光',
    category: '奇遇',
    regions: ['yunxing'],
    weight: 13,
    repeatable: true,
    build: (p) => ({
      title: '星兽蜕角现灵光',
      category: '奇遇',
      narrative:
        '碎星谷里刚有银角星兽蜕下双角远遁，遗落的星角仍在吞吐月华，四周已有数道隐晦神识在暗中蠢蠢欲动。',
      choices: [
        {
          id: 'gamble-rush',
          label: '虚晃一枪引走众人，反手独吞整对星角',
          hint: '「险中求道」命格专属：火中取栗双倍大赚！',
          requires: { destinyTag: 'gambler' },
          successText:
            '你掷出一枚爆炎符制造假象，众散修扑空的刹那你已将双角收入囊中，转手卖掉半截便富甲一方，余下精气全数炼化！',
          successDelta: {
            qi: qiUnit(p, 1.6),
            spiritStones: 280,
            luck: 5,
            age: 1,
          },
          successTone: 'fortune',
        },
        {
          id: 'split-horn',
          label: '先礼后兵，与同道平分星角各取所需',
          hint: '稳拿修为与功德，零冲突风险',
          successText: '众散修见你气度不凡，欣然同意平分，你虽只得一角，却安稳炼化还结了善缘。',
          successDelta: {
            qi: qiUnit(p, 1.05),
            karma: 6,
            spiritStones: 80,
            age: 1,
          },
          successTone: 'insight',
        },
      ],
    }),
  },
  {
    id: 'yx-sword-stele',
    title: '断崖百剑刻痕碑',
    category: '秘境',
    regions: ['yunxing'],
    weight: 12,
    repeatable: true,
    build: (p) => ({
      title: '断崖百剑刻痕碑',
      category: '秘境',
      narrative:
        '百丈断崖上纵横交错着历代剑修留下的百道剑痕，最深的一道竟至今仍在渗出微弱剑鸣，盯着看久了识海竟隐隐刺痛。',
      choices: [
        {
          id: 'read-deep-cut',
          label: '直面最深剑痕，以元神临摹剑意',
          hint: '悟性判定，成则悟性暴增',
          check: { stat: 'comprehension', difficulty: 28 + p.realmIndex * 3 },
          successText: '刺痛化作清凉剑鸣，你悟出剑痕中「以轻破重」之妙，修为与悟性同步大涨！',
          successDelta: {
            qi: qiUnit(p, 1.4),
            comprehension: 7,
            heart: 4,
            age: 2,
          },
          successTone: 'insight',
          failText: '剑意过于凌厉刺伤了神识，你急忙闭目撤神，休养数日才平复下来。',
          failDelta: { heart: -4, comprehension: 2, age: 2 },
          failTone: 'peril',
        },
        {
          id: 'read-shallow',
          label: '先观浅痕循序渐进，稳固根基',
          hint: '稳妥积攒修为与心境',
          successText: '你从最浅的一道剑痕看起，循序渐进，反倒夯实了自身灵力运转。',
          successDelta: { qi: qiUnit(p, 0.9), heart: 4, age: 1 },
          successTone: 'insight',
        },
      ],
    }),
  },

  // ============ 沧溟归墟新增（含幼鲲灵卵因果起点 + 海市黑赌） ============
  {
    id: 'cm-kun-egg',
    title: '归墟寒滩上的异纹石卵',
    category: '因果',
    regions: ['cangming'],
    weight: 17,
    forbidFlag: 'adopted-kun',
    build: (p) => ({
      title: '归墟寒滩上的异纹石卵',
      category: '因果',
      narrative:
        '潮水退去的黑沙礁石间，半埋着一颗拳头大小的暗青石卵，表壳刻满云水天然纹路。旁人只当它是普通鹅卵石，你捧在掌心却听见极缓慢而沉稳的心跳声。',
      choices: [
        {
          id: 'warm-egg',
          label: '分出一缕本源真元温养石卵，收入怀中',
          hint: '略耗当下修为，但种下北冥灵鲲破壳大因果',
          successText:
            '真元渡入后，石卵微亮一下旋即归于沉寂，仿佛认准了你的气息。你有种预感，它正在等待一场足够盛大的风浪。',
          successDelta: {
            qi: -Math.round(qiUnit(p, 0.35)),
            luck: 5,
            karma: 8,
            age: 1,
            addFlag: {
              id: 'adopted-kun',
              label: '归墟灵卵相随',
              detail: '于沧溟寒滩以真元温养了一枚藏有生机的神秘石卵。',
            },
          },
          successTone: 'insight',
        },
        {
          id: 'sell-egg',
          label: '拿到蜃楼奇物铺换一笔丰厚灵石',
          hint: '立得大笔灵石，断绝后续灵兽机缘',
          successText: '奇物铺掌柜打量许久出价颇丰，你揣着沉甸甸的灵石袋满意离开。',
          successDelta: { spiritStones: 220, age: 1 },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'cm-black-dice',
    title: '蜃楼暗舱·天命灵骰局',
    category: '奇遇',
    regions: ['cangming', 'jiuyou'],
    weight: 14,
    repeatable: true,
    build: (p) => {
      const stake = 120 + p.realmIndex * 30;
      return {
        title: '蜃楼暗舱·天命灵骰局',
        category: '奇遇',
        narrative:
          '黑市沉船最底层点着幽蓝鲸油灯，一名戴着铜面具的庄家晃动白骨骰盅：「神识探不进这灵盅，敢不敢押一注灵石，赢了三倍奉还再加一颗定劫灵丹？」',
        choices: [
          {
            id: 'gambler-all-in',
            label: '凭天命赌徒直觉押注「豹子通杀」',
            hint: `「险中求道」命格专属：消耗 ${stake} 灵石，超高胜率赢三倍豪礼`,
            requires: { destinyTag: 'gambler', minStones: stake },
            check: { stat: 'luck', difficulty: 20 },
            successText:
              '骰盅揭开竟真是三枚满红！庄家面具下传出一声惊叹，如约奉上三倍灵石与一枚「定劫清心丹」！',
            successDelta: {
              spiritStones: stake * 2,
              luck: 5,
              age: 1,
              addItem: {
                id: `pill-gamble-${Date.now().toString(36)}`,
                name: '定劫清心丹',
                kind: '丹药',
                rarity: '地品',
                description: '渡劫时自动或主动服用，大幅稳固道心、化解雷劫。',
                bonuses: { tribulation: 16, heart: 6 },
                consumable: true,
              },
            },
            successTone: 'fortune',
            failText: '点数差了一点，你爽快认输一笑离场，反倒赢得庄家敬重，送了点回血茶钱。',
            failDelta: { spiritStones: -Math.round(stake * 0.5), heart: 2, age: 1 },
            failTone: 'neutral',
          },
          {
            id: 'bet-normal',
            label: `押注 ${stake} 灵石博大小`,
            hint: '气运判定，赢则灵石翻倍并涨气运',
            requires: { minStones: stake },
            check: { stat: 'luck', difficulty: 34 + p.realmIndex * 2 },
            successText: '骰落定音，你稳稳押中大点，抱走双倍灵石引得满舱喝彩！',
            successDelta: { spiritStones: stake, luck: 3, age: 1 },
            successTone: 'fortune',
            failText: '运道差了半分，灵石打了水漂，你及时收手免得越陷越深。',
            failDelta: { spiritStones: -stake, heart: -2, age: 1 },
            failTone: 'peril',
          },
          {
            id: 'skip-bet',
            label: '冷眼看穿局中玄机，不赌而去',
            hint: '稳增心境与悟性',
            successText: '你看出庄家灵盅掺了干扰神识的海沙，淡然拱手退场，道心更稳。',
            successDelta: { heart: 5, comprehension: 3, age: 1 },
            successTone: 'insight',
          },
        ],
      };
    },
  },
  {
    id: 'cm-mermaid-silk',
    title: '月下鲛人织流光绡',
    category: '奇遇',
    regions: ['cangming'],
    weight: 13,
    build: (p) => ({
      title: '月下鲛人织流光绡',
      category: '奇遇',
      narrative:
        '银月洒满归墟礁岛，一位青发鲛人正对着浪花轻唱古调，指间丝线竟将月光织成轻若无物的流光绡。她停下歌声望向你：「陆上修士，可愿以一首人间曲调换我三尺月绡？」',
      choices: [
        {
          id: 'sing-exchange',
          label: '以心境为弦，轻吟一曲青山牧歌相换',
          hint: '心境判定，打动鲛人可获地品奇物「月光流霞绡」',
          check: { stat: 'heart', difficulty: 30 + p.realmIndex * 2 },
          successText:
            '歌声落尽，鲛人眼角滑落两颗明珠，将织好的「月光流霞绡」披在你肩头，随后跃入碧波消失无踪。',
          successDelta: {
            qi: qiUnit(p, 1.2),
            heart: 6,
            karma: 6,
            age: 1,
            addItem: {
              id: 'item-moon-silk',
              name: '月光流霞绡',
              kind: '奇物',
              rarity: '地品',
              description: '鲛人以归墟月华织就的护身宝衣，清凉定神、避水辟邪。',
              bonuses: { heart: 14, luck: 10, tribulation: 10 },
            },
          },
          successTone: 'fortune',
          failText: '曲调略显生涩，鲛人浅笑摇头，仍赠你两颗南海灵珠作为听曲谢礼。',
          failDelta: { spiritStones: 140, heart: 3, age: 1 },
          failTone: 'neutral',
        },
      ],
    }),
  },
  {
    id: 'cm-old-bookstall',
    title: '海市旧书铺残卷箱',
    category: '奇遇',
    regions: ['cangming'],
    weight: 12,
    repeatable: true,
    build: (p) => ({
      title: '海市旧书铺残卷箱',
      category: '奇遇',
      narrative:
        '潮湿的旧书铺里堆满发霉海图与残破手札，老板正准备论斤当引火纸卖掉。一页泛黄竹纸夹在废书里，隐隐透出一缕灵韵。',
      choices: [
        {
          id: 'sage-pick',
          label: '凭宿世眼力直取夹层里的上古炼气注疏',
          hint: '「宿慧未昧」命格专属：一语识真宝，悟性修为双丰收',
          requires: { destinyTag: 'sage' },
          successText:
            '你翻开废书第三十七页，果然夹着半卷失传的元婴修士手批注疏！读罢如拨云见日，修为与悟性猛增！',
          successDelta: {
            qi: qiUnit(p, 1.75),
            comprehension: 9,
            age: 1,
          },
          successTone: 'insight',
        },
        {
          id: 'buy-box',
          label: '花 60 灵石整箱抱回慢慢翻检',
          hint: '气运判定，常能翻出珍贵秘闻或丹方',
          requires: { minStones: 60 },
          check: { stat: 'luck', difficulty: 28 },
          successText: '你在箱底竟翻出一枚封印完好的聚气玉简，赚得盆满钵满！',
          successDelta: {
            spiritStones: -60,
            qi: qiUnit(p, 1.4),
            comprehension: 5,
            age: 1,
          },
          successTone: 'fortune',
          failText: '大半真是账本和游记，只挑出几页粗浅吐纳心得，勉强回本。',
          failDelta: { spiritStones: -60, comprehension: 3, qi: qiUnit(p, 0.5), age: 1 },
          failTone: 'neutral',
        },
      ],
    }),
  },

  // ============ 九幽魔渊新增（含老妪引路灯 + 灵鲲破壳因果开花） ============
  {
    id: 'jy-granny-lantern',
    title: '忘川幽雾·引路古灯现',
    category: '因果',
    regions: ['jiuyou', 'taixu'],
    weight: 28,
    requireFlag: 'water-granny',
    forbidFlag: 'granny-repaid',
    build: (p) => ({
      title: '忘川幽雾·引路古灯现',
      category: '因果',
      narrative:
        '九幽阴风骤起，神识被鬼雾彻底吞噬，眼看就要迷失在千年怨灵潮中。黑暗尽头忽然亮起一盏温暖的纸灯笼，昔日荒道讨水的白发老妪提灯而立，慈祥笑道：「孩子，当年那口清泉，婆婆拿这盏灯替你照一程。」',
      choices: [
        {
          id: 'take-lantern',
          label: '深深行礼，接过「忘川引路灯」',
          hint: '昔日荒道善因终成护道重宝：心魔永辟，天品奇物入手！',
          successText:
            '古灯入手温润如春，漫天怨灵见灯火纷纷退避三舍！老妪身影化作青烟散去，你的元神与寿元同时获得幽冥厚赐！',
          successDelta: {
            qi: qiUnit(p, 2.0),
            heart: 16,
            maxAge: 35,
            karma: 12,
            age: 1,
            addFlag: {
              id: 'granny-repaid',
              label: '忘川灯火护魂',
              detail: '得幽冥引路人赠予忘川引路灯，渡劫心魔难侵。',
            },
            addItem: {
              id: 'item-wangchuan-lamp',
              name: '忘川引路灯',
              kind: '奇物',
              rarity: '天品',
              description: '幽冥古灯，灯火不灭则道心不乱，心魔雷劫之下稳如磐石。',
              bonuses: { heart: 24, tribulation: 18, luck: 8 },
            },
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'jy-kun-hatch',
    title: '渊海震荡·北冥幼鲲破壳',
    category: '因果',
    regions: ['jiuyou', 'taixu'],
    weight: 28,
    requireFlag: 'adopted-kun',
    forbidFlag: 'kun-hatched',
    build: (p) => ({
      title: '渊海震荡·北冥幼鲲破壳',
      category: '因果',
      narrative:
        '怀中沉寂多年的归墟石卵骤然滚烫裂开！一声穿透九霄的清越鲸吟响彻魔渊，一条银蓝流光的幼鲲虚影环绕你盘旋三圈，吞尽周围狂暴煞气后反哺出一片璀璨星云般的灵力，随后留下一片温润鳞佩化光飞向北冥天际！',
      choices: [
        {
          id: 'receive-kun',
          label: '沐浴北冥灵泽，收下「北冥鲲鳞佩」',
          hint: '昔日归墟一念温养终成惊天造化！',
          successText:
            '磅礴如海的太古灵气轰然贯通全身，你的境界壁垒瞬间松动，北冥鲲鳞佩更散发着令天地法则侧目的仙韵！',
          successDelta: {
            qi: qiUnit(p, 2.45),
            luck: 12,
            maxAge: 45,
            age: 1,
            addFlag: {
              id: 'kun-hatched',
              label: '北冥灵鲲伴道',
              detail: '亲手温养的幼鲲破壳飞升北冥，留鳞佩护道长行。',
            },
            addItem: {
              id: 'item-kun-scale',
              name: '北冥鲲鳞佩',
              kind: '法宝',
              rarity: '天品',
              description: '太古灵鲲破壳所留本命鳞片，纳海吞灵，修炼与气运俱臻化境。',
              bonuses: { qiRate: 26, luck: 16, tribulation: 14 },
            },
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'jy-bone-lotus',
    title: '白骨池中净世青莲',
    category: '奇遇',
    regions: ['jiuyou'],
    weight: 14,
    repeatable: true,
    build: (p) => ({
      title: '白骨池中净世青莲',
      category: '奇遇',
      narrative:
        '煞气森森的白骨洼地中央，竟奇迹般绽放着一朵不染尘埃的净世青莲，莲心悬着三滴晶莹露珠，每滴都抵得上数十年清修。',
      choices: [
        {
          id: 'kind-harvest',
          label: '先以功德超度池边残魂，再摘取莲露',
          hint: '「慈航渡厄」或高功德修士可得双倍青莲垂青',
          requires: { minKarma: 15 },
          successText:
            '残魂闻经散去怨气，整朵青莲竟化作青光主动投入你紫府！你的心境、寿元与修为齐齐飙升！',
          successDelta: {
            qi: qiUnit(p, 2.0),
            heart: 10,
            maxAge: 25,
            karma: 10,
            age: 1,
          },
          successTone: 'fortune',
        },
        {
          id: 'take-dew',
          label: '屏息掠过骨池，取走三滴莲心露',
          hint: '心境判定，成则大涨修为与心境',
          check: { stat: 'heart', difficulty: 36 + p.realmIndex * 2 },
          successText: '你顶住阴风威压稳稳收下三滴青莲露，饮下后五脏清凉，修为大进。',
          successDelta: { qi: qiUnit(p, 1.5), heart: 6, age: 1 },
          successTone: 'fortune',
          failText: '怨气扑面扰乱了身法，你只掬起一滴露水便疾退撤离。',
          failDelta: { qi: qiUnit(p, 0.7), heart: -4, age: 1 },
          failTone: 'peril',
        },
      ],
    }),
  },
  {
    id: 'jy-demon-forge',
    title: '渊底阴火淬宝潭',
    category: '秘境',
    regions: ['jiuyou'],
    weight: 13,
    repeatable: true,
    build: (p) => ({
      title: '渊底阴火淬宝潭',
      category: '秘境',
      narrative:
        '漆黑石缝中涌出一潭幽紫地火，虽寒彻骨髓却能烧去法宝杂质。潭边堆着几块无人敢碰的玄煞晶石。',
      choices: [
        {
          id: 'seeker-temper',
          label: '以器灵共鸣引导阴火温养随身宝物',
          hint: '「器灵共鸣」命格专属：直接领悟炼器真谛并大涨修为',
          requires: { destinyTag: 'seeker' },
          successText:
            '幽火温顺如绸缎包裹你的法宝，器灵欢鸣震天，反哺给你一股极精纯的灵气与大批玄煞灵石！',
          successDelta: {
            qi: qiUnit(p, 1.9),
            spiritStones: 320,
            comprehension: 8,
            age: 2,
          },
          successTone: 'fortune',
        },
        {
          id: 'mine-crystal',
          label: '运功护体采集潭边玄煞晶石',
          hint: '气运判定，成功换取巨额灵石',
          check: { stat: 'luck', difficulty: 38 + p.realmIndex * 2 },
          successText: '阴火恰好进入潮汐低谷，你从容撬走数块上品玄煞晶，发了一笔横财！',
          successDelta: { spiritStones: 380 + p.realmIndex * 40, age: 2 },
          successTone: 'fortune',
          failText: '火舌猛然窜起烧焦了护体灵光，你匆忙收起两块碎晶退走。',
          failDelta: { spiritStones: 110, heart: -4, age: 2 },
          failTone: 'peril',
        },
      ],
    }),
  },

  // ============ 太虚天梯新增（仙路高光奇遇） ============
  {
    id: 'tx-star-boat',
    title: '太虚云海·仙舟过客',
    category: '奇遇',
    regions: ['taixu'],
    weight: 15,
    repeatable: true,
    build: (p) => ({
      title: '太虚云海·仙舟过客',
      category: '奇遇',
      narrative:
        '一艘雕刻着星宿古兽的巨型云舟自天梯上方缓缓驶过，舟舷边一名青衣剑仙负手俯瞰下界，随手抛下一壶仙酿与半块雷击神木。',
      choices: [
        {
          id: 'catch-wood',
          label: '腾空接住雷击神木，感悟上界雷韵',
          hint: '悟性判定，成则获仙界渡劫感悟与巨量修为',
          check: { stat: 'comprehension', difficulty: 46 },
          successText:
            '神木入掌电光四射，竟藏着一缕上界渡劫秘法！你如获至宝，修为瞬间拔高一大截！',
          successDelta: {
            qi: qiUnit(p, 2.1),
            comprehension: 9,
            heart: 6,
            age: 1,
          },
          successTone: 'fortune',
          failText: '神木势沉如山，你只抓下一缕逸散雷光，但也足以抵得上十年苦修。',
          failDelta: { qi: qiUnit(p, 1.15), age: 1 },
          failTone: 'insight',
        },
        {
          id: 'drink-wine',
          label: '稳稳接住仙酿玉壶，邀月共饮',
          hint: '零风险延寿并稳固道心',
          successText: '仙酿入喉宛如星河倒灌，寿元大增，道心晶莹剔透，尘世疲惫一扫而空。',
          successDelta: {
            qi: qiUnit(p, 1.45),
            maxAge: 40,
            heart: 10,
            age: 1,
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'tx-wind-chime',
    title: '九天星廊·古仙风铃阵',
    category: '秘境',
    regions: ['taixu'],
    weight: 14,
    repeatable: true,
    build: (p) => ({
      title: '九天星廊·古仙风铃阵',
      category: '秘境',
      narrative:
        '太虚长廊悬着九十九枚星晶风铃，每当星风吹过便奏出扰乱神魂的天音。唯有步步合拍者，方能摘下廊尽头那枚仙品风铃。',
      choices: [
        {
          id: 'walk-chime',
          label: '闭目凝神，循着天音律动踏步而行',
          hint: '心境判定，过关可得仙品护道奇物或巨额修为',
          check: { stat: 'heart', difficulty: 48 },
          successText:
            '九十九声清音竟与你的呼吸完全合一！走到尽头时，一枚流光溢彩的「九天星音铃」自行落入你掌中！',
          successDelta: {
            qi: qiUnit(p, 2.2),
            heart: 12,
            age: 2,
            addItem: {
              id: 'item-star-chime',
              name: '九天星音铃',
              kind: '奇物',
              rarity: '仙品',
              description: '采九天星晶铸成，铃响处万法清宁，渡飞升天劫之无上助力。',
              bonuses: { heart: 22, luck: 14, tribulation: 22 },
            },
          },
          successTone: 'fortune',
          failText: '行至第七十步被一声急音震乱节奏，你及时止步退回，却也借天音锤炼了元神。',
          failDelta: { qi: qiUnit(p, 1.1), heart: 5, age: 2 },
          failTone: 'insight',
        },
      ],
    }),
  },

  // ============ 全域随机奇遇补充（提升高密度惊喜感） ============
  {
    id: 'any-lucky-ring',
    title: '溪畔枯根下的无主储物戒',
    category: '奇遇',
    regions: ['qingyun', 'yunxing', 'cangming', 'jiuyou'],
    weight: 10,
    repeatable: true,
    build: (p) => ({
      title: '溪畔枯根下的无主储物戒',
      category: '奇遇',
      narrative:
        '你在溪边歇脚饮水，靴尖无意间踢开一截枯树根，泥沙里赫然滚出一枚灵光微弱的青玉储物戒，戒面上的禁制早已随岁月消磨得所剩无几。',
      choices: [
        {
          id: 'open-ring',
          label: '抹去残余印记，开启储物戒',
          hint: '气运越高开出的宝物越惊人',
          check: { stat: 'luck', difficulty: 24 + p.realmIndex * 2 },
          successText:
            '戒中竟齐整码着一大堆上品灵石与一瓶未开封的聚气灵液，真是走路都能捡大运！',
          successDelta: {
            spiritStones: 140 + p.realmIndex * 45,
            qi: qiUnit(p, 1.1),
            luck: 3,
            age: 1,
          },
          successTone: 'fortune',
          failText: '里面大部分丹药都已风化成灰，好在角落里还留着一小袋灵石没浪费。',
          failDelta: {
            spiritStones: 55 + p.realmIndex * 18,
            age: 1,
          },
          failTone: 'neutral',
        },
      ],
    }),
  },
  {
    id: 'any-dao-debate',
    title: '松亭散修论道会',
    category: '奇遇',
    regions: ['qingyun', 'yunxing', 'cangming', 'taixu'],
    weight: 11,
    repeatable: true,
    build: (p) => ({
      title: '松亭散修论道会',
      category: '奇遇',
      narrative:
        '几名不同门派的游方修士在松亭下烹茶论道，正围绕「逆天抢机缘」还是「顺势养长生」争得面红耳赤，见你走近便邀你评理。',
      choices: [
        {
          id: 'debate-bold',
          label: '高声论道：「机缘本是争出来的！」',
          hint: '激发进取锋芒，增修为与气运',
          successText: '一番慷慨陈词引得数名剑修拍案叫绝，众人互换修炼心得，你气海激荡、修为大进。',
          successDelta: {
            qi: qiUnit(p, 1.05),
            luck: 3,
            comprehension: 3,
            age: 1,
          },
          successTone: 'insight',
        },
        {
          id: 'debate-calm',
          label: '微笑进言：「不争之争，方能走得更远。」',
          hint: '稳养道心，增心境、悟性与功德',
          successText: '亭中喧嚣顿静，一名白须丹师频频颔首，赠你几句养神延寿秘诀。',
          successDelta: {
            heart: 6,
            comprehension: 4,
            karma: 5,
            maxAge: 8,
            age: 1,
          },
          successTone: 'insight',
        },
      ],
    }),
  },
  {
    id: 'any-mysterious-pill-furnace',
    title: '山谷云雾间的自鸣丹鼎',
    category: '奇遇',
    regions: ['qingyun', 'yunxing', 'cangming', 'jiuyou'],
    weight: 10,
    repeatable: true,
    build: (p) => ({
      title: '山谷云雾间的自鸣丹鼎',
      category: '奇遇',
      narrative:
        '无人山谷中，一座三足古鼎借着地脉微火竟自行嗡鸣成丹！鼎盖微微掀开一线，一缕金霞般的药香正往外逸散。',
      choices: [
        {
          id: 'claim-pill',
          label: '掐诀定鼎，收下即将出炉的护道灵丹',
          hint: '悟性判定，成则收获渡劫护心丹药',
          check: { stat: 'comprehension', difficulty: 26 + p.realmIndex * 3 },
          successText: '你精准压住最后一缕丹火，鼎中飞出一枚晶莹剔透的「太清护道丹」，稳稳落入玉瓶！',
          successDelta: {
            comprehension: 3,
            age: 1,
            addItem: {
              id: `pill-auto-${Date.now().toString(36)}`,
              name: '太清护道丹',
              kind: '丹药',
              rarity: p.realmIndex >= 6 ? '地品' : '玄品',
              description: '渡劫时服下可大幅稳固道心、化解一道重雷。',
              bonuses: { tribulation: 16, heart: 6 },
              consumable: true,
            },
          },
          successTone: 'fortune',
          failText: '火候稍差一线，丹药化作浓郁灵雾喷涌而出，你急忙张口鲸吸，修为亦涨了不少。',
          failDelta: { qi: qiUnit(p, 1.0), age: 1 },
          failTone: 'neutral',
        },
      ],
    }),
  },
  {
    id: 'any-lucky-windfall',
    title: '紫气东来·天降甘霖',
    category: '奇遇',
    regions: ['qingyun', 'yunxing', 'cangming', 'jiuyou', 'taixu'],
    weight: 9,
    repeatable: true,
    build: (p) => ({
      title: '紫气东来·天降甘霖',
      category: '奇遇',
      narrative:
        '破晓时分东方天际铺开三百里紫霞，细密甘霖带着精纯先天灵气倾泻而下，草木瞬间抽芽，万物皆沐造化。',
      choices: [
        {
          id: 'bathe-rain',
          label: '盘坐山巅敞开周身窍穴，尽纳紫气甘霖',
          hint: '纯正天道福祉，修为、气运、心境全面提升',
          successText: '甘霖洗髓伐毛，丹田灵气瞬间沸腾，连带气运与寿元也跟着节节攀升！',
          successDelta: {
            qi: qiUnit(p, 1.35),
            luck: 4,
            heart: 4,
            maxAge: 8,
            age: 1,
          },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'any-spirit-vein-crack',
    title: '地脉震颤·灵矿裂缝初开',
    category: '奇遇',
    regions: ['qingyun', 'yunxing', 'cangming', 'jiuyou'],
    weight: 10,
    repeatable: true,
    build: (p) => ({
      title: '地脉震颤·灵矿裂缝初开',
      category: '奇遇',
      narrative:
        '脚下大地忽地轻震，山岩裂开一道丈许深缝，璀璨灵石矿脉近在咫尺，但岩壁随时可能再次合拢。',
      choices: [
        {
          id: 'quick-mine',
          label: '御剑疾斩灵石矿芯，抢在合拢前抽身',
          hint: '气运判定，成则一夜暴富',
          check: { stat: 'luck', difficulty: 25 + p.realmIndex * 2 },
          successText: '剑光闪烁间十几块极品灵石齐齐飞入储物戒，你身形一纵跃出裂缝，毫发无伤！',
          successDelta: { spiritStones: 160 + p.realmIndex * 50, age: 1 },
          successTone: 'fortune',
          failText: '石壁合拢过快，你只抢出几块碎灵石，袖袍还被山石刮破了一角。',
          failDelta: { spiritStones: 55 + p.realmIndex * 15, heart: -2, age: 1 },
          failTone: 'peril',
        },
        {
          id: 'absorb-vein',
          label: '不贪矿石，趁缝隙未闭深吸一口地脉本源灵气',
          hint: '稳妥大涨修为，无夹伤风险',
          successText: '滚滚地脉灵气顺着呼吸涌入丹田，你只觉四肢百骸暖洋洋的，修为稳进一大截。',
          successDelta: { qi: qiUnit(p, 1.15), age: 1 },
          successTone: 'fortune',
        },
      ],
    }),
  },
  {
    id: 'any-immortal-dream',
    title: '南柯一梦·黄粱悟道',
    category: '奇遇',
    regions: ['qingyun', 'yunxing', 'cangming', 'jiuyou', 'taixu'],
    weight: 9,
    repeatable: true,
    build: (p) => ({
      title: '南柯一梦·黄粱悟道',
      category: '奇遇',
      narrative:
        '靠在古树下小憩片刻，你竟在梦中历尽凡尘百年荣枯：金榜题名、开宗立派、繁华落尽。醒来时锅中灵米尚未煮熟，心境却已沧海桑田。',
      choices: [
        {
          id: 'embrace-dream',
          label: '细细回味梦中百年悲欢，化作道心养料',
          hint: '大幅提升心境与悟性，破境渡劫大有裨益',
          successText: '一梦百年，许多原本放不下的执念豁然消散，你的心境与悟性皆跃上一个新台阶。',
          successDelta: {
            heart: 9,
            comprehension: 6,
            qi: qiUnit(p, 0.8),
            age: 1,
          },
          successTone: 'insight',
        },
      ],
    }),
  },
  {
    id: 'any-rogue-challenge',
    title: '古道狂士拦路切磋',
    category: '奇遇',
    regions: ['yunxing', 'cangming', 'jiuyou'],
    weight: 10,
    repeatable: true,
    build: (p) => ({
      title: '古道狂士拦路切磋',
      category: '奇遇',
      narrative:
        '一名背负铁尺的独行散修大笑着挡在古道中央：「看道友灵光内敛，必是同阶好手！不如切磋三招，胜者拿走这袋灵石与感悟，点到为止！」',
      choices: [
        {
          id: 'accept-duel',
          label: '欣然应战，以悟性与本命灵力切磋三招',
          hint: '悟性判定，胜则名利双收',
          check: { stat: 'comprehension', difficulty: 30 + p.realmIndex * 3 },
          successText: '三招已过，你借巧劲震退铁尺！狂士大呼痛快，爽快奉上彩头并与你把酒论剑。',
          successDelta: {
            qi: qiUnit(p, 1.35),
            spiritStones: 130 + p.realmIndex * 30,
            heart: 5,
            age: 1,
          },
          successTone: 'fortune',
          failText: '对方铁尺刚猛无匹，你惜败半招，却从交锋中看清了自身灵力运转的短板。',
          failDelta: {
            qi: qiUnit(p, 0.7),
            comprehension: 4,
            age: 1,
          },
          failTone: 'insight',
        },
        {
          id: 'decline-duel',
          label: '拱手言道「求道不在意气之争」，以茶代战',
          hint: '稳健养心，不损分毫',
          successText: '狂士一愣，旋即佩服你的定力，与你席地喝了三杯粗茶便各自奔前程。',
          successDelta: { heart: 5, karma: 4, age: 1 },
          successTone: 'neutral',
        },
      ],
    }),
  },
  {
    id: 'any-hidden-pavilion',
    title: '云端折纸·古宗试炼请柬',
    category: '秘境',
    regions: ['qingyun', 'yunxing', 'cangming'],
    weight: 11,
    repeatable: true,
    build: (p) => ({
      title: '云端折纸·古宗试炼请柬',
      category: '秘境',
      narrative:
        '一只青色纸鸢乘风落入你肩头，展开竟是隐世仙宗发出的外门问心试炼帖，帖上只留一道考题：「若长生与挚友性命不可兼得，你当如何？」',
      choices: [
        {
          id: 'answer-both',
          label: '提笔写下：「我修此道，正为逆天改命，何须二选一！」',
          hint: '高气运/心境共振，易得隐世宗门赏识赐宝',
          check: { stat: 'heart', difficulty: 28 + p.realmIndex * 2 },
          successText: '纸鸢骤燃化作一道青光冲天！片刻后虚空降下一只紫檀锦盒，内藏海量修为玉液与灵石！',
          successDelta: {
            qi: qiUnit(p, 1.55),
            spiritStones: 140 + p.realmIndex * 25,
            heart: 6,
            age: 1,
          },
          successTone: 'fortune',
          failText: '纸鸢静静化作青烟，虽未获宗门赐宝，但这一问让你对自己的道心更加笃定。',
          failDelta: { heart: 5, qi: qiUnit(p, 0.65), age: 1 },
          failTone: 'insight',
        },
        {
          id: 'answer-dao',
          label: '提笔写下：「大道无情，唯有成仙方能再续轮回。」',
          hint: '领悟冷峻太上道意，大涨悟性与修为',
          successText: '青光微闪，一行淡墨浮现「道心果决」，随即便有一缕精纯太上灵气灌顶而下。',
          successDelta: {
            qi: qiUnit(p, 1.3),
            comprehension: 5,
            karma: -4,
            age: 1,
          },
          successTone: 'insight',
        },
      ],
    }),
  },
  {
    id: 'any-longevity-peach',
    title: '云崖悬空千年灵桃',
    category: '奇遇',
    regions: ['yunxing', 'cangming', 'jiuyou', 'taixu'],
    weight: 9,
    repeatable: true,
    build: (p) => ({
      title: '云崖悬空千年灵桃',
      category: '奇遇',
      narrative:
        '云海翻涌的孤崖绝壁上，一株歪脖古桃树竟结出一颗红霞氤氲的千年灵桃，桃香扑鼻，只是绝壁罡风凌厉异常。',
      choices: [
        {
          id: 'climb-peach',
          label: '顶着罡风飞身摘取千年灵桃',
          hint: '气运判定，摘得灵桃可大幅延寿！',
          check: { stat: 'luck', difficulty: 32 + p.realmIndex * 2 },
          successText: '你借一阵上升云流轻巧摘下灵桃！甘汁入腹，寿元骤增二十八载，周身灵气充盈！',
          successDelta: {
            maxAge: 28,
            qi: qiUnit(p, 1.2),
            age: 1,
          },
          successTone: 'fortune',
          failText: '罡风骤然转向，你险险稳住身形，虽没摘到灵桃，却收集到一片飘落的灵桃花瓣。',
          failDelta: { maxAge: 8, qi: qiUnit(p, 0.45), age: 1 },
          failTone: 'neutral',
        },
      ],
    }),
  },
];
