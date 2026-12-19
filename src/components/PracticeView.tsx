import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  Headphones,
  Layers,
  Play,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PART1_QUESTIONS } from '../data/part1';
import { PART2_QUESTIONS } from '../data/part2';
import { PART5_QUESTIONS } from '../data/part5';
import { WEEK1_TRIAL_PLAN } from '../data/week1Plan';
import {
  getPartCoverage,
  getQuestionDifficulty,
  pickMixedSession,
  pickSmartQuestions,
  type DifficultyFilter,
} from '../lib/questionPicker';
import { speakSequence, speakText, stopSpeaking } from '../lib/speech';
import type {
  AccentOption,
  AppState,
  MistakeReason,
  PracticePart,
  PracticeQuestion,
  SpeechRate,
  VocabWord,
} from '../types/toeic';
import { AudioControlsBar } from './AudioControlsBar';
import { Part1SceneIllustration } from './Part1SceneIllustration';
import { RichText } from './RichText';

export type PracticePreset =
  | { kind: 'trial'; day: number }
  | { kind: 'part'; part: PracticePart }
  | { kind: 'mistakes' };

interface Props {
  state: AppState;
  allVocab: VocabWord[];
  initialPreset: PracticePreset | null;
  onClearPreset: () => void;
  onRecordAttempt: (payload: {
    questionId: string;
    part: PracticePart;
    selected: number;
    correct: boolean;
    durationSec: number;
  }) => void;
  onUpdateMistakeReasons: (questionId: string, part: PracticePart, reasons: MistakeReason[]) => void;
  onMarkThreeStepComplete: (questionId: string) => void;
  onBookmarkMistake: (questionId: string, part: PracticePart) => void;
  onPinWordToFsrs: (wordId: string) => void;
  onUpdateSettings: (patch: Partial<AppState['settings']>) => void;
}

export const MISTAKE_REASON_LABELS: Record<MistakeReason, string> = {
  vocab: '單字不會',
  linking: '連音聽漏',
  homophone: '同音陷阱',
  grammar: '文法誤判',
  slow: '看太慢',
};

const ALL_QUESTIONS: PracticeQuestion[] = [
  ...PART1_QUESTIONS,
  ...PART2_QUESTIONS,
  ...PART5_QUESTIONS,
];

const QUESTION_MAP = new Map<string, PracticeQuestion>(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

type LastLauncher =
  | { type: 'part'; part: PracticePart; count: number; filter: DifficultyFilter }
  | { type: 'mixed'; count: 10 | 15; filter: DifficultyFilter }
  | { type: 'mistakes' }
  | null;

export function PracticeView({
  state,
  allVocab,
  initialPreset,
  onClearPreset,
  onRecordAttempt,
  onUpdateMistakeReasons,
  onMarkThreeStepComplete,
  onBookmarkMistake,
  onPinWordToFsrs,
  onUpdateSettings,
}: Props) {
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [pinnedWordIds, setPinnedWordIds] = useState<string[]>([]);
  const [sessionTitle, setSessionTitle] = useState<string | null>(null);
  const [lastLauncher, setLastLauncher] = useState<LastLauncher>(null);
  const [queue, setQueue] = useState<PracticeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [peekTextBeforeAnswer, setPeekTextBeforeAnswer] = useState(false);
  const [showMobileAudioOpts, setShowMobileAudioOpts] = useState(false);
  const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // 3-step listening review state
  const [reviewStep, setReviewStep] = useState<1 | 2 | 3>(1);
  const [threeStepDoneLocally, setThreeStepDoneLocally] = useState(false);

  // Session summary tracking
  const [sessionResults, setSessionResults] = useState<
    Array<{ questionId: string; correct: boolean; durationSec: number }>
  >([]);
  const [elapsedSec, setElapsedSec] = useState(0);
  const questionStartRef = useRef<number>(Date.now());

  const { accent, speechRate } = state.settings;
  const currentQuestion = queue[currentIndex] || null;
  const sessionFinished = sessionTitle !== null && queue.length > 0 && currentIndex >= queue.length;

  const startSession = useCallback(
    (title: string, questions: PracticeQuestion[], launcher: LastLauncher = null) => {
      stopSpeaking();
      setSessionTitle(title);
      setLastLauncher(launcher);
      setQueue(questions);
      setCurrentIndex(0);
      setSelectedChoice(null);
      setPeekTextBeforeAnswer(false);
      setReviewStep(1);
      setThreeStepDoneLocally(false);
      setSessionResults([]);
      setElapsedSec(0);
      questionStartRef.current = Date.now();
    },
    []
  );

  const launchSmartPart = useCallback(
    (part: PracticePart, count: number, filter: DifficultyFilter) => {
      const pool: PracticeQuestion[] =
        part === 'part1'
          ? PART1_QUESTIONS
          : part === 'part2'
          ? PART2_QUESTIONS
          : PART5_QUESTIONS;
      const { questions, unseenCount } = pickSmartQuestions(
        pool,
        state.attempts,
        count,
        filter
      );
      if (questions.length === 0) return;

      const partLabel =
        part === 'part1'
          ? 'Part 1 照片描述'
          : part === 'part2'
          ? 'Part 2 應答問題'
          : 'Part 5 單句填空';
      const diffLabel =
        filter === 'advanced'
          ? '600–700 進階'
          : filter === 'core'
          ? '基礎打底'
          : '全難度';
      const freshTag = unseenCount > 0 ? `含 ${unseenCount} 題全新` : '複習強化';

      startSession(
        `${partLabel}｜${diffLabel}（${questions.length} 題・${freshTag}）`,
        questions,
        { type: 'part', part, count, filter }
      );
    },
    [state.attempts, startSession]
  );

  const launchMixed = useCallback(
    (count: 10 | 15, filter: DifficultyFilter) => {
      const { questions, unseenCount } = pickMixedSession(
        PART1_QUESTIONS,
        PART2_QUESTIONS,
        PART5_QUESTIONS,
        state.attempts,
        count,
        filter
      );
      if (questions.length === 0) return;
      const diffLabel =
        filter === 'advanced'
          ? '600–700 進階'
          : filter === 'core'
          ? '基礎打底'
          : '全難度';
      startSession(
        `聽讀混搭實戰｜${diffLabel}（${questions.length} 題・含 ${unseenCount} 題全新）`,
        questions,
        { type: 'mixed', count, filter }
      );
    },
    [state.attempts, startSession]
  );

  // Trigger preset when navigated from TodayView or ReviewView
  useEffect(() => {
    if (!initialPreset) return;
    if (initialPreset.kind === 'trial') {
      const plan = WEEK1_TRIAL_PLAN.find((d) => d.day === initialPreset.day);
      if (plan) {
        if (plan.practicePart === 'mixed') {
          const { questions, unseenCount } = pickMixedSession(
            PART1_QUESTIONS,
            PART2_QUESTIONS,
            PART5_QUESTIONS,
            state.attempts,
            10,
            'all'
          );
          startSession(
            `第 1 週 Day ${plan.day}｜聽讀混搭（含 ${unseenCount} 題全新）`,
            questions,
            { type: 'mixed', count: 10, filter: 'all' }
          );
        } else if (plan.practicePart !== 'review') {
          const pool: PracticeQuestion[] =
            plan.practicePart === 'part1'
              ? PART1_QUESTIONS
              : plan.practicePart === 'part2'
              ? PART2_QUESTIONS
              : PART5_QUESTIONS;
          const { questions, unseenCount } = pickSmartQuestions(
            pool,
            state.attempts,
            plan.practiceCount,
            'all'
          );
          startSession(
            `第 1 週 Day ${plan.day}｜${plan.subtitle}（含 ${unseenCount} 題全新）`,
            questions,
            { type: 'part', part: plan.practicePart, count: plan.practiceCount, filter: 'all' }
          );
        }
      }
    } else if (initialPreset.kind === 'part') {
      launchSmartPart(initialPreset.part, initialPreset.part === 'part1' ? 6 : 10, difficultyFilter);
    } else if (initialPreset.kind === 'mistakes') {
      const unresolvedIds = Object.values(state.mistakes)
        .filter((m) => !m.resolved)
        .map((m) => m.questionId);
      const list = unresolvedIds
        .map((id) => QUESTION_MAP.get(id))
        .filter((q): q is PracticeQuestion => Boolean(q));
      if (list.length > 0) {
        startSession(`錯題專屬重練（${list.length} 題）`, list, { type: 'mistakes' });
      }
    }
    onClearPreset();
  }, [initialPreset, onClearPreset, startSession, launchSmartPart, difficultyFilter, state.attempts, state.mistakes]);

  // Elapsed timer per active unanswered question
  useEffect(() => {
    if (!currentQuestion || selectedChoice !== null || sessionFinished) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - questionStartRef.current) / 1000));
    }, 500);
    return () => window.clearInterval(id);
  }, [currentQuestion, selectedChoice, sessionFinished]);

  const playCurrentListening = useCallback(
    (q: PracticeQuestion) => {
      if (q.part === 'part5') return;
      setIsPlayingAudio(true);

      const labelRate = Math.min(speechRate, 0.95);

      if (q.part === 'part1') {
        const segments = q.statements.flatMap((stmt, idx) => [
          {
            id: `opt-${idx}`,
            text: `${OPTION_LETTERS[idx]}.`,
            pauseAfterMs: 450,
            rateOverride: labelRate,
          },
          {
            id: `opt-${idx}`,
            text: stmt,
            pauseAfterMs: 850,
          },
        ]);
        speakSequence(segments, {
          accent,
          rate: speechRate,
          onSegmentStart: (segId) => setActiveSegmentId(segId),
          onComplete: () => {
            setIsPlayingAudio(false);
            setActiveSegmentId(null);
          },
        });
      } else if (q.part === 'part2') {
        const segments = [
          { id: 'question', text: q.question, pauseAfterMs: 900 },
          ...q.choices.flatMap((c, idx) => [
            {
              id: `opt-${idx}`,
              text: `${OPTION_LETTERS[idx]}.`,
              pauseAfterMs: 450,
              rateOverride: labelRate,
            },
            {
              id: `opt-${idx}`,
              text: c,
              pauseAfterMs: 750,
            },
          ]),
        ];
        speakSequence(segments, {
          accent,
          rate: speechRate,
          onSegmentStart: (segId) => setActiveSegmentId(segId),
          onComplete: () => {
            setIsPlayingAudio(false);
            setActiveSegmentId(null);
          },
        });
      }
    },
    [accent, speechRate]
  );

  // Reset per-question UI & auto-play audio when question switches
  useEffect(() => {
    setSelectedChoice(null);
    setPeekTextBeforeAnswer(false);
    setReviewStep(1);
    setThreeStepDoneLocally(false);
    setElapsedSec(0);
    questionStartRef.current = Date.now();
    stopSpeaking();
    setIsPlayingAudio(false);
    setActiveSegmentId(null);

    if (currentQuestion && currentQuestion.part !== 'part5' && state.settings.autoPlayAudio) {
      const timer = window.setTimeout(() => {
        playCurrentListening(currentQuestion);
      }, 280);
      return () => {
        window.clearTimeout(timer);
        stopSpeaking();
      };
    }
    return () => stopSpeaking();
  }, [currentQuestion, playCurrentListening, state.settings.autoPlayAudio]);

  const handleSelectOption = (index: number) => {
    if (!currentQuestion || selectedChoice !== null) return;
    stopSpeaking();
    setIsPlayingAudio(false);
    setActiveSegmentId(null);

    const durationSec = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));
    const isCorrect = index === currentQuestion.answer;

    setSelectedChoice(index);
    setReviewStep(isCorrect ? 2 : 1);

    setSessionResults((prev) => [
      ...prev,
      { questionId: currentQuestion.id, correct: isCorrect, durationSec },
    ]);

    onRecordAttempt({
      questionId: currentQuestion.id,
      part: currentQuestion.part,
      selected: index,
      correct: isCorrect,
      durationSec,
    });
  };

  const handleNext = () => {
    stopSpeaking();
    setIsPlayingAudio(false);
    setActiveSegmentId(null);
    setCurrentIndex((i) => i + 1);
  };

  const playSingleLine = (text: string, segId: string) => {
    setActiveSegmentId(segId);
    setIsPlayingAudio(true);
    speakText(text, {
      accent,
      rate: speechRate,
      onEnd: () => {
        setIsPlayingAudio(false);
        setActiveSegmentId(null);
      },
      onError: () => {
        setIsPlayingAudio(false);
        setActiveSegmentId(null);
      },
    });
  };

  const vocabLookup = useMemo(() => {
    const map = new Map<string, VocabWord>();
    for (const w of allVocab) {
      map.set(w.word.toLowerCase(), w);
    }
    return map;
  }, [allVocab]);

  const matchedAnswerVocab = useMemo(() => {
    if (!currentQuestion || currentQuestion.part !== 'part5') return null;
    const raw = currentQuestion.choices[currentQuestion.answer].trim().toLowerCase();
    const candidates = [
      raw,
      raw.replace(/ed$/, ''),
      raw.replace(/ed$/, 'e'),
      raw.replace(/ing$/, ''),
      raw.replace(/ing$/, 'e'),
      raw.replace(/ly$/, ''),
      raw.replace(/s$/, ''),
    ];
    for (const c of candidates) {
      const hit = vocabLookup.get(c);
      if (hit) return hit;
    }
    return null;
  }, [currentQuestion, vocabLookup]);

  const unresolvedMistakeQuestions = useMemo(() => {
    return Object.values(state.mistakes)
      .filter((m) => !m.resolved)
      .map((m) => QUESTION_MAP.get(m.questionId))
      .filter((q): q is PracticeQuestion => Boolean(q));
  }, [state.mistakes]);

  const covP1 = useMemo(
    () => getPartCoverage(PART1_QUESTIONS, state.attempts, difficultyFilter),
    [state.attempts, difficultyFilter]
  );
  const covP2 = useMemo(
    () => getPartCoverage(PART2_QUESTIONS, state.attempts, difficultyFilter),
    [state.attempts, difficultyFilter]
  );
  const covP5 = useMemo(
    () => getPartCoverage(PART5_QUESTIONS, state.attempts, difficultyFilter),
    [state.attempts, difficultyFilter]
  );
  const totalCov = useMemo(
    () => getPartCoverage(ALL_QUESTIONS, state.attempts, difficultyFilter),
    [state.attempts, difficultyFilter]
  );

  // ===== LOBBY VIEW =====
  if (!sessionTitle || queue.length === 0) {
    return (
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-stone-900 sm:text-2xl">
              分項智慧刷題（共 {ALL_QUESTIONS.length} 題庫）
            </h1>
            <p className="mt-0.5 text-xs text-stone-500">
              自動優先抽取<strong>尚未寫過的新題</strong>，零重複；寫完後優先推送弱點題強化記憶。
            </p>
          </div>
          <AudioControlsBar
            accent={accent}
            rate={speechRate}
            onChangeAccent={(a: AccentOption) => onUpdateSettings({ accent: a })}
            onChangeRate={(r: SpeechRate) => onUpdateSettings({ speechRate: r })}
            compact
          />
        </div>

        {/* Difficulty Filter Strip */}
        <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-stone-700">
              <Flame className="h-3.5 w-3.5 text-amber-600" />
              難度區間：
            </span>
            {(
              [
                { id: 'advanced', label: '600–700 進階實戰 (150 題)' },
                { id: 'all', label: '全部題庫 (210 題)' },
                { id: 'core', label: '基礎打底 (60 題)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDifficultyFilter(opt.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  difficultyFilter === opt.id
                    ? 'bg-teal-700 text-white shadow-2xs'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="font-mono-num text-xs text-stone-500">
            此難度尚有 <strong className="text-teal-700">{totalCov.unseen}</strong> / {totalCov.total} 題全新未寫
          </div>
        </div>

        {/* Smart Practice Decks */}
        <div className="grid gap-4 md:grid-cols-3">
          {/* Part 1 */}
          <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                  ★★★ 必拿 5/6
                </span>
                <span className="font-mono-num text-xs font-semibold text-teal-700">
                  剩 {covP1.unseen} 題新題
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-stone-900">Part 1 照片描述</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                24 組離線場景圖＋30 題高頻考法，專攻進行被動陷阱、靜態空間動詞（line / rest on / overlook）與高階同義詞。
              </p>

              {/* Coverage Bar */}
              <div className="mt-4">
                <div className="flex justify-between text-[11px] text-stone-500">
                  <span>已刷進度</span>
                  <span className="font-mono-num">
                    {covP1.attempted} / {covP1.total} 題
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-100">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all"
                    style={{
                      width: `${Math.round((covP1.attempted / Math.max(1, covP1.total)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-1.5">
              {[6, 10, 15].map((cnt, idx) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => launchSmartPart('part1', cnt, difficultyFilter)}
                  className={`rounded-xl px-2 py-2.5 text-xs font-semibold transition ${
                    idx === 0
                      ? 'bg-teal-700 text-white hover:bg-teal-800'
                      : 'border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  抽 {cnt} 題
                </button>
              ))}
            </div>
          </div>

          {/* Part 2 */}
          <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                  ★★★ 必拿 18–20/25
                </span>
                <span className="font-mono-num text-xs font-semibold text-teal-700">
                  剩 {covP2.unseen} 題新題
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-stone-900">Part 2 應答問題</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                90 題全語音實戰！重度強化 600–700 常見的無 Because 間接回答、反問句、職場陳述與一字多義/同音誘答。
              </p>

              <div className="mt-4">
                <div className="flex justify-between text-[11px] text-stone-500">
                  <span>已刷進度</span>
                  <span className="font-mono-num">
                    {covP2.attempted} / {covP2.total} 題
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-100">
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all"
                    style={{
                      width: `${Math.round((covP2.attempted / Math.max(1, covP2.total)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-1.5">
              {[8, 12, 20].map((cnt, idx) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => launchSmartPart('part2', cnt, difficultyFilter)}
                  className={`rounded-xl px-2 py-2.5 text-xs font-semibold transition ${
                    idx === 0
                      ? 'bg-teal-700 text-white hover:bg-teal-800'
                      : 'border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  抽 {cnt} 題
                </button>
              ))}
            </div>
          </div>

          {/* Part 5 */}
          <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-800">
                  ★★★ 必拿 20–22/30
                </span>
                <span className="font-mono-num text-xs font-semibold text-teal-700">
                  剩 {covP5.unseen} 題新題
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-stone-900">Part 5 單句填空</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                90 題長句商務文法與語境字彙！涵蓋分詞、倒裝、虛擬語氣、連接副詞、長主詞一致與 650+ 核心固定搭配。
              </p>

              <div className="mt-4">
                <div className="flex justify-between text-[11px] text-stone-500">
                  <span>已刷進度</span>
                  <span className="font-mono-num">
                    {covP5.attempted} / {covP5.total} 題
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-stone-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{
                      width: `${Math.round((covP5.attempted / Math.max(1, covP5.total)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-1.5">
              {[8, 12, 20].map((cnt, idx) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => launchSmartPart('part5', cnt, difficultyFilter)}
                  className={`rounded-xl px-2 py-2.5 text-xs font-semibold transition ${
                    idx === 0
                      ? 'bg-stone-900 text-white hover:bg-stone-800'
                      : 'border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  抽 {cnt} 題
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Row: Mixed Exam Simulation + Mistake Retry */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-teal-200 bg-teal-50/50 p-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-teal-950">
                <Shuffle className="h-4 w-4 text-teal-700" />
                <span>聽讀混搭實戰（Part 1 + 2 + 5）</span>
              </div>
              <p className="mt-1 text-xs text-teal-900/80">
                模擬真實考場從聽力切到閱讀的節奏感，自動優先抽取全新題目。
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => launchMixed(10, difficultyFilter)}
                className="rounded-xl bg-teal-700 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-teal-800"
              >
                混搭 10 題
              </button>
              <button
                type="button"
                onClick={() => launchMixed(15, difficultyFilter)}
                className="rounded-xl border border-teal-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-50"
              >
                混搭 15 題
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50/60 p-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-rose-900">
                <RotateCcw className="h-4 w-4 text-rose-600" />
                <span>錯題專屬迴圈重練</span>
              </div>
              <p className="mt-1 text-xs text-rose-800/80">
                目前有 <strong className="font-mono-num">{unresolvedMistakeQuestions.length}</strong> 題待消滅錯題，週末集中清空提分最快。
              </p>
            </div>
            <button
              type="button"
              disabled={unresolvedMistakeQuestions.length === 0}
              onClick={() =>
                startSession(
                  `錯題專屬重練（${unresolvedMistakeQuestions.length} 題）`,
                  unresolvedMistakeQuestions,
                  { type: 'mistakes' }
                )
              }
              className="shrink-0 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              重刷未消滅錯題
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===== SESSION SUMMARY VIEW =====
  if (sessionFinished) {
    const correctCount = sessionResults.filter((r) => r.correct).length;
    const accuracy = Math.round((correctCount / Math.max(1, sessionResults.length)) * 100);
    const avgSec = Math.round(
      sessionResults.reduce((acc, r) => acc + r.durationSec, 0) /
        Math.max(1, sessionResults.length)
    );

    const canDrawNextFresh =
      lastLauncher && (lastLauncher.type === 'part' || lastLauncher.type === 'mixed');

    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-stone-200 bg-white p-7 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-stone-900">本回合刷題完成！</h2>
        <p className="mt-1 text-xs text-stone-500">{sessionTitle}</p>

        <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl bg-stone-50 p-4">
          <div>
            <div className="font-mono-num text-2xl font-bold text-teal-700">{accuracy}%</div>
            <div className="text-[11px] text-stone-500">本回答對率</div>
          </div>
          <div>
            <div className="font-mono-num text-2xl font-bold text-stone-900">
              {correctCount}/{sessionResults.length}
            </div>
            <div className="text-[11px] text-stone-500">答對題數</div>
          </div>
          <div>
            <div className="font-mono-num text-2xl font-bold text-stone-900">{avgSec}s</div>
            <div className="text-[11px] text-stone-500">平均作答秒數</div>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-stone-600">
          {accuracy >= 75
            ? '表現很穩！已達到多益 600–700 的安全線，趁手感正熱可以再抽一組新題，或明天繼續保持節奏。'
            : '這組 600–700 進階陷阱很有練到！答錯的題目都已自動存進錯題本，記得定期回來清空。'}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {canDrawNextFresh && (
            <button
              type="button"
              onClick={() => {
                if (lastLauncher.type === 'part') {
                  launchSmartPart(lastLauncher.part, lastLauncher.count, lastLauncher.filter);
                } else if (lastLauncher.type === 'mixed') {
                  launchMixed(lastLauncher.count, lastLauncher.filter);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              <Layers className="h-4 w-4" />
              再抽下一組全新題目
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setSessionTitle(null);
              setQueue([]);
            }}
            className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
          >
            回到刷題選單
          </button>
        </div>
      </div>
    );
  }

  // ===== ACTIVE QUESTION VIEW =====
  const isAnswered = selectedChoice !== null;
  const isCorrect = isAnswered && selectedChoice === currentQuestion.answer;
  const isListening = currentQuestion.part === 'part1' || currentQuestion.part === 'part2';
  const mistakeEntry = state.mistakes[currentQuestion.id];
  const selectedReasons = mistakeEntry?.reasons || [];
  const qDifficulty = getQuestionDifficulty(currentQuestion);

  const toggleReason = (reason: MistakeReason) => {
    const next = selectedReasons.includes(reason)
      ? selectedReasons.filter((r) => r !== reason)
      : [...selectedReasons, reason];
    onUpdateMistakeReasons(currentQuestion.id, currentQuestion.part, next);
  };

  const showTranscriptNow =
    !isListening || peekTextBeforeAnswer || (isAnswered && reviewStep === 2);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Top Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setSessionTitle(null);
              setQueue([]);
            }}
            className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100"
          >
            離開
          </button>
          <span className="text-xs font-bold text-stone-800 sm:text-sm">{sessionTitle}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
              qDifficulty === 'advanced'
                ? 'bg-amber-100 text-amber-900'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            {qDifficulty === 'advanced' ? '600–700 進階' : '基礎打底'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono-num inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-xs text-stone-600">
            <Clock className="h-3.5 w-3.5 text-stone-400" />
            {elapsedSec}s
          </span>
          <span className="font-mono-num text-xs font-bold text-teal-700">
            {currentIndex + 1} / {queue.length}
          </span>
        </div>
      </div>

      {/* Progress Track */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
        <div
          className="h-full rounded-full bg-teal-600 transition-all duration-300"
          style={{ width: `${((currentIndex + (isAnswered ? 1 : 0)) / queue.length) * 100}%` }}
        />
      </div>

      {/* Audio Bar for Listening Questions (Compact on Mobile to Avoid Vertical Scroll!) */}
      {isListening && (
        <div className="space-y-2 rounded-2xl border border-stone-200 bg-white p-2.5 sm:p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (isPlayingAudio) {
                    stopSpeaking();
                    setIsPlayingAudio(false);
                    setActiveSegmentId(null);
                  } else {
                    playCurrentListening(currentQuestion);
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition ${
                  isPlayingAudio
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-teal-700 hover:bg-teal-800'
                }`}
              >
                {isPlayingAudio ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    停止
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    播整題
                  </>
                )}
              </button>

              {!isAnswered && (
                <button
                  type="button"
                  onClick={() => setPeekTextBeforeAnswer((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {peekTextBeforeAnswer ? '藏文字' : '看文字'}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowMobileAudioOpts((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-semibold text-stone-600 md:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {speechRate}x
            </button>

            <div className="hidden md:block">
              <AudioControlsBar
                accent={accent}
                rate={speechRate}
                onChangeAccent={(a: AccentOption) => onUpdateSettings({ accent: a })}
                onChangeRate={(r: SpeechRate) => onUpdateSettings({ speechRate: r })}
                compact
              />
            </div>
          </div>

          {showMobileAudioOpts && (
            <div className="border-t border-stone-100 pt-2 md:hidden">
              <AudioControlsBar
                accent={accent}
                rate={speechRate}
                onChangeAccent={(a: AccentOption) => onUpdateSettings({ accent: a })}
                onChangeRate={(r: SpeechRate) => onUpdateSettings({ speechRate: r })}
                compact
              />
            </div>
          )}
        </div>
      )}

      {/* Main Question Card */}
      <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
        {/* PART 1 VISUAL */}
        {currentQuestion.part === 'part1' && (
          <div className="space-y-4">
            <Part1SceneIllustration sceneId={currentQuestion.sceneId} />
            <p className="text-center text-xs text-stone-500">
              仔細觀察圖片人物動作或靜態位置，聽完 (A)–(D) 選出最準確的描述。
            </p>
          </div>
        )}

        {/* PART 2 AUDIO PROMPT */}
        {currentQuestion.part === 'part2' && (
          <div className="rounded-2xl border border-teal-100 bg-teal-50/50 p-5 text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-teal-800 shadow-2xs">
              <Headphones className="h-3.5 w-3.5" />
              <span>Part 2 聽力應答（先抓開頭疑問詞或語氣）</span>
            </div>

            {showTranscriptNow ? (
              <div className="mt-4 space-y-1.5">
                <div className="flex items-center justify-center gap-2">
                  <p className="text-base font-bold text-stone-900 sm:text-lg">
                    {currentQuestion.question}
                  </p>
                  <button
                    type="button"
                    onClick={() => playSingleLine(currentQuestion.question, 'question')}
                    className="rounded-lg bg-white p-1.5 text-teal-700 shadow-2xs hover:bg-teal-100"
                    title="單獨重聽問句"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
                {isAnswered && (
                  <p className="text-xs text-stone-500">{currentQuestion.questionZh}</p>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                <div
                  className={`mx-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
                    activeSegmentId === 'question'
                      ? 'bg-teal-700 text-white'
                      : 'bg-white text-stone-600'
                  }`}
                >
                  <Volume2 className="h-4 w-4" />
                  {activeSegmentId === 'question'
                    ? '正在朗讀問句...'
                    : '盲聽模式（作答後展開逐字稿）'}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PART 5 SENTENCE */}
        {currentQuestion.part === 'part5' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
                Part 5 單句填空
              </span>
              {isAnswered && (
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                  考點：{currentQuestion.grammarTag}
                </span>
              )}
            </div>
            <p className="rounded-2xl bg-[#FAF9F6] p-5 text-base font-semibold leading-relaxed text-stone-900 sm:text-lg">
              {currentQuestion.sentence.split('____').map((chunk, i, arr) => (
                <span key={i}>
                  {chunk}
                  {i < arr.length - 1 && (
                    <span className="mx-1 inline-block min-w-[4.5rem] border-b-2 border-teal-600 px-2 text-center font-bold text-teal-700">
                      {isAnswered ? currentQuestion.choices[currentQuestion.answer] : '______'}
                    </span>
                  )}
                </span>
              ))}
            </p>
          </div>
        )}

        {/* OPTIONS LIST */}
        <div className="mt-5 grid gap-2.5">
          {(currentQuestion.part === 'part1'
            ? currentQuestion.statements
            : currentQuestion.choices
          ).map((text, idx) => {
            const letter = OPTION_LETTERS[idx];
            const isSpeakingThis = activeSegmentId === `opt-${idx}`;
            const isSelected = selectedChoice === idx;
            const isRightChoice = idx === currentQuestion.answer;

            let cardStyle =
              'border-stone-200 bg-white hover:border-teal-400 hover:bg-teal-50/30';
            if (isSpeakingThis && !isAnswered) {
              cardStyle = 'border-teal-500 bg-teal-50 ring-2 ring-teal-500/20';
            }
            if (isAnswered) {
              if (isRightChoice) {
                cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
              } else if (isSelected && !isRightChoice) {
                cardStyle = 'border-rose-400 bg-rose-50 text-rose-950';
              } else {
                cardStyle = 'border-stone-100 bg-stone-50/60 text-stone-500';
              }
            }

            const zhText =
              currentQuestion.part === 'part1'
                ? currentQuestion.statementsZh[idx]
                : currentQuestion.part === 'part2'
                ? currentQuestion.choicesZh[idx]
                : null;

            return (
              <div
                key={letter}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${cardStyle}`}
              >
                <button
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className="flex flex-1 items-start gap-3 text-left disabled:cursor-default"
                >
                  <span
                    className={`font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                      isAnswered && isRightChoice
                        ? 'bg-emerald-600 text-white'
                        : isAnswered && isSelected
                        ? 'bg-rose-600 text-white'
                        : isSpeakingThis
                        ? 'bg-teal-700 text-white'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {letter}
                  </span>

                  <div className="flex-1 pt-0.5">
                    {showTranscriptNow ? (
                      <>
                        <div className="text-sm font-semibold leading-snug">{text}</div>
                        {isAnswered && zhText && (
                          <div className="mt-0.5 text-xs opacity-75">{zhText}</div>
                        )}
                      </>
                    ) : (
                      <div className="text-sm font-medium text-stone-500">
                        {isSpeakingThis ? `正在播放選項 (${letter})...` : `選項 (${letter}) — 點擊選擇`}
                      </div>
                    )}
                  </div>
                </button>

                {isListening && isAnswered && (
                  <button
                    type="button"
                    onClick={() => playSingleLine(text, `opt-${idx}`)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-teal-700 hover:bg-teal-50"
                    title={`重聽選項 (${letter})`}
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* POST-ANSWER FEEDBACK & 3-STEP LISTENING REVIEW */}
        {isAnswered && (
          <div className="mt-6 space-y-4 border-t border-stone-100 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {isCorrect ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    答對了！正確答案 ({OPTION_LETTERS[currentQuestion.answer]})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                    <XCircle className="h-4 w-4" />
                    答錯了，正確答案是 ({OPTION_LETTERS[currentQuestion.answer]})（已自動收入錯題本）
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {matchedAnswerVocab && (
                  <button
                    type="button"
                    disabled={pinnedWordIds.includes(matchedAnswerVocab.id)}
                    onClick={() => {
                      onPinWordToFsrs(matchedAnswerVocab.id);
                      setPinnedWordIds((prev) => [...prev, matchedAnswerVocab.id]);
                    }}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      pinnedWordIds.includes(matchedAnswerVocab.id)
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100'
                    }`}
                  >
                    <Headphones className="h-3.5 w-3.5" />
                    {pinnedWordIds.includes(matchedAnswerVocab.id)
                      ? `✓ 已將「${matchedAnswerVocab.word}」置頂進今日單字卡`
                      : `+ 將「${matchedAnswerVocab.word}」送進今日單字卡`}
                  </button>
                )}

                {isCorrect && !mistakeEntry && (
                  <button
                    type="button"
                    onClick={() => onBookmarkMistake(currentQuestion.id, currentQuestion.part)}
                    className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-600 hover:bg-amber-50 hover:text-amber-800"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    靠猜對的？加入錯題本
                  </button>
                )}
              </div>
            </div>

            {isListening && (
              <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-teal-900">
                    聽力三步檢討法（不要只看中文翻譯！）
                  </div>
                  <div className="flex items-center gap-1">
                    {[
                      { step: 1 as const, label: '1. 盲聽重播' },
                      { step: 2 as const, label: '2. 對逐字稿' },
                      { step: 3 as const, label: '3. 關字確認' },
                    ].map((s) => (
                      <button
                        key={s.step}
                        type="button"
                        onClick={() => setReviewStep(s.step)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                          reviewStep === s.step
                            ? 'bg-teal-700 text-white'
                            : 'bg-white text-stone-600 hover:bg-teal-100'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {reviewStep === 1 && (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-teal-900/80">
                      先不看英文逐字稿，再盲聽一次試著抓出剛剛聽漏的疑問詞或動詞！
                    </p>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => playCurrentListening(currentQuestion)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        盲聽重播
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewStep(2)}
                        className="rounded-xl border border-teal-300 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50"
                      >
                        展開逐字稿 →
                      </button>
                    </div>
                  </div>
                )}

                {reviewStep === 2 && (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-teal-900/80">
                      對照上方展開的英文逐字稿，點擊每個選項右側喇叭單句重聽，抓出連音與陷阱字。
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setReviewStep(3);
                        playCurrentListening(currentQuestion);
                      }}
                      className="shrink-0 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      步驟 3：關字再聽確認 →
                    </button>
                  </div>
                )}

                {reviewStep === 3 && (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-teal-900/80">
                      已重新隱藏英文文字！再聽一次，確認耳朵真的能直接辨識每個關鍵字。
                    </p>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => playCurrentListening(currentQuestion)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        再聽一次
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setThreeStepDoneLocally(true);
                          onMarkThreeStepComplete(currentQuestion.id);
                        }}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition ${
                          threeStepDoneLocally || mistakeEntry?.threeStepCompleted
                            ? 'bg-emerald-600'
                            : 'bg-teal-700 hover:bg-teal-800'
                        }`}
                      >
                        {threeStepDoneLocally || mistakeEntry?.threeStepCompleted
                          ? '✓ 已完成三步檢討'
                          : '我完全聽懂了 ✓'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Explanation Box */}
            <div className="space-y-2.5 rounded-2xl bg-[#FAF9F6] p-4 text-xs leading-relaxed text-stone-700">
              {currentQuestion.part === 'part5' ? (
                <>
                  <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-2.5 text-amber-950">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <strong>速解技巧：</strong>
                      <RichText text={currentQuestion.fastTip} />
                    </div>
                  </div>
                  <div>
                    <strong>整句翻譯：</strong>
                    {currentQuestion.translationZh}
                  </div>
                  <div>
                    <strong>詳解：</strong>
                    <RichText text={currentQuestion.explanationZh} />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-2.5 text-amber-950">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <strong>考點與陷阱：</strong>
                      <RichText text={currentQuestion.trapTip} />
                    </div>
                  </div>
                  {currentQuestion.part === 'part1' && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-stone-600">必背動詞：</span>
                      {currentQuestion.keyVerbs.map((v) => (
                        <span
                          key={v}
                          className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-teal-800 ring-1 ring-stone-200"
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  )}
                  {currentQuestion.part === 'part2' && currentQuestion.trapWords.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-stone-600">
                        題型：{currentQuestion.questionType}｜干擾字：
                      </span>
                      {currentQuestion.trapWords.map((w) => (
                        <span
                          key={w}
                          className="rounded-full bg-rose-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-rose-700 ring-1 ring-rose-200"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                  )}
                  <div>
                    <strong>解析：</strong>
                    <RichText text={currentQuestion.explanationZh} />
                  </div>
                </>
              )}
            </div>

            {(!isCorrect || mistakeEntry) && (
              <div className="rounded-2xl border border-stone-200 p-3.5">
                <div className="text-xs font-semibold text-stone-700">
                  標記錯因（幫你在第 1 週復盤看出最大痛點）：
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(Object.keys(MISTAKE_REASON_LABELS) as MistakeReason[]).map((reason) => {
                    const active = selectedReasons.includes(reason);
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => toggleReason(reason)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          active
                            ? 'bg-rose-600 text-white shadow-2xs'
                            : 'border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {MISTAKE_REASON_LABELS[reason]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-stone-800 active:scale-[0.99]"
            >
              <span>{currentIndex + 1 < queue.length ? '下一題' : '查看本回合結算'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
