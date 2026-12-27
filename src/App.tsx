import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Sparkles,
  Landmark,
  BookOpen,
  Settings,
  RotateCcw,
  Flame,
  Wind,
  ScrollText,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Send,
  Hourglass,
  Star,
  Shield,
} from 'lucide-react';
import type {
  ActiveEncounter,
  CalamityScenarioId,
  CaveFate,
  CaveLegacy,
  CreateCavePayload,
  DaoPathId,
  DestinyTrait,
  EncounterChoice,
  HallRecord,
  MeditationDuration,
  PlayerState,
  RealmRegionId,
  ReincarnationState,
  SpiritRoot,
  SystemStatusResponse,
  TravelPace,
} from '../shared/types.js';
import {
  CALAMITY_STAGES,
  MAX_EQUIPPED_SLOTS,
  MEDITATION_OPTIONS,
  REGIONS,
  TRAVEL_PACES,
  getCalamityScenarioById,
  getDaoPathById,
  getPathCultivationTerms,
  getRealmByIndex,
  getRegionById,
  inferItemSchool,
} from '../shared/world.js';
import { pickBuiltinEncounter } from './game/encounters.js';
import {
  attemptSmallBreakthrough,
  bindNatalItem,
  buildCaveEncounter,
  clearSavedPlayer,
  computeDerivedStats,
  createNewPlayer,
  estimateChoiceChance,
  getBreakthroughInfo,
  getEffectiveItemBonuses,
  isChoiceAvailable,
  loadSavedPlayer,
  loadUserGeminiKey,
  meditateForYears,
  refineArtifact,
  resolveEncounterChoice,
  savePlayer,
  saveUserGeminiKey,
  setTravelPace,
  toggleEquipItem,
  travelToRegion,
} from './game/engine.js';
import {
  getAdjustedTimeCost,
  getDelayCalamityInfo,
  performDelayCalamity,
} from './game/calamity.js';
import { pushDeeperInDelve, retreatFromDelve, startDelve } from './game/delves.js';
import {
  beginTribulation,
  executeTribulationRound,
  type TribulationActionId,
} from './game/tribulation.js';
import {
  formatShareSummary,
  generateLifeVerse,
  loadReincarnation,
  recordEncounterDiscovered,
  settleLifeToReincarnation,
  spendDaoPoints,
} from './game/reincarnation.js';
import {
  isSoundEnabled,
  playAscend,
  playChime,
  playPluck,
  playThunder,
  setSoundEnabled,
} from './game/sound.js';
import {
  discoverCaveLegacy,
  fetchCaveList,
  fetchHallRecords,
  fetchSystemStatus,
  publishCaveLegacy,
  publishHallRecord,
  recordCaveClaim,
  requestAiEncounter,
} from './game/api.js';
import { CreationView } from './components/CreationView.js';
import { CaveModal } from './components/CaveModal.js';
import { SettingsModal } from './components/SettingsModal.js';
import { RefineModal } from './components/RefineModal.js';
import { TribulationStage } from './components/TribulationStage.js';
import { DelveStage } from './components/DelveStage.js';
import { SceneViewport } from './components/SceneViewport.js';

interface StageFeedback {
  headline: string;
  body: string;
  deltaSummary: string[];
  tone: 'fortune' | 'peril' | 'insight' | 'legacy' | 'tribulation' | 'neutral';
  sourceNote?: string;
}

export default function App() {
  const [existingSave, setExistingSave] = useState<PlayerState | null>(() => loadSavedPlayer());
  const [reincarnation, setReincarnation] = useState<ReincarnationState>(() => loadReincarnation());
  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [activeEncounter, setActiveEncounter] = useState<ActiveEncounter | null>(null);
  const [feedback, setFeedback] = useState<StageFeedback | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [bannerNotice, setBannerNotice] = useState<string>('');
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  const [thunderFlashKey, setThunderFlashKey] = useState(0);

  const [rightTab, setRightTab] = useState<'items' | 'karma' | 'caves' | 'hall'>('items');
  const [caveFilter, setCaveFilter] = useState<'all' | RealmRegionId>('all');
  const [mobileSection, setMobileSection] = useState<'stage' | 'profile' | 'archive'>('stage');

  const [caves, setCaves] = useState<CaveLegacy[]>([]);
  const [hallRecords, setHallRecords] = useState<HallRecord[]>([]);
  const [status, setStatus] = useState<SystemStatusResponse | null>(null);
  const [geminiKey, setGeminiKey] = useState<string>(() => loadUserGeminiKey());

  const [caveModalFate, setCaveModalFate] = useState<CaveFate | null>(null);
  const [showRefineModal, setShowRefineModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [pendingCaveNote, setPendingCaveNote] = useState<{ caveId: string; caveName: string } | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSubmitting, setNoteSubmitting] = useState(false);

  const [earnedDaoTip, setEarnedDaoTip] = useState<number | null>(null);
  const [copiedVerse, setCopiedVerse] = useState(false);

  const refreshCloudData = useCallback(async () => {
    try {
      const [statusResp, caveResp, hallResp] = await Promise.all([
        fetchSystemStatus(),
        fetchCaveList(),
        fetchHallRecords(),
      ]);
      setStatus(statusResp);
      setCaves(caveResp.caves);
      setHallRecords(hallResp.records);
    } catch {
      // 后端尚未就绪时静默忽略
    }
  }, []);

  useEffect(() => {
    void refreshCloudData();
  }, [refreshCloudData]);

  useEffect(() => {
    if (player) {
      savePlayer(player);
      setExistingSave(player);
    }
  }, [player]);

  // 角色进入飞升或陨落结局时：自动结算轮回道果 + 生成平生判词 + 上榜飞升录
  useEffect(() => {
    if (!player || player.status === 'alive') return;
    if (player.reincarnationSettled && player.hallSubmitted) return;

    const verse = player.endingVerse ?? generateLifeVerse(player);
    let updatedPlayer = { ...player, endingVerse: verse };

    if (!player.reincarnationSettled) {
      const settled = settleLifeToReincarnation(updatedPlayer);
      setReincarnation(settled.nextState);
      setEarnedDaoTip(settled.earnedPoints);
      updatedPlayer = { ...updatedPlayer, reincarnationSettled: true };
    }

    if (!player.hallSubmitted) {
      updatedPlayer = { ...updatedPlayer, hallSubmitted: true };
      const r = getRealmByIndex(updatedPlayer.realmIndex, updatedPlayer.daoPathId);
      const daoPath = getDaoPathById(updatedPlayer.daoPathId);
      const scenario = getCalamityScenarioById(updatedPlayer.calamity?.scenarioId);
      void publishHallRecord({
        daoName: updatedPlayer.name,
        status: updatedPlayer.status === 'ascended' ? 'ascended' : 'fallen',
        realmName: r.name,
        realmIndex: updatedPlayer.realmIndex,
        age: updatedPlayer.age,
        spiritRootName: updatedPlayer.spiritRoot.name,
        destinyName: updatedPlayer.destiny.name,
        daoPathName: daoPath.name,
        calamityLabel: scenario.name,
        opportunitiesMet: updatedPlayer.opportunitiesMet,
        endingTitle: updatedPlayer.endingTitle || '仙途留芳',
        verseSummary: verse.join(''),
        caveName: updatedPlayer.publishedCaveName,
      }).then(() => refreshCloudData());
    }

    setPlayer(updatedPlayer);
  }, [player, refreshCloudData]);

  const derived = useMemo(() => (player ? computeDerivedStats(player) : null), [player]);
  const realm = useMemo(
    () => (player ? getRealmByIndex(player.realmIndex, player.daoPathId) : null),
    [player],
  );
  const pathTerms = useMemo(
    () => (player ? getPathCultivationTerms(player.daoPathId) : null),
    [player],
  );
  const region = useMemo(() => (player ? getRegionById(player.currentRegion) : null), [player]);
  const breakthrough = useMemo(() => (player ? getBreakthroughInfo(player) : null), [player]);
  const delayInfo = useMemo(() => (player ? getDelayCalamityInfo(player) : null), [player]);

  const filteredCaves = useMemo(
    () => (caveFilter === 'all' ? caves : caves.filter((c) => c.regionId === caveFilter)),
    [caves, caveFilter],
  );

  const stageLocked = Boolean(activeEncounter || player?.activeTribulation || player?.activeDelve);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) playPluck();
  };

  const handleStartNew = (params: {
    name: string;
    originId: string;
    daoPathId: DaoPathId;
    calamityScenarioId: CalamityScenarioId;
    spiritRoot: SpiritRoot;
    destiny: DestinyTrait;
    boonIds: Array<'luck' | 'comprehension' | 'lifespan' | 'stones'>;
    boonCost: number;
  }) => {
    if (params.boonCost > 0) {
      setReincarnation(spendDaoPoints(params.boonCost));
    }
    const fresh = createNewPlayer({
      name: params.name,
      originId: params.originId,
      daoPathId: params.daoPathId,
      calamityScenarioId: params.calamityScenarioId,
      spiritRoot: params.spiritRoot,
      destiny: params.destiny,
      boonIds: params.boonIds,
    });
    const path = getDaoPathById(fresh.daoPathId);
    playChime();
    setPlayer(fresh);
    setActiveEncounter(null);
    setPendingCaveNote(null);
    setEarnedDaoTip(null);
    setFeedback({
      headline: `初踏仙途 · 立道${path.shortLabel}`,
      body: `晨雾漫过青云山麓，你立志修习「${path.name}」，身怀${fresh.spiritRoot.name}与「${fresh.destiny.name}」命格启程。${
        fresh.calamity.enabled
          ? `距此界纪元大劫仅余 ${fresh.calamity.totalYears} 载，请善用行道节奏与三档闭关！`
          : '此世无灭世大劫，可从容问道长生。'
      }`,
      deltaSummary: [
        `起始灵石 ${fresh.spiritStones}`,
        `本命法宝「${fresh.items[0].name}」`,
        `出身奇物「${fresh.items[1]?.name ?? ''}」`,
      ].filter(Boolean),
      tone: 'insight',
    });
    setBannerNotice('');
    setMobileSection('stage');
  };

  const handleContinueSave = () => {
    if (!existingSave) return;
    playPluck();
    setPlayer(existingSave);
    setActiveEncounter(null);
    setFeedback(null);
    setPendingCaveNote(null);
    setMobileSection('stage');
  };

  const handleResetToCreation = () => {
    setPlayer(null);
    setActiveEncounter(null);
    setFeedback(null);
    setPendingCaveNote(null);
    setBannerNotice('');
  };

  const handleChangePace = (pace: TravelPace) => {
    if (!player || player.status !== 'alive') return;
    playPluck();
    setPlayer(setTravelPace(player, pace));
  };

  const handleSwitchRegion = (regionId: RealmRegionId) => {
    if (!player || player.status !== 'alive' || stageLocked) return;
    if (player.currentRegion === regionId) return;
    const target = getRegionById(regionId);
    if (player.realmIndex < target.minRealmIndex) return;
    playPluck();
    const res = travelToRegion(player, regionId);
    setPlayer(res.nextPlayer);
    if (res.triggeredCalamityFinale) {
      playThunder();
      setThunderFlashKey((k) => k + 1);
      setFeedback(null);
    } else {
      setFeedback({
        headline: `御风迁徙 · 抵达${target.name}`,
        body: `${target.atmosphere} 此地盛产：${target.specialties}。`,
        deltaSummary: [
          `当前地域：${target.name}`,
          `赶路耗时 ${res.yearsSpent} 年`,
          target.dangerLabel,
        ],
        tone: 'neutral',
      });
    }
    setMobileSection('stage');
  };

  const handleExplore = async () => {
    if (!player || player.status !== 'alive' || busyAction || stageLocked) return;
    playPluck();
    setBannerNotice('');
    setFeedback(null);
    setPendingCaveNote(null);

    const roll = Math.random();

    if (roll < 0.18) {
      const delve = startDelve(player);
      setPlayer({ ...player, activeDelve: delve });
      return;
    }

    if (roll < 0.36) {
      setBusyAction('explore');
      try {
        const cave = await discoverCaveLegacy({
          regionId: player.currentRegion,
          excludeIds: player.visitedCaveIds,
          playerName: player.name,
          ownCaveId: player.publishedCaveId,
        });
        if (cave) {
          playChime();
          setActiveEncounter(buildCaveEncounter(cave, player));
          setBusyAction(null);
          return;
        }
      } catch {
        // 回退至内置奇遇
      }
      setBusyAction(null);
    }

    if (roll >= 0.88) {
      await handleOracleEncounter();
      return;
    }

    const enc = pickBuiltinEncounter(player);
    setReincarnation(recordEncounterDiscovered(enc.id));
    setActiveEncounter(enc);
  };

  const handleSenseCave = async () => {
    if (!player || player.status !== 'alive' || busyAction || stageLocked) return;
    const cost = 30;
    if (player.spiritStones < cost) {
      setBannerNotice(`灵识寻迹需耗费 ${cost} 灵石，当前灵石不足。`);
      return;
    }
    setBusyAction('cave');
    setBannerNotice('');
    setFeedback(null);
    setPendingCaveNote(null);
    try {
      const cave = await discoverCaveLegacy({
        regionId: player.currentRegion,
        excludeIds: player.visitedCaveIds,
        playerName: player.name,
        ownCaveId: player.publishedCaveId,
      });
      if (!cave) {
        setBannerNotice('方圆百里内前辈洞府皆已被你踏遍，不妨继续游历或飞升留泽。');
        return;
      }
      playChime();
      setPlayer({ ...player, spiritStones: player.spiritStones - cost });
      setActiveEncounter(buildCaveEncounter(cave, player));
    } catch (err) {
      setBannerNotice(err instanceof Error ? err.message : '灵识寻迹受阻，请稍后再试。');
    } finally {
      setBusyAction(null);
    }
  };

  const handleOracleEncounter = async () => {
    if (!player || player.status !== 'alive' || busyAction || stageLocked) return;
    setBusyAction('oracle');
    setBannerNotice('');
    setFeedback(null);
    setPendingCaveNote(null);
    try {
      const resp = await requestAiEncounter(player, geminiKey);
      playChime();
      setActiveEncounter(resp.encounter);
      if (resp.notice) {
        setBannerNotice(resp.notice);
      }
    } catch (err) {
      setBannerNotice(err instanceof Error ? err.message : '天机推演暂不可用，已切换本地奇遇。');
      setActiveEncounter(pickBuiltinEncounter(player));
    } finally {
      setBusyAction(null);
    }
  };

  const handleMeditate = (duration: MeditationDuration) => {
    if (!player || player.status !== 'alive' || stageLocked || busyAction) return;
    playPluck();
    setBannerNotice('');
    setPendingCaveNote(null);
    const result = meditateForYears(player, duration);
    setPlayer(result.nextPlayer);
    if (result.triggeredCalamityFinale) {
      playThunder();
      setThunderFlashKey((k) => k + 1);
      setFeedback(null);
    } else {
      setFeedback({
        headline: result.headline,
        body: result.body,
        deltaSummary: result.deltaSummary,
        tone: result.tone,
      });
    }
  };

  const handleDelayCalamity = () => {
    if (!player || !delayInfo?.canDelay || stageLocked || busyAction) return;
    playChime();
    setBannerNotice('');
    setPendingCaveNote(null);
    const res = performDelayCalamity(player);
    setPlayer(res.nextPlayer);
    setFeedback({
      headline: res.headline,
      body: res.body,
      deltaSummary: res.deltaSummary,
      tone: res.tone,
    });
  };

  const handleBreakthrough = () => {
    if (!player || !breakthrough?.canBreak || stageLocked || busyAction) return;
    setBannerNotice('');
    setPendingCaveNote(null);
    setFeedback(null);

    if (breakthrough.requiresTribulation) {
      playThunder();
      setThunderFlashKey((k) => k + 1);
      setPlayer(beginTribulation(player));
      return;
    }

    const result = attemptSmallBreakthrough(player);
    if (result.succeeded) playAscend();
    else playThunder();
    setPlayer(result.nextPlayer);
    if (result.triggeredCalamityFinale) {
      setThunderFlashKey((k) => k + 1);
      setFeedback(null);
    } else {
      setFeedback({
        headline: result.headline,
        body: result.body,
        deltaSummary: result.deltaSummary,
        tone: result.tone,
      });
    }
  };

  const handleTribulationAction = (action: TribulationActionId) => {
    if (!player || !player.activeTribulation) return;
    playThunder();
    setThunderFlashKey((k) => k + 1);
    const res = executeTribulationRound(player, action);
    setPlayer(res.nextPlayer);
    if (res.finished) {
      if (res.succeeded) playAscend();
      setFeedback({
        headline: res.headline,
        body: res.body,
        deltaSummary: res.deltaSummary,
        tone: res.tone,
      });
    }
  };

  const handleDelvePush = () => {
    if (!player || !player.activeDelve) return;
    const res = pushDeeperInDelve(player);
    if (res.succeeded) playChime();
    else playThunder();
    setPlayer(res.nextPlayer);
    if (res.triggeredCalamityFinale) {
      playThunder();
      setThunderFlashKey((k) => k + 1);
      setFeedback(null);
    } else if (res.finished) {
      setFeedback({
        headline: res.headline,
        body: res.body,
        deltaSummary: res.deltaSummary,
        tone: res.tone,
      });
    }
  };

  const handleDelveRetreat = () => {
    if (!player || !player.activeDelve) return;
    playPluck();
    const res = retreatFromDelve(player);
    setPlayer(res.nextPlayer);
    if (res.triggeredCalamityFinale) {
      playThunder();
      setThunderFlashKey((k) => k + 1);
      setFeedback(null);
    } else {
      setFeedback({
        headline: res.headline,
        body: res.body,
        deltaSummary: res.deltaSummary,
        tone: res.tone,
      });
    }
  };

  const handleChoose = async (choice: EncounterChoice) => {
    if (!player || !activeEncounter) return;
    const outcome = resolveEncounterChoice(player, activeEncounter, choice);
    if (outcome.tone === 'fortune' || outcome.tone === 'legacy') playChime();
    else playPluck();

    setPlayer(outcome.nextPlayer);
    setActiveEncounter(null);

    if (outcome.triggeredCalamityFinale) {
      playThunder();
      setThunderFlashKey((k) => k + 1);
      setFeedback(null);
    } else {
      setFeedback({
        headline: `${activeEncounter.title} · ${outcome.succeeded ? '得偿所愿' : '波折犹存'}`,
        body: outcome.resultText,
        deltaSummary: outcome.deltaSummary,
        tone: outcome.tone,
        sourceNote:
          activeEncounter.source === 'ai-gemini'
            ? '由 Gemini 天机直连推演'
            : activeEncounter.source === 'cave'
              ? '已刻名于洞府遗泽录'
              : undefined,
      });
    }

    if (outcome.claimedCaveId) {
      setPendingCaveNote({
        caveId: outcome.claimedCaveId,
        caveName: outcome.claimedCaveName || '前辈洞府',
      });
      setNoteDraft('');
      try {
        await recordCaveClaim(outcome.claimedCaveId, player.name);
        await refreshCloudData();
      } catch {
        // 忽略后台计数失败
      }
    }
  };

  const handleSubmitCaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!player || !pendingCaveNote || !noteDraft.trim()) return;
    setNoteSubmitting(true);
    try {
      await recordCaveClaim(pendingCaveNote.caveId, player.name, noteDraft.trim());
      await refreshCloudData();
      playChime();
      setBannerNotice(`你已在「${pendingCaveNote.caveName}」石碑刻下一句后辈敬香寄语。`);
      setPendingCaveNote(null);
      setNoteDraft('');
    } finally {
      setNoteSubmitting(false);
    }
  };

  const handleToggleEquip = (itemId: string) => {
    if (!player) return;
    playPluck();
    const res = toggleEquipItem(player, itemId);
    setPlayer(res.nextPlayer);
    if (res.notice) setBannerNotice(res.notice);
  };

  const handleBindNatal = (itemId: string) => {
    if (!player) return;
    playChime();
    const res = bindNatalItem(player, itemId);
    setPlayer(res.nextPlayer);
    setBannerNotice(res.notice);
  };

  const handleRefine = (targetId: string, sacrificeId: string) => {
    if (!player) return { error: '尚未入仙途' };
    const res = refineArtifact(player, targetId, sacrificeId);
    if (res.error) return { error: res.error };
    playChime();
    setPlayer(res.nextPlayer);
    if (res.updatedItem) {
      setBannerNotice(
        `灵炉淬宝功成！「${res.updatedItem.name}」已升阶为 ${res.updatedItem.rarity}（第 ${res.updatedItem.refineLevel} 重）！`,
      );
    }
    return {};
  };

  const handlePublishCave = async (
    payload: CreateCavePayload,
    sacrificedItemId?: string,
  ): Promise<CaveLegacy> => {
    if (player?.publishedCaveId) {
      throw new Error('本世已开辟并封存过一座洞府，每人每世仅可立府一次。');
    }
    const created = await publishCaveLegacy(payload);
    if (player) {
      const nextItems = sacrificedItemId
        ? player.items.filter((i) => i.id !== sacrificedItemId)
        : player.items;
      const nextEquipped = sacrificedItemId
        ? player.equippedItemIds.filter((id) => id !== sacrificedItemId)
        : player.equippedItemIds;
      const nextNatal = sacrificedItemId && player.natalItemId === sacrificedItemId
        ? nextEquipped[0]
        : player.natalItemId;

      const updated: PlayerState = {
        ...player,
        spiritStones: Math.max(0, player.spiritStones - payload.spiritStonesLeft),
        items: nextItems,
        equippedItemIds: nextEquipped,
        natalItemId: nextNatal,
        publishedCaveId: created.id,
        publishedCaveName: created.caveName,
        legacyPublished: true,
        chronicle: [
          {
            id: `pub-${Date.now().toString(36)}`,
            age: player.age,
            regionName: getRegionById(payload.regionId).name,
            title: `开辟洞府·${created.caveName}`,
            summary: `你将「${created.relic.name}」与临别寄语正式封入「${created.caveName}」，留待后世有缘人寻获。`,
            tone: 'legacy' as const,
          },
          ...player.chronicle,
        ].slice(0, 60),
      };
      if (updated.status !== 'alive') {
        updated.endingVerse = generateLifeVerse(updated);
      }
      setPlayer(updated);
    }
    playAscend();
    await refreshCloudData();
    setRightTab('caves');
    setBannerNotice(`洞府「${created.caveName}」已刻录至云端碑林，所封宝物已正式留赠后世！`);
    return created;
  };

  const handleCopyVerse = async () => {
    if (!player) return;
    const verse = player.endingVerse ?? generateLifeVerse(player);
    const text = formatShareSummary(player, verse);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedVerse(true);
      setTimeout(() => setCopiedVerse(false), 2000);
    } catch {
      setBannerNotice('当前浏览器不允许自动复制，可手动选中判词复制。');
    }
  };

  const handleSaveGeminiKey = (key: string) => {
    setGeminiKey(key);
    saveUserGeminiKey(key);
  };

  if (!player || !derived || !realm || !region || !breakthrough) {
    return (
      <CreationView
        existingSave={existingSave}
        reincarnation={reincarnation}
        onContinue={handleContinueSave}
        onStartNew={handleStartNew}
      />
    );
  }

  const qiPercent = Math.min(100, Math.round((player.qi / realm.qiRequired) * 100));
  const agePercent = Math.min(100, Math.round((player.age / player.maxAge) * 100));
  const calPercent =
    player.calamity.enabled && player.calamity.totalYears > 0
      ? Math.max(0, Math.min(100, Math.round((player.calamity.remainingYears / player.calamity.totalYears) * 100)))
      : 100;
  const eraInfo = CALAMITY_STAGES[player.calamity.stageId] ?? CALAMITY_STAGES.prosperous;
  const karmaList = Object.values(player.karmaFlags);
  const equippedSet = new Set(player.equippedItemIds || []);
  const refinableCount = player.items.filter((i) => !i.consumable).length;
  const endingVerse = player.endingVerse ?? generateLifeVerse(player);
  const exploreYears = getAdjustedTimeCost(1, player.travelPace);
  const regionTravelYears = getAdjustedTimeCost(2, player.travelPace);

  return (
    <div>
      <header className="topbar">
        <div className="brand-mark">
          <span className="brand-seal">仙</span>
          <span>仙问</span>
        </div>

        <div className="topbar-meta tabular-nums">
          <span>{player.name}</span>
          <span style={{ color: 'var(--accent-gold)' }}>{derived.daoPath.shortLabel}</span>
          <span>{realm.name}</span>
          <span>
            寿元 {player.age} / {player.maxAge} 岁
          </span>
          {player.calamity.enabled && (
            <span
              className={`topbar-calamity stage-${player.calamity.stageId}`}
              title={eraInfo.description}
            >
              <Hourglass size={13} />
              大劫余 {player.calamity.remainingYears} 年
            </span>
          )}
          <span>灵石 {player.spiritStones}</span>
        </div>

        <nav className="topbar-actions" aria-label="主导航">
          <button
            type="button"
            className="nav-link-btn"
            onClick={handleToggleSound}
            title={soundOn ? '关闭古风音效' : '开启古风音效'}
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span className="nav-btn-label">{soundOn ? '清音' : '静音'}</span>
          </button>
          <button
            type="button"
            className="nav-link-btn"
            disabled={Boolean(player.publishedCaveId)}
            title={player.publishedCaveId ? `本世已立府「${player.publishedCaveName}」` : '每世可封存一座洞府留赠后世'}
            onClick={() =>
              setCaveModalFate(
                player.status === 'ascended'
                  ? '飞升遗泽'
                  : player.status === 'fallen'
                    ? '坐化秘府'
                    : '开辟洞天',
              )
            }
          >
            <Landmark size={15} />
            <span className="nav-btn-label">{player.publishedCaveId ? '已立府' : '留洞府'}</span>
          </button>
          <button type="button" className="nav-link-btn" onClick={() => setShowSettings(true)}>
            <Settings size={15} />
            <span className="nav-btn-label">天机阁</span>
          </button>
          <button
            type="button"
            className="nav-link-btn"
            onClick={() => {
              if (player.status !== 'alive') {
                clearSavedPlayer();
                setExistingSave(null);
              }
              handleResetToCreation();
            }}
          >
            <RotateCcw size={15} />
            <span className="nav-btn-label">重开</span>
          </button>
        </nav>
      </header>

      <div className="workspace-shell">
        <div className="mobile-nav-tabs" role="tablist" aria-label="视图切换">
          <button
            type="button"
            className={`tab-btn ${mobileSection === 'stage' ? 'active' : ''}`}
            onClick={() => setMobileSection('stage')}
          >
            游历机缘
          </button>
          <button
            type="button"
            className={`tab-btn ${mobileSection === 'profile' ? 'active' : ''}`}
            onClick={() => setMobileSection('profile')}
          >
            道身与地域
          </button>
          <button
            type="button"
            className={`tab-btn ${mobileSection === 'archive' ? 'active' : ''}`}
            onClick={() => setMobileSection('archive')}
          >
            行囊与碑林
          </button>
        </div>

        {/* 左侧：道身玉简、大道羁绊与五大秘境 */}
        <aside className={`panel-column ${mobileSection !== 'profile' ? 'mobile-hidden' : ''}`}>
          <section className="panel-section">
            <div className="daoist-hero-row">
              <img
                src={derived.daoPath.artPath}
                alt={derived.daoPath.shortLabel}
                className="daoist-emblem"
              />
              <div>
                <h2 className="daoist-name">{player.name}</h2>
                <p className="daoist-sub" style={{ color: 'var(--accent-jade)' }}>
                  {derived.daoPath.name}
                </p>
                <p className="daoist-sub">
                  {player.origin} · {player.spiritRoot.name}
                </p>
              </div>
            </div>
            <p className="daoist-sub" style={{ color: 'var(--accent-gold)', marginTop: 6 }}>
              命格：{player.destiny.name}（{player.destiny.title}）
            </p>
            <p className="dao-passive-inline">
              <strong>【{derived.daoPath.passiveTitle}】</strong>
              {derived.daoPath.passiveSummary}
            </p>

            <div className="progress-block">
              <div className="progress-row tabular-nums">
                <span className="progress-label">
                  {pathTerms?.energyLabel ?? '当前境界'} · {realm.name}
                </span>
                <span className="progress-value">
                  {player.qi} / {realm.qiRequired}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill-qi ${qiPercent >= 100 ? 'full' : ''}`}
                  style={{ width: `${qiPercent}%` }}
                />
              </div>
            </div>

            <div className="progress-block">
              <div className="progress-row tabular-nums">
                <span className="progress-label">阳寿流年</span>
                <span className="progress-value">
                  {player.age} / {player.maxAge} 岁
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill-age" style={{ width: `${agePercent}%` }} />
              </div>
            </div>

            {player.calamity.enabled && (
              <div className="progress-block">
                <div className="progress-row tabular-nums">
                  <span className="progress-label">
                    纪元末劫 · {eraInfo.name}
                  </span>
                  <span className={`progress-value calamity-val-${player.calamity.stageId}`}>
                    余 {player.calamity.remainingYears} / {player.calamity.totalYears} 年
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill-calamity stage-${player.calamity.stageId}`}
                    style={{ width: `${calPercent}%` }}
                  />
                </div>
              </div>
            )}
          </section>

          <section className="panel-section">
            <h3 className="section-heading">
              <span>道身四维</span>
              <span className="field-label tabular-nums">
                灵槽 {player.equippedItemIds.length}/{MAX_EQUIPPED_SLOTS}
              </span>
            </h3>
            <div className="stat-grid tabular-nums">
              <div className="stat-cell">
                <span className="stat-cell-label">气运机缘</span>
                <span className="stat-cell-value jade">{derived.luck}</span>
              </div>
              <div className="stat-cell">
                <span className="stat-cell-label">灵台悟性</span>
                <span className="stat-cell-value">{derived.comprehension}</span>
              </div>
              <div className="stat-cell">
                <span className="stat-cell-label">道心心境</span>
                <span className="stat-cell-value">{derived.heart}</span>
              </div>
              <div className="stat-cell">
                <span className="stat-cell-label">灵石家底</span>
                <span className="stat-cell-value gold">{player.spiritStones}</span>
              </div>
              <div className="stat-cell">
                <span className="stat-cell-label">功德业力</span>
                <span className="stat-cell-value">
                  {player.karma >= 0 ? `+${player.karma}` : player.karma}
                </span>
              </div>
              <div className="stat-cell">
                <span className="stat-cell-label">修炼 / 渡劫</span>
                <span className="stat-cell-value jade">
                  +{derived.qiRateBonus}% / {derived.tribulationBonus >= 0 ? `+${derived.tribulationBonus}%` : `${derived.tribulationBonus}%`}
                </span>
              </div>
            </div>
          </section>

          {/* 流派共鸣与本命法宝 */}
          <section className="panel-section">
            <h3 className="section-heading">
              <span>流派共鸣与本命</span>
              <span className="field-label">殊途同归</span>
            </h3>
            {derived.natalInfo.item ? (
              <div className="natal-card">
                <div className="natal-card-head">
                  <span>
                    <Star size={12} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                    本命：{derived.natalInfo.item.name}
                  </span>
                  <span className="tabular-nums">温养 {derived.natalInfo.growth}/4 重</span>
                </div>
                <div className="origin-desc">
                  {derived.natalInfo.resonant
                    ? '本命共鸣已激活（与主道/灵根相契，渡劫与修炼额外增幅）'
                    : '每突破一大境界自动免费温养升重'}
                </div>
              </div>
            ) : (
              <p className="origin-desc" style={{ margin: '0 0 8px' }}>
                可在右侧「行囊」中指定 1 件本命法宝随境界成长。
              </p>
            )}

            <div className="synergy-list">
              {derived.synergies.length === 0 ? (
                <p className="origin-desc" style={{ margin: 0 }}>
                  灵槽御使 2 件同流派激活小共鸣，3~4 件激活大共鸣，2+2 触发混元双修。
                </p>
              ) : (
                <>
                  {derived.synergies.map((syn) => (
                    <div key={syn.school} className={`synergy-pill tier-${syn.tier}`}>
                      <div className="synergy-pill-top">
                        <strong>
                          {syn.shortLabel} ×{syn.count} · {syn.title}
                        </strong>
                        <span>{syn.tier === 3 ? '大共鸣' : '小共鸣'}</span>
                      </div>
                      <div className="origin-desc">{syn.summary}</div>
                    </div>
                  ))}
                  {derived.isDualPath && derived.dualPathLabel && (
                    <div className="synergy-pill tier-dual">
                      <div className="synergy-pill-top">
                        <strong>混元双修 · {derived.dualPathLabel}</strong>
                        <span>2+2 特效</span>
                      </div>
                      <div className="origin-desc">修炼 +10%，气运 +6，渡劫 +6%</div>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          <section className="panel-section">
            <h3 className="section-heading">
              <span>游历地域</span>
              <span className="field-label tabular-nums">跨区 {regionTravelYears} 年</span>
            </h3>
            <div className="region-list">
              {REGIONS.map((r) => {
                const locked = player.realmIndex < r.minRealmIndex;
                const reqRealm = getRealmByIndex(r.minRealmIndex, player.daoPathId);
                const isCurrent = player.currentRegion === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    disabled={locked || stageLocked || player.status !== 'alive'}
                    className={`region-row ${isCurrent ? 'active' : ''}`}
                    onClick={() => handleSwitchRegion(r.id)}
                  >
                    <div>
                      <div className="region-row-name">{r.name}</div>
                      <div className="region-row-meta">
                        {locked
                          ? `需达 ${reqRealm.name} 开启`
                          : isCurrent
                            ? `${r.dangerLabel} · 当前所在`
                            : `${r.dangerLabel} · 赶路 ${regionTravelYears} 年`}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </aside>

        {/* 中央：水墨画卷视窗 + 时间控制 + 主游历舞台 + 仙途纪事 */}
        <main className={`stage-column ${mobileSection !== 'stage' ? 'mobile-hidden' : ''}`}>
          <section className="stage-visual-card">
            <SceneViewport player={player} activeEncounter={activeEncounter} />

            {player.status === 'alive' && (
              <div className="stage-controls-wrap">
                {/* 行道节奏控制条 */}
                <div className="pace-strip">
                  <span className="pace-strip-label">
                    <Hourglass size={13} />
                    行道节奏
                  </span>
                  <div className="pace-pills" role="radiogroup" aria-label="行道节奏">
                    {(Object.keys(TRAVEL_PACES) as TravelPace[]).map((paceId) => {
                      const pInfo = TRAVEL_PACES[paceId];
                      const active = player.travelPace === paceId;
                      return (
                        <button
                          key={paceId}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          disabled={stageLocked}
                          className={`pace-pill-btn ${active ? 'active' : ''}`}
                          onClick={() => handleChangePace(paceId)}
                          title={pInfo.shortDesc}
                        >
                          <span>{pInfo.name}</span>
                          <small>{pInfo.shortDesc}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 核心游历与三档闭关控制栏 */}
                <div className="action-bar">
                  <button
                    type="button"
                    className="primary-cta"
                    disabled={stageLocked || Boolean(busyAction)}
                    onClick={() => void handleExplore()}
                  >
                    <Compass size={17} />
                    {busyAction === 'explore' ? '正在感应机缘…' : `御风游历（约 ${exploreYears} 年）`}
                  </button>

                  <div className="segmented-actions" role="group" aria-label="三档闭关修炼">
                    {MEDITATION_OPTIONS.map((opt) => (
                      <button
                        key={opt.years}
                        type="button"
                        className="segmented-btn"
                        disabled={stageLocked || Boolean(busyAction)}
                        onClick={() => handleMeditate(opt.years)}
                        title={`${pathTerms?.meditateVerb ?? '闭关修炼'} · ${opt.subtitle} · 消耗 ${opt.years} 年寿元与大劫倒计时`}
                      >
                        <Wind size={14} />
                        {player.daoPathId === 'body'
                          ? opt.label.replace('小闭', '锻体').replace('中闭', '苦修').replace('深闭', '深锻')
                          : player.daoPathId === 'buddha'
                            ? opt.label.replace('小闭', '坐禅').replace('中闭', '禅定').replace('深闭', '面壁')
                            : player.daoPathId === 'demon'
                              ? opt.label.replace('小闭', '炼煞').replace('中闭', '吞煞').replace('深闭', '深炼')
                              : player.daoPathId === 'yao'
                                ? opt.label.replace('小闭', '浴月').replace('中闭', '炼血').replace('深闭', '蛰伏')
                                : opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="action-sub-bar">
                  <button
                    type="button"
                    className="secondary-btn compact-btn"
                    disabled={stageLocked || Boolean(busyAction)}
                    onClick={() => void handleSenseCave()}
                    title="消耗 30 灵石，主动感应未踏足的前人洞府"
                  >
                    <Landmark size={14} />
                    {busyAction === 'cave' ? '寻迹中…' : '灵识寻迹（30灵石）'}
                  </button>
                  <button
                    type="button"
                    className="secondary-btn compact-btn"
                    disabled={stageLocked || Boolean(busyAction)}
                    onClick={() => void handleOracleEncounter()}
                    title="触发混合 AI 天机推演专属奇遇"
                  >
                    <Sparkles size={14} />
                    {busyAction === 'oracle' ? '推演天机…' : '窥探天机'}
                  </button>
                  {player.calamity.enabled && delayInfo && (
                    <button
                      type="button"
                      className="secondary-btn compact-btn delay-btn"
                      disabled={stageLocked || Boolean(busyAction) || !delayInfo.canDelay}
                      onClick={handleDelayCalamity}
                      title={
                        delayInfo.canDelay
                          ? `消耗 ${delayInfo.costStones} 灵石布下镇界延劫阵，为世间延缓大劫 +${delayInfo.yearsGain} 年`
                          : delayInfo.reason
                      }
                    >
                      <Shield size={14} />
                      {delayInfo.remainingUses > 0
                        ? `镇界延劫（+${delayInfo.yearsGain}年 / ${delayInfo.costStones}灵石 · 余${delayInfo.remainingUses}次）`
                        : '镇界延劫（已达极限）'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {bannerNotice && (
              <div className="inline-notice" style={{ margin: '0 20px 16px' }}>
                {bannerNotice}
              </div>
            )}
          </section>

          {/* 破境 / 三重雷劫提示条 */}
          {breakthrough.canBreak && !stageLocked && (
            <section className="breakthrough-strip">
              <div>
                <h2 className="breakthrough-title">
                  {breakthrough.isFinalAscension
                    ? `${realm.name} · 九霄三重飞升天劫已至（${derived.daoPath.ascensionTitle}）`
                    : breakthrough.requiresTribulation
                      ? `大境圆满 · 开启三重雷劫冲刺「${breakthrough.nextRealm?.name}」`
                      : `${pathTerms?.energyLabel ?? '气海'}盈满 · 可破境晋升「${breakthrough.nextRealm?.name}」`}
                </h2>
                <p className="breakthrough-sub tabular-nums">
                  {breakthrough.requiresTribulation
                    ? '三重雷劫可临场调度本命法宝、护心丹、过往善因护道，甚至引紫雷淬体搏逆天造化。'
                    : `当前破境成算约 ${breakthrough.chance}%（耗时 1 年）`}
                </p>
              </div>
              <button type="button" className="primary-cta gold-cta" onClick={handleBreakthrough}>
                <Flame size={16} />
                {breakthrough.isFinalAscension
                  ? '踏入九霄雷阵'
                  : breakthrough.requiresTribulation
                    ? '开启三重雷劫'
                    : '一念破境'}
              </button>
            </section>
          )}

          {/* 结局平生判词舞台 */}
          {player.status !== 'alive' && (
            <section className="ending-stage">
              <h2 className="encounter-title" style={{ color: 'var(--accent-gold)' }}>
                {player.endingTitle}
              </h2>
              <p className="encounter-narrative" style={{ marginBottom: 14 }}>
                {player.endingSummary}
              </p>

              <div className="verse-card">
                {endingVerse.map((line, idx) => (
                  <div key={idx} className="verse-line">
                    {line}
                  </div>
                ))}
                {earnedDaoTip !== null && (
                  <div className="verse-foot tabular-nums">
                    已凝结轮回道果 +{earnedDaoTip} 点（累计 {reincarnation.daoPoints} 点，下世开局可兑换先天加成）· 已录全服飞升录
                  </div>
                )}
              </div>

              <div className="action-bar" style={{ marginTop: 18 }}>
                {!player.publishedCaveId && (
                  <button
                    type="button"
                    className="primary-cta gold-cta"
                    onClick={() =>
                      setCaveModalFate(player.status === 'ascended' ? '飞升遗泽' : '坐化秘府')
                    }
                  >
                    <ScrollText size={16} />
                    封宝立碑 · 留下前人洞府
                  </button>
                )}
                <button type="button" className="secondary-btn" onClick={() => void handleCopyVerse()}>
                  {copiedVerse ? <Check size={15} /> : <Copy size={15} />}
                  {copiedVerse ? '已复制平生判词' : '复制判词战报'}
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => {
                    clearSavedPlayer();
                    setExistingSave(null);
                    handleResetToCreation();
                  }}
                >
                  <RotateCcw size={15} />
                  携道果转世重修
                </button>
              </div>
            </section>
          )}

          {/* 三重雷劫 / 终末灭世劫临场博弈舞台 */}
          {player.activeTribulation && (
            <TribulationStage
              player={player}
              flashKey={thunderFlashKey}
              onAction={handleTribulationAction}
            />
          )}

          {/* 连环秘境贪心/止盈舞台 */}
          {player.activeDelve && (
            <DelveStage
              delve={player.activeDelve}
              pace={player.travelPace}
              onPushDeeper={handleDelvePush}
              onRetreat={handleDelveRetreat}
            />
          )}

          {/* 常规 / 洞府 / 纪元异象 / AI 奇遇舞台 */}
          {activeEncounter && (
            <section className="encounter-stage scroll-reveal" aria-live="polite">
              <div className="encounter-header">
                <h2 className="encounter-title">{activeEncounter.title}</h2>
                <span className="encounter-source">
                  {activeEncounter.source === 'cave'
                    ? `前辈洞府 · ${activeEncounter.caveData?.founderName}`
                    : activeEncounter.source === 'ai-gemini'
                      ? 'Gemini 天机推演'
                      : activeEncounter.source === 'ai-local'
                        ? '天机因果推演'
                        : activeEncounter.category}
                </span>
              </div>

              <p className="encounter-narrative">{activeEncounter.narrative}</p>

              {activeEncounter.caveData && (
                <div className="cave-epitaph-box tabular-nums">
                  洞府传承记录：此前已有 {activeEncounter.caveData.discoveries} 位道友踏足此地
                  {activeEncounter.caveData.inheritors.length > 0
                    ? `，石碑留名：${activeEncounter.caveData.inheritors.slice(0, 5).join('、')}`
                    : '，你或是首位叩门的有缘人'}
                  。
                </div>
              )}

              <div className="choice-list">
                {activeEncounter.choices.map((choice) => {
                  const avail = isChoiceAvailable(choice, player, derived);
                  const chance = estimateChoiceChance(choice, derived, player.travelPace);
                  const costYears = getAdjustedTimeCost(choice.successDelta.age ?? 1, player.travelPace);
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      className="choice-item"
                      disabled={!avail.ok}
                      onClick={() => void handleChoose(choice)}
                    >
                      <div className="choice-top">
                        <span className="choice-label">{choice.label}</span>
                        {!avail.ok ? (
                          <span className="choice-chance blocked">{avail.reason}</span>
                        ) : chance !== null ? (
                          <span className="choice-chance tabular-nums">
                            胜算约 {chance}% · {costYears}年
                          </span>
                        ) : (
                          <span className="choice-chance tabular-nums">必成 · {costYears}年</span>
                        )}
                      </div>
                      <span className="choice-hint">{choice.hint}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 结算回响 + 洞府后辈敬香寄语 */}
          {!stageLocked && feedback && player.status === 'alive' && (
            <section className="encounter-stage outcome-box scroll-reveal" aria-live="polite">
              <div className="encounter-header">
                <h2 className="encounter-title">{feedback.headline}</h2>
                {feedback.sourceNote && (
                  <span className="encounter-source">{feedback.sourceNote}</span>
                )}
              </div>
              <p className="outcome-text">{feedback.body}</p>
              {feedback.deltaSummary.length > 0 && (
                <div
                  className={`delta-line tabular-nums ${feedback.tone === 'peril' ? 'peril' : ''}`}
                >
                  {feedback.deltaSummary.map((line, i) => (
                    <span key={i}>{line}</span>
                  ))}
                </div>
              )}

              {pendingCaveNote && (
                <form className="cave-note-form" onSubmit={(e) => void handleSubmitCaveNote(e)}>
                  <label className="field-label" htmlFor="cave-note-input">
                    顺手为「{pendingCaveNote.caveName}」点一炷香，留一句后辈寄语（可选）
                  </label>
                  <div className="cave-note-row">
                    <input
                      id="cave-note-input"
                      className="ink-input"
                      maxLength={60}
                      placeholder="例如：多谢前辈留宝，晚辈已携剑直指金丹！"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="secondary-btn"
                      disabled={noteSubmitting || !noteDraft.trim()}
                    >
                      <Send size={14} />
                      刻碑留香
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}

          {/* 仙途纪事 */}
          <section className="chronicle-panel">
            <h2 className="section-heading">
              <span>仙途纪事</span>
              <span className="field-label tabular-nums">
                已历 {player.opportunitiesMet} 桩机缘
              </span>
            </h2>
            <div className="chronicle-list">
              {player.chronicle.map((entry) => (
                <article key={entry.id} className="chronicle-item">
                  <div className="chronicle-meta tabular-nums">
                    <span className={`chronicle-title tone-${entry.tone}`}>{entry.title}</span>
                    <span>
                      {entry.age} 岁 · {entry.regionName}
                    </span>
                  </div>
                  <p className="chronicle-summary">{entry.summary}</p>
                </article>
              ))}
            </div>
          </section>
        </main>

        {/* 右侧：行囊灵槽 / 因果 / 洞府碑林 / 飞升录 */}
        <aside
          className={`panel-column right-sidebar-panel ${mobileSection !== 'archive' ? 'mobile-hidden' : ''}`}
        >
          <div className="tab-bar tab-bar-4" role="tablist" aria-label="修仙档案">
            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'items'}
              className={`tab-btn ${rightTab === 'items' ? 'active' : ''}`}
              onClick={() => setRightTab('items')}
            >
              行囊({player.items.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'karma'}
              className={`tab-btn ${rightTab === 'karma' ? 'active' : ''}`}
              onClick={() => setRightTab('karma')}
            >
              因果({karmaList.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'caves'}
              className={`tab-btn ${rightTab === 'caves' ? 'active' : ''}`}
              onClick={() => setRightTab('caves')}
            >
              碑林
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={rightTab === 'hall'}
              className={`tab-btn ${rightTab === 'hall' ? 'active' : ''}`}
              onClick={() => setRightTab('hall')}
            >
              飞升录
            </button>
          </div>

          <div className="right-list">
            {rightTab === 'items' && (
              <>
                <div className="list-entry" style={{ paddingTop: 6 }}>
                  <div className="list-entry-head">
                    <span className="field-label tabular-nums">
                      本命灵槽 {player.equippedItemIds.length}/{MAX_EQUIPPED_SLOTS}（可凑流派羁绊）
                    </span>
                    <button
                      type="button"
                      className="text-action-btn"
                      disabled={refinableCount < 2 || player.status !== 'alive'}
                      onClick={() => setShowRefineModal(true)}
                    >
                      <Flame size={13} />
                      灵炉淬宝
                    </button>
                  </div>
                </div>

                {player.items.map((item) => {
                  const isEquipped = equippedSet.has(item.id);
                  const isNatal = player.natalItemId === item.id;
                  const schoolInfo = getDaoPathById(inferItemSchool(item));
                  const eff = getEffectiveItemBonuses(item, isNatal ? (player.natalGrowth ?? 0) : 0);
                  return (
                    <div key={item.id} className={`list-entry ${isNatal ? 'natal-entry' : ''}`}>
                      <div className="list-entry-head">
                        <span className="list-entry-title">
                          {isNatal && (
                            <Star
                              size={12}
                              style={{
                                color: 'var(--accent-gold)',
                                verticalAlign: '-1px',
                                marginRight: 4,
                              }}
                            />
                          )}
                          {item.name}
                          {item.refineLevel ? ` +${item.refineLevel}` : ''}
                        </span>
                        <span className={`rarity-text ${item.rarity}`}>
                          {!item.consumable ? `${schoolInfo.shortLabel} · ` : ''}
                          {item.rarity} · {item.kind}
                        </span>
                      </div>
                      <p className="list-entry-body">{item.description}</p>
                      <div className="item-footer-row">
                        <span className="list-entry-foot tabular-nums" style={{ marginTop: 0 }}>
                          {[
                            eff.qiRate ? `修炼 +${eff.qiRate}%` : '',
                            eff.luck ? `气运 +${eff.luck}` : '',
                            eff.comprehension ? `悟性 +${eff.comprehension}` : '',
                            eff.heart ? `心境 +${eff.heart}` : '',
                            eff.tribulation ? `渡劫 +${eff.tribulation}%` : '',
                            item.consumable ? '渡劫护道丹药' : '',
                            isNatal ? `本命温养 ${player.natalGrowth ?? 0}/4` : '',
                            item.inheritedFrom ? `承自「${item.inheritedFrom}」` : '',
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                        {!item.consumable && player.status === 'alive' && (
                          <div className="item-btn-group">
                            {!isNatal && (
                              <button
                                type="button"
                                className="equip-toggle-btn natal-btn"
                                onClick={() => handleBindNatal(item.id)}
                                title="定为本命法宝（随大境界自动温养成长）"
                              >
                                定本命
                              </button>
                            )}
                            <button
                              type="button"
                              className={`equip-toggle-btn ${isEquipped ? 'equipped' : ''}`}
                              onClick={() => handleToggleEquip(item.id)}
                            >
                              {isNatal ? '本命护体' : isEquipped ? '御使中' : '御使'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {rightTab === 'karma' && (
              <>
                {karmaList.length === 0 ? (
                  <div className="empty-note">
                    <BookOpen size={20} style={{ marginBottom: 8, opacity: 0.6 }} />
                    <div>尚无深重因果。多在秘境中行善、捡漏或结交异人，因果终将在日后回响。</div>
                  </div>
                ) : (
                  karmaList.map((k) => (
                    <div key={k.id} className="list-entry">
                      <div className="list-entry-head">
                        <span className="list-entry-title">{k.label}</span>
                        <span className="rarity-text tabular-nums">{k.ageAcquired} 岁结缘</span>
                      </div>
                      <p className="list-entry-body">{k.detail}</p>
                    </div>
                  ))
                )}
              </>
            )}

            {rightTab === 'caves' && (
              <>
                <div className="list-entry" style={{ paddingTop: 6 }}>
                  <div className="list-entry-head" style={{ gap: 8 }}>
                    <select
                      aria-label="按地域筛选洞府"
                      className="ink-select compact-select"
                      value={caveFilter}
                      onChange={(e) => setCaveFilter(e.target.value as 'all' | RealmRegionId)}
                    >
                      <option value="all">全部地域（{caves.length} 座）</option>
                      {REGIONS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="text-action-btn"
                      onClick={() => void refreshCloudData()}
                    >
                      刷新
                    </button>
                  </div>
                </div>

                {filteredCaves.length === 0 ? (
                  <div className="empty-note">该地域暂未录有前辈洞府。</div>
                ) : (
                  filteredCaves.map((cave) => {
                    const caveRegion = getRegionById(cave.regionId);
                    return (
                      <div key={cave.id} className="list-entry">
                        <div className="list-entry-head">
                          <span className="list-entry-title">{cave.caveName}</span>
                          <span className={`rarity-text ${cave.relic.rarity}`}>{cave.fate}</span>
                        </div>
                        <p className="list-entry-body">
                          立府者：{cave.founderName}（{cave.founderRealm}） · {caveRegion.name}
                        </p>
                        <p className="cave-epitaph-inline">「{cave.epitaph}」</p>
                        <div className="list-entry-foot tabular-nums">
                          遗宝「{cave.relic.name}」 · 寻获 {cave.discoveries} 次
                        </div>
                        {cave.notes && cave.notes.length > 0 && (
                          <div className="cave-notes-block">
                            {cave.notes.slice(0, 2).map((n, idx) => (
                              <div key={idx} className="cave-note-line">
                                {n.author}留香：{n.message}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </>
            )}

            {rightTab === 'hall' && (
              <>
                <div className="list-entry" style={{ paddingTop: 6 }}>
                  <div className="list-entry-head">
                    <span className="field-label">
                      全服飞升与陨落传记（{hallRecords.length} 卷）
                    </span>
                    <button
                      type="button"
                      className="text-action-btn"
                      onClick={() => void refreshCloudData()}
                    >
                      刷新
                    </button>
                  </div>
                </div>
                {hallRecords.map((rec) => (
                  <div key={rec.id} className="list-entry">
                    <div className="list-entry-head">
                      <span className="list-entry-title">{rec.daoName}</span>
                      <span
                        className={`rarity-text ${rec.status === 'ascended' ? '仙品' : ''}`}
                      >
                        {rec.status === 'ascended' ? '飞升仙籍' : rec.realmName}
                      </span>
                    </div>
                    <p className="list-entry-body tabular-nums">
                      {rec.endingTitle} · 享年 {rec.age} 岁 · 历机缘 {rec.opportunitiesMet} 桩
                    </p>
                    {(rec.daoPathName || rec.calamityLabel) && (
                      <div className="list-entry-foot" style={{ marginTop: 2 }}>
                        {[rec.daoPathName, rec.calamityLabel].filter(Boolean).join(' · ')}
                      </div>
                    )}
                    <p className="cave-epitaph-inline">{rec.verseSummary}</p>
                    {rec.caveName && (
                      <div className="list-entry-foot">遗留洞府：「{rec.caveName}」</div>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
        </aside>
      </div>

      {caveModalFate && (
        <CaveModal
          player={player}
          defaultFate={caveModalFate}
          onClose={() => setCaveModalFate(null)}
          onPublish={handlePublishCave}
        />
      )}

      {showRefineModal && (
        <RefineModal
          player={player}
          onClose={() => setShowRefineModal(false)}
          onRefine={handleRefine}
        />
      )}

      {showSettings && (
        <SettingsModal
          status={status}
          geminiKey={geminiKey}
          onSaveKey={handleSaveGeminiKey}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
