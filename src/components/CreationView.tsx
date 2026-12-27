import { useState } from 'react';
import { RefreshCw, Compass } from 'lucide-react';
import type {
  DestinyTrait,
  PlayerState,
  ReincarnationState,
  SpiritRoot,
} from '../../shared/types.js';
import {
  DESTINY_TRAITS,
  ORIGINS,
  REINCARNATION_BOONS,
  SPIRIT_ROOTS,
  getRealmByIndex,
} from '../../shared/world.js';
import { getAllEncounterDefs } from '../game/encounters.js';

interface CreationViewProps {
  existingSave: PlayerState | null;
  reincarnation: ReincarnationState;
  onContinue: () => void;
  onStartNew: (params: {
    name: string;
    originId: string;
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
  const [spiritRoot, setSpiritRoot] = useState<SpiritRoot>(() => pickRandom(SPIRIT_ROOTS));
  const [destiny, setDestiny] = useState<DestinyTrait>(() => pickRandom(DESTINY_TRAITS));
  const [rerolls, setRerolls] = useState(0);
  const [selectedBoons, setSelectedBoons] = useState<
    Array<'luck' | 'comprehension' | 'lifespan' | 'stones'>
  >([]);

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
            步步皆机缘，念念生因果。游历五大秘境、闯三重雷劫、偶遇前人洞府，亲手写下属于自己的飞升传奇。
          </p>
        </div>

        <form className="creation-scroll" onSubmit={handleSubmit}>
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
              <span className="field-label">尘世出身（决定初始本命奇物）</span>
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
