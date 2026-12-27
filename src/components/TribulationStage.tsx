import { Flame, Zap } from 'lucide-react';
import type { PlayerState } from '../../shared/types.js';
import {
  getBoltMeta,
  getTribulationOptions,
  type TribulationActionId,
} from '../game/tribulation.js';

interface TribulationStageProps {
  player: PlayerState;
  flashKey: number;
  onAction: (action: TribulationActionId) => void;
}

export function TribulationStage({ player, flashKey, onAction }: TribulationStageProps) {
  const trib = player.activeTribulation;
  if (!trib) return null;

  const isCalamity = Boolean(trib.isCalamityFinale);
  const bolt = getBoltMeta(trib.round, isCalamity);
  const options = getTribulationOptions(player);

  return (
    <section
      key={flashKey}
      className={`encounter-stage tribulation-stage thunder-flash ${isCalamity ? 'calamity-finale-stage' : ''}`}
      aria-live="polite"
    >
      <div className="encounter-header">
        <h2
          className="encounter-title"
          style={{ color: isCalamity ? 'var(--accent-danger)' : 'var(--accent-gold)' }}
        >
          {isCalamity ? (
            <Flame size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />
          ) : (
            <Zap size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} />
          )}
          {isCalamity
            ? `终末灭世劫 · 以身镇劫（${trib.targetRealmName}）`
            : trib.isFinalAscension
              ? `九霄飞升天劫 · ${trib.targetRealmName}`
              : `破境天劫 · 冲刺「${trib.targetRealmName}」`}
        </h2>
        <span className="encounter-source tabular-nums">
          第 {trib.round} / 3 重{isCalamity ? '灭世劫波' : '天雷'}
        </span>
      </div>

      <div className="tribulation-meters">
        <div className="progress-block" style={{ marginTop: 12 }}>
          <div className="progress-row tabular-nums">
            <span className="progress-label">
              {isCalamity ? '护界道心稳固度（归零则随界同陨）' : '道心与护体稳固度（归零则渡劫失败）'}
            </span>
            <span className="progress-value">{trib.integrity}%</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill-qi full"
              style={{
                width: `${trib.integrity}%`,
                background:
                  trib.integrity <= 35 || isCalamity
                    ? 'linear-gradient(90deg, var(--accent-cinnabar), #e88463)'
                    : 'linear-gradient(90deg, var(--accent-gold), #f2cf84)',
              }}
            />
          </div>
        </div>
        {trib.lightningBoon > 0 && (
          <p className="inline-notice tabular-nums" style={{ marginBottom: 0 }}>
            已凝结「紫霄劫雷造化」×{trib.lightningBoon}（功成将获额外气运、寿元及雷劫异宝）
          </p>
        )}
      </div>

      <h3 className="tribulation-bolt-name">{bolt.name}</h3>
      <p className="encounter-narrative" style={{ marginTop: 8 }}>
        {bolt.desc}
      </p>

      {trib.log.length > 0 && (
        <div className="cave-epitaph-box">
          {trib.log.map((item) => (
            <div key={item.round} style={{ marginBottom: 6 }}>
              <strong style={{ color: item.success ? 'var(--accent-jade)' : 'var(--accent-danger)' }}>
                {item.boltName}：
              </strong>
              <span>{item.outcome}</span>
            </div>
          ))}
        </div>
      )}

      <div className="choice-list">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className="choice-item"
            disabled={!opt.available}
            onClick={() => onAction(opt.id)}
          >
            <div className="choice-top">
              <span className="choice-label">{opt.label}</span>
              <span className={`choice-chance tabular-nums ${opt.available ? '' : 'blocked'}`}>
                {opt.available ? opt.chanceLabel : opt.reason}
              </span>
            </div>
            <span className="choice-hint">{opt.hint}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
