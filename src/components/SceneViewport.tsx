import { Flame, Hourglass, ShieldAlert, Sparkles } from 'lucide-react';
import type {
  ActiveEncounter,
  CalamityStageId,
  PlayerState,
  SceneArtId,
} from '../../shared/types.js';
import {
  CALAMITY_STAGES,
  SCENE_ART_MAP,
  getRealmByIndex,
  getRegionById,
} from '../../shared/world.js';
import { getEffectiveEraQiMultiplier } from '../game/calamity.js';

interface SceneViewportProps {
  player: PlayerState;
  activeEncounter: ActiveEncounter | null;
}

function resolveSceneMeta(
  player: PlayerState,
  activeEncounter: ActiveEncounter | null,
): { artId: SceneArtId; title: string; subtitle: string; badge: string } {
  const region = getRegionById(player.currentRegion);
  const realm = getRealmByIndex(player.realmIndex, player.daoPathId);

  if (player.status === 'ascended') {
    return {
      artId: 'ascension',
      title: player.endingTitle || '白日飞升 · 位列仙班',
      subtitle: '九霄云开，仙门洞启，大道殊途终成正果。',
      badge: '飞升仙卷',
    };
  }
  if (player.status === 'fallen') {
    const isDoom = player.calamity?.enabled && player.calamity.remainingYears <= 0;
    return {
      artId: isDoom ? 'calamity' : 'fallen',
      title: player.endingTitle || '尘归山海 · 道韵长存',
      subtitle: isDoom
        ? '苍穹崩裂，纪元归寂，唯有遗府宝光跨越万古。'
        : `止步「${realm.name}」，孤崖青灯渐暗，余泽犹可赠后人。`,
      badge: isDoom ? '纪元终末' : '归寂残卷',
    };
  }
  if (player.activeTribulation?.isCalamityFinale) {
    return {
      artId: 'calamity',
      title: '终末灭世劫 · 以身镇劫',
      subtitle: '苍穹裂隙已开，以一身修为硬撼三重灭世劫波！',
      badge: `第 ${player.activeTribulation.round} / 3 劫`,
    };
  }
  if (player.activeTribulation) {
    return {
      artId: 'tribulation',
      title: player.activeTribulation.isFinalAscension
        ? '九霄飞升天劫'
        : `紫霄破境劫 · ${player.activeTribulation.targetRealmName}`,
      subtitle: '雷云压境百里，三道紫霄神雷接连垂落，破之即登新境。',
      badge: `第 ${player.activeTribulation.round} / 3 重雷`,
    };
  }
  if (player.activeDelve) {
    return {
      artId: 'delve',
      title: `${player.activeDelve.name} · 第 ${player.activeDelve.depth} 层`,
      subtitle: '幽深古禁之中宝光暗涌，进可夺镇境至宝，退可稳保灵财。',
      badge: '秘境深潜',
    };
  }
  if (activeEncounter?.source === 'cave') {
    return {
      artId: 'cave',
      title: activeEncounter.caveData?.caveName || '前辈古修洞府',
      subtitle: '青松石碑、古鼎残香，跨越岁月的传承正待有缘人启封。',
      badge: '洞府遗泽',
    };
  }
  if (activeEncounter?.category === '纪元异象') {
    return {
      artId: 'calamity',
      title: activeEncounter.title,
      subtitle: '天穹赤痕隐现，纪元动荡之际往往伴随逆天改命之契机。',
      badge: '纪元异象',
    };
  }

  return {
    artId: player.currentRegion,
    title: region.name,
    subtitle: `${region.subtitle} · ${region.atmosphere}`,
    badge: region.dangerLabel,
  };
}

export function SceneViewport({ player, activeEncounter }: SceneViewportProps) {
  const meta = resolveSceneMeta(player, activeEncounter);
  const src = SCENE_ART_MAP[meta.artId];
  const cal = player.calamity;
  const stageId: CalamityStageId = cal?.enabled ? cal.stageId : 'prosperous';
  const stageInfo = CALAMITY_STAGES[stageId];
  const eraQiMult = getEffectiveEraQiMultiplier(player);
  const calPercent =
    cal?.enabled && cal.totalYears > 0
      ? Math.max(0, Math.min(100, (cal.remainingYears / cal.totalYears) * 100))
      : 100;

  return (
    <div className={`scene-viewport era-${stageId}`}>
      <img
        key={src}
        src={src}
        alt={meta.title}
        className="scene-viewport-img"
        loading="eager"
      />
      <div className="scene-viewport-tint" aria-hidden="true" />
      <div className="scene-viewport-scrim" aria-hidden="true" />

      <div className="scene-viewport-top">
        <span className="scene-badge">
          <Sparkles size={13} />
          {meta.badge}
        </span>

        {cal?.enabled ? (
          <div className={`calamity-pill stage-${stageId} tabular-nums`}>
            <span className="calamity-pill-head">
              {stageId === 'apocalypse' || stageId === 'decline' ? (
                <Flame size={13} />
              ) : (
                <Hourglass size={13} />
              )}
              <span>{stageInfo.name}</span>
              <strong>余 {cal.remainingYears} 年</strong>
            </span>
            <span className="calamity-pill-bar">
              <span
                className="calamity-pill-fill"
                style={{ width: `${calPercent}%` }}
              />
            </span>
            <span className="calamity-pill-sub">
              修炼 ×{eraQiMult.toFixed(2)}
              {stageId === 'apocalypse' && player.realmIndex < 7
                ? ` · 需${getRealmByIndex(7, player.daoPathId).major}方能镇劫`
                : ''}
            </span>
          </div>
        ) : (
          <div className="calamity-pill stage-free">
            <span className="calamity-pill-head">
              <ShieldAlert size={13} />
              <span>无劫自由纪元</span>
            </span>
          </div>
        )}
      </div>

      <div className="scene-viewport-bottom">
        <h2 className="scene-viewport-title">{meta.title}</h2>
        <p className="scene-viewport-sub">{meta.subtitle}</p>
      </div>
    </div>
  );
}
