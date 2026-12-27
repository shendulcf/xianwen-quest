import { Compass, ArrowLeft } from 'lucide-react';
import type { DelveState, TravelPace } from '../../shared/types.js';
import { getAdjustedTimeCost } from '../game/calamity.js';

interface DelveStageProps {
  delve: DelveState;
  pace: TravelPace;
  onPushDeeper: () => void;
  onRetreat: () => void;
}

export function DelveStage({ delve, pace, onPushDeeper, onRetreat }: DelveStageProps) {
  const deepYears = getAdjustedTimeCost(2, pace);
  const retreatYears = getAdjustedTimeCost(1, pace);

  return (
    <section className="encounter-stage delve-stage" aria-live="polite">
      <div className="encounter-header">
        <h2 className="encounter-title">连环秘境 · {delve.name}</h2>
        <span className="encounter-source tabular-nums">
          当前第 {delve.depth} / {delve.maxDepth} 层
        </span>
      </div>

      <div className="cave-epitaph-box tabular-nums">
        已暂存战利品：修为灵机 +{delve.lootQi} · 灵石 +{delve.lootStones}
        {delve.depth === 2 ? '（若闯过第 3 层终极秘室，还可直取镇境至宝！）' : ''}
      </div>

      <p className="encounter-narrative">{delve.currentNarrative}</p>

      {delve.log.length > 0 && (
        <div className="delve-log-list">
          {delve.log.map((line, i) => (
            <p key={i} className="origin-desc" style={{ margin: '4px 0' }}>
              {line}
            </p>
          ))}
        </div>
      )}

      <div className="choice-list" style={{ marginTop: 18 }}>
        <button type="button" className="choice-item" onClick={onPushDeeper}>
          <div className="choice-top">
            <span className="choice-label">
              <Compass size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              {delve.depth === 2
                ? '孤注一掷，闯入第 3 层直取镇境至宝'
                : '继续深入第 2 层，搏取翻倍灵财'}
            </span>
            <span className="choice-chance tabular-nums">
              成算约 {delve.deepRiskChance}% · 约 {deepYears} 年
            </span>
          </div>
          <span className="choice-hint">
            成功则收获倍增{delve.depth === 2 ? '并必得镇境高阶法宝' : ''}；失手则触发禁制，仅能携回约四成半战利品并略损心境。
          </span>
        </button>

        <button type="button" className="choice-item" onClick={onRetreat}>
          <div className="choice-top">
            <span className="choice-label">
              <ArrowLeft size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              见好就收，携当前战利品安然退走
            </span>
            <span className="choice-chance tabular-nums">必成 · 心境 +3 · {retreatYears} 年</span>
          </div>
          <span className="choice-hint">
            将已暂存的全部修为灵机与灵石稳稳落袋为安，不冒深层杀阵之险。
          </span>
        </button>
      </div>
    </section>
  );
}
