import {
  CheckCircle2,
  Cloud,
  CloudOff,
  ExternalLink,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Unlink,
} from 'lucide-react';
import { useState } from 'react';
import type { GistSyncConfig, SyncStatus } from '../lib/gistSync';

interface Props {
  syncConfig: GistSyncConfig | null;
  syncStatus: SyncStatus;
  syncError: string;
  onConnect: (token: string) => Promise<void>;
  onSyncNow: () => Promise<void>;
  onToggleAutoSync: (enabled: boolean) => void;
  onDisconnect: () => void;
}

const GITHUB_NEW_TOKEN_URL =
  'https://github.com/settings/tokens/new?scopes=gist&description=TOEIC%20Pro%20Sync';

function formatSyncTime(iso?: string): string {
  if (!iso) return '尚未同步';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '尚未同步';
  return d.toLocaleTimeString('zh-TW', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function CloudSyncCard({
  syncConfig,
  syncStatus,
  syncError,
  onConnect,
  onSyncNow,
  onToggleAutoSync,
  onDisconnect,
}: Props) {
  const [tokenInput, setTokenInput] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [localNotice, setLocalNotice] = useState('');

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim() || connecting) return;
    setConnecting(true);
    setLocalNotice('');
    try {
      await onConnect(tokenInput.trim());
      setTokenInput('');
      setLocalNotice('雲端同步已啟用！另一台裝置（手機）只要貼上同一組 Token 就會自動合併這份進度。');
    } catch {
      // Error surfaced via syncError
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50/70 via-white to-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-700 text-white">
            {syncStatus === 'offline' ? (
              <CloudOff className="h-5 w-5" />
            ) : (
              <Cloud className="h-5 w-5" />
            )}
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900">
              手機・電腦免費雲端同步（私人 GitHub Gist）
            </h2>
            <p className="text-xs text-stone-500">
              0 元、永不休眠、離線自動暫存，恢復連線後兩邊進度自動無衝突合併。
            </p>
          </div>
        </div>

        {syncConfig && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              syncStatus === 'syncing'
                ? 'bg-amber-100 text-amber-800'
                : syncStatus === 'error'
                ? 'bg-rose-100 text-rose-700'
                : syncStatus === 'offline'
                ? 'bg-stone-200 text-stone-700'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {syncStatus === 'syncing' ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            {syncStatus === 'syncing'
              ? '同步中...'
              : syncStatus === 'offline'
              ? '離線暫存中'
              : syncStatus === 'error'
              ? '同步異常'
              : `已同步 ${formatSyncTime(syncConfig.lastSyncedAt)}`}
          </span>
        )}
      </div>

      {!syncConfig ? (
        <div className="mt-4 space-y-4">
          {/* Guided 3-step setup */}
          <div className="rounded-2xl border border-stone-200 bg-white p-4 text-xs leading-relaxed text-stone-700">
            <div className="font-bold text-stone-900">30 秒一次性設定步驟：</div>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4">
              <li>
                點擊下方按鈕前往 GitHub（已自動幫你勾好<strong>僅限 <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-[11px]">gist</code> 權限</strong>，Expiration 建議選 <strong>No expiration</strong> 或 90 天）：
                <div className="mt-1.5">
                  <a
                    href={GITHUB_NEW_TOKEN_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-stone-800"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-teal-300" />
                    前往 GitHub 產生專屬同步 Token
                    <ExternalLink className="h-3 w-3 opacity-75" />
                  </a>
                </div>
              </li>
              <li>捲到最下方點 <strong>Generate token</strong>，複製開頭為 <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-[11px]">ghp_...</code> 的字串。</li>
              <li>貼到下方欄位按「連線並同步」，系統會自動建立<strong>私人 Secret Gist</strong>；手機打開同一網址後貼上<strong>同一組 Token</strong>就會自動抓回你的全部進度！</li>
            </ol>
          </div>

          <form onSubmit={handleConnectSubmit} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="password"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="貼上你的 GitHub Token（ghp_... 或 github_pat_...）"
              autoComplete="off"
              className="flex-1 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 font-mono text-xs text-stone-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
            />
            <button
              type="submit"
              disabled={!tokenInput.trim() || connecting}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-teal-800 disabled:opacity-45"
            >
              {connecting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  連線同步中...
                </>
              ) : (
                <>
                  <Cloud className="h-4 w-4" />
                  連線並自動同步
                </>
              )}
            </button>
          </form>

          <div className="flex items-start gap-2 text-[11px] text-stone-500">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
            <span>
              安全保證：你的 Token 只保存在此裝置的瀏覽器本機，<strong>不會</strong>被放進 Gist 或匯出的 JSON 備份檔中，且 Gist 固定設為不公開的 Secret Gist。
            </span>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white p-3.5 text-xs">
            <div>
              <div className="font-bold text-stone-900">
                已綁定帳號：@{syncConfig.username || 'GitHub'}
              </div>
              <div className="font-mono-num mt-0.5 text-[11px] text-stone-500">
                私人 Gist ID：{syncConfig.gistId.slice(0, 12)}...
              </div>
            </div>
            <a
              href={`https://gist.github.com/${syncConfig.gistId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 hover:bg-stone-100"
            >
              檢視私人 Gist
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-stone-200 bg-white p-3.5">
            <div>
              <div className="text-xs font-bold text-stone-800">自動背景雙向同步</div>
              <div className="text-[11px] text-stone-500">
                開啟 App 時自動拉取另一台裝置的新進度；背完單字或刷完題 4 秒後自動上傳
              </div>
            </div>
            <input
              type="checkbox"
              checked={syncConfig.autoSync}
              onChange={(e) => onToggleAutoSync(e.target.checked)}
              className="h-4 w-4 accent-teal-700"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={syncStatus === 'syncing'}
              onClick={() => void onSyncNow()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
              />
              立即雙向同步
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('確定要在此裝置中斷雲端同步嗎？（不會刪除本機或雲端資料）')) {
                  onDisconnect();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-600 hover:bg-rose-50 hover:text-rose-700"
            >
              <Unlink className="h-3.5 w-3.5" />
              中斷同步
            </button>
          </div>
        </div>
      )}

      {localNotice && (
        <div className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
          {localNotice}
        </div>
      )}

      {syncError && (
        <div className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {syncError}
        </div>
      )}
    </div>
  );
}
