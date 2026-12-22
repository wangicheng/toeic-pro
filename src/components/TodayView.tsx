import {
  ArrowRight,
  BookOpen,
  Flame,
  Headphones,
  RotateCcw,
  Shuffle,
  Target,
} from 'lucide-react';
import { isDue } from '../lib/fsrs';
import { calculateStreak, getLocalDateKey, getOrCreateDaily } from '../lib/storage';
import type { AppState, NavTab, PracticePart, VocabWord } from '../types/toeic';

interface Props {
  state: AppState;
  allVocab: VocabWord[];
  onNavigate: (tab: NavTab) => void;
  onStartPartPractice: (part: PracticePart | 'mixed') => void;
}

export function TodayView({
  state,
  allVocab,
  onNavigate,
  onStartPartPractice,
}: Props) {
  const todayKey = getLocalDateKey();
  const todayAct = getOrCreateDaily(state.dailyActivity, todayKey);
  const streak = calculateStreak(state.dailyActivity);

  const now = new Date();
  let dueCount = 0;
  let unseenCount = 0;
  for (const w of allVocab) {
    const p = state.vocabProgress[w.id];
    if (!p) unseenCount += 1;
    else if (isDue(p, now)) dueCount += 1;
  }

  const remainingNew = Math.max(
    0,
    Math.min(unseenCount, state.settings.dailyNewVocabLimit - todayAct.vocabNew)
  );
  const vocabQueueCount = dueCount + remainingNew;
  const unresolvedMistakes = Object.values(state.mistakes).filter((m) => !m.resolved).length;

  const totalAttempts = state.attempts.length;
  const totalCorrect = state.attempts.filter((a) => a.correct).length;
  const overallAcc = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

  return (
    <div className="space-y-4">
      {/* Compact Hero Summary */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0F766E] to-[#134E4A] p-5 text-white shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">今日學習</h1>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="rounded-2xl bg-white/12 px-3.5 py-2 text-center">
              <div className="flex items-center justify-center gap-1">
                <Flame className="h-3.5 w-3.5 text-amber-300" />
                <span className="font-mono-num text-lg font-bold">{streak}</span>
              </div>
              <div className="text-[10px] text-teal-100">連續天數</div>
            </div>
            <div className="rounded-2xl bg-white/12 px-3.5 py-2 text-center">
              <div className="flex items-center justify-center gap-1">
                <Target className="h-3.5 w-3.5 text-teal-200" />
                <span className="font-mono-num text-lg font-bold">
                  {overallAcc !== null ? `${overallAcc}%` : '--'}
                </span>
              </div>
              <div className="text-[10px] text-teal-100">總答對率</div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-2xl bg-white/10 p-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-teal-100">今日單字</span>
            <span className="font-mono-num font-bold">{todayAct.vocabReviewed} 次</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-teal-100">今日刷題</span>
            <span className="font-mono-num font-bold">{todayAct.questionsAnswered} 題</span>
          </div>
        </div>
      </section>

      {/* Primary 2 Modules */}
      <section className="grid gap-3.5 md:grid-cols-2">
        {/* Vocab Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs sm:p-5">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Headphones className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-stone-900">聽音單字</h2>
                <div className="font-mono-num text-xs text-stone-500">
                  到期 {dueCount} · 新字 {remainingNew}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('vocab')}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 active:scale-[0.99]"
          >
            <span>{vocabQueueCount > 0 ? `開始背單字（${vocabQueueCount}）` : '前往自由加練'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Practice Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs sm:p-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-900">分項刷題</h2>
              <div className="text-xs text-stone-500">Part 1 / 2 / 5 / 6 快速開始</div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-1.5">
            <button
              type="button"
              onClick={() => onStartPartPractice('part1')}
              className="rounded-xl border border-stone-200 bg-stone-50 py-2.5 text-xs font-bold text-stone-800 transition hover:border-teal-400 hover:bg-teal-50"
            >
              P1
            </button>
            <button
              type="button"
              onClick={() => onStartPartPractice('part2')}
              className="rounded-xl border border-stone-200 bg-stone-50 py-2.5 text-xs font-bold text-stone-800 transition hover:border-teal-400 hover:bg-teal-50"
            >
              P2
            </button>
            <button
              type="button"
              onClick={() => onStartPartPractice('part5')}
              className="rounded-xl border border-stone-200 bg-stone-50 py-2.5 text-xs font-bold text-stone-800 transition hover:border-teal-400 hover:bg-teal-50"
            >
              P5
            </button>
            <button
              type="button"
              onClick={() => onStartPartPractice('part6')}
              className="rounded-xl border border-stone-200 bg-stone-50 py-2.5 text-xs font-bold text-stone-800 transition hover:border-teal-400 hover:bg-teal-50"
            >
              P6
            </button>
            <button
              type="button"
              onClick={() => onStartPartPractice('mixed')}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-stone-900 py-2.5 text-xs font-bold text-white transition hover:bg-stone-800"
            >
              <Shuffle className="h-3 w-3" />
              混搭
            </button>
          </div>
        </div>
      </section>

      {/* Mistakes Quick Strip */}
      {unresolvedMistakes > 0 && (
        <button
          type="button"
          onClick={() => onNavigate('review')}
          className="flex w-full items-center justify-between rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3.5 text-left transition hover:bg-rose-50"
        >
          <span className="flex items-center gap-2 text-xs font-bold text-rose-900 sm:text-sm">
            <RotateCcw className="h-4 w-4 text-rose-600" />
            待複習錯題：<span className="font-mono-num">{unresolvedMistakes}</span> 題
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
            去重練 <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      )}
    </div>
  );
}
