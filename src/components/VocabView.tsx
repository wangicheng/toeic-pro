import {
  AlertTriangle,
  BookMarked,
  CalendarClock,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Headphones,
  Layers,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  Upload,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VOCAB_CATEGORY_META, VOCAB_LEVEL_META } from '../data/vocab';
import { createInitialProgress, isDue, previewAllRatings } from '../lib/fsrs';
import {
  getPreferHumanWordAudio,
  getSpeechDiagnostics,
  setPreferHumanWordAudio,
  speakText,
  stopSpeaking,
} from '../lib/speech';
import { getLocalDateKey, getOrCreateDaily, parseCustomVocabInput } from '../lib/storage';
import type {
  AccentOption,
  AppState,
  FSRSRating,
  SpeechRate,
  VocabCategory,
  VocabLevel,
  VocabWord,
} from '../types/toeic';
import { AudioControlsBar } from './AudioControlsBar';
import { VocabExtraPractice, type ExtraPracticeMode } from './VocabExtraPractice';

interface Props {
  state: AppState;
  allVocab: VocabWord[];
  onRateVocab: (wordId: string, rating: FSRSRating, wasNew: boolean) => void;
  onLogExtraVocabReview: (wordId: string, scheduleTomorrow?: boolean) => void;
  onUpdateSettings: (patch: Partial<AppState['settings']>) => void;
  onImportCustomVocab: (words: VocabWord[]) => void;
}

const RATING_CONFIG: Array<{
  rating: FSRSRating;
  label: string;
  keyHint: string;
  className: string;
}> = [
  {
    rating: 1,
    label: '再一次',
    keyHint: '1',
    className: 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100',
  },
  {
    rating: 2,
    label: '困難',
    keyHint: '2',
    className: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100',
  },
  {
    rating: 3,
    label: '良好',
    keyHint: '3',
    className: 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100',
  },
  {
    rating: 4,
    label: '簡單',
    keyHint: '4',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
  },
];

export function VocabView({
  state,
  allVocab,
  onRateVocab,
  onLogExtraVocabReview,
  onUpdateSettings,
  onImportCustomVocab,
}: Props) {
  const [subMode, setSubMode] = useState<'study' | 'extra' | 'browse'>('study');
  const [extraMode, setExtraMode] = useState<ExtraPracticeMode>('hardest');
  const [selectedCategory, setSelectedCategory] = useState<VocabCategory | 'all'>('all');
  const [selectedLevel, setSelectedLevel] = useState<VocabLevel | 'all'>('all');
  const [browseLimit, setBrowseLimit] = useState(60);
  const [flipped, setFlipped] = useState(false);
  const [peekWord, setPeekWord] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [preferMp3, setPreferMp3] = useState(() => getPreferHumanWordAudio());
  const [showAudioHelp, setShowAudioHelp] = useState(false);
  const [extraBatchCount, setExtraBatchCount] = useState(0);
  const [sessionHits, setSessionHits] = useState<Record<string, number>>({});
  const [recentWordIds, setRecentWordIds] = useState<string[]>([]);
  const lastGestureSpokenIdRef = useRef<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');

  const todayKey = getLocalDateKey();
  const todayAct = getOrCreateDaily(state.dailyActivity, todayKey);
  const { accent, speechRate, listeningFirstVocab, autoPlayAudio, dailyNewVocabLimit } =
    state.settings;

  // Build today's FSRS study queue with anti-repetition spacing & session repeat cap (max 3 hits/word/session)
  const MAX_SESSION_HITS_PER_WORD = 3;

  const studyQueue = useMemo(() => {
    const now = new Date();
    const filtered = allVocab.filter((w) => {
      if (selectedCategory !== 'all' && w.category !== selectedCategory) return false;
      const lvl = w.level ?? 'basic';
      if (selectedLevel !== 'all' && lvl !== selectedLevel) return false;
      return true;
    });

    const learningDue: VocabWord[] = [];
    const reviewDue: VocabWord[] = [];
    const unseen: VocabWord[] = [];

    for (const w of filtered) {
      const p = state.vocabProgress[w.id];
      const hitsThisSession = sessionHits[w.id] || 0;
      if (!p) {
        unseen.push(w);
      } else if (isDue(p, now)) {
        // Prevent any single stubborn card from repeating >3 times in one continuous session
        if (hitsThisSession >= MAX_SESSION_HITS_PER_WORD) continue;
        if (p.state === 'learning' || p.state === 'relearning') {
          learningDue.push(w);
        } else {
          reviewDue.push(w);
        }
      }
    }

    // Sort learningDue by earliest due time first so newly-missed cards wait their turn
    learningDue.sort((a, b) => {
      const ta = new Date(state.vocabProgress[a.id]?.due || 0).getTime();
      const tb = new Date(state.vocabProgress[b.id]?.due || 0).getTime();
      return ta - tb;
    });

    // Sort reviewDue by earliest due time first (most overdue first)
    reviewDue.sort((a, b) => {
      const ta = new Date(state.vocabProgress[a.id]?.due || 0).getTime();
      const tb = new Date(state.vocabProgress[b.id]?.due || 0).getTime();
      return ta - tb;
    });

    const allowedNew = Math.max(0, dailyNewVocabLimit + extraBatchCount - todayAct.vocabNew);
    const combined = [...learningDue, ...reviewDue, ...unseen.slice(0, allowedNew)];

    // Enforce cooldown spacing: push words seen in the last 6 cards behind non-recent cards
    if (combined.length > 1 && recentWordIds.length > 0) {
      const recentSet = new Set(recentWordIds);
      const nonRecent = combined.filter((w) => !recentSet.has(w.id));
      const recent = combined.filter((w) => recentSet.has(w.id));
      return [...nonRecent, ...recent];
    }

    return combined;
  }, [
    allVocab,
    selectedCategory,
    selectedLevel,
    state.vocabProgress,
    dailyNewVocabLimit,
    extraBatchCount,
    todayAct.vocabNew,
    sessionHits,
    recentWordIds,
  ]);

  const currentCard = studyQueue[0] || null;
  const currentProgress = useMemo(() => {
    if (!currentCard) return null;
    return state.vocabProgress[currentCard.id] || createInitialProgress(currentCard.id);
  }, [currentCard, state.vocabProgress]);

  const previews = useMemo(() => {
    if (!currentProgress) return null;
    return previewAllRatings(currentProgress);
  }, [currentProgress]);

  const playWordAudio = useCallback(
    (text: string) => {
      speakText(text, {
        accent,
        rate: speechRate,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    },
    [accent, speechRate]
  );

  // Auto-play audio when card changes in study mode (skip if already spoken synchronously inside tap gesture)
  useEffect(() => {
    setFlipped(false);
    setPeekWord(false);
    if (subMode === 'study' && currentCard && autoPlayAudio) {
      if (lastGestureSpokenIdRef.current === currentCard.id) {
        lastGestureSpokenIdRef.current = null;
        return;
      }
      const timer = window.setTimeout(() => {
        playWordAudio(currentCard.word);
      }, 180);
      return () => {
        window.clearTimeout(timer);
        stopSpeaking();
      };
    }
    return () => stopSpeaking();
  }, [currentCard?.id, subMode, autoPlayAudio, playWordAudio]);

  const handleRate = useCallback(
    (rating: FSRSRating) => {
      if (!currentCard) return;
      const nextCandidate = studyQueue[1] || null;
      const wasNew = !state.vocabProgress[currentCard.id];
      setSessionHits((prev) => ({
        ...prev,
        [currentCard.id]: (prev[currentCard.id] || 0) + 1,
      }));
      setRecentWordIds((prev) =>
        [currentCard.id, ...prev.filter((id) => id !== currentCard.id)].slice(0, 6)
      );
      onRateVocab(currentCard.id, rating, wasNew);
      setFlipped(false);
      setPeekWord(false);

      // Speak next card synchronously inside the click/tap gesture so iOS Safari allows auto-play!
      if (autoPlayAudio && nextCandidate) {
        lastGestureSpokenIdRef.current = nextCandidate.id;
        playWordAudio(nextCandidate.word);
      } else {
        stopSpeaking();
      }
    },
    [currentCard, studyQueue, onRateVocab, state.vocabProgress, autoPlayAudio, playWordAudio]
  );

  // Desktop keyboard shortcuts: Space to flip, R to replay, 1-4 to rate
  useEffect(() => {
    if (subMode !== 'study' || !currentCard || showImportModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((prev) => !prev);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        playWordAudio(currentCard.word);
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleRate(Number(e.key) as FSRSRating);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [subMode, currentCard, flipped, handleRate, playWordAudio, showImportModal]);

  const browseList = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return allVocab.filter((w) => {
      if (selectedCategory !== 'all' && w.category !== selectedCategory) return false;
      const lvl = w.level ?? 'basic';
      if (selectedLevel !== 'all' && lvl !== selectedLevel) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        w.collocation.toLowerCase().includes(q)
      );
    });
  }, [allVocab, selectedCategory, selectedLevel, searchText]);

  const levelCounts = useMemo(() => {
    const counts: Record<VocabLevel, number> = { basic: 0, target600: 0, advanced: 0 };
    for (const w of allVocab) {
      counts[w.level ?? 'basic'] += 1;
    }
    return counts;
  }, [allVocab]);

  const learnedTotal = Object.keys(state.vocabProgress).length;
  const masteredTotal = Object.values(state.vocabProgress).filter(
    (p) => p.state === 'review' && p.scheduledDays >= 7
  ).length;

  const learnedVocab = useMemo(() => {
    return allVocab.filter((w) => {
      if (!state.vocabProgress[w.id]) return false;
      if (selectedCategory !== 'all' && w.category !== selectedCategory) return false;
      const lvl = w.level ?? 'basic';
      if (selectedLevel !== 'all' && lvl !== selectedLevel) return false;
      return true;
    });
  }, [allVocab, state.vocabProgress, selectedCategory, selectedLevel]);

  const allLearnedVocab = useMemo(
    () => allVocab.filter((w) => Boolean(state.vocabProgress[w.id])),
    [allVocab, state.vocabProgress]
  );

  // Upcoming 3-day FSRS due forecast (guardrail against review tsunami)
  const dueForecast = useMemo(() => {
    const today = new Date();
    const dayKey = (offset: number) => {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
      return getLocalDateKey(d);
    };
    const k1 = dayKey(1);
    const k2 = dayKey(2);
    const k3 = dayKey(3);
    let d1 = 0;
    let d2 = 0;
    let d3 = 0;
    for (const p of Object.values(state.vocabProgress)) {
      const dueLocalKey = getLocalDateKey(new Date(p.due));
      if (dueLocalKey === k1) d1 += 1;
      else if (dueLocalKey === k2) d2 += 1;
      else if (dueLocalKey === k3) d3 += 1;
    }
    return { tomorrow: d1, day2: d2, day3: d3, heavyTomorrow: d1 >= 45 };
  }, [state.vocabProgress]);

  const openExtraMode = (mode: ExtraPracticeMode) => {
    stopSpeaking();
    setExtraMode(mode);
    setSubMode('extra');
  };

  const handleImportSubmit = () => {
    setImportError('');
    try {
      const parsed = parseCustomVocabInput(importDraft);
      if (parsed.length === 0) {
        setImportError('沒有解析到有效單字，請確認格式為「英文,中文」或 JSON 陣列。');
        return;
      }
      onImportCustomVocab(parsed);
      setImportSuccess(`成功匯入 ${parsed.length} 個自訂單字！`);
      setImportDraft('');
      window.setTimeout(() => {
        setShowImportModal(false);
        setImportSuccess('');
      }, 900);
    } catch {
      setImportError('JSON 格式解析失敗，請檢查語法或改用每行「英文,中文」格式。');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Submode Switch */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-stone-900 sm:text-2xl">
            聽音單字卡（FSRS 記憶排程）
          </h1>
          <p className="mt-0.5 text-xs text-stone-500">
            總字庫 {allVocab.length} 字｜已接觸 {learnedTotal} 字｜穩定記憶 {masteredTotal} 字
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSubMode('study')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                subMode === 'study'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Headphones className="h-3.5 w-3.5" />
              今日排程 ({studyQueue.length})
            </button>
            <button
              type="button"
              disabled={allLearnedVocab.length === 0}
              onClick={() => openExtraMode(extraMode)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition disabled:opacity-40 ${
                subMode === 'extra'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              自由加練 ({allLearnedVocab.length})
            </button>
            <button
              type="button"
              onClick={() => setSubMode('browse')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                subMode === 'browse'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              字庫總覽
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
          >
            <Plus className="h-3.5 w-3.5 text-teal-700" />
            匯入自訂字
          </button>
        </div>
      </div>

      {/* Mode & Audio Controls Strip */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-stone-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <AudioControlsBar
          accent={accent}
          rate={speechRate}
          onChangeAccent={(a: AccentOption) => onUpdateSettings({ accent: a })}
          onChangeRate={(r: SpeechRate) => onUpdateSettings({ speechRate: r })}
          compact
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !preferMp3;
              setPreferMp3(next);
              setPreferHumanWordAudio(next);
              if (currentCard) playWordAudio(currentCard.word);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              preferMp3
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
            }`}
            title="手機系統語音無聲時建議開啟，單字會改播真人字典 MP3"
          >
            <Volume2 className="h-3.5 w-3.5" />
            {preferMp3 ? '真人 MP3 發音（開）' : '真人 MP3 備援'}
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ listeningFirstVocab: !listeningFirstVocab })
            }
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              listeningFirstVocab
                ? 'border-teal-200 bg-teal-50 text-teal-800'
                : 'border-stone-200 bg-stone-50 text-stone-700'
            }`}
          >
            {listeningFirstVocab ? (
              <>
                <Headphones className="h-3.5 w-3.5" />
                先聽音、後看字（開啟）
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                看字＋發音模式
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowAudioHelp((v) => !v)}
            className="rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-500 hover:bg-stone-50 hover:text-stone-800"
          >
            手機沒聲音？
          </button>
        </div>
      </div>

      {/* Mobile Audio Diagnostic & One-Tap Fix Drawer */}
      {showAudioHelp && (() => {
        const diag = getSpeechDiagnostics(accent);
        return (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="text-sm">手機發音診斷與修復</strong>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => playWordAudio('schedule')}
                  className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  測試播放 “schedule”
                </button>
                {!preferMp3 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPreferMp3(true);
                      setPreferHumanWordAudio(true);
                      playWordAudio('schedule');
                    }}
                    className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                  >
                    一鍵切為「真人 MP3 發音」並測試
                  </button>
                )}
              </div>
            </div>
            <div className="mt-2 grid gap-1 text-[11px] text-amber-900/90">
              <div>
                • 裝置偵測：系統語音 <strong>{diag.totalVoices}</strong> 組（英文{' '}
                <strong>{diag.englishVoices}</strong> 組），目前選用：<code>{diag.selectedVoiceName}</code>
              </div>
              <div>
                • <strong>iPhone 使用者</strong>：請確認機身左側<strong>實體靜音開關未切到靜音</strong>，並調高媒體音量；建議優先點「一鍵切為真人 MP3 發音」。
              </div>
              <div>
                • <strong>Android 使用者</strong>：若使用 LINE 內建瀏覽器易無聲，請改用 <strong>Chrome</strong> 開啟並「加到主畫面」；或直接開啟「真人 MP3 發音」。
              </div>
            </div>
          </div>
        );
      })()}

      {/* 3-Day FSRS Workload Forecast Strip */}
      {learnedTotal > 0 && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-xs ${
            dueForecast.heavyTomorrow
              ? 'border-amber-300 bg-amber-50/80 text-amber-950'
              : 'border-stone-200 bg-white text-stone-600'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            {dueForecast.heavyTomorrow ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <CalendarClock className="h-4 w-4 shrink-0 text-teal-700" />
            )}
            <span className="font-semibold">未來 3 天 FSRS 到期預報：</span>
            <span className="font-mono-num">
              明天 <strong className={dueForecast.heavyTomorrow ? 'text-rose-700' : 'text-stone-900'}>{dueForecast.tomorrow}</strong> 張
            </span>
            <span className="text-stone-300">·</span>
            <span className="font-mono-num">
              後天 <strong className="text-stone-900">{dueForecast.day2}</strong> 張
            </span>
            <span className="text-stone-300">·</span>
            <span className="font-mono-num">
              3 天後 <strong className="text-stone-900">{dueForecast.day3}</strong> 張
            </span>
          </div>
          {dueForecast.heavyTomorrow && (
            <span className="text-[11px] font-semibold text-amber-900">
              明天複習量偏高，有餘力建議優先用「自由加練舊字」，暫緩開新字！
            </span>
          )}
        </div>
      )}

      {/* Level Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-semibold text-stone-500">程度分級：</span>
        <button
          type="button"
          onClick={() => {
            setSelectedLevel('all');
            setBrowseLimit(60);
          }}
          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            selectedLevel === 'all'
              ? 'bg-stone-900 text-white'
              : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
          }`}
        >
          全部等級 ({allVocab.length})
        </button>
        {(['basic', 'target600', 'advanced'] as VocabLevel[]).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => {
              setSelectedLevel(lvl);
              setBrowseLimit(60);
            }}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              selectedLevel === lvl
                ? 'bg-teal-700 text-white'
                : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
            }`}
          >
            {VOCAB_LEVEL_META[lvl].label} ({levelCounts[lvl]})
          </button>
        ))}
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('all');
            setBrowseLimit(60);
          }}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            selectedCategory === 'all'
              ? 'bg-stone-900 text-white'
              : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
          }`}
        >
          全部分類 ({allVocab.length})
        </button>
        {(Object.keys(VOCAB_CATEGORY_META) as VocabCategory[]).map((cat) => {
          const meta = VOCAB_CATEGORY_META[cat];
          const count = allVocab.filter((w) => w.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setBrowseLimit(60);
              }}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-teal-700 text-white'
                  : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
              }`}
            >
              {meta.label} ({count})
            </button>
          );
        })}
      </div>

      {/* STUDY MODE */}
      {subMode === 'study' && (
        <div className="mx-auto max-w-2xl">
          {currentCard && previews ? (
            <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
              {/* Top Card Meta */}
              <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      VOCAB_CATEGORY_META[currentCard.category].badgeClass
                    }`}
                  >
                    {VOCAB_CATEGORY_META[currentCard.category].label}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                      VOCAB_LEVEL_META[currentCard.level ?? 'basic'].badgeClass
                    }`}
                  >
                    {VOCAB_LEVEL_META[currentCard.level ?? 'basic'].short}
                  </span>
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
                    {currentProgress?.state === 'new'
                      ? '新單字'
                      : currentProgress?.state === 'review'
                      ? '到期複習'
                      : '強化學習中'}
                  </span>
                </div>
                <span className="font-mono-num text-xs text-stone-400">
                  剩餘 {studyQueue.length} 張
                </span>
              </div>

              {/* Card Body */}
              <div className="p-6 sm:p-8">
                {/* FRONT AREA */}
                <div className="flex flex-col items-center text-center">
                  {/* Main Audio Play Trigger */}
                  <button
                    type="button"
                    onClick={() => playWordAudio(currentCard.word)}
                    className={`group flex h-20 w-20 items-center justify-center rounded-full border-2 transition active:scale-95 ${
                      isSpeaking
                        ? 'border-teal-500 bg-teal-600 text-white shadow-lg shadow-teal-600/20'
                        : 'border-teal-200 bg-teal-50 text-teal-700 hover:border-teal-400 hover:bg-teal-100'
                    }`}
                    aria-label="播放單字發音"
                  >
                    {isSpeaking ? (
                      <div className="flex h-7 items-center gap-1">
                        <span className="animate-wave-1 h-full w-1 rounded-full bg-white" />
                        <span className="animate-wave-2 h-full w-1 rounded-full bg-white" />
                        <span className="animate-wave-3 h-full w-1 rounded-full bg-white" />
                        <span className="animate-wave-4 h-full w-1 rounded-full bg-white" />
                        <span className="animate-wave-5 h-full w-1 rounded-full bg-white" />
                      </div>
                    ) : (
                      <Volume2 className="h-8 w-8 transition group-hover:scale-105" />
                    )}
                  </button>

                  <p className="mt-2.5 text-xs text-stone-400">
                    點擊重播發音（電腦快捷鍵 <kbd className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] text-stone-600">R</kbd>）
                  </p>

                  {/* Word Display: Hidden in Listening-First mode until flipped or peeked */}
                  {!flipped && listeningFirstVocab && !peekWord ? (
                    <div className="mt-5 space-y-3">
                      <div className="text-base font-semibold text-stone-700">
                        先憑聲音回想字義與拼法
                      </div>
                      <button
                        type="button"
                        onClick={() => setPeekWord(true)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-xs font-medium text-stone-600 transition hover:bg-stone-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        聽不出來？偷看英文拼字
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5">
                      <div className="flex flex-wrap items-baseline justify-center gap-2">
                        <span className="text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
                          {currentCard.word}
                        </span>
                        <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600">
                          {currentCard.pos}
                        </span>
                      </div>
                      {currentCard.phonetic && (
                        <div className="font-mono-num mt-1 text-sm text-stone-400">
                          {currentCard.phonetic}
                        </div>
                      )}
                      {!flipped && listeningFirstVocab && peekWord && (
                        <button
                          type="button"
                          onClick={() => setPeekWord(false)}
                          className="mt-2 inline-flex items-center gap-1 text-xs text-stone-400 hover:text-stone-600"
                        >
                          <EyeOff className="h-3 w-3" />
                          隱藏拼字
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* BACK REVEAL AREA */}
                {flipped ? (
                  <div className="mt-7 space-y-4 border-t border-stone-100 pt-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-teal-800">
                        {currentCard.meaning}
                      </div>
                      <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                        <BookMarked className="h-3.5 w-3.5 text-amber-600" />
                        常考搭配：{currentCard.collocation}
                      </div>
                    </div>

                    {/* Example Sentence with Audio */}
                    <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-sm font-medium leading-relaxed text-stone-900">
                            {currentCard.example}
                          </div>
                          <div className="text-xs text-stone-500">{currentCard.exampleZh}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => playWordAudio(currentCard.example)}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-teal-700 transition hover:bg-teal-50"
                          title="朗讀整句例句"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {currentCard.synonymTip && (
                      <div className="flex items-start gap-2 rounded-xl bg-teal-50/70 px-3.5 py-2.5 text-xs text-teal-900">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                        <span>
                          <strong>多益考點提示：</strong>
                          {currentCard.synonymTip}
                        </span>
                      </div>
                    )}

                    {/* FSRS 4-Level Rating Buttons */}
                    <div className="pt-2">
                      <div className="mb-2 text-center text-[11px] text-stone-400">
                        依照你的記憶熟練度評分，FSRS 會自動排定下次複習時間
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {RATING_CONFIG.map((btn) => (
                          <button
                            key={btn.rating}
                            type="button"
                            onClick={() => handleRate(btn.rating)}
                            className={`flex flex-col items-center rounded-2xl border px-2 py-3 text-center transition active:scale-[0.97] ${btn.className}`}
                          >
                            <span className="text-sm font-bold">{btn.label}</span>
                            <span className="font-mono-num mt-0.5 text-[11px] opacity-80">
                              {previews[btn.rating].intervalLabel}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() => setFlipped(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 px-5 py-4 text-sm font-bold text-white shadow-xs transition hover:bg-stone-800 active:scale-[0.99]"
                    >
                      <RotateCw className="h-4 w-4" />
                      <span>顯示字義、搭配詞與例句（Space）</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-xs sm:p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-stone-900">
                今日 FSRS 單字排程已清空！
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
                今天已完成 <strong className="font-mono-num text-teal-700">{todayAct.vocabReviewed}</strong> 次單字複習（含{' '}
                <strong className="font-mono-num text-teal-700">{todayAct.vocabNew}</strong> 個新字）。
                還有多餘動力想繼續練？優先用下方的<strong>已學單字強化模式</strong>，既能鞏固記憶又不會讓明天爆單！
              </p>

              {/* Primary Channel for Surplus Motivation: Safe Extra Practice of Learned Words */}
              {allLearnedVocab.length > 0 && (
                <div className="mt-6 grid gap-2.5 text-left sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => openExtraMode('hardest')}
                    className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-teal-50/70 p-4 transition hover:border-teal-400 hover:bg-teal-50"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-teal-900">
                      <Flame className="h-4 w-4 text-amber-600" />
                      高難度已學字強化
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-teal-900/75">
                      專挑你最容易按「再一次／困難」的 20 個舊字迴圈重練。
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => openExtraMode('recent')}
                    className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4 transition hover:border-teal-300 hover:bg-white"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                      <RotateCcw className="h-4 w-4 text-teal-700" />
                      複習今日／近期舊字
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-stone-600">
                      把剛背完的 20 個字趁熱再聽音刷一輪，加深聲音記憶。
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => openExtraMode('quiz')}
                    className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-amber-50/60 p-4 transition hover:border-amber-400 hover:bg-amber-50"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
                      <Zap className="h-4 w-4 text-amber-600" />
                      聽音四選一快刷
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-amber-950/75">
                      15 題快節奏聽音辨義小測驗，答錯自動排進明天補強。
                    </p>
                  </button>
                </div>
              )}

              {/* Secondary Option: Open New Words (with Guardrail) */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 border-t border-stone-100 pt-5">
                <button
                  type="button"
                  onClick={() => setExtraBatchCount((n) => n + 10)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                    dueForecast.heavyTomorrow
                      ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                      : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" />
                  {dueForecast.heavyTomorrow
                    ? `仍要多開 10 個新字（明天已有 ${dueForecast.tomorrow} 張到期）`
                    : '仍想加開 10 個新單字'}
                </button>
                <button
                  type="button"
                  onClick={() => setSubMode('browse')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100"
                >
                  瀏覽完整字庫
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* EXTRA CRAM / QUIZ MODE */}
      {subMode === 'extra' && (
        <VocabExtraPractice
          mode={extraMode}
          state={state}
          allVocab={allVocab}
          learnedVocab={learnedVocab.length > 0 ? learnedVocab : allLearnedVocab}
          accent={accent}
          speechRate={speechRate}
          listeningFirst={listeningFirstVocab}
          autoPlayAudio={autoPlayAudio}
          onExit={() => setSubMode('study')}
          onLogExtraReview={onLogExtraVocabReview}
          onSwitchMode={(next) => setExtraMode(next)}
        />
      )}

      {/* BROWSE MODE */}
      {subMode === 'browse' && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="搜尋英文單字、中文解釋或搭配詞..."
              className="w-full rounded-2xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>
              符合條件共 <strong className="font-mono-num text-stone-800">{browseList.length}</strong> 字（目前顯示前 {Math.min(browseLimit, browseList.length)} 字）
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {browseList.slice(0, browseLimit).map((w) => {
              const prog = state.vocabProgress[w.id];
              const lvl = w.level ?? 'basic';
              return (
                <div
                  key={w.id}
                  className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-teal-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-base font-bold text-stone-900">{w.word}</span>
                          <span className="text-xs text-stone-400">{w.pos}</span>
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-teal-800">
                          {w.meaning}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => playWordAudio(w.word)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-teal-700 hover:bg-teal-50"
                        title="播放發音"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 text-xs text-stone-500">{w.collocation}</div>
                    <div className="mt-2 rounded-lg bg-stone-50 p-2 text-xs leading-relaxed text-stone-600">
                      {w.example}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-stone-400">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 font-medium ${
                          VOCAB_CATEGORY_META[w.category].badgeClass
                        }`}
                      >
                        {VOCAB_CATEGORY_META[w.category].short}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-medium ${
                          VOCAB_LEVEL_META[lvl].badgeClass
                        }`}
                      >
                        {VOCAB_LEVEL_META[lvl].short}
                      </span>
                    </div>
                    <span>
                      {prog
                        ? prog.state === 'review'
                          ? `間隔 ${prog.scheduledDays} 天`
                          : '學習中'
                        : '未開始'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {browseLimit < browseList.length && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setBrowseLimit((n) => n + 60)}
                className="rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-xs font-semibold text-stone-700 shadow-2xs transition hover:bg-stone-50"
              >
                顯示更多單字（還有 {browseList.length - browseLimit} 字）
              </button>
            </div>
          )}
        </div>
      )}

      {/* Custom Vocab Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-teal-700" />
                <h3 className="text-lg font-bold text-stone-900">匯入自訂單字庫</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              貼上每行一個的 <strong>CSV（英文,中文,詞性,例句）</strong> 或 <strong>JSON 陣列</strong>，匯入後會直接加入你的 FSRS 聽音單字排程。
            </p>

            <textarea
              value={importDraft}
              onChange={(e) => setImportDraft(e.target.value)}
              rows={6}
              placeholder={`範例：\nnegotiate,協商、談判,v.,We will negotiate the terms next week.\nreimburse,報銷費用,v.,Please keep your receipts to be reimbursed.`}
              className="mt-3 w-full rounded-2xl border border-stone-200 bg-stone-50 p-3 font-mono text-xs text-stone-800 outline-none focus:border-teal-500 focus:bg-white"
            />

            {importError && (
              <div className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {importError}
              </div>
            )}
            {importSuccess && (
              <div className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                {importSuccess}
              </div>
            )}

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleImportSubmit}
                className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
              >
                匯入並加入排程
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
