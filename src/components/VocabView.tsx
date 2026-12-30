import {
  BookMarked,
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
  SlidersHorizontal,
  Sparkles,
  Upload,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VOCAB_CATEGORY_META, VOCAB_CORPUS_META, VOCAB_LEVEL_META } from '../data/vocab';
import { normalizeWordKey } from '../data/vocab/corpusMeta';
import { createInitialProgress, isDue, previewAllRatings } from '../lib/fsrs';
import { ACCENT_LABELS, speakText, stopSpeaking } from '../lib/speech';
import { getLocalDateKey, getOrCreateDaily, parseCustomVocabInput } from '../lib/storage';
import type {
  AccentOption,
  AppState,
  FSRSRating,
  SpeechRate,
  VocabCategory,
  VocabCorpus,
  VocabLevel,
  VocabWord,
} from '../types/toeic';
import { VocabExtraPractice, type ExtraPracticeMode } from './VocabExtraPractice';
import { RATING_CONFIG } from './vocabRatingConfig';

interface Props {
  state: AppState;
  allVocab: VocabWord[];
  syncPullSeq?: number;
  onRateVocab: (wordId: string, rating: FSRSRating, wasNew: boolean) => void;
  onLogExtraVocabReview: (wordId: string, scheduleTomorrow?: boolean) => void;
  onUpdateSettings: (patch: Partial<AppState['settings']>) => void;
  onImportCustomVocab: (words: VocabWord[]) => void;
}

const ROUND_SIZE = 20;

function buildUniqueStudyRound(
  allVocab: VocabWord[],
  vocabProgress: AppState['vocabProgress'],
  selectedCategory: VocabCategory | 'all',
  selectedLevel: VocabLevel | 'all',
  selectedCorpus: VocabCorpus | 'all',
  allowedNewCount: number,
  excludeIds: Set<string>
): VocabWord[] {
  const now = new Date();
  const filtered = allVocab.filter((w) => {
    if (selectedCategory !== 'all' && w.category !== selectedCategory) return false;
    const lvl = w.level ?? 'basic';
    if (selectedLevel !== 'all' && lvl !== selectedLevel) return false;
    const corp = w.corpus ?? 'supplement';
    if (selectedCorpus !== 'all' && corp !== selectedCorpus) return false;
    return true;
  });

  const learningDue: VocabWord[] = [];
  const reviewDue: VocabWord[] = [];
  const unseen: VocabWord[] = [];

  for (const w of filtered) {
    if (excludeIds.has(w.id)) continue;
    const p = vocabProgress[w.id];
    if (!p) {
      unseen.push(w);
    } else if (isDue(p, now)) {
      if (p.state === 'learning' || p.state === 'relearning') {
        learningDue.push(w);
      } else {
        reviewDue.push(w);
      }
    }
  }

  learningDue.sort(
    (a, b) =>
      new Date(vocabProgress[a.id]?.due || 0).getTime() -
      new Date(vocabProgress[b.id]?.due || 0).getTime()
  );
  reviewDue.sort(
    (a, b) =>
      new Date(vocabProgress[a.id]?.due || 0).getTime() -
      new Date(vocabProgress[b.id]?.due || 0).getTime()
  );

  // Strictly deduplicated fixed round snapshot (max 20 unique cards, zero duplicates possible!)
  const seen = new Set<string>();
  const deck: VocabWord[] = [];
  const pushUnique = (list: VocabWord[], limit?: number) => {
    let added = 0;
    for (const w of list) {
      if (deck.length >= ROUND_SIZE) break;
      if (limit !== undefined && added >= limit) break;
      if (!seen.has(w.id)) {
        seen.add(w.id);
        deck.push(w);
        added += 1;
      }
    }
  };

  pushUnique(learningDue);
  pushUnique(reviewDue);
  pushUnique(unseen, Math.max(0, allowedNewCount));
  return deck;
}

export function VocabView({
  state,
  allVocab,
  syncPullSeq = 0,
  onRateVocab,
  onLogExtraVocabReview,
  onUpdateSettings,
  onImportCustomVocab,
}: Props) {
  const [subMode, setSubMode] = useState<'study' | 'extra' | 'browse'>('study');
  const [extraMode, setExtraMode] = useState<ExtraPracticeMode>('hardest');
  const [selectedCategory, setSelectedCategory] = useState<VocabCategory | 'all'>('all');
  const [selectedLevel, setSelectedLevel] = useState<VocabLevel | 'all'>('all');
  const [selectedCorpus, setSelectedCorpus] = useState<VocabCorpus | 'all'>('all');
  const [showControlsDrawer, setShowControlsDrawer] = useState(false);
  const [browseLimit, setBrowseLimit] = useState(60);

  const [flipped, setFlipped] = useState(false);
  const [peekWord, setPeekWord] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [extraBatchCount, setExtraBatchCount] = useState(0);
  const [searchText, setSearchText] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [importDraft, setImportDraft] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');

  // Snapshotted, strictly unique round deck (prevents duplicates AND audio race bugs!)
  const [roundNonce, setRoundNonce] = useState(0);
  const [roundDeck, setRoundDeck] = useState<VocabWord[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [isRetryDeck, setIsRetryDeck] = useState(false);
  const [missedInRound, setMissedInRound] = useState<VocabWord[]>([]);
  const doneInSessionIdsRef = useRef<Set<string>>(new Set());
  const lastSpokenKeyRef = useRef<string | null>(null);

  const todayKey = getLocalDateKey();
  const todayAct = getOrCreateDaily(state.dailyActivity, todayKey);
  const { accent, speechRate, listeningFirstVocab, autoPlayAudio, dailyNewVocabLimit } =
    state.settings;

  // Live remaining count for badges & round summary
  const remainingDueAndNew = useMemo(() => {
    const now = new Date();
    let due = 0;
    let unseen = 0;
    for (const w of allVocab) {
      if (selectedCategory !== 'all' && w.category !== selectedCategory) continue;
      if (selectedLevel !== 'all' && (w.level ?? 'basic') !== selectedLevel) continue;
      if (selectedCorpus !== 'all' && (w.corpus ?? 'supplement') !== selectedCorpus) continue;
      if (doneInSessionIdsRef.current.has(w.id)) continue;
      const p = state.vocabProgress[w.id];
      if (!p) unseen += 1;
      else if (isDue(p, now)) due += 1;
    }
    const allowedNew = Math.max(0, dailyNewVocabLimit + extraBatchCount - todayAct.vocabNew);
    return due + Math.min(unseen, allowedNew);
  }, [
    allVocab,
    selectedCategory,
    selectedLevel,
    selectedCorpus,
    state.vocabProgress,
    dailyNewVocabLimit,
    extraBatchCount,
    todayAct.vocabNew,
    roundIndex,
    roundNonce,
  ]);

  // Snapshot a fresh strictly-unique deck whenever filters or roundNonce change
  useEffect(() => {
    const allowedNew = Math.max(0, dailyNewVocabLimit + extraBatchCount - todayAct.vocabNew);
    const nextDeck = buildUniqueStudyRound(
      allVocab,
      state.vocabProgress,
      selectedCategory,
      selectedLevel,
      selectedCorpus,
      allowedNew,
      doneInSessionIdsRef.current
    );
    setRoundDeck(nextDeck);
    setRoundIndex(0);
    setIsRetryDeck(false);
    setMissedInRound([]);
    setFlipped(false);
    setPeekWord(false);
    lastSpokenKeyRef.current = null;
    // Intentionally snapshot ONLY when user changes filters, opens extra batch, or clicks Next Round
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, selectedLevel, selectedCorpus, extraBatchCount, roundNonce, allVocab.length]);

  // When a cloud sync pull brings in ratings from another device, prune any unshown cards
  // in the active round that are no longer due (e.g., already marked Easy/Good elsewhere).
  // Never prune when the user explicitly entered a missed-words retry round!
  useEffect(() => {
    if (syncPullSeq === 0 || isRetryDeck) return;
    const now = new Date();
    setRoundDeck((prev) => {
      if (prev.length === 0) return prev;
      const kept: VocabWord[] = [];
      let changed = false;
      prev.forEach((card, idx) => {
        if (idx < roundIndex) {
          kept.push(card);
          return;
        }
        if (idx === roundIndex && flipped) {
          kept.push(card);
          return;
        }
        const prog = state.vocabProgress[card.id];
        if (prog && !isDue(prog, now)) {
          changed = true;
          return;
        }
        kept.push(card);
      });
      return changed ? kept : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncPullSeq]);

  const currentCard = roundDeck[roundIndex] || null;
  const roundFinished = roundDeck.length > 0 && roundIndex >= roundDeck.length;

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

  // Auto-play audio cleanly without overlapping gesture-triggered playback
  useEffect(() => {
    setFlipped(false);
    setPeekWord(false);
    if (subMode !== 'study' || !currentCard || !autoPlayAudio) {
      return;
    }
    const key = `${roundNonce}:${roundIndex}:${currentCard.id}`;
    if (lastSpokenKeyRef.current === key) {
      return;
    }
    lastSpokenKeyRef.current = key;
    const timer = window.setTimeout(() => {
      playWordAudio(currentCard.word);
    }, 160);
    return () => {
      window.clearTimeout(timer);
    };
  }, [currentCard?.id, roundIndex, roundNonce, subMode, autoPlayAudio, playWordAudio]);

  // Cleanup on unmount
  useEffect(() => () => stopSpeaking(), []);

  const handleRate = useCallback(
    (rating: FSRSRating) => {
      if (!currentCard) return;
      const wasNew = !state.vocabProgress[currentCard.id];
      const nextIdx = roundIndex + 1;
      const nextCard = roundDeck[nextIdx] || null;

      doneInSessionIdsRef.current.add(currentCard.id);
      if (rating === 1 || rating === 2) {
        setMissedInRound((prev) =>
          prev.some((w) => w.id === currentCard.id) ? prev : [...prev, currentCard]
        );
      }

      onRateVocab(currentCard.id, rating, wasNew);
      setRoundIndex(nextIdx);
      setFlipped(false);
      setPeekWord(false);

      // Deterministic, synchronous in-gesture playback for the exact next card (no race!)
      if (autoPlayAudio && nextCard) {
        lastSpokenKeyRef.current = `${roundNonce}:${nextIdx}:${nextCard.id}`;
        playWordAudio(nextCard.word);
      } else {
        stopSpeaking();
      }
    },
    [
      currentCard,
      roundIndex,
      roundDeck,
      roundNonce,
      onRateVocab,
      state.vocabProgress,
      autoPlayAudio,
      playWordAudio,
    ]
  );

  // Desktop keyboard shortcuts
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
    const qNorm = normalizeWordKey(searchText);
    return allVocab.filter((w) => {
      if (selectedCategory !== 'all' && w.category !== selectedCategory) return false;
      const lvl = w.level ?? 'basic';
      if (selectedLevel !== 'all' && lvl !== selectedLevel) return false;
      const corp = w.corpus ?? 'supplement';
      if (selectedCorpus !== 'all' && corp !== selectedCorpus) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        normalizeWordKey(w.word).includes(qNorm) ||
        w.meaning.toLowerCase().includes(q) ||
        normalizeWordKey(w.collocation).includes(qNorm)
      );
    });
  }, [allVocab, selectedCategory, selectedLevel, selectedCorpus, searchText]);

  const levelCounts = useMemo(() => {
    const counts: Record<VocabLevel, number> = { basic: 0, target600: 0, advanced: 0 };
    for (const w of allVocab) {
      counts[w.level ?? 'basic'] += 1;
    }
    return counts;
  }, [allVocab]);

  const corpusCounts = useMemo(() => {
    const counts: Record<VocabCorpus, number> = { tsl: 0, ngsl: 0, supplement: 0 };
    for (const w of allVocab) {
      counts[w.corpus ?? 'supplement'] += 1;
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
      const corp = w.corpus ?? 'supplement';
      if (selectedCorpus !== 'all' && corp !== selectedCorpus) return false;
      return true;
    });
  }, [allVocab, state.vocabProgress, selectedCategory, selectedLevel, selectedCorpus]);

  const allLearnedVocab = useMemo(
    () => allVocab.filter((w) => Boolean(state.vocabProgress[w.id])),
    [allVocab, state.vocabProgress]
  );

  // Upcoming 3-day FSRS due forecast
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
    setShowControlsDrawer(false);
  };

  const startMissedRetryDeck = () => {
    if (missedInRound.length === 0) return;
    stopSpeaking();
    setIsRetryDeck(true);
    setRoundDeck([...missedInRound]);
    setRoundIndex(0);
    setMissedInRound([]);
    setFlipped(false);
    setPeekWord(false);
    lastSpokenKeyRef.current = null;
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

  const activeFilterCount =
    (selectedLevel !== 'all' ? 1 : 0) +
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedCorpus !== 'all' ? 1 : 0);

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Compact Single-Row Top Bar (Keeps Mobile Flashcards 100% Above the Fold!) */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setSubMode('study');
            }}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition sm:px-3 ${
              subMode === 'study'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <Headphones className="h-3.5 w-3.5" />
            <span>排程</span>
            <span className="font-mono-num opacity-85">
              ({Math.max(0, roundDeck.length - roundIndex) || remainingDueAndNew})
            </span>
          </button>
          <button
            type="button"
            disabled={allLearnedVocab.length === 0}
            onClick={() => openExtraMode(extraMode)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition disabled:opacity-40 sm:px-3 ${
              subMode === 'extra'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>加練</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setSubMode('browse');
            }}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition sm:px-3 ${
              subMode === 'browse'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>字庫</span>
          </button>
        </div>

        {/* Right Compact Controls Toggle */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowControlsDrawer((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
              showControlsDrawer || activeFilterCount > 0
                ? 'border-teal-300 bg-teal-50 text-teal-800'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">音訊與篩選</span>
            <span className="font-mono-num text-[11px] text-stone-500">
              {ACCENT_LABELS[accent].short.slice(-2)} {speechRate}x
            </span>
            {activeFilterCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-teal-700 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Clean Compact Settings & Filter Drawer (Dropdowns — Zero Pill Walls!) */}
      {showControlsDrawer && (
        <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-stone-700">
              字庫 {allVocab.length} · 已學 {learnedTotal} · 穩定 {masteredTotal}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowImportModal(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
              >
                <Plus className="h-3.5 w-3.5 text-teal-700" />
                匯入
              </button>
              <button
                type="button"
                onClick={() => setShowControlsDrawer(false)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                aria-label="收合"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            <label className="space-y-1 text-[11px] font-semibold text-stone-500">
              <span>語料來源</span>
              <select
                value={selectedCorpus}
                onChange={(e) => {
                  setSelectedCorpus(e.target.value as VocabCorpus | 'all');
                  setBrowseLimit(60);
                }}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-semibold text-stone-800"
              >
                <option value="all">全部 ({allVocab.length})</option>
                {(['tsl', 'ngsl', 'supplement'] as VocabCorpus[]).map((corp) => (
                  <option key={corp} value={corp}>
                    {VOCAB_CORPUS_META[corp].short} ({corpusCounts[corp]})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-[11px] font-semibold text-stone-500">
              <span>口音</span>
              <select
                value={accent}
                onChange={(e) => onUpdateSettings({ accent: e.target.value as AccentOption })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-semibold text-stone-800"
              >
                <option value="en-US">美式 US</option>
                <option value="en-GB">英式 UK</option>
                <option value="en-AU">澳式 AU</option>
              </select>
            </label>

            <label className="space-y-1 text-[11px] font-semibold text-stone-500">
              <span>語速</span>
              <select
                value={speechRate}
                onChange={(e) =>
                  onUpdateSettings({ speechRate: Number(e.target.value) as SpeechRate })
                }
                className="font-mono-num w-full rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-semibold text-stone-800"
              >
                <option value={0.75}>0.75x</option>
                <option value={0.9}>0.9x</option>
                <option value={1.0}>1.0x</option>
                <option value={1.15}>1.15x</option>
              </select>
            </label>

            <label className="space-y-1 text-[11px] font-semibold text-stone-500">
              <span>程度</span>
              <select
                value={selectedLevel}
                onChange={(e) => {
                  setSelectedLevel(e.target.value as VocabLevel | 'all');
                  setBrowseLimit(60);
                }}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-semibold text-stone-800"
              >
                <option value="all">全部 ({allVocab.length})</option>
                {(['basic', 'target600', 'advanced'] as VocabLevel[]).map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {VOCAB_LEVEL_META[lvl].short} ({levelCounts[lvl]})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-[11px] font-semibold text-stone-500">
              <span>主題</span>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value as VocabCategory | 'all');
                  setBrowseLimit(60);
                }}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-semibold text-stone-800"
              >
                <option value="all">全部主題</option>
                {(Object.keys(VOCAB_CATEGORY_META) as VocabCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {VOCAB_CATEGORY_META[cat].label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-stone-700">
              <input
                type="checkbox"
                checked={listeningFirstVocab}
                onChange={(e) =>
                  onUpdateSettings({ listeningFirstVocab: e.target.checked })
                }
                className="h-4 w-4 accent-teal-700"
              />
              先聽音、後看字
            </label>
            {learnedTotal > 0 && (
              <span className="font-mono-num text-[11px] text-stone-400">
                明日到期 {dueForecast.tomorrow} 張
              </span>
            )}
          </div>
        </div>
      )}

      {/* STUDY MODE (ZERO-SCROLL SINGLE-SCREEN MOBILE FOCUS!) */}
      {subMode === 'study' && (
        <div className="mx-auto max-w-2xl">
          {currentCard && previews ? (
            <div className="flex h-[calc(100dvh-12rem)] min-h-[420px] max-h-[630px] flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm md:h-auto md:max-h-none">
              {/* Top Card Meta */}
              <div className="flex shrink-0 items-center justify-between border-b border-stone-100 px-4 py-2.5 sm:px-5 sm:py-3">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                      VOCAB_CATEGORY_META[currentCard.category].badgeClass
                    }`}
                  >
                    {VOCAB_CATEGORY_META[currentCard.category].short}
                  </span>
                  {currentCard.tslRank ? (
                    <span className="font-mono-num rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                      TSL #{currentCard.tslRank}
                    </span>
                  ) : currentCard.corpus === 'ngsl' ? (
                    <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                      NGSL
                    </span>
                  ) : (
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                        VOCAB_LEVEL_META[currentCard.level ?? 'basic'].badgeClass
                      }`}
                    >
                      {VOCAB_LEVEL_META[currentCard.level ?? 'basic'].short}
                    </span>
                  )}
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                    {currentProgress?.state === 'new' ? '新字' : '複習'}
                  </span>
                </div>
                <span className="font-mono-num text-xs font-semibold text-stone-500">
                  {roundIndex + 1} / {roundDeck.length}
                </span>
              </div>

              {/* Card Body (Scrolls internally ONLY if sentence is extraordinarily long; zero page scroll!) */}
              <div className="flex flex-1 flex-col justify-center overflow-y-auto overscroll-contain px-5 py-4 sm:p-7">
                <div className="flex flex-col items-center text-center">
                  <button
                    type="button"
                    onClick={() => playWordAudio(currentCard.word)}
                    className={`group flex h-16 w-16 items-center justify-center rounded-full border-2 transition active:scale-95 sm:h-20 sm:w-20 ${
                      isSpeaking
                        ? 'border-teal-500 bg-teal-600 text-white shadow-lg shadow-teal-600/20'
                        : 'border-teal-200 bg-teal-50 text-teal-700 hover:border-teal-400 hover:bg-teal-100'
                    }`}
                    aria-label="播放單字發音"
                  >
                    {isSpeaking ? (
                      <div className="flex h-6 items-center gap-1">
                        <span className="animate-wave-1 h-full w-1 rounded-full bg-white" />
                        <span className="animate-wave-2 h-full w-1 rounded-full bg-white" />
                        <span className="animate-wave-3 h-full w-1 rounded-full bg-white" />
                        <span className="animate-wave-4 h-full w-1 rounded-full bg-white" />
                        <span className="animate-wave-5 h-full w-1 rounded-full bg-white" />
                      </div>
                    ) : (
                      <Volume2 className="h-7 w-7 transition group-hover:scale-105 sm:h-8 sm:w-8" />
                    )}
                  </button>

                  {!flipped && listeningFirstVocab && !peekWord ? (
                    <div className="mt-4 space-y-2.5">
                      <div className="text-sm font-semibold text-stone-700 sm:text-base">
                        先憑聲音回想字義與拼法
                      </div>
                      <button
                        type="button"
                        onClick={() => setPeekWord(true)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        偷看英文拼字
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3">
                      <div className="flex flex-wrap items-baseline justify-center gap-2">
                        <span className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
                          {currentCard.word}
                        </span>
                        <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600">
                          {currentCard.pos}
                        </span>
                      </div>
                      {currentCard.phonetic && (
                        <div className="font-mono-num mt-0.5 text-xs text-stone-400 sm:text-sm">
                          {currentCard.phonetic}
                        </div>
                      )}
                      {!flipped && listeningFirstVocab && peekWord && (
                        <button
                          type="button"
                          onClick={() => setPeekWord(false)}
                          className="mt-1.5 inline-flex items-center gap-1 text-xs text-stone-400"
                        >
                          <EyeOff className="h-3 w-3" />
                          隱藏拼字
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Back Meaning & Example */}
                {flipped && (
                  <div className="mt-4 space-y-3 border-t border-stone-100 pt-4">
                    <div className="text-center">
                      <div className="text-xl font-bold text-teal-800 sm:text-2xl">
                        {currentCard.meaning}
                      </div>
                      <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                        <BookMarked className="h-3 w-3 text-amber-600" />
                        {currentCard.collocation}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-3">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="space-y-0.5">
                          <div className="text-xs font-medium leading-relaxed text-stone-900 sm:text-sm">
                            {currentCard.example}
                          </div>
                          <div className="text-[11px] text-stone-500 sm:text-xs">
                            {currentCard.exampleZh}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => playWordAudio(currentCard.example)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-teal-700 hover:bg-teal-50"
                          title="朗讀整句例句"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {currentCard.synonymTip && (
                      <div className="flex items-start gap-1.5 rounded-xl bg-teal-50/70 px-3 py-2 text-[11px] text-teal-900 sm:text-xs">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                        <span>{currentCard.synonymTip}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Fixed Bottom Thumb Dock — NEVER Scrolls Off Screen on Mobile! */}
              <div className="shrink-0 border-t border-stone-100 bg-white p-3.5 sm:px-6 sm:py-4">
                {flipped ? (
                  <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                    {RATING_CONFIG.map((btn) => (
                      <button
                        key={btn.rating}
                        type="button"
                        onClick={() => handleRate(btn.rating)}
                        className={`flex flex-col items-center rounded-2xl border px-1.5 py-2.5 text-center transition active:scale-[0.97] sm:px-2 sm:py-3 ${btn.className}`}
                      >
                        <span className="text-xs font-bold sm:text-sm">{btn.label}</span>
                        <span className="font-mono-num mt-0.5 text-[10px] opacity-80 sm:text-[11px]">
                          {previews[btn.rating].intervalLabel}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setFlipped(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 px-5 py-3.5 text-sm font-bold text-white shadow-xs transition active:scale-[0.99] hover:bg-stone-800"
                  >
                    <RotateCw className="h-4 w-4" />
                    <span>顯示答案</span>
                  </button>
                )}
              </div>
            </div>
          ) : roundFinished && remainingDueAndNew > 0 ? (
            /* Mid-day Round Complete (More FSRS cards waiting) */
            <div className="rounded-3xl border border-teal-200 bg-white p-6 text-center shadow-xs sm:p-8">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="mt-3 text-lg font-bold text-stone-900 sm:text-xl">
                本輪 {roundDeck.length} 字完成
              </h2>
              <p className="mt-1 text-xs text-stone-500">
                今日尚餘 <strong className="font-mono-num text-teal-700">{remainingDueAndNew}</strong> 字
              </p>

              {missedInRound.length > 0 && (
                <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50/60 p-3.5 text-left">
                  <div className="text-xs font-bold text-rose-900">
                    本輪按「再一次／困難」的 {missedInRound.length} 字：
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {missedInRound.map((w) => (
                      <span
                        key={w.id}
                        className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-rose-800 ring-1 ring-rose-200"
                      >
                        {w.word}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setRoundNonce((n) => n + 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
                >
                  <RotateCw className="h-4 w-4" />
                  繼續下一輪（最多 {Math.min(ROUND_SIZE, remainingDueAndNew)} 張）
                </button>
                {missedInRound.length > 0 && (
                  <button
                    type="button"
                    onClick={startMissedRetryDeck}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    先重練剛剛不熟的 {missedInRound.length} 字
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Today's Full FSRS Queue Cleared -> Safe Extra Practice Options */
            <div className="rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-xs sm:p-8">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="mt-3 text-xl font-bold text-stone-900">
                今日排程已完成
              </h2>
              <p className="mx-auto mt-1 text-xs text-stone-500">
                今日複習 <strong className="font-mono-num text-teal-700">{todayAct.vocabReviewed}</strong> 次（新字 {todayAct.vocabNew}）
              </p>

              {allLearnedVocab.length > 0 && (
                <div className="mt-5 grid gap-2 text-left sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => openExtraMode('hardest')}
                    className="rounded-2xl border border-teal-200 bg-teal-50/70 p-3.5 transition hover:border-teal-400"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-teal-900">
                      <Flame className="h-4 w-4 text-amber-600" />
                      高難度強化
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openExtraMode('recent')}
                    className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-3.5 transition hover:border-teal-300"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900">
                      <RotateCcw className="h-4 w-4 text-teal-700" />
                      複習近期舊字
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openExtraMode('quiz')}
                    className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 transition hover:border-amber-400"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
                      <Zap className="h-4 w-4 text-amber-600" />
                      聽音四選一
                    </div>
                  </button>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t border-stone-100 pt-4">
                <button
                  type="button"
                  onClick={() => setExtraBatchCount((n) => n + 10)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  加開 10 個新字
                </button>
                {missedInRound.length > 0 && (
                  <button
                    type="button"
                    onClick={startMissedRetryDeck}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-800"
                  >
                    重練不熟的 {missedInRound.length} 字
                  </button>
                )}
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
          onRateVocab={onRateVocab}
          onLogExtraReview={onLogExtraVocabReview}
          onSwitchMode={(next) => setExtraMode(next)}
        />
      )}

      {/* BROWSE MODE */}
      {subMode === 'browse' && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="搜尋英文單字、中文解釋或搭配詞..."
              className="w-full rounded-2xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-sm text-stone-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/15"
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
                      {w.tslRank ? (
                        <span className="font-mono-num rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 font-medium text-teal-800">
                          TSL #{w.tslRank}
                        </span>
                      ) : w.corpus === 'ngsl' ? (
                        <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 font-medium text-sky-800">
                          NGSL
                        </span>
                      ) : (
                        <span
                          className={`rounded-full border px-2 py-0.5 font-medium ${
                            VOCAB_LEVEL_META[lvl].badgeClass
                          }`}
                        >
                          {VOCAB_LEVEL_META[lvl].short}
                        </span>
                      )}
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
