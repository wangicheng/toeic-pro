import {
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  Plus,
  RotateCcw,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { PART1_QUESTIONS } from '../data/part1';
import { PART2_QUESTIONS } from '../data/part2';
import { PART5_QUESTIONS } from '../data/part5';
import { SCORE_600_TARGETS } from '../data/week1Plan';
import type { GistSyncConfig, SyncStatus } from '../lib/gistSync';
import { speakSequence, speakText } from '../lib/speech';
import { exportStateJson, getLocalDateKey } from '../lib/storage';
import type {
  AppState,
  MistakeReason,
  MockScoreLog,
  PracticePart,
  PracticeQuestion,
  VocabWord,
} from '../types/toeic';
import { CloudSyncCard } from './CloudSyncCard';
import { MISTAKE_REASON_LABELS } from './PracticeView';
import { RichText } from './RichText';

interface Props {
  state: AppState;
  allVocab: VocabWord[];
  initialSubTab?: 'mistakes' | 'dashboard' | 'settings';
  syncConfig: GistSyncConfig | null;
  syncStatus: SyncStatus;
  syncError: string;
  onConnectSync: (token: string) => Promise<void>;
  onSyncNow: () => Promise<void>;
  onToggleAutoSync: (enabled: boolean) => void;
  onDisconnectSync: () => void;
  onStartMistakePractice: () => void;
  onToggleMistakeResolved: (questionId: string) => void;
  onUpdateMistakeReasons: (questionId: string, part: PracticePart, reasons: MistakeReason[]) => void;
  onAddMockLog: (log: Omit<MockScoreLog, 'id'>) => void;
  onDeleteMockLog: (id: string) => void;
  onUpdateSettings: (patch: Partial<AppState['settings']>) => void;
  onImportFullBackup: (nextState: AppState) => void;
  onResetProgress: () => void;
}

const ALL_QUESTIONS: PracticeQuestion[] = [
  ...PART1_QUESTIONS,
  ...PART2_QUESTIONS,
  ...PART5_QUESTIONS,
];
const QUESTION_MAP = new Map<string, PracticeQuestion>(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

const FREE_MOCK_SOURCES = [
  'WORD UP 27 題快測',
  'Santa AI 弱點診斷',
  'Parroto 200 題免費模考',
  'TOEIC MASTER 模擬考',
  '單手刷 990 模考',
  'ETS 官方範例試題',
];

export function ReviewStatsView({
  state,
  allVocab,
  initialSubTab = 'mistakes',
  syncConfig,
  syncStatus,
  syncError,
  onConnectSync,
  onSyncNow,
  onToggleAutoSync,
  onDisconnectSync,
  onStartMistakePractice,
  onToggleMistakeResolved,
  onUpdateMistakeReasons,
  onAddMockLog,
  onDeleteMockLog,
  onUpdateSettings,
  onImportFullBackup,
  onResetProgress,
}: Props) {
  const [subTab, setSubTab] = useState<'mistakes' | 'dashboard' | 'settings'>(initialSubTab);
  const [partFilter, setPartFilter] = useState<PracticePart | 'all'>('all');
  const [reasonFilter, setReasonFilter] = useState<MistakeReason | 'all'>('all');
  const [showResolved, setShowResolved] = useState(false);

  // External Mock Log form
  const [mockSource, setMockSource] = useState(FREE_MOCK_SOURCES[0]);
  const [mockDate, setMockDate] = useState(getLocalDateKey());
  const [mockL, setMockL] = useState('220');
  const [mockR, setMockR] = useState('180');
  const [mockNote, setMockNote] = useState('');

  // Backup import state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMessage, setBackupMessage] = useState('');

  const mistakesList = useMemo(() => {
    return Object.values(state.mistakes)
      .filter((m) => (showResolved ? m.resolved : !m.resolved))
      .filter((m) => (partFilter === 'all' ? true : m.part === partFilter))
      .filter((m) => (reasonFilter === 'all' ? true : m.reasons.includes(reasonFilter)))
      .sort((a, b) => new Date(b.lastWrongAt).getTime() - new Date(a.lastWrongAt).getTime());
  }, [state.mistakes, showResolved, partFilter, reasonFilter]);

  const unresolvedCount = useMemo(
    () => Object.values(state.mistakes).filter((m) => !m.resolved).length,
    [state.mistakes]
  );

  // Per-part accuracy & speed metrics
  const partStats = useMemo(() => {
    const parts: PracticePart[] = ['part1', 'part2', 'part5'];
    const result: Record<
      PracticePart,
      { total: number; correct: number; rate: number | null; avgSec: number | null }
    > = {
      part1: { total: 0, correct: 0, rate: null, avgSec: null },
      part2: { total: 0, correct: 0, rate: null, avgSec: null },
      part5: { total: 0, correct: 0, rate: null, avgSec: null },
    };

    for (const p of parts) {
      const list = state.attempts.filter((a) => a.part === p);
      if (list.length > 0) {
        const correct = list.filter((a) => a.correct).length;
        const avgSec = Math.round(list.reduce((s, a) => s + a.durationSec, 0) / list.length);
        result[p] = {
          total: list.length,
          correct,
          rate: Math.round((correct / list.length) * 100),
          avgSec,
        };
      }
    }
    return result;
  }, [state.attempts]);

  // Mistake reason distribution
  const reasonCounts = useMemo(() => {
    const map: Record<MistakeReason, number> = {
      vocab: 0,
      linking: 0,
      homophone: 0,
      grammar: 0,
      slow: 0,
    };
    Object.values(state.mistakes).forEach((m) => {
      m.reasons.forEach((r) => {
        map[r] += 1;
      });
    });
    return map;
  }, [state.mistakes]);

  const topReason = useMemo(() => {
    const entries = Object.entries(reasonCounts) as Array<[MistakeReason, number]>;
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][1] > 0 ? entries[0][0] : null;
  }, [reasonCounts]);

  // Dynamic Week 1 Calibration Diagnosis
  const week1Advice = useMemo(() => {
    const tips: string[] = [];
    const learnedVocab = Object.keys(state.vocabProgress).length;

    if (state.attempts.length < 10) {
      tips.push('目前作答題數尚少（未滿 10 題），先跑完第 1 週前 3 天的輕量微刷題，這裡就會自動產出精準診斷！');
    } else {
      if (partStats.part2.rate !== null && partStats.part2.rate < 72) {
        tips.push(
          `Part 2 目前答對率 ${partStats.part2.rate}%（600 分目標 76%）：建議第 2 週先把語速降到 0.9x，專門練習「抓開頭 Wh- 疑問詞＋刪掉 Yes/No 與同音干擾」。`
        );
      }
      if (partStats.part5.rate !== null && partStats.part5.rate < 68) {
        tips.push(
          `Part 5 目前答對率 ${partStats.part5.rate}%（600 分目標 70%）：第 2 週優先複習錯題本裡的「詞性判斷」與「介系詞 vs 連接詞」速解口訣。`
        );
      }
      if (partStats.part5.avgSec !== null && partStats.part5.avgSec > 26) {
        tips.push(
          `Part 5 平均每題花 ${partStats.part5.avgSec} 秒（目標壓在 24 秒內以滿足 12 分鐘 30 題）：看到 4 個同字根選項時，只看空格前後兩字即可，不必讀完整句。`
        );
      }
      if (partStats.part1.rate !== null && partStats.part1.rate >= 80) {
        tips.push(
          `Part 1 答對率已達 ${partStats.part1.rate}%，手感很穩！第 2 週可以把更多零碎時間配給 Part 2 與高頻單字。`
        );
      }
    }

    if (topReason) {
      const reasonAdvice: Record<MistakeReason, string> = {
        vocab: '你的頭號錯因是「單字不會」→ 維持每日 15–20 個 FSRS 聽音單字，並優先清完到期舊字。',
        linking: '你的頭號錯因是「連音聽漏」→ 務必對聽力錯題做滿「三步檢討法」，並在 0.9x 與 1.0x 間交替聽。',
        homophone: '你的頭號錯因是「同音陷阱」→ 聽到選項重複題目發音或單字（如 copy/coffee）時立刻啟動警覺！',
        grammar: '你的頭號錯因是「文法誤判」→ 把 Part 5 錯題的速解口訣每週重刷一次即可快速止血。',
        slow: '你的頭號錯因是「看太慢」→ Part 5 先抓空格結構再看語意，不逐字翻譯。',
      };
      tips.push(reasonAdvice[topReason]);
    }

    if (learnedVocab >= 40) {
      tips.push(`已累積接觸 ${learnedVocab} / ${allVocab.length} 個多益 600 核心字，第 2 週可以維持每日 ${state.settings.dailyNewVocabLimit} 新字的穩定節奏。`);
    }

    return tips;
  }, [state.attempts.length, state.vocabProgress, state.settings.dailyNewVocabLimit, partStats, topReason, allVocab.length]);

  const handleExportBackup = () => {
    const json = exportStateJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `toeic-pro-backup-${getLocalDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('已下載 JSON 備份檔！');
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (!parsed || typeof parsed !== 'object' || !parsed.settings) {
          setBackupMessage('檔案格式不符，請選擇 TOEIC Pro 匯出的 JSON 備份。');
          return;
        }
        onImportFullBackup(parsed);
        setBackupMessage('備份還原成功！所有單字進度、錯題與模考紀錄已同步。');
      } catch {
        setBackupMessage('JSON 解析失敗，請確認檔案未損毀。');
      }
    };
    reader.readAsText(file);
  };

  const handleAddMock = (e: React.FormEvent) => {
    e.preventDefault();
    const l = Math.max(5, Math.min(495, Number(mockL) || 0));
    const r = Math.max(5, Math.min(495, Number(mockR) || 0));
    onAddMockLog({
      date: mockDate,
      source: mockSource,
      listening: l,
      reading: r,
      total: l + r,
      note: mockNote.trim() || undefined,
    });
    setMockNote('');
  };

  const getQuestionPreview = (q: PracticeQuestion) => {
    if (q.part === 'part1') return `[Part 1] ${q.sceneCaption}`;
    if (q.part === 'part2') return `[Part 2] ${q.question}`;
    return `[Part 5] ${q.sentence}`;
  };

  return (
    <div className="space-y-5">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-stone-900 sm:text-2xl">
            錯題歸因本 & 600 分儀表板
          </h1>
          <p className="mt-0.5 text-xs text-stone-500">
            回家用電腦做深度復盤、追蹤 600 分達標率，或記錄外部免費模考成績。
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setSubTab('mistakes')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
              subTab === 'mistakes'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            錯題本 ({unresolvedCount})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('dashboard')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
              subTab === 'dashboard'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            600 分儀表板
          </button>
          <button
            type="button"
            onClick={() => setSubTab('settings')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
              subTab === 'settings'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            模考與備份
          </button>
        </div>
      </div>

      {/* ===== TAB 1: MISTAKE NOTEBOOK ===== */}
      {subTab === 'mistakes' && (
        <div className="space-y-4">
          {/* Action & Filters */}
          <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'part1', 'part2', 'part5'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPartFilter(p)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    partFilter === p
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {p === 'all' ? '全部題型' : p.toUpperCase()}
                </button>
              ))}
              <span className="mx-1 text-stone-300">|</span>
              <button
                type="button"
                onClick={() => setShowResolved(false)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  !showResolved ? 'bg-rose-600 text-white' : 'bg-stone-100 text-stone-600'
                }`}
              >
                待消滅 ({unresolvedCount})
              </button>
              <button
                type="button"
                onClick={() => setShowResolved(true)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  showResolved ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-600'
                }`}
              >
                已消滅
              </button>
            </div>

            <button
              type="button"
              disabled={unresolvedCount === 0}
              onClick={onStartMistakePractice}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              一鍵重刷所有待消滅錯題
            </button>
          </div>

          {/* Reason Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-stone-500">依錯因篩選：</span>
            <button
              type="button"
              onClick={() => setReasonFilter('all')}
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                reasonFilter === 'all'
                  ? 'bg-teal-700 text-white'
                  : 'border border-stone-200 bg-white text-stone-600'
              }`}
            >
              全部
            </button>
            {(Object.keys(MISTAKE_REASON_LABELS) as MistakeReason[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReasonFilter(r)}
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  reasonFilter === r
                    ? 'bg-teal-700 text-white'
                    : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                }`}
              >
                {MISTAKE_REASON_LABELS[r]} ({reasonCounts[r]})
              </button>
            ))}
          </div>

          {/* Mistake Cards */}
          {mistakesList.length === 0 ? (
            <div className="rounded-3xl border border-stone-200 bg-white p-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
              <h3 className="mt-3 text-base font-bold text-stone-900">
                {showResolved ? '目前還沒有標記為已消滅的錯題' : '這個篩選條件下沒有待消滅錯題！'}
              </h3>
              <p className="mt-1 text-xs text-stone-500">
                在「分項刷題」答錯或手動收藏的題目會自動出現在這裡，讓你集中火力補弱點。
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {mistakesList.map((m) => {
                const q = QUESTION_MAP.get(m.questionId);
                if (!q) return null;
                const answerText =
                  q.part === 'part1'
                    ? q.statements[q.answer]
                    : q.choices[q.answer];

                return (
                  <div
                    key={m.questionId}
                    className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-stone-900 px-2 py-0.5 text-[11px] font-bold text-white uppercase">
                            {m.part}
                          </span>
                          <span className="font-mono-num text-[11px] text-rose-600">
                            累計錯 {m.wrongCount} 次
                          </span>
                          {m.threeStepCompleted && (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              ✓ 已完成聽力三步
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-stone-900">
                          {getQuestionPreview(q)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {q.part !== 'part5' && (
                          <button
                            type="button"
                            onClick={() => {
                              if (q.part === 'part2') {
                                speakSequence(
                                  [
                                    { id: 'q', text: q.question, pauseAfterMs: 750 },
                                    { id: 'a', text: q.choices[q.answer], pauseAfterMs: 200 },
                                  ],
                                  {
                                    accent: state.settings.accent,
                                    rate: state.settings.speechRate,
                                  }
                                );
                              } else {
                                speakText(q.statements[q.answer], {
                                  accent: state.settings.accent,
                                  rate: state.settings.speechRate,
                                });
                              }
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-teal-700 hover:bg-teal-50"
                            title="重聽正確句"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleMistakeResolved(m.questionId)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            m.resolved
                              ? 'border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
                              : 'bg-emerald-600 text-white hover:bg-emerald-700'
                          }`}
                        >
                          {m.resolved ? '移回待消滅' : '標記已消滅 ✓'}
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl bg-stone-50 p-3 text-xs leading-relaxed text-stone-700">
                      <div>
                        <strong className="text-teal-800">正解：</strong>
                        {answerText}
                      </div>
                      <div className="mt-1">
                        <strong>重點：</strong>
                        <RichText text={q.part === 'part5' ? q.fastTip : q.trapTip} />
                      </div>
                    </div>

                    {/* Inline editable mistake reasons */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {(Object.keys(MISTAKE_REASON_LABELS) as MistakeReason[]).map((reason) => {
                        const active = m.reasons.includes(reason);
                        return (
                          <button
                            key={reason}
                            type="button"
                            onClick={() => {
                              const next = active
                                ? m.reasons.filter((x) => x !== reason)
                                : [...m.reasons, reason];
                              onUpdateMistakeReasons(m.questionId, m.part, next);
                            }}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                              active
                                ? 'bg-rose-100 text-rose-800 ring-1 ring-rose-300'
                                : 'bg-stone-50 text-stone-400 hover:bg-stone-100 hover:text-stone-700'
                            }`}
                          >
                            {MISTAKE_REASON_LABELS[reason]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===== TAB 2: 600-SCORE DASHBOARD & WEEK 1 CALIBRATION ===== */}
      {subTab === 'dashboard' && (
        <div className="space-y-5">
          {/* Week 1 Automatic Calibration Card */}
          <div className="rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50/80 to-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-teal-900">
              <Sparkles className="h-4 w-4 text-teal-700" />
              <span>第 1 週手感診斷與第 2 週微調建議（依你的實測數據即時生成）</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-stone-700">
              {week1Advice.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* 600 Score Allocation Table */}
            <div className="rounded-3xl border border-stone-200 bg-white p-5 lg:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    多益 600 分精準配分進度（L 340 + R 260）
                  </h2>
                  <p className="mt-0.5 text-xs text-stone-500">
                    全卷 200 題只需穩定答對 125–130 題。先衝破 v1 三大高投報大題！
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3.5">
                {SCORE_600_TARGETS.map((row) => {
                  const live =
                    row.key === 'part1' || row.key === 'part2' || row.key === 'part5'
                      ? partStats[row.key]
                      : null;
                  const currentRate = live?.rate ?? null;
                  const met = currentRate !== null && currentRate >= row.targetRate;

                  return (
                    <div
                      key={row.key}
                      className={`rounded-2xl border p-3.5 ${
                        row.inV1
                          ? 'border-stone-200 bg-[#FAF9F6]'
                          : 'border-dashed border-stone-200 bg-white opacity-75'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                              row.section === 'L'
                                ? 'bg-teal-100 text-teal-800'
                                : 'bg-indigo-100 text-indigo-800'
                            }`}
                          >
                            {row.section === 'L' ? '聽力' : '閱讀'}
                          </span>
                          <span className="text-sm font-bold text-stone-900">{row.label}</span>
                          <span className="text-xs text-amber-600">
                            {'★'.repeat(row.priority)}
                            {'☆'.repeat(3 - row.priority)}
                          </span>
                        </div>
                        <div className="font-mono-num text-xs text-stone-600">
                          目標 {row.targetMin}–{row.targetMax} / {row.totalQuestions} 題（{row.targetRate}%）
                        </div>
                      </div>

                      {row.inV1 ? (
                        <div className="mt-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-stone-500">
                              目前實測：
                              {currentRate !== null ? (
                                <strong
                                  className={`font-mono-num ml-1 ${
                                    met ? 'text-emerald-700' : 'text-amber-700'
                                  }`}
                                >
                                  {currentRate}%（{live?.correct}/{live?.total} 題，均速 {live?.avgSec}s）
                                </strong>
                              ) : (
                                <span className="ml-1 text-stone-400">尚未作答</span>
                              )}
                            </span>
                            {currentRate !== null && (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                  met
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {met ? '達 600 標準 ✓' : `距目標差 ${row.targetRate - currentRate}%`}
                              </span>
                            )}
                          </div>
                          <div className="relative mt-2 h-2.5 w-full overflow-hidden rounded-full bg-stone-200">
                            {/* Target marker */}
                            <div
                              className="absolute top-0 bottom-0 z-10 w-0.5 bg-stone-900/60"
                              style={{ left: `${row.targetRate}%` }}
                              title={`目標 ${row.targetRate}%`}
                            />
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                met ? 'bg-emerald-500' : 'bg-teal-600'
                              }`}
                              style={{ width: `${currentRate ?? 0}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <p className="mt-1.5 text-xs text-stone-500">{row.tip}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mistake Reason Breakdown + Vocab Mastery */}
            <div className="space-y-4">
              <div className="rounded-3xl border border-stone-200 bg-white p-5">
                <h3 className="text-sm font-bold text-stone-900">錯因分布統計</h3>
                <p className="mt-0.5 text-xs text-stone-500">找出扣分元兇，精準止血</p>
                <div className="mt-4 space-y-3">
                  {(Object.keys(MISTAKE_REASON_LABELS) as MistakeReason[]).map((reason) => {
                    const count = reasonCounts[reason];
                    const max = Math.max(1, ...Object.values(reasonCounts));
                    const pct = Math.round((count / max) * 100);
                    return (
                      <div key={reason}>
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-stone-700">
                            {MISTAKE_REASON_LABELS[reason]}
                          </span>
                          <span className="font-mono-num font-bold text-stone-900">{count}</span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-100">
                          <div
                            className="h-full rounded-full bg-rose-500 transition-all"
                            style={{ width: `${count > 0 ? Math.max(8, pct) : 0}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-stone-200 bg-white p-5">
                <h3 className="text-sm font-bold text-stone-900">免費外部資源互補清單</h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-500">
                  平日用本工具做 FSRS 單字＋Part 1/2/5；第 2–3 個月可搭配這些 0 元平台做整回模考並把成績登錄進來：
                </p>
                <ul className="mt-3 space-y-2 text-xs text-stone-700">
                  <li className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2">
                    <span><strong>WORD UP</strong>（27 題快測 / 6,000+ 題庫）</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                  </li>
                  <li className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2">
                    <span><strong>Parroto / TOEIC MASTER</strong>（200 題網頁模考）</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                  </li>
                  <li className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2">
                    <span><strong>Santa</strong>（初期免費 AI 落點診斷）</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-stone-400" />
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== TAB 3: EXTERNAL MOCK LOGS & SETTINGS/BACKUP ===== */}
      {subTab === 'settings' && (
        <div className="space-y-5">
          <CloudSyncCard
            syncConfig={syncConfig}
            syncStatus={syncStatus}
            syncError={syncError}
            onConnect={onConnectSync}
            onSyncNow={onSyncNow}
            onToggleAutoSync={onToggleAutoSync}
            onDisconnect={onDisconnectSync}
          />

          <div className="grid gap-5 lg:grid-cols-2">
          {/* External Mock Score Logger */}
          <div className="rounded-3xl border border-stone-200 bg-white p-5">
            <h2 className="text-base font-bold text-stone-900">外部免費模考成績紀錄</h2>
            <p className="mt-0.5 text-xs text-stone-500">
              在 WORD UP / Parroto / Santa 做完診斷或整回模考後記在這裡，追蹤邁向 600 分曲線。
            </p>

            <form onSubmit={handleAddMock} className="mt-4 space-y-3 rounded-2xl bg-stone-50 p-4">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-semibold text-stone-600">測驗來源</label>
                  <select
                    value={mockSource}
                    onChange={(e) => setMockSource(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-800"
                  >
                    {FREE_MOCK_SOURCES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-stone-600">測驗日期</label>
                  <input
                    type="date"
                    value={mockDate}
                    onChange={(e) => setMockDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-stone-600">聽力分數 (5–495)</label>
                  <input
                    type="number"
                    min={5}
                    max={495}
                    step={5}
                    value={mockL}
                    onChange={(e) => setMockL(e.target.value)}
                    className="font-mono-num mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-stone-600">閱讀分數 (5–495)</label>
                  <input
                    type="number"
                    min={5}
                    max={495}
                    step={5}
                    value={mockR}
                    onChange={(e) => setMockR(e.target.value)}
                    className="font-mono-num mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-stone-600">備註（選填，如 Part 7 沒寫完幾題）</label>
                <input
                  type="text"
                  value={mockNote}
                  onChange={(e) => setMockNote(e.target.value)}
                  placeholder="例：Part 5 花了 16 分鐘，Part 7 最後 15 題用猜的"
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-800"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-800"
              >
                <Plus className="h-4 w-4" />
                新增模考成績
              </button>
            </form>

            {/* Recorded mock logs */}
            <div className="mt-4 space-y-2">
              {state.mockLogs.length === 0 ? (
                <p className="py-4 text-center text-xs text-stone-400">
                  尚無模考紀錄。建議第 1 週末或第 4 週末補登一次基準線分數！
                </p>
              ) : (
                state.mockLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200 p-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-stone-900">{log.source}</span>
                        <span className="font-mono-num text-[11px] text-stone-400">{log.date}</span>
                      </div>
                      <div className="font-mono-num mt-1 text-xs text-stone-600">
                        總分 <strong className={log.total >= 600 ? 'text-emerald-700' : 'text-teal-700'}>{log.total}</strong>（L {log.listening} + R {log.reading}）
                      </div>
                      {log.note && <div className="mt-0.5 text-[11px] text-stone-500">{log.note}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteMockLog(log.id)}
                      className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                      title="刪除紀錄"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Learning Preferences & Local JSON Backup */}
          <div className="space-y-5">
            <div className="rounded-3xl border border-stone-200 bg-white p-5">
              <h2 className="text-base font-bold text-stone-900">學習偏好設定</h2>
              <div className="mt-4 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-700">每日新單字上限</span>
                    <span className="font-mono-num font-bold text-teal-700">
                      {state.settings.dailyNewVocabLimit} 字 / 天
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={30}
                    step={2}
                    value={state.settings.dailyNewVocabLimit}
                    onChange={(e) =>
                      onUpdateSettings({ dailyNewVocabLimit: Number(e.target.value) })
                    }
                    className="mt-2 w-full accent-teal-700"
                  />
                  <div className="flex justify-between text-[11px] text-stone-400">
                    <span>10 字（超輕鬆）</span>
                    <span>18 字（推薦）</span>
                    <span>30 字（衝刺）</span>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-stone-50 p-3.5">
                  <div>
                    <div className="text-xs font-bold text-stone-800">切題時自動播放發音</div>
                    <div className="text-[11px] text-stone-500">單字卡與 Part 1/2 題目載入時自動唸出</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.settings.autoPlayAudio}
                    onChange={(e) => onUpdateSettings({ autoPlayAudio: e.target.checked })}
                    className="h-4 w-4 accent-teal-700"
                  />
                </label>

                <div className="flex items-center justify-between rounded-2xl bg-stone-50 p-3.5">
                  <div>
                    <div className="text-xs font-bold text-stone-800">第 1 週試跑起始日</div>
                    <div className="text-[11px] text-stone-500">用來自動對齊首頁的 Day 1–7 課表</div>
                  </div>
                  <input
                    type="date"
                    value={state.settings.trialStartDate}
                    onChange={(e) => onUpdateSettings({ trialStartDate: e.target.value })}
                    className="rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-800"
                  />
                </div>
              </div>
            </div>

            {/* JSON Backup & Sync between Phone & Desktop */}
            <div className="rounded-3xl border border-stone-200 bg-white p-5">
              <h2 className="text-base font-bold text-stone-900">本機資料備份與跨裝置移轉</h2>
              <p className="mt-1 text-xs leading-relaxed text-stone-500">
                本機開發版將所有 FSRS 單字記憶曲線、刷題紀錄與錯題本保存在瀏覽器內；你可以隨時一鍵匯出 JSON，傳到手機或電腦再匯入無縫接軌。
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-stone-800"
                >
                  <Download className="h-4 w-4" />
                  匯出 JSON 備份
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  <Upload className="h-4 w-4" />
                  匯入 JSON 還原
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImportFile(f);
                    e.target.value = '';
                  }}
                />
              </div>

              {backupMessage && (
                <div className="mt-3 rounded-xl bg-teal-50 px-3 py-2 text-xs font-medium text-teal-900">
                  {backupMessage}
                </div>
              )}

              <div className="mt-5 border-t border-stone-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('確定要清空所有學習進度與錯題本，重新開始第 1 週試跑嗎？')) {
                      onResetProgress();
                      setBackupMessage('已重設所有進度，歡迎重新開始！');
                    }
                  }}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  重設全部學習紀錄
                </button>
              </div>
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
