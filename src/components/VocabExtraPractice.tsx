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
import { speakText, stopSpeaking } from '../lib/speech';
import type { AccentOption, AppState, SpeechRate, VocabWord } from '../types/toeic';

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

function buildExtraQueue(
  mode: ExtraPracticeMode,
  learnedVocab: VocabWord[],
  vocabProgress: AppState['vocabProgress'],
  excludeIds: Set<string>,
  batchSize = 20
): { items: VocabWord[]; cycleReset: boolean } {
  if (learnedVocab.length === 0) return { items: [], cycleReset: false };

  const targetSize = mode === 'quiz' ? Math.min(15, learnedVocab.length) : Math.min(batchSize, learnedVocab.length);

  // Exclude words already practiced in previous rounds of this continuous session
  let candidates = learnedVocab.filter((w) => !excludeIds.has(w.id));
  let cycleReset = false;

  if (candidates.length === 0) {
    // Completed a full cycle through every learned word — reset cleanly for a fresh pass
    candidates = [...learnedVocab];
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
    // Shuffle the chosen slice so order isn't rigid, while never reusing excluded words
    return { items: shuffle(ordered.slice(0, targetSize)), cycleReset };
  }

  if (mode === 'recent') {
    ordered = [...candidates].sort((a, b) => {
      const ta = new Date(vocabProgress[a.id]?.lastReview || 0).getTime();
      const tb = new Date(vocabProgress[b.id]?.lastReview || 0).getTime();
      return tb - ta;
    });
    return { items: shuffle(ordered.slice(0, targetSize)), cycleReset };
  }

  if (mode === 'quiz') {
    ordered = [...candidates].sort((a, b) => {
      const da = vocabProgress[a.id]?.difficulty ?? 5;
      const db = vocabProgress[b.id]?.difficulty ?? 5;
      return db - da;
    });
    const topSlice = ordered.slice(0, Math.min(ordered.length, Math.max(targetSize, 25)));
    return { items: shuffle(topSlice).slice(0, targetSize), cycleReset };
  }

  // 'all-learned'
  return { items: shuffle(candidates).slice(0, targetSize), cycleReset };
}

const MODE_LABELS: Record<ExtraPracticeMode, string> = {
  hardest: '高難度已學字強化',
  recent: '今日／近期已學字複習',
  'all-learned': '全部已學字隨機加練',
  quiz: '已學單字・聽音四選一快刷',
};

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
  onLogExtraReview,
  onSwitchMode,
}: Props) {
  const seenInSessionRef = useRef<Set<string>>(new Set());
  const lastGestureSpokenRef = useRef<string | null>(null);
  const [roundKey, setRoundKey] = useState(0);
  const [cycleResetNotice, setCycleResetNotice] = useState(false);
  const [uniqueSessionCount, setUniqueSessionCount] = useState(0);
  const [queue, setQueue] = useState<VocabWord[]>(() =>
    buildExtraQueue(mode, learnedVocab, state.vocabProgress, seenInSessionRef.current).items
  );
  const [clearedCount, setClearedCount] = useState(0);
  const [retryCountMap, setRetryCountMap] = useState<Record<string, number>>({});
  const [loopedIds, setLoopedIds] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [peekWord, setPeekWord] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Quiz mode state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizMissedWords, setQuizMissedWords] = useState<VocabWord[]>([]);

  // Rebuild queue when mode or roundKey changes, excluding words already cleared this session
  useEffect(() => {
    const { items, cycleReset } = buildExtraQueue(
      mode,
      learnedVocab,
      state.vocabProgress,
      seenInSessionRef.current
    );
    if (cycleReset) {
      seenInSessionRef.current = new Set();
      setUniqueSessionCount(0);
    }
    setCycleResetNotice(cycleReset);
    setQueue(items);
    setClearedCount(0);
    setRetryCountMap({});
    setLoopedIds([]);
    setFlipped(false);
    setPeekWord(false);
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizMissedWords([]);
  }, [mode, roundKey, learnedVocab.length]);

  const currentCard = mode === 'quiz' ? queue[quizIndex] || null : queue[0] || null;
  const isFinished =
    mode === 'quiz'
      ? queue.length > 0 && quizIndex >= queue.length
      : queue.length === 0 && clearedCount > 0;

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

  // Auto-play audio when card changes (skip if already spoken synchronously inside tap gesture)
  useEffect(() => {
    setFlipped(false);
    setPeekWord(false);
    if (currentCard && autoPlayAudio) {
      const key = `${currentCard.id}-${quizIndex}`;
      if (lastGestureSpokenRef.current === key) {
        lastGestureSpokenRef.current = null;
        return;
      }
      const t = window.setTimeout(() => playAudio(currentCard.word), 180);
      return () => {
        window.clearTimeout(t);
        stopSpeaking();
      };
    }
    return () => stopSpeaking();
  }, [currentCard?.id, quizIndex, autoPlayAudio, playAudio]);

  // Generate 4 choices for quiz mode
  const quizOptions = useMemo(() => {
    if (mode !== 'quiz' || !currentCard) return [];
    const distractors = shuffle(
      allVocab.filter(
        (w) => w.id !== currentCard.id && w.meaning !== currentCard.meaning
      )
    ).slice(0, 3);
    return shuffle([currentCard, ...distractors]);
  }, [mode, currentCard?.id, allVocab]);

  const handleFlashcardPass = useCallback(() => {
    if (!currentCard) return;
    const nextCard = queue[1] || null;
    seenInSessionRef.current.add(currentCard.id);
    setUniqueSessionCount(seenInSessionRef.current.size);
    onLogExtraReview(currentCard.id, false);
    setClearedCount((c) => c + 1);
    setQueue((prev) => prev.slice(1));

    if (autoPlayAudio && nextCard) {
      lastGestureSpokenRef.current = `${nextCard.id}-${quizIndex}`;
      playAudio(nextCard.word);
    } else {
      stopSpeaking();
    }
  }, [currentCard, queue, quizIndex, autoPlayAudio, playAudio, onLogExtraReview]);

  const handleFlashcardAgain = useCallback(
    (scheduleTomorrow = false) => {
      if (!currentCard) return;
      const nextCard = queue[1] || null;
      const prevRetries = retryCountMap[currentCard.id] || 0;
      const nextRetries = prevRetries + 1;
      setRetryCountMap((prev) => ({ ...prev, [currentCard.id]: nextRetries }));
      setLoopedIds((prev) => (prev.includes(currentCard.id) ? prev : [...prev, currentCard.id]));

      // Cap in-round retries at 2 per word: on 2nd miss, schedule tomorrow & move on to avoid repetition fatigue
      if (nextRetries >= 2 || scheduleTomorrow) {
        seenInSessionRef.current.add(currentCard.id);
        setUniqueSessionCount(seenInSessionRef.current.size);
        onLogExtraReview(currentCard.id, true);
        setClearedCount((c) => c + 1);
        setQueue((prev) => prev.slice(1));
      } else {
        onLogExtraReview(currentCard.id, false);
        setQueue((prev) => {
          const [head, ...rest] = prev;
          if (!head) return prev;
          // Space retry 7 cards apart instead of 4 so it doesn't feel immediately repetitive
          const insertAt = Math.min(rest.length, 7);
          return [...rest.slice(0, insertAt), head, ...rest.slice(insertAt)];
        });
      }

      if (autoPlayAudio && nextCard) {
        lastGestureSpokenRef.current = `${nextCard.id}-${quizIndex}`;
        playAudio(nextCard.word);
      } else {
        stopSpeaking();
      }
    },
    [currentCard, queue, quizIndex, autoPlayAudio, playAudio, onLogExtraReview, retryCountMap]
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
        setQuizMissedWords((prev) => [...prev, currentCard]);
      }
    },
    [quizSelected, currentCard, quizOptions, onLogExtraReview]
  );

  const handleQuizNext = useCallback(() => {
    const nextIdx = quizIndex + 1;
    const nextCard = queue[nextIdx] || null;
    setQuizSelected(null);
    setQuizIndex(nextIdx);
    if (autoPlayAudio && nextCard) {
      lastGestureSpokenRef.current = `${nextCard.id}-${nextIdx}`;
      playAudio(nextCard.word);
    } else {
      stopSpeaking();
    }
  }, [quizIndex, queue, autoPlayAudio, playAudio]);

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
          handleQuizNext();
        }
      } else {
        if (e.code === 'Space') {
          e.preventDefault();
          setFlipped((f) => !f);
        } else if (flipped && e.key === '1') {
          e.preventDefault();
          handleFlashcardAgain(false);
        } else if (flipped && e.key === '2') {
          e.preventDefault();
          handleFlashcardPass();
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
    playAudio,
    handleFlashcardAgain,
    handleFlashcardPass,
    handleQuizSelect,
    handleQuizNext,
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
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onExit();
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            返回排程
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-950">
            <Flame className="h-3.5 w-3.5 text-amber-600" />
            自由加練：{MODE_LABELS[mode]}
          </span>
        </div>
        <span className="font-mono-num rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
          不重複進度：{uniqueSessionCount} / {learnedVocab.length} 字
        </span>
      </div>

      {cycleResetNotice && (
        <div className="rounded-2xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-900">
          你已完整不重複複習完一輪全部 {learnedVocab.length} 個已學單字！已為你重洗全新一輪。
        </div>
      )}

      {/* Mode Quick Switcher */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'hardest', label: '高難度強化', icon: Flame },
            { id: 'recent', label: '今日／近期舊字', icon: RotateCcw },
            { id: 'all-learned', label: '隨機抽舊字', icon: Shuffle },
            { id: 'quiz', label: '聽音四選一', icon: Zap },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSwitchMode(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                mode === item.id
                  ? 'bg-stone-900 text-white'
                  : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* FINISHED SUMMARY */}
      {isFinished ? (
        <div className="rounded-3xl border border-emerald-200 bg-white p-7 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-stone-900">本輪自由加練完成！</h2>

          {mode === 'quiz' ? (
            <>
              <div className="mt-4 inline-flex items-baseline gap-2 rounded-2xl bg-stone-50 px-6 py-3">
                <span className="font-mono-num text-3xl font-extrabold text-teal-700">
                  {Math.round((quizScore / Math.max(1, queue.length)) * 100)}%
                </span>
                <span className="text-xs text-stone-500">
                  （答對 {quizScore} / {queue.length} 題）
                </span>
              </div>
              {quizMissedWords.length > 0 && (
                <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50/60 p-4 text-left">
                  <div className="text-xs font-bold text-rose-900">
                    本輪答錯（已自動排進明天 FSRS 加強複習）：
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {quizMissedWords.map((w) => (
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
            </>
          ) : (
            <p className="mt-2 text-sm text-stone-600">
              這輪共鞏固了 <strong className="font-mono-num text-teal-700">{clearedCount}</strong> 個已學單字
              {loopedIds.length > 0
                ? `（其中 ${loopedIds.length} 個不熟字透過本輪迴圈成功記起來了！）`
                : '，記憶非常穩固！'}
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setRoundKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              <RotateCw className="h-4 w-4" />
              還有動力！再來一輪加練
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode(mode === 'quiz' ? 'hardest' : 'quiz')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
            >
              {mode === 'quiz' ? '換成翻卡強化高難度字' : '換玩聽音四選一快刷'}
            </button>
          </div>
        </div>
      ) : currentCard && mode === 'quiz' ? (
        /* ===== 4-CHOICE LISTENING QUIZ MODE ===== */
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span className="inline-flex items-center gap-1.5 font-semibold text-teal-800">
              <Zap className="h-3.5 w-3.5 text-amber-500" />
              聽音四選一快刷
            </span>
            <span className="font-mono-num">
              第 {quizIndex + 1} / {queue.length} 題｜答對 {quizScore}
            </span>
          </div>

          <div className="mt-5 flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => playAudio(currentCard.word)}
              className={`flex h-20 w-20 items-center justify-center rounded-full border-2 transition active:scale-95 ${
                isSpeaking
                  ? 'border-teal-500 bg-teal-600 text-white shadow-lg shadow-teal-600/20'
                  : 'border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100'
              }`}
              aria-label="播放單字發音"
            >
              <Volume2 className="h-8 w-8" />
            </button>

            {quizSelected !== null || !listeningFirst || peekWord ? (
              <div className="mt-4">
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
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-600 hover:bg-stone-100"
              >
                <Eye className="h-3.5 w-3.5" />
                偷看英文拼字
              </button>
            )}
          </div>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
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
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left text-sm transition ${btnClass}`}
                >
                  <span className="font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-stone-100 text-xs font-bold text-stone-600">
                    {idx + 1}
                  </span>
                  <span className="flex-1">{opt.meaning}</span>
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

          {quizSelected !== null && (
            <div className="mt-5 space-y-3 border-t border-stone-100 pt-4">
              <div className="rounded-xl bg-stone-50 p-3 text-xs leading-relaxed text-stone-700">
                <div className="font-semibold text-stone-900">{currentCard.example}</div>
                <div className="mt-0.5 text-stone-500">{currentCard.exampleZh}</div>
              </div>
              <button
                type="button"
                onClick={handleQuizNext}
                className="w-full rounded-2xl bg-stone-900 py-3.5 text-sm font-bold text-white hover:bg-stone-800"
              >
                {quizIndex + 1 < queue.length ? '下一題（Enter）' : '查看本輪測驗結果'}
              </button>
            </div>
          )}
        </div>
      ) : currentCard ? (
        /* ===== FLASHCARD EXTRA CRAM MODE ===== */
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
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
              {state.vocabProgress[currentCard.id] && (
                <span className="font-mono-num rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  難度 {state.vocabProgress[currentCard.id].difficulty.toFixed(1)}
                </span>
              )}
            </div>
            <span className="font-mono-num text-xs text-stone-400">
              本輪剩 {queue.length} 張｜已過關 {clearedCount}
            </span>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col items-center text-center">
              <button
                type="button"
                onClick={() => playAudio(currentCard.word)}
                className={`flex h-20 w-20 items-center justify-center rounded-full border-2 transition active:scale-95 ${
                  isSpeaking
                    ? 'border-teal-500 bg-teal-600 text-white shadow-lg shadow-teal-600/20'
                    : 'border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100'
                }`}
                aria-label="播放單字發音"
              >
                <Volume2 className="h-8 w-8" />
              </button>

              {!flipped && listeningFirst && !peekWord ? (
                <div className="mt-5 space-y-3">
                  <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700">
                    <Headphones className="h-4 w-4 text-teal-700" />
                    聽發音回想這個你背過的單字
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setPeekWord(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      偷看英文拼字
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-5">
                  <div className="flex flex-wrap items-baseline justify-center gap-2">
                    <span className="text-3xl font-extrabold text-stone-900 sm:text-4xl">
                      {currentCard.word}
                    </span>
                    <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600">
                      {currentCard.pos}
                    </span>
                  </div>
                  {!flipped && listeningFirst && peekWord && (
                    <button
                      type="button"
                      onClick={() => setPeekWord(false)}
                      className="mt-2 inline-flex items-center gap-1 text-xs text-stone-400"
                    >
                      <EyeOff className="h-3 w-3" />
                      隱藏拼字
                    </button>
                  )}
                </div>
              )}
            </div>

            {flipped ? (
              <div className="mt-7 space-y-4 border-t border-stone-100 pt-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-teal-800">{currentCard.meaning}</div>
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                    <BookMarked className="h-3.5 w-3.5 text-amber-600" />
                    常考搭配：{currentCard.collocation}
                  </div>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-stone-900">
                        {currentCard.example}
                      </div>
                      <div className="text-xs text-stone-500">{currentCard.exampleZh}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => playAudio(currentCard.example)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-teal-700 hover:bg-teal-50"
                      title="朗讀例句"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {currentCard.synonymTip && (
                  <div className="flex items-start gap-2 rounded-xl bg-teal-50/70 px-3.5 py-2.5 text-xs text-teal-900">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                    <span>{currentCard.synonymTip}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => handleFlashcardAgain(false)}
                    className="flex flex-col items-center rounded-2xl border border-rose-200 bg-rose-50 px-3 py-3 text-rose-900 transition hover:bg-rose-100"
                  >
                    <span className="text-sm font-bold">沒記熟，這輪再考（1）</span>
                    <span className="mt-0.5 text-[11px] opacity-75">
                      {(retryCountMap[currentCard.id] || 0) >= 1
                        ? '已重考過，點此直接排進明天'
                        : '隔 7 張後再出現（最多重考 1 次）'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleFlashcardPass}
                    className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-3 text-emerald-900 transition hover:bg-emerald-100"
                  >
                    <span className="text-sm font-bold">記熟了，過關！（2）</span>
                    <span className="mt-0.5 text-[11px] opacity-75">維持原 FSRS 排程</span>
                  </button>
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => handleFlashcardAgain(true)}
                    className="text-xs font-medium text-stone-400 underline-offset-2 hover:text-rose-600 hover:underline"
                  >
                    完全忘光了？順便把它排進明天 FSRS 複習
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 px-5 py-4 text-sm font-bold text-white transition hover:bg-stone-800"
                >
                  <RotateCw className="h-4 w-4" />
                  顯示字義與例句（Space）
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
