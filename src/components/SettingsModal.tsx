import { useState } from 'react';
import { X, KeyRound } from 'lucide-react';
import type { SystemStatusResponse } from '../../shared/types.js';

interface SettingsModalProps {
  status: SystemStatusResponse | null;
  geminiKey: string;
  onSaveKey: (key: string) => void;
  onClose: () => void;
}

export function SettingsModal({ status, geminiKey, onSaveKey, onClose }: SettingsModalProps) {
  const [draftKey, setDraftKey] = useState(geminiKey);
  const [savedTip, setSavedTip] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveKey(draftKey);
    setSavedTip(true);
    setTimeout(() => setSavedTip(false), 2200);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="天机阁与云端状态">
      <div className="modal-sheet">
        <div className="modal-header">
          <h2 className="modal-title">天机阁设置 · 云端与推演状态</h2>
          <button type="button" className="nav-link-btn" onClick={onClose} aria-label="关闭">
            <X size={18} />
          </button>
        </div>

        <div className="destiny-section">
          <div className="progress-row">
            <span className="progress-label">洞府遗泽存储引擎</span>
            <span className="progress-value">
              {status?.storageMode === 'firestore'
                ? 'Google Cloud Firestore（AGY 云端模式）'
                : '本地 JSON 持久化（上云自动切换 Firestore）'}
            </span>
          </div>
          <div className="progress-row">
            <span className="progress-label">现存洞府与飞升录</span>
            <span className="progress-value tabular-nums">
              {status
                ? `${status.caveCount} 座洞府（寻获 ${status.totalDiscoveries} 次）· ${status.hallCount} 卷仙录`
                : '读取中…'}
            </span>
          </div>
          <div className="progress-row" style={{ marginBottom: 0 }}>
            <span className="progress-label">天机奇遇推演</span>
            <span className="progress-value">
              {status?.aiConfigured || geminiKey.trim()
                ? 'Gemini 大模型动态推演已就绪'
                : '本地上下文因果推演引擎（零配置可用）'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSave}>
          <div className="field-group">
            <label className="field-label" htmlFor="gemini-key-input">
              可选：临时填入 Gemini API Key（开启真·大模型实时天机推演）
            </label>
            <input
              id="gemini-key-input"
              type="password"
              className="ink-input"
              placeholder="留空则使用服务端环境变量或本地推演引擎"
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
            />
            <span className="origin-desc">
              仅保存在你当前浏览器本地，调用「窥探天机」时透传给后端接口，绝不写入磁盘或数据库。部署至 AGY Cloud Run 时也可直接配置环境变量 GEMINI_API_KEY。
            </span>
          </div>

          {savedTip && <div className="inline-notice">天机密钥配置已更新。</div>}

          <div className="modal-footer">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                setDraftKey('');
                onSaveKey('');
                setSavedTip(true);
              }}
            >
              清空密钥
            </button>
            <button type="submit" className="primary-cta">
              <KeyRound size={15} />
              保存配置
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
