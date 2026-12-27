import {
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Headphones,
  RotateCcw,
  RotateCw,
  Shuffle,
  Sparkles,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VOCAB_CATEGORY_META, VOCAB_LEVEL_META } from '../data/vocab';
import { createInitialProgress, previewAllRatings } from '../lib/fsrs';
import { speakText, stopSpeaking } from '../lib/speech';
import type {
  AccentOption,
  AppState,
  FSRSProgress,
  FSRSRating,
  SpeechRate,
  VocabWord,
} from '../types/toeic';
import { RATING_CONFIG } from './vocabRatingConfig';

export type ExtraPracticeMode = 'hardest' | 'recent' | 'all-learned' | 'quiz';

interface Props {
  mode: ExtraPracticeMode;
  state: AppState;
  allVocab: VocabWord[];
  learnedVocab: VocabWord[];
  accent: AccentOption;
  speechRate: SpeechRate;
  listeningFirst: boolean;
  autoPlayAudio: boolean;
  onExit: () => void;
  onRateVocab: (wordId: string, rating: FSRSRating, wasNew: boolean) => void;
  onLogExtraReview: (wordId: string, scheduleTomorrow?: boolean) => void;
  onSwitchMode: (mode: ExtraPracticeMode) => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function deduplicateWords(words: VocabWord[]): VocabWord[] {
  const seen = new Set<string>();
  const out: VocabWord[] = [];
  for (const w of words) {
    if (!seen.has(w.id)) {
      seen.add(w.id);
      out.push(w);
    }
  }
  return out;
}

const COOLDOWN_MS = 24 * 60 * 60 * 1000;

/**
 * Returns true if the card was already rated Good/Easy recently (within 24h)
 * and scheduled at least 3 days out — prevents freshly mastered cards from
 * immediately popping back up in Extra Practice.
 */
function isFreshlyMastered(p?: FSRSProgress, nowMs = Date.now()): boolean {
  if (!p || p.state !== 'review' || p.scheduledDays < 3 || !p.lastReview) return false;
  const lastMs = new Date(p.lastReview).getTime();
  if (Number.isNaN(lastMs)) return false;
  return nowMs - lastMs < COOLDOWN_MS;
}

function buildExtraDeck(
  mode: ExtraPracticeMode,
  learnedVocab: VocabWord[],
  vocabProgress: AppState['vocabProgress'],
  excludeIds: Set<string>,
  allowCooledDown = false,
  batchSize = 20
): { items: VocabWord[]; cycleReset: boolean; allMasteredToday: boolean } {
  const uniqueLearned = deduplicateWords(learnedVocab);
  if (uniqueLearned.length === 0) {
    return { items: [], cycleReset: false, allMasteredToday: false };
  }

  const nowMs = Date.now();
  const nonMastered = allowCooledDown
    ? uniqueLearned
    : uniqueLearned.filter((w) => !isFreshlyMastered(vocabProgress[w.id], nowMs));

  if (!allowCooledDown && nonMastered.length === 0) {
    return { items: [], cycleReset: false, allMasteredToday: true };
  }

  const targetSize =
    mode === 'quiz'
      ? Math.min(15, nonMastered.length)
      : Math.min(batchSize, nonMastered.length);

  let candidates = nonMastered.filter((w) => !excludeIds.has(w.id));
  let cycleReset = false;

  if (candidates.length === 0) {
    candidates = [...nonMastered];
    cycleReset = excludeIds.size > 0;
  }

  let ordered: VocabWord[];
  if (mode === 'hardest') {
    ordered = [...candidates].sort((a, b) => {
      const da = vocabProgress[a.id]?.difficulty ?? 5;
      const db = vocabProgress[b.id]?.difficulty ?? 5;
      if (Math.abs(db - da) > 0.25) return db - da;
      return (vocabProgress[b.id]?.reps ?? 0) - (vocabProgress[a.id]?.reps ?? 0);
    });
    return { items: shuffle(ordered.slice(0, targetSize)), cycleReset, allMasteredToday: false };
  }

  if (mode === 'recent') {
    ordered = [...candidates].sort((a, b) => {
      const ta = new Date(vocabProgress[a.id]?.lastReview || 0).getTime();
      const tb = new Date(vocabProgress[b.id]?.lastReview || 0).getTime();
      return tb - ta;
    });
    return { items: shuffle(ordered.slice(0, targetSize)), cycleReset, allMasteredToday: false };
  }

  if (mode === 'quiz') {
    ordered = [...candidates].sort((a, b) => {
      const da = vocabProgress[a.id]?.difficulty ?? 5;
      const db = vocabProgress[b.id]?.difficulty ?? 5;
      return db - da;
    });
    const topSlice = ordered.slice(0, Math.min(ordered.length, Math.max(targetSize, 25)));
    return { items: shuffle(topSlice).slice(0, targetSize), cycleReset, allMasteredToday: false };
  }

  return { items: shuffle(candidates).slice(0, targetSize), cycleReset, allMasteredToday: false };
}

export function VocabExtraPractice({
  mode,
  state,
  allVocab,
  learnedVocab,
  accent,
  speechRate,
  listeningFirst,
  autoPlayAudio,
  onExit,
  onRateVocab,
  onLogExtraReview,
  onSwitchMode,
}: Props) {
  const seenInSessionRef = useRef<Set<string>>(new Set());
  const lastSpokenKeyRef = useRef<string | null>(null);

  const [roundKey, setRoundKey] = useState(0);
  const [allowCooledDown, setAllowCooledDown] = useState(false);
  const [allMasteredToday, setAllMasteredToday] = useState(false);
  const [cycleResetNotice, setCycleResetNotice] = useState(false);
  const [uniqueSessionCount, setUniqueSessionCount] = useState(0);

  // Strictly unique snapshotted deck for this round (each word appears ONCE!)
  const [deck, setDeck] = useState<VocabWord[]>(() =>
    buildExtraDeck(mode, learnedVocab, state.vocabProgress, seenInSessionRef.current, false).items
  );
  const [index, setIndex] = useState(0);
  const [missedInRound, setMissedInRound] = useState<VocabWord[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [peekWord, setPeekWord] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Quiz mode state
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  // Rebuild snapshotted deck ONLY when mode, allowCooledDown, or roundKey changes
  useEffect(() => {
    const { items, cycleReset, allMasteredToday: mastered } = buildExtraDeck(
      mode,
      learnedVocab,
      state.vocabProgress,
      seenInSessionRef.current,
      allowCooledDown
    );
    if (cycleReset) {
      seenInSessionRef.current = new Set();
      setUniqueSessionCount(0);
    }
    setAllMasteredToday(mastered);
    setCycleResetNotice(cycleReset);
    setDeck(items);
    setIndex(0);
    setMissedInRound([]);
    setFlipped(false);
    setPeekWord(false);
    setQuizSelected(null);
    setQuizScore(0);
    lastSpokenKeyRef.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, roundKey, allowCooledDown]);

  const currentCard = deck[index] || null;
  const isFinished = deck.length > 0 && index >= deck.length;

  const currentProgress = useMemo(() => {
    if (!currentCard) return null;
    return state.vocabProgress[currentCard.id] || createInitialProgress(currentCard.id);
  }, [currentCard, state.vocabProgress]);

  const previews = useMemo(() => {
    if (!currentProgress) return null;
    return previewAllRatings(currentProgress);
  }, [currentProgress]);

  const playAudio = useCallback(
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
    if (!currentCard || !autoPlayAudio) {
      return () => stopSpeaking();
    }
    const key = `${roundKey}:${index}:${currentCard.id}`;
    if (lastSpokenKeyRef.current === key) {
      return;
    }
    lastSpokenKeyRef.current = key;
    const t = window.setTimeout(() => playAudio(currentCard.word), 160);
    return () => {
      window.clearTimeout(t);
    };
  }, [currentCard?.id, index, roundKey, autoPlayAudio, playAudio]);

  // Cleanup audio on unmount
  useEffect(() => () => stopSpeaking(), []);

  // Deterministic 4 choices for quiz mode
  const quizOptions = useMemo(() => {
    if (mode !== 'quiz' || !currentCard) return [];
    const distractors = shuffle(
      allVocab.filter(
        (w) => w.id !== currentCard.id && w.meaning !== currentCard.meaning
      )
    ).slice(0, 3);
    return shuffle([currentCard, ...distractors]);
  }, [mode, currentCard?.id, allVocab]);

  const advanceToNext = useCallback(
    (nextIndex: number) => {
      const nextCard = deck[nextIndex] || null;
      setIndex(nextIndex);
      setFlipped(false);
      setPeekWord(false);
      setQuizSelected(null);

      if (autoPlayAudio && nextCard) {
        lastSpokenKeyRef.current = `${roundKey}:${nextIndex}:${nextCard.id}`;
        playAudio(nextCard.word);
      } else {
        stopSpeaking();
      }
    },
    [deck, roundKey, autoPlayAudio, playAudio]
  );

  const handleFlashcardRate = useCallback(
    (rating: FSRSRating) => {
      if (!currentCard) return;
      seenInSessionRef.current.add(currentCard.id);
      setUniqueSessionCount(seenInSessionRef.current.size);
      onRateVocab(currentCard.id, rating, false);
      if (rating === 1 || rating === 2) {
        setMissedInRound((prev) =>
          prev.some((w) => w.id === currentCard.id) ? prev : [...prev, currentCard]
        );
      }
      advanceToNext(index + 1);
    },
    [currentCard, index, onRateVocab, advanceToNext]
  );

  const handleQuizSelect = useCallback(
    (idx: number) => {
      if (quizSelected !== null || !currentCard) return;
      setQuizSelected(idx);
      seenInSessionRef.current.add(currentCard.id);
      setUniqueSessionCount(seenInSessionRef.current.size);
      const picked = quizOptions[idx];
      const correct = picked?.id === currentCard.id;
      onLogExtraReview(currentCard.id, !correct);
      if (correct) {
        setQuizScore((s) => s + 1);
      } else {
        setMissedInRound((prev) => [...prev, currentCard]);
      }
    },
    [quizSelected, currentCard, quizOptions, onLogExtraReview]
  );

  const startMissedOnlyRound = () => {
    if (missedInRound.length === 0) return;
    const retryDeck = shuffle(deduplicateWords(missedInRound));
    setDeck(retryDeck);
    setIndex(0);
    setMissedInRound([]);
    setFlipped(false);
    setPeekWord(false);
    setQuizSelected(null);
    setQuizScore(0);
    lastSpokenKeyRef.current = null;
  };

  // Keyboard shortcuts
  useEffect(() => {
    if (!currentCard || isFinished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        playAudio(currentCard.word);
      } else if (mode === 'quiz') {
        if (quizSelected === null && ['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          handleQuizSelect(Number(e.key) - 1);
        } else if (quizSelected !== null && (e.code === 'Space' || e.code === 'Enter')) {
          e.preventDefault();
          advanceToNext(index + 1);
        }
      } else {
        if (e.code === 'Space') {
          e.preventDefault();
          setFlipped((f) => !f);
        } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          handleFlashcardRate(Number(e.key) as FSRSRating);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentCard,
    isFinished,
    mode,
    flipped,
    quizSelected,
    index,
    playAudio,
    handleFlashcardRate,
    handleQuizSelect,
    advanceToNext,
  ]);

  if (learnedVocab.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-stone-200 bg-white p-8 text-center">
        <p className="text-sm font-semibold text-stone-700">
          目前還沒有已學過的單字可以加練，先回今日排程背幾張新字吧！
        </p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white"
        >
          返回 FSRS 今日排程
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-2.5 md:gap-4">
      {/* Compact Top Bar: Mode Switcher + Progress */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-2xl border border-amber-200 bg-amber-50/70 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onExit();
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            排程
          </button>
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'hardest', label: '高難度', icon: Flame },
                { id: 'recent', label: '近期', icon: RotateCcw },
                { id: 'all-learned', label: '隨機', icon: Shuffle },
                { id: 'quiz', label: '四選一', icon: Zap },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSwitchMode(item.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                    mode === item.id
                      ? 'bg-stone-900 text-white'
                      : 'bg-white/80 text-stone-600 hover:bg-white'
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
        <span className="font-mono-num hidden text-[11px] font-semibold text-amber-900/75 sm:inline-block">
          {uniqueSessionCount} / {learnedVocab.length}
        </span>
      </div>

      {cycleResetNotice && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-medium text-teal-900">
          已複習完一輪全部已學單字，開啟新循環。
        </div>
      )}

      {/* ALL LEARNED CARDS ALREADY MASTERED TODAY */}
      {allMasteredToday ? (
        <div className="rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-xs sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="mt-3 text-lg font-bold text-stone-900">
            已學單字今天都已練熟
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-stone-500">
            所有已學單字都在今天評為「良好／簡單」且進入 3 天以上記憶冷卻期，系統已自動略過避免重複刷到。
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onExit();
              }}
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 sm:text-sm"
            >
              回排程（可加開新字）
            </button>
            <button
              type="button"
              onClick={() => {
                setAllowCooledDown(true);
                setRoundKey((k) => k + 1);
              }}
              className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 sm:text-sm"
            >
              仍要重刷全部已學單字
            </button>
          </div>
        </div>
      ) : isFinished ? (
        <div className="rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-xs sm:p-7">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="mt-3 text-lg font-bold text-stone-900 sm:text-xl">
            本輪完成（{deck.length} 字）
          </h2>

          {mode === 'quiz' ? (
            <div className="mt-3 inline-flex items-baseline gap-2 rounded-2xl bg-stone-50 px-5 py-2.5">
              <span className="font-mono-num text-2xl font-extrabold text-teal-700">
                {Math.round((quizScore / Math.max(1, deck.length)) * 100)}%
              </span>
              <span className="text-xs text-stone-500">
                {quizScore} / {deck.length}
              </span>
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-stone-500">
              熟悉 {deck.length - missedInRound.length} · 需加強 {missedInRound.length}
            </p>
          )}

          {missedInRound.length > 0 && (
            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50/60 p-3.5 text-left">
              <div className="text-xs font-bold text-rose-900">
                {mode === 'quiz'
                  ? `本輪答錯的 ${missedInRound.length} 字（已排進明天加強）：`
                  : `本輪按「再一次／困難」的 ${missedInRound.length} 字：`}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {missedInRound.map((w) => (
                  <span
                    key={w.id}
                    className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-rose-800 ring-1 ring-rose-200"
                  >
                    {w.word} — {w.meaning}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {missedInRound.length > 0 && (
              <button
                type="button"
                onClick={startMissedOnlyRound}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700 sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                重練這 {missedInRound.length} 字
              </button>
            )}
            <button
              type="button"
              onClick={() => setRoundKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-800 sm:text-sm"
            >
              <RotateCw className="h-4 w-4" />
              再來一輪
            </button>
          </div>
        </div>
      ) : currentCard && mode === 'quiz' ? (
        /* ===== 4-CHOICE LISTENING QUIZ (SINGLE-SCREEN MOBILE) ===== */
        <div className="flex h-[calc(100dvh-14.5rem)] min-h-[400px] max-h-[600px] flex-col justify-between overflow-hidden rounded-3xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6 md:h-auto md:max-h-none">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span className="inline-flex items-center gap-1 font-semibold text-teal-800">
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              聽音四選一
            </span>
            <span className="font-mono-num">
              {index + 1} / {deck.length}｜對 {quizScore}
            </span>
          </div>

          <div className="my-2 flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => playAudio(currentCard.word)}
              className={`flex h-16 w-16 items-center justify-center rounded-full border-2 transition active:scale-95 sm:h-20 sm:w-20 ${
                isSpeaking
                  ? 'border-teal-500 bg-teal-600 text-white shadow-lg shadow-teal-600/20'
                  : 'border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100'
              }`}
              aria-label="播放單字發音"
            >
              <Volume2 className="h-7 w-7 sm:h-8 sm:w-8" />
            </button>

            {quizSelected !== null || !listeningFirst || peekWord ? (
              <div className="mt-2.5">
                <span className="text-2xl font-extrabold text-stone-900 sm:text-3xl">
                  {currentCard.word}
                </span>
                <span className="ml-2 rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600">
                  {currentCard.pos}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setPeekWord(true)}
                className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-600"
              >
                <Eye className="h-3.5 w-3.5" />
                偷看拼字
              </button>
            )}
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {quizOptions.map((opt, idx) => {
              const isPicked = quizSelected === idx;
              const isCorrectOpt = opt.id === currentCard.id;
              let btnClass =
                'border-stone-200 bg-white text-stone-800 hover:border-teal-400 hover:bg-teal-50/40';
              if (quizSelected !== null) {
                if (isCorrectOpt) {
                  btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold';
                } else if (isPicked) {
                  btnClass = 'border-rose-400 bg-rose-50 text-rose-900';
                } else {
                  btnClass = 'border-stone-100 bg-stone-50 text-stone-400';
                }
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={quizSelected !== null}
                  onClick={() => handleQuizSelect(idx)}
                  className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left text-sm transition ${btnClass}`}
                >
                  <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-stone-100 text-xs font-bold text-stone-600">
                    {idx + 1}
                  </span>
                  <span className="flex-1 leading-snug">{opt.meaning}</span>
                  {quizSelected !== null && isCorrectOpt && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  )}
                  {quizSelected !== null && isPicked && !isCorrectOpt && (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-3 shrink-0">
            {quizSelected !== null ? (
              <button
                type="button"
                onClick={() => advanceToNext(index + 1)}
                className="w-full rounded-2xl bg-stone-900 py-3.5 text-sm font-bold text-white hover:bg-stone-800"
              >
                {index + 1 < deck.length ? '下一題' : '查看本輪結果'}
              </button>
            ) : (
              <div className="py-2 text-center text-[11px] text-stone-400">
                聽完發音直接點選正確中文義
              </div>
            )}
          </div>
        </div>
      ) : currentCard ? (
        /* ===== SINGLE-SCREEN FLASHCARD EXTRA MODE ===== */
        <div className="flex h-[calc(100dvh-14.5rem)] min-h-[400px] max-h-[600px] flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm md:h-auto md:max-h-none">
          {/* Card Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-stone-100 px-4 py-2.5 sm:px-5">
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
            </div>
            <span className="font-mono-num text-xs font-semibold text-stone-500">
              {index + 1} / {deck.length}
            </span>
          </div>

          {/* Card Content (Fits cleanly inside viewport) */}
          <div className="flex flex-1 flex-col justify-center overflow-y-auto overscroll-contain px-5 py-4 sm:p-7">
            <div className="flex flex-col items-center text-center">
              <button
                type="button"
                onClick={() => playAudio(currentCard.word)}
                className={`flex h-16 w-16 items-center justify-center rounded-full border-2 transition active:scale-95 sm:h-20 sm:w-20 ${
                  isSpeaking
                    ? 'border-teal-500 bg-teal-600 text-white shadow-lg shadow-teal-600/20'
                    : 'border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100'
                }`}
                aria-label="播放單字發音"
              >
                <Volume2 className="h-7 w-7 sm:h-8 sm:w-8" />
              </button>

              {!flipped && listeningFirst && !peekWord ? (
                <div className="mt-4 space-y-2.5">
                  <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700">
                    <Headphones className="h-4 w-4 text-teal-700" />
                    聽發音回想字義
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setPeekWord(true)}
                      className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-600"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      偷看拼字
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3">
                  <div className="flex flex-wrap items-baseline justify-center gap-2">
                    <span className="text-2xl font-extrabold text-stone-900 sm:text-4xl">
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
                  {!flipped && listeningFirst && peekWord && (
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
                      onClick={() => playAudio(currentCard.example)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-teal-700 hover:bg-teal-50"
                      title="朗讀例句"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {currentCard.synonymTip && (
                  <div className="flex items-start gap-1.5 rounded-xl bg-teal-50/70 px-3 py-2 text-[11px] text-teal-900">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                    <span>{currentCard.synonymTip}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Fixed Bottom Thumb Action Dock (Unified 4-Level FSRS Rating) */}
          <div className="shrink-0 border-t border-stone-100 bg-white p-3.5 sm:px-6 sm:py-4">
            {flipped && previews ? (
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
                {RATING_CONFIG.map((btn) => (
                  <button
                    key={btn.rating}
                    type="button"
                    onClick={() => handleFlashcardRate(btn.rating)}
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
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 px-5 py-3.5 text-sm font-bold text-white transition active:scale-[0.99] hover:bg-stone-800"
              >
                <RotateCw className="h-4 w-4" />
                顯示答案
              </button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
