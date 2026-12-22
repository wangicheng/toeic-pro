import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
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
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PART1_QUESTIONS } from '../data/part1';
import { PART2_QUESTIONS } from '../data/part2';
import { PART5_QUESTIONS } from '../data/part5';
import { PART6_QUESTIONS } from '../data/part6';
import {
  getPartCoverage,
  pickMixedSession,
  pickSmartPart6Passages,
  pickSmartQuestions,
  type DifficultyFilter,
} from '../lib/questionPicker';
import { ACCENT_LABELS, speakSequence, speakText, stopSpeaking } from '../lib/speech';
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
  | { kind: 'part'; part: PracticePart }
  | { kind: 'mixed' }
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
  ...PART6_QUESTIONS,
];

const ALL_ACCENTS: AccentOption[] = ['en-US', 'en-GB', 'en-AU'];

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
  const [part2ExamMode, setPart2ExamMode] = useState(false);
  const [questionAccent, setQuestionAccent] = useState<AccentOption>(state.settings.accent);
  const [hasPlayedExamAudio, setHasPlayedExamAudio] = useState(false);
  const [examCountdown, setExamCountdown] = useState<number | null>(null);
  const [showPart6Zh, setShowPart6Zh] = useState(false);
  const [passageAnswers, setPassageAnswers] = useState<
    Record<string, { selected: number; correct: boolean }>
  >({});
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
      setPassageAnswers({});
      setShowPart6Zh(false);
      setElapsedSec(0);
      questionStartRef.current = Date.now();
    },
    []
  );

  const launchSmartPart = useCallback(
    (part: PracticePart, count: number, filter: DifficultyFilter) => {
      if (part === 'part6') {
        const { questions } = pickSmartPart6Passages(
          PART6_QUESTIONS,
          state.attempts,
          count,
          filter
        );
        if (questions.length === 0) return;
        const passageNum = Math.ceil(questions.length / 4);
        startSession(`Part 6（${passageNum} 篇 · ${questions.length} 題）`, questions, {
          type: 'part',
          part,
          count,
          filter,
        });
        return;
      }

      const pool: PracticeQuestion[] =
        part === 'part1'
          ? PART1_QUESTIONS
          : part === 'part2'
          ? PART2_QUESTIONS
          : PART5_QUESTIONS;
      const { questions } = pickSmartQuestions(
        pool,
        state.attempts,
        count,
        filter
      );
      if (questions.length === 0) return;

      const partLabel =
        part === 'part1'
          ? 'Part 1'
          : part === 'part2'
          ? 'Part 2'
          : 'Part 5';

      startSession(`${partLabel}（${questions.length} 題）`, questions, {
        type: 'part',
        part,
        count,
        filter,
      });
    },
    [state.attempts, startSession]
  );

  const launchMixed = useCallback(
    (count: 10 | 15, filter: DifficultyFilter) => {
      const { questions } = pickMixedSession(
        PART1_QUESTIONS,
        PART2_QUESTIONS,
        PART5_QUESTIONS,
        state.attempts,
        count,
        filter
      );
      if (questions.length === 0) return;
      startSession(`聽讀混搭（${questions.length} 題）`, questions, {
        type: 'mixed',
        count,
        filter,
      });
    },
    [state.attempts, startSession]
  );

  // Trigger preset when navigated from TodayView or ReviewView
  useEffect(() => {
    if (!initialPreset) return;
    if (initialPreset.kind === 'mixed') {
      launchMixed(10, difficultyFilter);
    } else if (initialPreset.kind === 'part') {
      launchSmartPart(
        initialPreset.part,
        initialPreset.part === 'part6' ? 2 : initialPreset.part === 'part1' ? 6 : 8,
        difficultyFilter
      );
    } else if (initialPreset.kind === 'mistakes') {
      const unresolvedIds = Object.values(state.mistakes)
        .filter((m) => !m.resolved)
        .map((m) => m.questionId);
      const list = unresolvedIds
        .map((id) => QUESTION_MAP.get(id))
        .filter((q): q is PracticeQuestion => Boolean(q));
      if (list.length > 0) {
        startSession(`錯題重練（${list.length} 題）`, list, { type: 'mistakes' });
      }
    }
    onClearPreset();
  }, [initialPreset, onClearPreset, startSession, launchSmartPart, launchMixed, difficultyFilter, state.mistakes]);

  // Elapsed timer per active unanswered question
  useEffect(() => {
    if (!currentQuestion || selectedChoice !== null || sessionFinished) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - questionStartRef.current) / 1000));
    }, 500);
    return () => window.clearInterval(id);
  }, [currentQuestion, selectedChoice, sessionFinished]);

  const playCurrentListening = useCallback(
    (q: PracticeQuestion, overrideAccent?: AccentOption, isExamPlay = false) => {
      if (q.part !== 'part1' && q.part !== 'part2') return;
      setIsPlayingAudio(true);

      const useAccent = overrideAccent ?? accent;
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
          accent: useAccent,
          rate: speechRate,
          onSegmentStart: (segId) => setActiveSegmentId(segId),
          onComplete: () => {
            setIsPlayingAudio(false);
            setActiveSegmentId(null);
          },
        });
      } else if (q.part === 'part2') {
        const segments = [
          { id: 'question', text: q.question, pauseAfterMs: isExamPlay ? 700 : 900 },
          ...q.choices.flatMap((c, idx) => [
            {
              id: `opt-${idx}`,
              text: `${OPTION_LETTERS[idx]}.`,
              pauseAfterMs: 420,
              rateOverride: labelRate,
            },
            {
              id: `opt-${idx}`,
              text: c,
              pauseAfterMs: isExamPlay ? 650 : 750,
            },
          ]),
        ];
        speakSequence(segments, {
          accent: useAccent,
          rate: speechRate,
          onSegmentStart: (segId) => setActiveSegmentId(segId),
          onComplete: () => {
            setIsPlayingAudio(false);
            setActiveSegmentId(null);
            if (isExamPlay) {
              setHasPlayedExamAudio(true);
              setExamCountdown(5);
            }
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
    setHasPlayedExamAudio(false);
    setExamCountdown(null);
    setShowPart6Zh(false);
    questionStartRef.current = Date.now();
    stopSpeaking();
    setIsPlayingAudio(false);
    setActiveSegmentId(null);

    const isListeningQ =
      currentQuestion && (currentQuestion.part === 'part1' || currentQuestion.part === 'part2');
    const isExamP2 = Boolean(part2ExamMode && currentQuestion?.part === 'part2');
    const nextAccent: AccentOption = isExamP2
      ? ALL_ACCENTS[Math.floor(Math.random() * ALL_ACCENTS.length)]
      : accent;
    setQuestionAccent(nextAccent);

    if (isListeningQ && (state.settings.autoPlayAudio || isExamP2)) {
      const timer = window.setTimeout(() => {
        playCurrentListening(currentQuestion, nextAccent, isExamP2);
      }, 280);
      return () => {
        window.clearTimeout(timer);
        stopSpeaking();
      };
    }
    return () => stopSpeaking();
  }, [currentQuestion, playCurrentListening, state.settings.autoPlayAudio, part2ExamMode, accent]);

  // Part 2 Exam Mode 5-second answer countdown after audio ends
  useEffect(() => {
    if (
      !part2ExamMode ||
      currentQuestion?.part !== 'part2' ||
      selectedChoice !== null ||
      examCountdown === null ||
      examCountdown <= 0
    ) {
      return;
    }
    const t = window.setTimeout(() => {
      setExamCountdown((c) => (c !== null && c > 0 ? c - 1 : 0));
    }, 1000);
    return () => window.clearTimeout(t);
  }, [part2ExamMode, currentQuestion?.part, selectedChoice, examCountdown]);

  const handleSelectOption = (index: number) => {
    if (!currentQuestion || selectedChoice !== null) return;
    stopSpeaking();
    setIsPlayingAudio(false);
    setActiveSegmentId(null);

    const durationSec = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));
    const isCorrect = index === currentQuestion.answer;

    setSelectedChoice(index);
    setReviewStep(isCorrect ? 2 : 1);
    setExamCountdown(null);

    if (currentQuestion.part === 'part6') {
      setPassageAnswers((prev) => ({
        ...prev,
        [`${currentQuestion.passageId}-${currentQuestion.blankNumber}`]: {
          selected: index,
          correct: isCorrect,
        },
      }));
    }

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
      accent: part2ExamMode && currentQuestion?.part === 'part2' ? questionAccent : accent,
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
    if (!currentQuestion) return null;
    if (
      currentQuestion.part !== 'part5' &&
      !(currentQuestion.part === 'part6' && !currentQuestion.isSentenceInsertion)
    ) {
      return null;
    }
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
  const covP6 = useMemo(
    () => getPartCoverage(PART6_QUESTIONS, state.attempts, difficultyFilter),
    [state.attempts, difficultyFilter]
  );
  const totalCov = useMemo(
    () => getPartCoverage(ALL_QUESTIONS, state.attempts, difficultyFilter),
    [state.attempts, difficultyFilter]
  );
  const diffCounts = useMemo(() => {
    let core = 0;
    let advanced = 0;
    for (const q of ALL_QUESTIONS) {
      if ((q.difficulty ?? 'core') === 'advanced') advanced += 1;
      else core += 1;
    }
    return { all: ALL_QUESTIONS.length, core, advanced };
  }, []);

  // ===== LOBBY VIEW (Clean & Compact — Zero Pill Crowding) =====
  if (!sessionTitle || queue.length === 0) {
    const partCards = [
      {
        part: 'part1' as const,
        title: 'Part 1 照片描述',
        cov: covP1,
        buttons: [
          { count: 6, label: '開始 6 題' },
          { count: 12, label: '開始 12 題' },
        ],
        barClass: 'bg-amber-500',
        primaryClass: 'bg-teal-700 text-white hover:bg-teal-800',
      },
      {
        part: 'part2' as const,
        title: 'Part 2 應答問題',
        cov: covP2,
        buttons: [
          { count: 10, label: '開始 10 題' },
          { count: 15, label: '開始 15 題' },
        ],
        barClass: 'bg-teal-600',
        primaryClass: 'bg-teal-700 text-white hover:bg-teal-800',
      },
      {
        part: 'part5' as const,
        title: 'Part 5 單句填空',
        cov: covP5,
        buttons: [
          { count: 10, label: '開始 10 題' },
          { count: 15, label: '開始 15 題' },
        ],
        barClass: 'bg-indigo-600',
        primaryClass: 'bg-stone-900 text-white hover:bg-stone-800',
      },
      {
        part: 'part6' as const,
        title: 'Part 6 短文填空',
        cov: covP6,
        buttons: [
          { count: 2, label: '開始 2 篇（8 題）' },
          { count: 4, label: '開始 4 篇（16 題）' },
        ],
        barClass: 'bg-emerald-600',
        primaryClass: 'bg-stone-900 text-white hover:bg-stone-800',
      },
    ];

    return (
      <div className="space-y-4">
        {/* Clean Single-Row Header + Difficulty Select */}
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-stone-900 sm:text-xl">分項刷題</h1>
            <p className="font-mono-num text-xs text-stone-500">
              未練 {totalCov.unseen} / {totalCov.total} 題
            </p>
          </div>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as DifficultyFilter)}
            aria-label="選擇難度"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-800 shadow-2xs"
          >
            <option value="all">全部難度（{diffCounts.all} 題）</option>
            <option value="advanced">進階題（{diffCounts.advanced} 題）</option>
            <option value="core">基礎題（{diffCounts.core} 題）</option>
          </select>
        </div>

        {/* 4 Clean Part Cards (2x2 Grid) */}
        <div className="grid gap-3 md:grid-cols-2">
          {partCards.map((card) => (
            <div
              key={card.part}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-stone-900">{card.title}</h2>
                  <span className="font-mono-num text-xs text-stone-500">
                    {card.cov.attempted}/{card.cov.total}
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-stone-100">
                  <div
                    className={`h-full rounded-full transition-all ${card.barClass}`}
                    style={{
                      width: `${Math.round((card.cov.attempted / Math.max(1, card.cov.total)) * 100)}%`,
                    }}
                  />
                </div>

                {card.part === 'part2' && (
                  <label className="mt-3 flex cursor-pointer items-center justify-between rounded-xl border border-stone-100 bg-stone-50/80 px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-stone-700">
                      <Zap className="h-3.5 w-3.5 text-amber-600" />
                      實戰盲聽（3 國口音・限播一次・5s）
                    </span>
                    <input
                      type="checkbox"
                      checked={part2ExamMode}
                      onChange={(e) => setPart2ExamMode(e.target.checked)}
                      className="h-4 w-4 accent-teal-700"
                    />
                  </label>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {card.buttons.map((btn, idx) => (
                  <button
                    key={btn.count}
                    type="button"
                    disabled={card.cov.total === 0}
                    onClick={() => launchSmartPart(card.part, btn.count, difficultyFilter)}
                    className={`rounded-xl py-2.5 text-xs font-semibold transition disabled:opacity-40 ${
                      idx === 0
                        ? card.primaryClass
                        : 'border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Compact Mixed + Mistakes Row */}
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => launchMixed(10, difficultyFilter)}
            className="flex items-center justify-between rounded-2xl border border-teal-200 bg-teal-50/60 px-4 py-3.5 text-left transition hover:bg-teal-50"
          >
            <span className="flex items-center gap-2 text-sm font-bold text-teal-950">
              <Shuffle className="h-4 w-4 text-teal-700" />
              聽讀混搭（10 題）
            </span>
            <ArrowRight className="h-4 w-4 text-teal-700" />
          </button>

          <button
            type="button"
            disabled={unresolvedMistakeQuestions.length === 0}
            onClick={() =>
              startSession(
                `錯題重練（${unresolvedMistakeQuestions.length} 題）`,
                unresolvedMistakeQuestions,
                { type: 'mistakes' }
              )
            }
            className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50/60 px-4 py-3.5 text-left transition hover:bg-rose-50 disabled:opacity-45"
          >
            <span className="flex items-center gap-2 text-sm font-bold text-rose-900">
              <RotateCcw className="h-4 w-4 text-rose-600" />
              重練錯題（{unresolvedMistakeQuestions.length} 題）
            </span>
            <ArrowRight className="h-4 w-4 text-rose-600" />
          </button>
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
            ? '本回合表現很穩！趁手感正熱可以再抽下一組新題，或稍後繼續保持節奏。'
            : '答錯的題目已自動存進錯題本，記得定期回來重練以強化弱點。'}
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
  const isExamPart2 = part2ExamMode && currentQuestion.part === 'part2';
  const mistakeEntry = state.mistakes[currentQuestion.id];
  const selectedReasons = mistakeEntry?.reasons || [];

  const toggleReason = (reason: MistakeReason) => {
    const next = selectedReasons.includes(reason)
      ? selectedReasons.filter((r) => r !== reason)
      : [...selectedReasons, reason];
    onUpdateMistakeReasons(currentQuestion.id, currentQuestion.part, next);
  };

  const showTranscriptNow =
    !isListening || (!isExamPart2 && peekTextBeforeAnswer) || (isAnswered && reviewStep === 2);

  const paceWarning =
    !isAnswered &&
    ((currentQuestion.part === 'part5' && elapsedSec > 20) ||
      (currentQuestion.part === 'part6' && elapsedSec > 30));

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
        </div>

        <div className="flex items-center gap-2.5">
          {isExamPart2 && !isAnswered && examCountdown !== null && (
            <span
              className={`font-mono-num inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                examCountdown === 0
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {examCountdown === 0 ? '已超時' : `剩 ${examCountdown}s`}
            </span>
          )}
          <span
            className={`font-mono-num inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
              paceWarning
                ? 'bg-amber-100 font-bold text-amber-800'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            <Clock className="h-3.5 w-3.5 opacity-70" />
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
                disabled={isExamPart2 && !isAnswered && hasPlayedExamAudio && !isPlayingAudio}
                onClick={() => {
                  if (isPlayingAudio) {
                    stopSpeaking();
                    setIsPlayingAudio(false);
                    setActiveSegmentId(null);
                  } else {
                    playCurrentListening(
                      currentQuestion,
                      isExamPart2 ? questionAccent : accent,
                      isExamPart2 && !isAnswered
                    );
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition disabled:cursor-not-allowed disabled:bg-stone-300 ${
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
                ) : isExamPart2 && !isAnswered && hasPlayedExamAudio ? (
                  <>
                    <Zap className="h-3.5 w-3.5" />
                    實戰限播一次
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    播整題
                  </>
                )}
              </button>

              {!isAnswered && !isExamPart2 && (
                <button
                  type="button"
                  onClick={() => setPeekTextBeforeAnswer((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {peekTextBeforeAnswer ? '藏文字' : '看文字'}
                </button>
              )}

              {isExamPart2 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
                  <Zap className="h-3 w-3" />
                  {isAnswered
                    ? `實戰 · ${ACCENT_LABELS[questionAccent].short}`
                    : '實戰盲聽'}
                </span>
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

        {/* PART 6 PASSAGE COMPLETION */}
        {currentQuestion.part === 'part6' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <FileText className="h-3.5 w-3.5" />
                  Part 6 · {currentQuestion.documentType}
                </span>
                <span className="font-mono-num rounded-full bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-700">
                  第 {currentQuestion.blankNumber} / 4 格
                </span>
                {currentQuestion.isSentenceInsertion && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                    句子插入題
                  </span>
                )}
              </div>
              {isAnswered && (
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
                  考點：{currentQuestion.grammarTag}
                </span>
              )}
            </div>

            <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] p-4 sm:p-5">
              <div className="border-b border-stone-200/80 pb-2.5">
                <div className="text-sm font-bold text-stone-900 sm:text-base">
                  {currentQuestion.title}
                </div>
                {currentQuestion.meta.length > 0 && (
                  <div className="mt-1.5 space-y-0.5 text-xs text-stone-500">
                    {currentQuestion.meta.map((line, idx) => (
                      <div key={idx}>{line}</div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-3 space-y-3 text-sm leading-relaxed text-stone-800 sm:text-[15px]">
                {currentQuestion.body.split('\n\n').map((para, pIdx) => {
                  const parts = para.split(/(____\[\d\]____)/g);
                  return (
                    <p key={pIdx}>
                      {parts.map((partStr, sIdx) => {
                        const match = /^____\[(\d)\]____$/.exec(partStr);
                        if (!match) return <span key={sIdx}>{partStr}</span>;
                        const bn = Number(match[1]);
                        const isActive = bn === currentQuestion.blankNumber;
                        const priorKey = `${currentQuestion.passageId}-${bn}`;
                        const priorAns = passageAnswers[priorKey];
                        const linkedQ = queue.find(
                          (q) =>
                            q.part === 'part6' &&
                            q.passageId === currentQuestion.passageId &&
                            q.blankNumber === bn
                        );

                        if (isActive && isAnswered) {
                          return (
                            <span
                              key={sIdx}
                              className="mx-1 inline rounded-md bg-emerald-100 px-1.5 py-0.5 font-bold text-emerald-900 ring-1 ring-emerald-300"
                            >
                              [{bn}] {currentQuestion.choices[currentQuestion.answer]}
                            </span>
                          );
                        }
                        if (isActive) {
                          return (
                            <span
                              key={sIdx}
                              className="mx-1 inline-block rounded-md bg-teal-700 px-2.5 py-0.5 font-mono text-xs font-bold text-white shadow-2xs"
                            >
                              [{bn}] ______
                            </span>
                          );
                        }
                        if (priorAns && linkedQ && linkedQ.part === 'part6') {
                          return (
                            <span
                              key={sIdx}
                              className={`mx-1 inline rounded-md px-1.5 py-0.5 font-medium ${
                                priorAns.correct
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : 'bg-rose-50 text-rose-800'
                              }`}
                            >
                              {linkedQ.choices[linkedQ.answer]}
                            </span>
                          );
                        }
                        return (
                          <span
                            key={sIdx}
                            className="mx-1 inline-block rounded-md bg-stone-200/80 px-2 py-0.5 font-mono text-xs font-semibold text-stone-600"
                          >
                            [{bn}]
                          </span>
                        );
                      })}
                    </p>
                  );
                })}
              </div>
            </div>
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
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-teal-200 bg-teal-50/40 px-3.5 py-2.5">
                <div className="flex items-center gap-1">
                  {[
                    { step: 1 as const, label: '盲聽' },
                    { step: 2 as const, label: '逐字稿' },
                    { step: 3 as const, label: '確認' },
                  ].map((s) => (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => {
                        setReviewStep(s.step);
                        if (s.step === 1 || s.step === 3) {
                          playCurrentListening(
                            currentQuestion,
                            isExamPart2 ? questionAccent : accent,
                            false
                          );
                        }
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                        reviewStep === s.step
                          ? 'bg-teal-700 text-white'
                          : 'bg-white text-stone-600 hover:bg-teal-100'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                {reviewStep === 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      setThreeStepDoneLocally(true);
                      onMarkThreeStepComplete(currentQuestion.id);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold text-white ${
                      threeStepDoneLocally || mistakeEntry?.threeStepCompleted
                        ? 'bg-emerald-600'
                        : 'bg-teal-700'
                    }`}
                  >
                    {threeStepDoneLocally || mistakeEntry?.threeStepCompleted ? '已聽懂 ✓' : '標記聽懂'}
                  </button>
                )}
              </div>
            )}

            {/* Explanation Box */}
            <div className="space-y-2.5 rounded-2xl bg-[#FAF9F6] p-4 text-xs leading-relaxed text-stone-700">
              {currentQuestion.part === 'part5' || currentQuestion.part === 'part6' ? (
                <>
                  <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-2.5 text-amber-950">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <strong>速解技巧：</strong>
                      <RichText text={currentQuestion.fastTip} />
                    </div>
                  </div>
                  {currentQuestion.part === 'part5' ? (
                    <div>
                      <strong>整句翻譯：</strong>
                      {currentQuestion.translationZh}
                    </div>
                  ) : (
                    <div>
                      <button
                        type="button"
                        onClick={() => setShowPart6Zh((v) => !v)}
                        className="font-semibold text-teal-700 hover:underline"
                      >
                        {showPart6Zh ? '收合全文中文翻譯' : '展開全文中文翻譯'}
                      </button>
                      {showPart6Zh && (
                        <div className="mt-2 space-y-2 rounded-xl border border-stone-200 bg-white p-3 text-xs leading-relaxed text-stone-600">
                          {currentQuestion.bodyZh.split('\n\n').map((p, idx) => (
                            <p key={idx}>{p}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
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
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-stone-400">錯因：</span>
                {(Object.keys(MISTAKE_REASON_LABELS) as MistakeReason[]).map((reason) => {
                  const active = selectedReasons.includes(reason);
                  return (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => toggleReason(reason)}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                        active
                          ? 'bg-rose-600 text-white'
                          : 'border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {MISTAKE_REASON_LABELS[reason]}
                    </button>
                  );
                })}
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
