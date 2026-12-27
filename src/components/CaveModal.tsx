import { useState } from 'react';
import { X, ScrollText } from 'lucide-react';
import type { CaveFate, CaveLegacy, CreateCavePayload, PlayerState } from '../../shared/types.js';
import { getRealmByIndex, getRegionById } from '../../shared/world.js';

interface CaveModalProps {
  player: PlayerState;
  defaultFate: CaveFate;
  onClose: () => void;
  onPublish: (payload: CreateCavePayload, sacrificedItemId?: string) => Promise<CaveLegacy>;
}

const TRIAL_STYLES: CaveLegacy['trialStyle'][] = [
  '心境问心',
  '阵道推演',
  '气运感应',
  '剑意试锋',
];

export function CaveModal({ player, defaultFate, onClose, onPublish }: CaveModalProps) {
  const realm = getRealmByIndex(player.realmIndex, player.daoPathId);
  const region = getRegionById(player.currentRegion);
  const selectableItems = player.items.filter((i) => !i.consumable);
  const fallbackItem = selectableItems[0] ?? player.items[0];

  const [caveName, setCaveName] = useState(`${player.name.slice(0, 4)}藏真洞府`);
  const [trialStyle, setTrialStyle] = useState<CaveLegacy['trialStyle']>('气运感应');
  const [relicId, setRelicId] = useState(fallbackItem?.id ?? '');
  const [stonesLeft, setStonesLeft] = useState(Math.min(player.spiritStones, 120));
  const [epitaph, setEpitaph] = useState(
    defaultFate === '飞升遗泽'
      ? `吾以${realm.name}破开九霄飞升，此宝伴吾半生机缘，今留于${region.name}，静候有缘后辈来取。`
      : `大道漫漫，吾止步于${realm.name}。随身至宝与半生感悟皆封于此，愿后来道友逢凶化吉，替吾看一眼九天之外！`,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const realItem = player.items.find((i) => i.id === relicId) ?? fallbackItem;
    const chosenRelic = realItem ?? {
      id: `relic-note-${Date.now().toString(36)}`,
      name: `${player.name}手录残卷`,
      kind: '功法' as const,
      rarity: '玄品' as const,
      description: `记录着${player.name}毕生游历机缘与吐纳心得。`,
      bonuses: { qiRate: 12, luck: 8 },
    };

    setSubmitting(true);
    setError('');
    try {
      await onPublish(
        {
          caveName,
          founderName: player.name,
          founderRealm: realm.name,
          founderRealmIndex: player.realmIndex,
          fate: defaultFate,
          regionId: player.currentRegion,
          trialStyle,
          epitaph,
          relic: chosenRelic,
          spiritStonesLeft: stonesLeft,
          qiEcho: Math.max(80, Math.round(realm.qiRequired * 0.25)),
        },
        realItem?.id,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '洞府封存失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="开辟洞府留泽">
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 className="modal-title">开辟洞府 · 留泽后世（{defaultFate}）</h2>
          <button type="button" className="nav-link-btn" onClick={onClose} aria-label="关闭">
            <X size={18} />
          </button>
        </div>

        <p className="origin-desc" style={{ marginTop: 0, marginBottom: '18px' }}>
          每世仅可立府一次。封入洞府的镇府之宝与灵石将正式移出本世行囊，刻录于「{region.name}」的洞府碑林，供你来世转生或好友在线偶遇传承。
        </p>

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label className="field-label" htmlFor="cave-name">
              洞府名号
            </label>
            <input
              id="cave-name"
              className="ink-input"
              maxLength={22}
              value={caveName}
              onChange={(e) => setCaveName(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="cave-relic">
              封存镇府之宝（封存后将从行囊移入洞府）
            </label>
            {player.items.length > 0 ? (
              <select
                id="cave-relic"
                className="ink-select"
                value={relicId}
                onChange={(e) => setRelicId(e.target.value)}
              >
                {(selectableItems.length > 0 ? selectableItems : player.items).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}（{item.rarity} · {item.kind}
                    {item.refineLevel ? ` · ${item.refineLevel}重` : ''}）
                  </option>
                ))}
              </select>
            ) : (
              <div className="origin-desc">行囊空空如也，将自动凝刻一卷「{player.name}手录残卷」留赠后人。</div>
            )}
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="cave-trial">
              洞府禁制考验
            </label>
            <select
              id="cave-trial"
              className="ink-select"
              value={trialStyle}
              onChange={(e) => setTrialStyle(e.target.value as CaveLegacy['trialStyle'])}
            >
              {TRIAL_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="cave-stones">
              随府留赠灵石（当前拥有 {player.spiritStones}）
            </label>
            <input
              id="cave-stones"
              type="number"
              min={0}
              max={Math.max(0, player.spiritStones)}
              className="ink-input tabular-nums"
              value={stonesLeft}
              onChange={(e) => setStonesLeft(Number(e.target.value) || 0)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="cave-epitaph">
              石壁遗言（留给后来有缘人的寄语或渡劫忠告）
            </label>
            <textarea
              id="cave-epitaph"
              className="ink-textarea"
              maxLength={180}
              value={epitaph}
              onChange={(e) => setEpitaph(e.target.value)}
              required
            />
          </div>

          {error && <div className="inline-error">{error}</div>}

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>
              暂缓封存
            </button>
            <button type="submit" className="primary-cta gold-cta" disabled={submitting}>
              <ScrollText size={16} />
              {submitting ? '正在刻录灵碑…' : '落印封存洞府'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
