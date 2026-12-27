import { useState } from 'react';
import { X, Flame } from 'lucide-react';
import type { PlayerState } from '../../shared/types.js';
import { RARITY_SEQUENCE } from '../../shared/world.js';
import { getEffectiveItemBonuses, getRefineCost } from '../game/engine.js';

interface RefineModalProps {
  player: PlayerState;
  onClose: () => void;
  onRefine: (targetId: string, sacrificeId: string) => { error?: string };
}

export function RefineModal({ player, onClose, onRefine }: RefineModalProps) {
  const refinableItems = player.items.filter((i) => !i.consumable);
  const [targetId, setTargetId] = useState(refinableItems[0]?.id ?? '');
  const [sacrificeId, setSacrificeId] = useState(
    refinableItems.find((i) => i.id !== refinableItems[0]?.id)?.id ?? '',
  );
  const [error, setError] = useState('');

  const target = refinableItems.find((i) => i.id === targetId);
  const sacrificePool = refinableItems.filter((i) => i.id !== targetId);
  const effectiveSacrificeId = sacrificePool.some((i) => i.id === sacrificeId)
    ? sacrificeId
    : sacrificePool[0]?.id ?? '';

  const cost = target ? getRefineCost(target) : 0;
  const currentLevel = target?.refineLevel ?? 0;
  const nextRarityIdx = target ? Math.min(RARITY_SEQUENCE.length - 1, RARITY_SEQUENCE.indexOf(target.rarity) + 1) : 0;
  const nextRarity = RARITY_SEQUENCE[nextRarityIdx] ?? target?.rarity;
  const previewNext = target
    ? getEffectiveItemBonuses({ ...target, refineLevel: Math.min(3, currentLevel + 1) })
    : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!target || !effectiveSacrificeId) {
      setError('至少需要两件非消耗法宝或奇物方可开炉融炼。');
      return;
    }
    const res = onRefine(target.id, effectiveSacrificeId);
    if (res.error) {
      setError(res.error);
      return;
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="灵炉淬宝">
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 className="modal-title">灵炉淬宝 · 法宝融炼升阶</h2>
          <button type="button" className="nav-link-btn" onClick={onClose} aria-label="关闭">
            <X size={18} />
          </button>
        </div>

        <p className="origin-desc" style={{ marginTop: 0, marginBottom: 16 }}>
          本命灵槽最多同时御使 4 件宝物。可将闲置多余的法宝作为祭品熔入主宝，令主宝品阶跃升、全词条强化 25%（最高淬炼至三重）。
        </p>

        {refinableItems.length < 2 ? (
          <div className="empty-note">当前行囊中可融炼的法宝不足 2 件，先去游历秘境或寻访前人洞府收集更多宝物吧。</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="field-group">
              <label className="field-label" htmlFor="refine-target">
                选择要强化的主宝
              </label>
              <select
                id="refine-target"
                className="ink-select"
                value={targetId}
                onChange={(e) => {
                  setTargetId(e.target.value);
                  setError('');
                }}
              >
                {refinableItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}（{item.rarity} · 已淬炼 {item.refineLevel ?? 0}/3 重）
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="refine-sacrifice">
                选择消耗的祭品法宝（融炼后消失）
              </label>
              <select
                id="refine-sacrifice"
                className="ink-select"
                value={effectiveSacrificeId}
                onChange={(e) => {
                  setSacrificeId(e.target.value);
                  setError('');
                }}
              >
                {sacrificePool.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}（{item.rarity} · {item.kind}）
                  </option>
                ))}
              </select>
            </div>

            {target && previewNext && (
              <div className="cave-epitaph-box tabular-nums">
                <div>
                  淬炼预览：{target.rarity} → <strong style={{ color: 'var(--accent-gold)' }}>{nextRarity}</strong>（第 {Math.min(3, currentLevel + 1)} 重）
                </div>
                <div style={{ marginTop: 4, color: 'var(--accent-jade)' }}>
                  强化后词条：
                  {[
                    previewNext.qiRate ? `修炼 +${previewNext.qiRate}%` : '',
                    previewNext.luck ? `气运 +${previewNext.luck}` : '',
                    previewNext.comprehension ? `悟性 +${previewNext.comprehension}` : '',
                    previewNext.heart ? `心境 +${previewNext.heart}` : '',
                    previewNext.tribulation ? `渡劫 +${previewNext.tribulation}%` : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
                <div style={{ marginTop: 4 }}>
                  本次耗费灵石：{cost}（当前拥有 {player.spiritStones}）
                </div>
              </div>
            )}

            {error && <div className="inline-error">{error}</div>}

            <div className="modal-footer">
              <button type="button" className="secondary-btn" onClick={onClose}>
                暂不开炉
              </button>
              <button
                type="submit"
                className="primary-cta gold-cta"
                disabled={!target || currentLevel >= 3 || player.spiritStones < cost}
              >
                <Flame size={15} />
                开炉融炼升阶
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
