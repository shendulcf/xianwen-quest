import { useState } from 'react';
import { RefreshCw, Compass, Hourglass } from 'lucide-react';
import type {
  CalamityScenarioId,
  DaoPathId,
  DestinyTrait,
  PlayerState,
  ReincarnationState,
  SpiritRoot,
} from '../../shared/types.js';
import {
  CALAMITY_SCENARIOS,
  DAO_PATHS,
  DESTINY_TRAITS,
  ORIGINS,
  REINCARNATION_BOONS,
  SPIRIT_ROOTS,
  getDaoPathById,
  getRealmByIndex,
  getRealmLadderSummary,
} from '../../shared/world.js';
import { getAllEncounterDefs } from '../game/encounters.js';

interface CreationViewProps {
  existingSave: PlayerState | null;
  reincarnation: ReincarnationState;
  onContinue: () => void;
  onStartNew: (params: {
    name: string;
    originId: string;
    daoPathId: DaoPathId;
    calamityScenarioId: CalamityScenarioId;
    spiritRoot: SpiritRoot;
    destiny: DestinyTrait;
    boonIds: Array<'luck' | 'comprehension' | 'lifespan' | 'stones'>;
    boonCost: number;
  }) => void;
}

const RANDOM_NAMES = [
  '青崖道人',
  '沈听雪',
  '林清秋',
  '顾长庚',
  '江上孤鸿',
  '苏暮云',
  '陆问津',
  '白衣渡川',
];

function pickRandom<T>(arr: T[], exclude?: T): T {
  const pool = exclude && arr.length > 1 ? arr.filter((x) => x !== exclude) : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function CreationView({
  existingSave,
  reincarnation,
  onContinue,
  onStartNew,
}: CreationViewProps) {
  const [name, setName] = useState(() => pickRandom(RANDOM_NAMES));
  const [originId, setOriginId] = useState(ORIGINS[0].id);
  const [daoPathId, setDaoPathId] = useState<DaoPathId>('sword');
  const [calamityScenarioId, setCalamityScenarioId] =
    useState<CalamityScenarioId>('standard_360');
  const [spiritRoot, setSpiritRoot] = useState<SpiritRoot>(() => pickRandom(SPIRIT_ROOTS));
  const [destiny, setDestiny] = useState<DestinyTrait>(() => pickRandom(DESTINY_TRAITS));
  const [rerolls, setRerolls] = useState(0);
  const [selectedBoons, setSelectedBoons] = useState<
    Array<'luck' | 'comprehension' | 'lifespan' | 'stones'>
  >([]);

  const selectedPath = getDaoPathById(daoPathId);
  const totalEncounters = getAllEncounterDefs().length;
  const spentCost = selectedBoons.reduce((sum, id) => {
    const b = REINCARNATION_BOONS.find((x) => x.id === id);
    return sum + (b?.cost ?? 0);
  }, 0);
  const remainingPoints = reincarnation.daoPoints - spentCost;

  const toggleBoon = (id: 'luck' | 'comprehension' | 'lifespan' | 'stones', cost: number) => {
    if (selectedBoons.includes(id)) {
      setSelectedBoons((prev) => prev.filter((x) => x !== id));
    } else if (remainingPoints >= cost) {
      setSelectedBoons((prev) => [...prev, id]);
    }
  };

  const handleReroll = () => {
    setSpiritRoot((prev) => pickRandom(SPIRIT_ROOTS, prev));
    setDestiny((prev) => pickRandom(DESTINY_TRAITS, prev));
    setRerolls((n) => n + 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartNew({
      name: name.trim() || '无名散修',
      originId,
      daoPathId,
      calamityScenarioId,
      spiritRoot,
      destiny,
      boonIds: selectedBoons,
      boonCost: spentCost,
    });
  };

  return (
    <div className="hero-stage">
      <div className="hero-backdrop" aria-hidden="true" />
      <div className="hero-scrim" aria-hidden="true" />

      <header className="topbar topbar-transparent">
        <div className="brand-mark">
          <span className="brand-seal">仙</span>
          <span>仙问</span>
        </div>
        {existingSave && (
          <button type="button" className="nav-link-btn" onClick={onContinue}>
            续修前缘（{existingSave.name}）
          </button>
        )}
      </header>

      <main className="hero-content">
        <div className="hero-title-block">
          <h1 className="hero-h1">仙问</h1>
          <p className="hero-sub">
            三百六十载纪元大劫将至。立正统仙门、太古魔道、慈悲佛门、荒古妖修或洪荒炼体之志，掌光阴节律、铸本命重宝，殊途同归证道长生。
          </p>
        </div>

        <form className="creation-scroll creation-scroll-wide" onSubmit={handleSubmit}>
          <div>
            <div className="field-group">
              <label className="field-label" htmlFor="dao-name">
                道号名讳
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  id="dao-name"
                  className="ink-input"
                  value={name}
                  maxLength={14}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="请输入你的道号"
                />
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setName((prev) => pickRandom(RANDOM_NAMES, prev))}
                  title="随机道号"
                >
                  <RefreshCw size={15} />
                </button>
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">立道宗脉（七大道统，殊途同归，局内亦可兼修双道）</span>
              <div className="dao-path-grid" role="radiogroup" aria-label="立道宗脉">
                {DAO_PATHS.map((path) => {
                  const active = daoPathId === path.id;
                  return (
                    <button
                      key={path.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`dao-path-card ${active ? 'active' : ''}`}
                      onClick={() => setDaoPathId(path.id)}
                    >
                      <img
                        src={path.artPath}
                        alt={path.shortLabel}
                        className="dao-path-emblem"
                      />
                      <div className="dao-path-card-body">
                        <div className="dao-path-card-head">
                          <span className="dao-path-short">{path.shortLabel}</span>
                          <span className="dao-path-group">{path.sectGroup}</span>
                        </div>
                        <div className="dao-path-card-sub">{path.title}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="dao-path-detail">
                <div className="dao-path-detail-head">
                  <strong>{selectedPath.name}</strong>
                  <span>本命初承「{selectedPath.starterItem.name}」</span>
                </div>
                <p className="origin-desc" style={{ margin: '4px 0' }}>
                  {selectedPath.description}
                </p>
                <p className="dao-path-passive">
                  <span>【{selectedPath.passiveTitle}】</span>
                  {selectedPath.passiveSummary}
                </p>
                <p className="dao-path-calamity-note">
                  境界路线：{getRealmLadderSummary(selectedPath.id)}
                </p>
                <p className="dao-path-calamity-note">
                  大劫应对：{selectedPath.calamityTrait}
                </p>
              </div>
            </div>

            <div className="field-group">
              <span className="field-label">尘世出身（额外携带一件初始奇物）</span>
              <div className="origin-radio-list" role="radiogroup" aria-label="尘世出身">
                {ORIGINS.map((o) => (
                  <label key={o.id} className="origin-option">
                    <input
                      type="radio"
                      name="origin"
                      value={o.id}
                      checked={originId === o.id}
                      onChange={() => setOriginId(o.id)}
                    />
                    <div>
                      <div className="origin-title">
                        {o.name} · 携「{o.starterItem.name}」
                      </div>
                      <div className="origin-desc">{o.summary}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="destiny-panel">
            <div>
              <div className="destiny-section">
                <div className="destiny-section-head">
                  <span className="field-label">
                    <Hourglass size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                    纪元时间剧本
                  </span>
                </div>
                <div className="scenario-list" role="radiogroup" aria-label="纪元剧本">
                  {CALAMITY_SCENARIOS.map((sc) => {
                    const active = calamityScenarioId === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`scenario-card ${active ? 'active' : ''}`}
                        onClick={() => setCalamityScenarioId(sc.id)}
                      >
                        <div className="scenario-card-top">
                          <span className="scenario-name">{sc.name}</span>
                          <span className="scenario-tag tabular-nums">{sc.tag}</span>
                        </div>
                        <p className="origin-desc" style={{ margin: '4px 0 0' }}>
                          {sc.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="destiny-section">
                <div className="destiny-section-head">
                  <span className="field-label">先天灵根</span>
                  <button type="button" className="text-action-btn" onClick={handleReroll}>
                    <RefreshCw size={14} />
                    逆天改命{rerolls > 0 ? `（已洗髓 ${rerolls} 次）` : ''}
                  </button>
                </div>
                <div className="destiny-root">{spiritRoot.name}</div>
                <p className="destiny-desc">{spiritRoot.description}</p>
              </div>

              <div className="destiny-section">
                <div className="destiny-section-head">
                  <span className="field-label">本命气运</span>
                  <span className="field-label">{destiny.title}</span>
                </div>
                <div className="destiny-name">{destiny.name}</div>
                <p className="destiny-desc">{destiny.description}</p>
              </div>

              {(reincarnation.livesCompleted > 0 || reincarnation.daoPoints > 0) && (
                <div className="destiny-section">
                  <div className="destiny-section-head tabular-nums">
                    <span className="field-label">
                      轮回道果（余 {remainingPoints} 点 · 历 {reincarnation.livesCompleted} 世）
                    </span>
                    <span className="field-label">
                      奇遇图鉴 {reincarnation.discoveredEncounterIds.length}/{totalEncounters} · 最高{' '}
                      {getRealmByIndex(reincarnation.highestRealmIndex).name}
                    </span>
                  </div>
                  <div className="boon-check-grid">
                    {REINCARNATION_BOONS.map((boon) => {
                      const checked = selectedBoons.includes(boon.id);
                      const disabled = !checked && remainingPoints < boon.cost;
                      return (
                        <label
                          key={boon.id}
                          className={`boon-check-item ${disabled ? 'disabled' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={disabled}
                            onChange={() => toggleBoon(boon.id, boon.cost)}
                          />
                          <div>
                            <div className="boon-name tabular-nums">
                              {boon.name}（{boon.cost} 点）
                            </div>
                            <div className="origin-desc">{boon.summary}</div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="creation-footer">
              {existingSave ? (
                <button type="button" className="secondary-btn" onClick={onContinue}>
                  续修「{existingSave.name}」
                </button>
              ) : (
                <span className="field-label">本地自动存档，洞府碑林与飞升录实时同步</span>
              )}
              <button type="submit" className="primary-cta">
                <Compass size={17} />
                踏入仙途
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
