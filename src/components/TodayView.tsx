import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Headphones,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { useState } from 'react';
import { WEEK1_TRIAL_PLAN } from '../data/week1Plan';
import { isDue } from '../lib/fsrs';
import { calculateStreak, getLocalDateKey, getOrCreateDaily, getTrialDayNumber } from '../lib/storage';
import type { AppState, NavTab, VocabWord } from '../types/toeic';
import { RichText } from './RichText';

interface Props {
  state: AppState;
  allVocab: VocabWord[];
  onNavigate: (tab: NavTab) => void;
  onStartTrialPractice: (dayNumber: number) => void;
  onToggleTrialDayComplete: (dayNumber: number) => void;
}

export function TodayView({
  state,
  allVocab,
  onNavigate,
  onStartTrialPractice,
  onToggleTrialDayComplete,
}: Props) {
  const autoDay = getTrialDayNumber(state.settings.trialStartDate);
  const [selectedDay, setSelectedDay] = useState<number>(autoDay);

  const todayKey = getLocalDateKey();
  const todayAct = getOrCreateDaily(state.dailyActivity, todayKey);
  const streak = calculateStreak(state.dailyActivity);

  const plan = WEEK1_TRIAL_PLAN.find((d) => d.day === selectedDay) || WEEK1_TRIAL_PLAN[0];

  // Calculate due + new vocab count
  const now = new Date();
  let dueCount = 0;
  let unseenCount = 0;
  for (const w of allVocab) {
    const p = state.vocabProgress[w.id];
    if (!p) {
      unseenCount += 1;
    } else if (isDue(p, now)) {
      dueCount += 1;
    }
  }
  const remainingNewToday = Math.max(
    0,
    Math.min(unseenCount, plan.vocabNewTarget - todayAct.vocabNew)
  );
  const vocabTargetTotal = Math.max(1, plan.vocabNewTarget + dueCount);
  const vocabDone = todayAct.vocabReviewed >= Math.min(15, vocabTargetTotal) && dueCount === 0;

  const practiceTarget = plan.practiceCount || 5;
  const practiceDone =
    plan.practicePart === 'review'
      ? todayAct.mistakesReviewed >= 3
      : todayAct.questionsAnswered >= practiceTarget;

  const unresolvedMistakes = Object.values(state.mistakes).filter((m) => !m.resolved).length;

  const totalAttempts = state.attempts.length;
  const totalCorrect = state.attempts.filter((a) => a.correct).length;
  const overallAcc = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

  const isDayChecked = state.completedTrialDays.includes(plan.day);

  return (
    <div className="space-y-6">
      {/* Top Hero Card */}
      <section className="relative overflow-hidden rounded-3xl border border-teal-900/10 bg-gradient-to-br from-[#0F766E] via-[#115E59] to-[#134E4A] p-5 text-white shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-teal-300/15 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-teal-50 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>第 1 週輕量試跑｜聽力拉分・閱讀止血</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Day {plan.day}：{plan.title}
            </h1>
            <p className="max-w-xl text-sm text-teal-100/90">
              {plan.subtitle}。每天兩個 15 分鐘模組就能達標，零碎時間打開立刻開練。
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="rounded-2xl bg-white/10 px-4 py-3 text-center backdrop-blur-xs">
              <div className="flex items-center justify-center gap-1 text-amber-300">
                <Flame className="h-4 w-4" />
                <span className="font-mono-num text-xl font-bold text-white">{streak}</span>
              </div>
              <div className="text-[11px] text-teal-100">連續天數</div>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 text-center backdrop-blur-xs">
              <div className="flex items-center justify-center gap-1 text-teal-200">
                <Target className="h-4 w-4" />
                <span className="font-mono-num text-xl font-bold text-white">
                  {overallAcc !== null ? `${overallAcc}%` : '--'}
                </span>
              </div>
              <div className="text-[11px] text-teal-100">試跑答對率</div>
            </div>
          </div>
        </div>

        {/* 7-Day Trial Strip */}
        <div className="relative mt-6 grid grid-cols-7 gap-1.5 sm:gap-2">
          {WEEK1_TRIAL_PLAN.map((d) => {
            const active = d.day === selectedDay;
            const completed = state.completedTrialDays.includes(d.day);
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => setSelectedDay(d.day)}
                className={`flex flex-col items-center rounded-xl px-1 py-2 text-center transition ${
                  active
                    ? 'bg-white text-teal-900 shadow-sm'
                    : 'bg-white/10 text-teal-50 hover:bg-white/20'
                }`}
              >
                <span className="text-[10px] font-medium opacity-75">D{d.day}</span>
                <span className="mt-0.5 text-xs font-bold">
                  {d.practicePart === 'part1'
                    ? 'P1'
                    : d.practicePart === 'part2'
                    ? 'P2'
                    : d.practicePart === 'part5'
                    ? 'P5'
                    : d.practicePart === 'mixed'
                    ? '混搭'
                    : '復盤'}
                </span>
                <span className="mt-1 h-1.5 w-1.5 rounded-full">
                  {completed ? (
                    <span className="block h-1.5 w-1.5 rounded-full bg-amber-400" />
                  ) : d.day === autoDay ? (
                    <span
                      className={`block h-1.5 w-1.5 rounded-full ${
                        active ? 'bg-teal-600' : 'bg-teal-200'
                      }`}
                    />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two 15-Minute Core Modules */}
      <section className="grid gap-4 md:grid-cols-2">
        {/* Module A: Listening-First FSRS Vocab */}
        <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition hover:border-teal-300">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Headphones className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold tracking-wide text-teal-700">
                      模組 A｜15 分鐘
                    </span>
                    <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                      FSRS 聽音優先
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-stone-900">聽音背單字與記憶排程</h2>
                </div>
              </div>
              {vocabDone && <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-stone-50 p-3 text-center">
              <div>
                <div className="font-mono-num text-lg font-bold text-stone-900">{dueCount}</div>
                <div className="text-[11px] text-stone-500">到期複習</div>
              </div>
              <div>
                <div className="font-mono-num text-lg font-bold text-teal-700">
                  {remainingNewToday}
                </div>
                <div className="text-[11px] text-stone-500">今日剩餘新字</div>
              </div>
              <div>
                <div className="font-mono-num text-lg font-bold text-stone-900">
                  {todayAct.vocabReviewed}
                </div>
                <div className="text-[11px] text-stone-500">今日已完成</div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-stone-600">
              預設「先聽發音、後看字義」，強迫建立聲音與語意的直接連結，避免考試看得懂卻聽不出來。
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('vocab')}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 active:scale-[0.99]"
          >
            <span>開始今日單字排程</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Module B: Practice Set */}
        <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition hover:border-amber-300">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold tracking-wide text-amber-700">
                      模組 B｜15 分鐘
                    </span>
                    <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                      {plan.practicePart === 'review' ? '錯題清空日' : `建議 ${plan.practiceCount} 題`}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-stone-900">{plan.subtitle}</h2>
                </div>
              </div>
              {practiceDone && <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />}
            </div>

            <div className="mt-4 rounded-xl border border-amber-200/70 bg-amber-50/60 p-3.5">
              <div className="text-xs font-semibold text-amber-900">Day {plan.day} 實戰重點</div>
              <p className="mt-1 text-xs leading-relaxed text-amber-950/85">
                <RichText text={plan.focusTip} />
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-stone-500">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                今日已練 <strong className="font-mono-num text-stone-800">{todayAct.questionsAnswered}</strong> 題
              </span>
              <span>
                待復盤錯題：<strong className="font-mono-num text-rose-600">{unresolvedMistakes}</strong> 題
              </span>
            </div>
          </div>

          {plan.practicePart === 'review' ? (
            <button
              type="button"
              onClick={() => onNavigate('review')}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-[0.99]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>進入第 1 週復盤與錯題本</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onStartTrialPractice(plan.day)}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 active:scale-[0.99]"
            >
              <span>啟動 Day {plan.day} 專屬微刷題</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Bottom Row: Minimum Threshold + Quick Action */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 md:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-stone-900">零碎時間保底原則（30 分鐘底線）</h3>
            <button
              type="button"
              onClick={() => onToggleTrialDayComplete(plan.day)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                isDayChecked
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isDayChecked ? `Day ${plan.day} 已打卡完成` : `標記 Day ${plan.day} 完成`}
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-stone-600">
            特別忙的日子只做「<strong>清完 FSRS 到期單字（15m）＋ 寫 5–8 題並立刻用三步法檢討（15m）</strong>」。
            寧可少寫題目，也不要只刷不訂正；所有錯題都會自動收進錯題本，留到週末集中消滅。
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4">
          <div>
            <div className="text-xs font-semibold text-stone-500">錯題迴圈快覽</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono-num text-2xl font-bold text-rose-600">
                {unresolvedMistakes}
              </span>
              <span className="text-xs text-stone-500">題尚未消滅</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('review')}
            className="mt-3 inline-flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
          >
            <span>查看錯題與 600 分進度</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}
