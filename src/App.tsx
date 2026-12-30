import {
  BarChart3,
  BookOpen,
  CalendarCheck2,
  Cloud,
  CloudOff,
  Headphones,
  RefreshCw,
  Target,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PracticeView, type PracticePreset } from './components/PracticeView';
import { ReviewStatsView } from './components/ReviewStatsView';
import { TodayView } from './components/TodayView';
import { VocabView } from './components/VocabView';
import { CORE_VOCAB } from './data/vocab';
import { createInitialProgress, isDue, reviewCard } from './lib/fsrs';
import {
  connectAndSyncGist,
  loadSyncConfig,
  mergeAppStates,
  saveSyncConfig,
  syncWithGist,
  type GistSyncConfig,
  type SyncStatus,
} from './lib/gistSync';
import { initMobileAudioUnlock, stopSpeaking } from './lib/speech';
import {
  createDefaultState,
  getLocalDateKey,
  getOrCreateDaily,
  loadState,
  saveState,
} from './lib/storage';
import type {
  AppState,
  FSRSRating,
  MistakeReason,
  MockScoreLog,
  NavTab,
  PracticePart,
  VocabWord,
} from './types/toeic';

function hasRemoteVocabUpdates(
  local: AppState['vocabProgress'],
  merged: AppState['vocabProgress']
): boolean {
  for (const [id, m] of Object.entries(merged)) {
    const l = local[id];
    if (!l) return true;
    if (l.lastReview !== m.lastReview || l.due !== m.due || l.reps !== m.reps) {
      return true;
    }
  }
  return false;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [reviewInitialSubTab, setReviewInitialSubTab] = useState<
    'mistakes' | 'dashboard' | 'settings'
  >('mistakes');
  const [practicePreset, setPracticePreset] = useState<PracticePreset | null>(null);

  // Cloud Gist sync state
  const [syncConfig, setSyncConfig] = useState<GistSyncConfig | null>(() => loadSyncConfig());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    loadSyncConfig() ? 'synced' : 'idle'
  );
  const [syncError, setSyncError] = useState('');
  const [syncPullSeq, setSyncPullSeq] = useState(0);

  const stateRef = useRef(state);
  const syncConfigRef = useRef(syncConfig);
  const isSyncingRef = useRef(false);
  const skipNextPushRef = useRef(true); // skip initial mount push
  const lastPullTsRef = useRef(0);

  useEffect(() => {
    return initMobileAudioUnlock();
  }, []);

  useEffect(() => {
    stateRef.current = state;
    saveState(state);
  }, [state]);

  useEffect(() => {
    syncConfigRef.current = syncConfig;
    saveSyncConfig(syncConfig);
  }, [syncConfig]);

  const runCloudSync = useCallback(async () => {
    const cfg = syncConfigRef.current;
    if (!cfg || isSyncingRef.current) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setSyncStatus('offline');
      return;
    }

    isSyncingRef.current = true;
    setSyncStatus('syncing');
    setSyncError('');
    const snapshotAtStart = stateRef.current;
    try {
      const result = await syncWithGist(cfg, snapshotAtStart);
      const mutatedDuringSync = stateRef.current !== snapshotAtStart;
      const mergedFinal = mergeAppStates(stateRef.current, result.mergedState);
      const remoteChangedVocab = hasRemoteVocabUpdates(
        stateRef.current.vocabProgress,
        mergedFinal.vocabProgress
      );
      // Preserve any cards rated while the network request was in flight!
      skipNextPushRef.current = !mutatedDuringSync;
      setState((prev) => mergeAppStates(prev, result.mergedState));
      if (remoteChangedVocab) {
        setSyncPullSeq((seq) => seq + 1);
      }
      setSyncConfig((prev) =>
        prev
          ? {
              ...prev,
              gistId: result.gistId,
              lastSyncedAt: result.syncedAt,
            }
          : prev
      );
      lastPullTsRef.current = Date.now();
      setSyncStatus('synced');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '雲端同步發生未知錯誤';
      setSyncError(msg);
      setSyncStatus(
        typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error'
      );
    } finally {
      isSyncingRef.current = false;
    }
  }, []);

  // Auto-pull on initial mount if autoSync is enabled
  useEffect(() => {
    if (syncConfigRef.current?.autoSync) {
      void runCloudSync();
    }
  }, [runCloudSync]);

  // Auto-sync when returning to tab / phone PWA or coming back online
  useEffect(() => {
    const onVisibility = () => {
      if (
        document.visibilityState === 'visible' &&
        syncConfigRef.current?.autoSync &&
        Date.now() - lastPullTsRef.current > 45_000
      ) {
        void runCloudSync();
      }
    };
    const onOnline = () => {
      if (syncConfigRef.current?.autoSync) {
        void runCloudSync();
      }
    };
    const onOffline = () => {
      if (syncConfigRef.current) setSyncStatus('offline');
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [runCloudSync]);

  // Debounced auto-push 4 seconds after local progress changes
  useEffect(() => {
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }
    if (!syncConfig?.autoSync) return;
    const timer = window.setTimeout(() => {
      void runCloudSync();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [state, syncConfig?.autoSync, runCloudSync]);

  const handleConnectSync = async (token: string) => {
    setSyncError('');
    setSyncStatus('syncing');
    const snapshotAtStart = stateRef.current;
    try {
      const res = await connectAndSyncGist(token, snapshotAtStart, syncConfigRef.current?.gistId);
      const mutatedDuringSync = stateRef.current !== snapshotAtStart;
      const mergedFinal = mergeAppStates(stateRef.current, res.mergedState);
      const remoteChangedVocab = hasRemoteVocabUpdates(
        stateRef.current.vocabProgress,
        mergedFinal.vocabProgress
      );
      skipNextPushRef.current = !mutatedDuringSync;
      setState((prev) => mergeAppStates(prev, res.mergedState));
      if (remoteChangedVocab) {
        setSyncPullSeq((seq) => seq + 1);
      }
      setSyncConfig(res.config);
      lastPullTsRef.current = Date.now();
      setSyncStatus('synced');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '無法連線至 GitHub Gist';
      setSyncError(msg);
      setSyncStatus('error');
      throw err;
    }
  };

  const handleToggleAutoSync = (enabled: boolean) => {
    setSyncConfig((prev) => (prev ? { ...prev, autoSync: enabled } : prev));
  };

  const handleDisconnectSync = () => {
    setSyncConfig(null);
    setSyncStatus('idle');
    setSyncError('');
  };

  const openCloudSettings = () => {
    stopSpeaking();
    setReviewInitialSubTab('settings');
    setActiveTab('review');
  };

  const allVocab = useMemo<VocabWord[]>(() => {
    const coreWords = new Set(CORE_VOCAB.map((w) => w.word.trim().toLowerCase()));
    const dedupCustom = state.customVocab.filter(
      (w) => !coreWords.has(w.word.trim().toLowerCase())
    );
    return [...CORE_VOCAB, ...dedupCustom];
  }, [state.customVocab]);

  const dueVocabCount = useMemo(() => {
    const now = new Date();
    const todayAct = getOrCreateDaily(state.dailyActivity, getLocalDateKey());
    let due = 0;
    let unseen = 0;
    for (const w of allVocab) {
      const p = state.vocabProgress[w.id];
      if (!p) unseen += 1;
      else if (isDue(p, now)) due += 1;
    }
    const newLeft = Math.max(0, Math.min(unseen, state.settings.dailyNewVocabLimit - todayAct.vocabNew));
    return due + newLeft;
  }, [allVocab, state.vocabProgress, state.dailyActivity, state.settings.dailyNewVocabLimit]);

  const unresolvedMistakesCount = useMemo(
    () => Object.values(state.mistakes).filter((m) => !m.resolved).length,
    [state.mistakes]
  );

  const handleNavigate = (tab: NavTab) => {
    stopSpeaking();
    setActiveTab(tab);
  };

  const handleUpdateSettings = (patch: Partial<AppState['settings']>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  };

  const handleRateVocab = (wordId: string, rating: FSRSRating, wasNew: boolean) => {
    setState((prev) => {
      const current = prev.vocabProgress[wordId] || createInitialProgress(wordId);
      const preview = reviewCard(current, rating);
      const dateKey = getLocalDateKey();
      const daily = getOrCreateDaily(prev.dailyActivity, dateKey);

      return {
        ...prev,
        vocabProgress: {
          ...prev.vocabProgress,
          [wordId]: preview.next,
        },
        dailyActivity: {
          ...prev.dailyActivity,
          [dateKey]: {
            ...daily,
            vocabReviewed: daily.vocabReviewed + 1,
            vocabNew: daily.vocabNew + (wasNew ? 1 : 0),
          },
        },
      };
    });
  };

  const handleLogExtraVocabReview = (wordId: string, scheduleTomorrow = false) => {
    setState((prev) => {
      const dateKey = getLocalDateKey();
      const daily = getOrCreateDaily(prev.dailyActivity, dateKey);
      const existing = prev.vocabProgress[wordId];
      const nextVocabProgress = { ...prev.vocabProgress };

      if (scheduleTomorrow && existing) {
        const tomorrow = new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString();
        const currentDueMs = new Date(existing.due).getTime();
        const tomorrowMs = new Date(tomorrow).getTime();
        if (currentDueMs > tomorrowMs) {
          nextVocabProgress[wordId] = {
            ...existing,
            due: tomorrow,
            scheduledDays: 1,
          };
        }
      }

      return {
        ...prev,
        vocabProgress: nextVocabProgress,
        dailyActivity: {
          ...prev.dailyActivity,
          [dateKey]: {
            ...daily,
            vocabReviewed: daily.vocabReviewed + 1,
          },
        },
      };
    });
  };

  const handlePinWordToFsrs = (wordId: string) => {
    setState((prev) => {
      const nowIso = new Date().toISOString();
      const existing = prev.vocabProgress[wordId] || createInitialProgress(wordId);
      return {
        ...prev,
        vocabProgress: {
          ...prev.vocabProgress,
          [wordId]: {
            ...existing,
            state: 'learning',
            due: nowIso,
            difficulty: Math.max(existing.difficulty || 6.5, 6.5),
          },
        },
      };
    });
  };

  const handleImportCustomVocab = (words: VocabWord[]) => {
    setState((prev) => ({
      ...prev,
      customVocab: [...prev.customVocab, ...words],
    }));
  };

  const handleRecordAttempt = (payload: {
    questionId: string;
    part: PracticePart;
    selected: number;
    correct: boolean;
    durationSec: number;
  }) => {
    setState((prev) => {
      const dateKey = getLocalDateKey();
      const nowIso = new Date().toISOString();
      const daily = getOrCreateDaily(prev.dailyActivity, dateKey);
      const existingMistake = prev.mistakes[payload.questionId];

      const nextMistakes = { ...prev.mistakes };
      if (!payload.correct) {
        nextMistakes[payload.questionId] = {
          questionId: payload.questionId,
          part: payload.part,
          wrongCount: (existingMistake?.wrongCount || 0) + 1,
          lastWrongAt: nowIso,
          reasons: existingMistake?.reasons || [],
          resolved: false,
          threeStepCompleted: false,
          note: existingMistake?.note,
        };
      }

      return {
        ...prev,
        attempts: [
          ...prev.attempts,
          {
            id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            questionId: payload.questionId,
            part: payload.part,
            selected: payload.selected,
            correct: payload.correct,
            durationSec: payload.durationSec,
            timestamp: nowIso,
            dateKey,
          },
        ],
        mistakes: nextMistakes,
        dailyActivity: {
          ...prev.dailyActivity,
          [dateKey]: {
            ...daily,
            questionsAnswered: daily.questionsAnswered + 1,
            questionsCorrect: daily.questionsCorrect + (payload.correct ? 1 : 0),
          },
        },
      };
    });
  };

  const handleBookmarkMistake = (questionId: string, part: PracticePart) => {
    setState((prev) => {
      if (prev.mistakes[questionId]) return prev;
      return {
        ...prev,
        mistakes: {
          ...prev.mistakes,
          [questionId]: {
            questionId,
            part,
            wrongCount: 1,
            lastWrongAt: new Date().toISOString(),
            reasons: [],
            resolved: false,
            threeStepCompleted: false,
          },
        },
      };
    });
  };

  const handleUpdateMistakeReasons = (
    questionId: string,
    part: PracticePart,
    reasons: MistakeReason[]
  ) => {
    setState((prev) => {
      const existing = prev.mistakes[questionId] || {
        questionId,
        part,
        wrongCount: 1,
        lastWrongAt: new Date().toISOString(),
        reasons: [],
        resolved: false,
        threeStepCompleted: false,
      };
      return {
        ...prev,
        mistakes: {
          ...prev.mistakes,
          [questionId]: {
            ...existing,
            reasons,
          },
        },
      };
    });
  };

  const handleMarkThreeStepComplete = (questionId: string) => {
    setState((prev) => {
      const existing = prev.mistakes[questionId];
      const dateKey = getLocalDateKey();
      const daily = getOrCreateDaily(prev.dailyActivity, dateKey);

      return {
        ...prev,
        mistakes: existing
          ? {
              ...prev.mistakes,
              [questionId]: {
                ...existing,
                threeStepCompleted: true,
              },
            }
          : prev.mistakes,
        dailyActivity: {
          ...prev.dailyActivity,
          [dateKey]: {
            ...daily,
            mistakesReviewed: daily.mistakesReviewed + 1,
          },
        },
      };
    });
  };

  const handleToggleMistakeResolved = (questionId: string) => {
    setState((prev) => {
      const existing = prev.mistakes[questionId];
      if (!existing) return prev;
      const dateKey = getLocalDateKey();
      const daily = getOrCreateDaily(prev.dailyActivity, dateKey);
      const nextResolved = !existing.resolved;
      return {
        ...prev,
        mistakes: {
          ...prev.mistakes,
          [questionId]: {
            ...existing,
            resolved: nextResolved,
          },
        },
        dailyActivity: {
          ...prev.dailyActivity,
          [dateKey]: {
            ...daily,
            mistakesReviewed: daily.mistakesReviewed + (nextResolved ? 1 : 0),
          },
        },
      };
    });
  };

  const handleAddMockLog = (log: Omit<MockScoreLog, 'id'>) => {
    setState((prev) => ({
      ...prev,
      mockLogs: [
        {
          ...log,
          id: `mock-${Date.now()}`,
        },
        ...prev.mockLogs,
      ],
    }));
  };

  const handleDeleteMockLog = (id: string) => {
    setState((prev) => ({
      ...prev,
      mockLogs: prev.mockLogs.filter((m) => m.id !== id),
    }));
  };

  const navItems: Array<{
    id: NavTab;
    label: string;
    shortLabel: string;
    icon: typeof CalendarCheck2;
    badge?: number;
  }> = [
    { id: 'today', label: '今日', shortLabel: '今日', icon: CalendarCheck2 },
    {
      id: 'vocab',
      label: '單字',
      shortLabel: '單字',
      icon: Headphones,
      badge: dueVocabCount > 0 ? dueVocabCount : undefined,
    },
    { id: 'practice', label: '刷題', shortLabel: '刷題', icon: BookOpen },
    {
      id: 'review',
      label: '復盤',
      shortLabel: '復盤',
      icon: BarChart3,
      badge: unresolvedMistakesCount > 0 ? unresolvedMistakesCount : undefined,
    },
  ];

  const vocabLearnedCount = Object.keys(state.vocabProgress).length;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#18181B]">
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col justify-between border-r border-stone-200 bg-white p-5 md:flex">
        <div>
          {/* Brand */}
          <div className="flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-xs">
              <Target className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-stone-900">
                TOEIC Pro
              </div>
              <div className="text-[11px] font-medium text-teal-700">
                多益聽讀練習
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="mt-7 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-3 text-sm font-semibold transition ${
                    active
                      ? 'bg-teal-50 text-teal-800 shadow-2xs ring-1 ring-teal-200/70'
                      : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`h-4.5 w-4.5 ${active ? 'text-teal-700' : 'text-stone-400'}`} />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`font-mono-num rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        item.id === 'review'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-teal-700 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Summary */}
        <div className="space-y-3">
          <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-3.5">
            <div className="flex items-center justify-between text-xs font-bold text-stone-800">
              <span>字庫進度</span>
              <span className="font-mono-num text-teal-700">
                {vocabLearnedCount}/{allVocab.length}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full bg-teal-600 transition-all"
                style={{
                  width: `${Math.min(100, Math.round((vocabLearnedCount / Math.max(1, allVocab.length)) * 100))}%`,
                }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => (syncConfig ? void runCloudSync() : openCloudSettings())}
            className={`flex w-full items-center justify-between gap-2 rounded-2xl border p-3 text-left text-[11px] font-semibold transition ${
              syncConfig
                ? syncStatus === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-teal-200 bg-teal-50/70 text-teal-900 hover:bg-teal-50'
                : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
            }`}
          >
            <span className="flex items-center gap-2">
              {syncStatus === 'syncing' ? (
                <RefreshCw className="h-4 w-4 shrink-0 animate-spin text-teal-700" />
              ) : syncStatus === 'offline' ? (
                <CloudOff className="h-4 w-4 shrink-0 text-stone-500" />
              ) : (
                <Cloud className="h-4 w-4 shrink-0 text-teal-700" />
              )}
              <span>
                {!syncConfig
                  ? '開啟手機・電腦雲端同步'
                  : syncStatus === 'syncing'
                  ? '雲端同步中...'
                  : syncStatus === 'offline'
                  ? '離線暫存（連網自動同步）'
                  : syncStatus === 'error'
                  ? '同步異常（點此重試）'
                  : `雲端已同步（@${syncConfig.username || 'Gist'}）`}
              </span>
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-2.5 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 text-white">
            <Target className="h-4 w-4" />
          </div>
          <span className="text-sm font-extrabold text-stone-900">TOEIC Pro</span>
        </div>
        <button
          type="button"
          onClick={() => (syncConfig ? void runCloudSync() : openCloudSettings())}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            syncConfig
              ? syncStatus === 'error'
                ? 'bg-rose-100 text-rose-700'
                : 'bg-emerald-50 text-emerald-800'
              : 'bg-stone-100 text-stone-600'
          }`}
        >
          {syncStatus === 'syncing' ? (
            <RefreshCw className="h-3 w-3 animate-spin" />
          ) : syncStatus === 'offline' ? (
            <CloudOff className="h-3 w-3" />
          ) : (
            <Cloud className="h-3 w-3" />
          )}
          <span>
            {!syncConfig
              ? '同步'
              : syncStatus === 'syncing'
              ? '同步中'
              : syncStatus === 'offline'
              ? '離線'
              : '已同步'}
          </span>
        </button>
      </header>

      {/* Main Content Canvas */}
      <main className="mx-auto max-w-5xl px-3.5 pb-20 pt-3 sm:px-6 md:ml-60 md:pb-12 md:pt-8">
        {activeTab === 'today' && (
          <TodayView
            state={state}
            allVocab={allVocab}
            onNavigate={handleNavigate}
            onStartPartPractice={(part) => {
              if (part === 'mixed') {
                setPracticePreset({ kind: 'mixed' });
              } else {
                setPracticePreset({ kind: 'part', part });
              }
              handleNavigate('practice');
            }}
          />
        )}

        {activeTab === 'vocab' && (
          <VocabView
            state={state}
            allVocab={allVocab}
            syncPullSeq={syncPullSeq}
            onRateVocab={handleRateVocab}
            onLogExtraVocabReview={handleLogExtraVocabReview}
            onUpdateSettings={handleUpdateSettings}
            onImportCustomVocab={handleImportCustomVocab}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            state={state}
            allVocab={allVocab}
            initialPreset={practicePreset}
            onClearPreset={() => setPracticePreset(null)}
            onRecordAttempt={handleRecordAttempt}
            onUpdateMistakeReasons={handleUpdateMistakeReasons}
            onMarkThreeStepComplete={handleMarkThreeStepComplete}
            onBookmarkMistake={handleBookmarkMistake}
            onPinWordToFsrs={handlePinWordToFsrs}
            onUpdateSettings={handleUpdateSettings}
          />
        )}

        {activeTab === 'review' && (
          <ReviewStatsView
            key={reviewInitialSubTab}
            state={state}
            allVocab={allVocab}
            initialSubTab={reviewInitialSubTab}
            syncConfig={syncConfig}
            syncStatus={syncStatus}
            syncError={syncError}
            onConnectSync={handleConnectSync}
            onSyncNow={runCloudSync}
            onToggleAutoSync={handleToggleAutoSync}
            onDisconnectSync={handleDisconnectSync}
            onStartMistakePractice={() => {
              setPracticePreset({ kind: 'mistakes' });
              handleNavigate('practice');
            }}
            onToggleMistakeResolved={handleToggleMistakeResolved}
            onUpdateMistakeReasons={handleUpdateMistakeReasons}
            onAddMockLog={handleAddMockLog}
            onDeleteMockLog={handleDeleteMockLog}
            onUpdateSettings={handleUpdateSettings}
            onImportFullBackup={(next) => setState(next)}
            onResetProgress={() => setState(createDefaultState())}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation */}
      <nav className="safe-pb fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 px-2 pt-1.5 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-4 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`relative flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-semibold transition ${
                  active ? 'text-teal-700' : 'text-stone-500'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {item.badge !== undefined && (
                    <span
                      className={`font-mono-num absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white ${
                        item.id === 'review' ? 'bg-rose-600' : 'bg-teal-700'
                      }`}
                    >
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                <span className="mt-0.5">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
