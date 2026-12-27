import type { FSRSProgress, FSRSRating } from '../types/toeic';

// Default FSRS-4.5 parameters (17 weights) tuned for general vocabulary retention
const W = [
  0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031,
  1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755,
];

const REQUEST_RETENTION = 0.9;
const MAXIMUM_INTERVAL = 180; // cap at 6 months for 3-month TOEIC prep
const DECAY = -0.5;
const FACTOR = 19 / 81;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function createInitialProgress(wordId: string, now = new Date()): FSRSProgress {
  return {
    wordId,
    state: 'new',
    stability: 0,
    difficulty: 0,
    elapsedDays: 0,
    scheduledDays: 0,
    reps: 0,
    lapses: 0,
    due: now.toISOString(),
  };
}

function initDifficulty(rating: FSRSRating): number {
  return clamp(W[4] - (rating - 3) * W[5], 1, 10);
}

function initStability(rating: FSRSRating): number {
  return Math.max(0.1, W[rating - 1]);
}

function nextDifficulty(d: number, rating: FSRSRating): number {
  const nextD = d - W[6] * (rating - 3);
  // Mean reversion toward initial difficulty for rating 3 (Good)
  const d0 = initDifficulty(3);
  return clamp(W[7] * d0 + (1 - W[7]) * nextD, 1, 10);
}

export function retrievability(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0;
  return Math.pow(1 + (FACTOR * Math.max(0, elapsedDays)) / stability, DECAY);
}

function nextInterval(stability: number): number {
  const raw = (stability / FACTOR) * (Math.pow(REQUEST_RETENTION, 1 / DECAY) - 1);
  return clamp(Math.round(raw), 1, MAXIMUM_INTERVAL);
}

function nextRecallStability(
  d: number,
  s: number,
  r: number,
  rating: FSRSRating
): number {
  const hardPenalty = rating === 2 ? W[15] : 1;
  const easyBonus = rating === 4 ? W[16] : 1;
  const factor =
    Math.exp(W[8]) *
    (11 - d) *
    Math.pow(s, -W[9]) *
    (Math.exp((1 - r) * W[10]) - 1) *
    hardPenalty *
    easyBonus;
  return Math.max(0.1, s * (1 + factor));
}

function nextForgetStability(d: number, s: number, r: number): number {
  const newS =
    W[11] *
    Math.pow(d, -W[12]) *
    (Math.pow(s + 1, W[13]) - 1) *
    Math.exp((1 - r) * W[14]);
  return Math.max(0.1, Math.min(s, newS));
}

export interface SchedulePreview {
  rating: FSRSRating;
  next: FSRSProgress;
  intervalLabel: string;
}

export function formatIntervalLabel(minutes: number): string {
  if (minutes < 60) {
    return `${Math.max(1, Math.round(minutes))} 分鐘`;
  }
  const hours = minutes / 60;
  if (hours < 24) {
    return `${Math.round(hours)} 小時`;
  }
  const days = hours / 24;
  if (days < 14) {
    return `${Math.round(days)} 天`;
  }
  if (days < 45) {
    return `${(days / 7).toFixed(1).replace(/\.0$/, '')} 週`;
  }
  return `${(days / 30).toFixed(1).replace(/\.0$/, '')} 個月`;
}

export function reviewCard(
  current: FSRSProgress,
  rating: FSRSRating,
  now = new Date()
): SchedulePreview {
  const lastTime = current.lastReview ? new Date(current.lastReview).getTime() : now.getTime();
  const elapsedDays = current.lastReview
    ? Math.max(0, (now.getTime() - lastTime) / (1000 * 60 * 60 * 24))
    : 0;

  let nextState = current.state;
  let stability = current.stability;
  let difficulty = current.difficulty;
  let lapses = current.lapses;
  let delayMinutes = 10;
  let scheduledDays = 0;

  if (current.state === 'new') {
    difficulty = initDifficulty(rating);
    stability = initStability(rating);

    if (rating === 1) {
      nextState = 'learning';
      delayMinutes = 5;
      scheduledDays = 0;
    } else if (rating === 2) {
      nextState = 'learning';
      delayMinutes = 15;
      scheduledDays = 0;
    } else if (rating === 3) {
      nextState = 'review';
      scheduledDays = Math.max(1, nextInterval(stability));
      delayMinutes = scheduledDays * 24 * 60;
    } else {
      nextState = 'review';
      scheduledDays = Math.max(3, nextInterval(stability));
      delayMinutes = scheduledDays * 24 * 60;
    }
  } else if (current.state === 'learning' || current.state === 'relearning') {
    difficulty = nextDifficulty(difficulty || initDifficulty(3), rating);
    if (rating === 1) {
      nextState = current.state;
      stability = Math.max(0.2, stability * 0.7);
      // Gradually widen intraday retry gap so stubborn cards don't boomerang every 5m endlessly
      delayMinutes = current.reps >= 3 ? 25 : current.reps >= 2 ? 12 : 6;
      scheduledDays = 0;
    } else if (rating === 2) {
      // After seeing a card 2+ times, let "Hard" graduate cleanly to 1 day instead of looping every 20m
      if (current.reps >= 2) {
        nextState = 'review';
        stability = Math.max(0.9, stability);
        scheduledDays = 1;
        delayMinutes = 24 * 60;
      } else {
        nextState = current.state;
        stability = Math.max(0.5, stability);
        delayMinutes = 20;
        scheduledDays = 0;
      }
    } else if (rating === 3) {
      nextState = 'review';
      stability = Math.max(1.2, stability);
      scheduledDays = Math.max(1, nextInterval(stability));
      delayMinutes = scheduledDays * 24 * 60;
    } else {
      nextState = 'review';
      stability = Math.max(3, stability * 1.4);
      scheduledDays = Math.max(3, nextInterval(stability));
      delayMinutes = scheduledDays * 24 * 60;
    }
  } else {
    // Review state
    const r = retrievability(elapsedDays, stability);
    difficulty = nextDifficulty(difficulty, rating);

    if (rating === 1) {
      lapses += 1;
      nextState = 'relearning';
      stability = nextForgetStability(difficulty, stability, r);
      delayMinutes = 8;
      scheduledDays = 0;
    } else {
      nextState = 'review';
      stability = nextRecallStability(difficulty, stability, r, rating);
      let interval = nextInterval(stability);
      if (rating === 2) {
        interval = Math.max(1, Math.min(interval, Math.round(current.scheduledDays * 1.2) || 1));
      } else if (rating === 4) {
        interval = Math.max(3, interval + 1, Math.round(interval * 1.3));
      }
      scheduledDays = clamp(interval, 1, MAXIMUM_INTERVAL);
      delayMinutes = scheduledDays * 24 * 60;
    }
  }

  const dueDate = new Date(now.getTime() + delayMinutes * 60 * 1000);

  return {
    rating,
    intervalLabel: formatIntervalLabel(delayMinutes),
    next: {
      wordId: current.wordId,
      state: nextState,
      stability: Number(stability.toFixed(3)),
      difficulty: Number(difficulty.toFixed(3)),
      elapsedDays: Number(elapsedDays.toFixed(2)),
      scheduledDays,
      reps: current.reps + 1,
      lapses,
      due: dueDate.toISOString(),
      lastReview: now.toISOString(),
    },
  };
}

export function previewAllRatings(
  current: FSRSProgress,
  now = new Date()
): Record<FSRSRating, SchedulePreview> {
  return {
    1: reviewCard(current, 1, now),
    2: reviewCard(current, 2, now),
    3: reviewCard(current, 3, now),
    4: reviewCard(current, 4, now),
  };
}

export function isDue(progress: FSRSProgress, now = new Date()): boolean {
  return new Date(progress.due).getTime() <= now.getTime();
}
