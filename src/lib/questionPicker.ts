import type {
  AttemptRecord,
  PracticeQuestion,
  QuestionDifficulty,
} from '../types/toeic';

export type DifficultyFilter = 'all' | QuestionDifficulty;

export function getQuestionDifficulty(q: PracticeQuestion): QuestionDifficulty {
  return q.difficulty ?? 'core';
}

function shuffleCopy<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function filterByDifficulty<T extends PracticeQuestion>(
  pool: T[],
  filter: DifficultyFilter
): T[] {
  if (filter === 'all') return pool;
  return pool.filter((q) => getQuestionDifficulty(q) === filter);
}

export interface PartCoverage {
  total: number;
  attempted: number;
  unseen: number;
}

export function getPartCoverage(
  pool: PracticeQuestion[],
  attempts: AttemptRecord[],
  filter: DifficultyFilter = 'all'
): PartCoverage {
  const scoped = filterByDifficulty(pool, filter);
  const attemptedSet = new Set(attempts.map((a) => a.questionId));
  let attempted = 0;
  for (const q of scoped) {
    if (attemptedSet.has(q.id)) attempted += 1;
  }
  return {
    total: scoped.length,
    attempted,
    unseen: Math.max(0, scoped.length - attempted),
  };
}

/**
 * Picks `count` questions prioritizing:
 * 1) Never-attempted (unseen) questions first (randomized)
 * 2) Previously missed or least-recently attempted questions if unseen runs out
 */
export function pickSmartQuestions<T extends PracticeQuestion>(
  pool: T[],
  attempts: AttemptRecord[],
  count: number,
  filter: DifficultyFilter = 'all'
): { questions: T[]; unseenCount: number } {
  const scoped = filterByDifficulty(pool, filter);
  if (scoped.length === 0) return { questions: [], unseenCount: 0 };

  const statsMap = new Map<
    string,
    { total: number; wrong: number; lastTs: number }
  >();
  for (const att of attempts) {
    const prev = statsMap.get(att.questionId) || { total: 0, wrong: 0, lastTs: 0 };
    const ts = new Date(att.timestamp).getTime() || 0;
    statsMap.set(att.questionId, {
      total: prev.total + 1,
      wrong: prev.wrong + (att.correct ? 0 : 1),
      lastTs: Math.max(prev.lastTs, ts),
    });
  }

  const unseen: T[] = [];
  const seen: T[] = [];
  for (const q of scoped) {
    if (statsMap.has(q.id)) {
      seen.push(q);
    } else {
      unseen.push(q);
    }
  }

  // Shuffle unseen so each session feels fresh; when filter === 'all', keep advanced well-represented
  const shuffledUnseen = shuffleCopy(unseen);
  const chosenUnseen = shuffledUnseen.slice(0, count);

  if (chosenUnseen.length >= count) {
    return { questions: chosenUnseen, unseenCount: chosenUnseen.length };
  }

  // Fill remainder with seen questions sorted by highest wrong ratio, then oldest practiced
  const needed = count - chosenUnseen.length;
  const sortedSeen = [...seen].sort((a, b) => {
    const sa = statsMap.get(a.id)!;
    const sb = statsMap.get(b.id)!;
    const wrongRateA = sa.wrong / Math.max(1, sa.total);
    const wrongRateB = sb.wrong / Math.max(1, sb.total);
    if (wrongRateB !== wrongRateA) return wrongRateB - wrongRateA;
    return sa.lastTs - sb.lastTs;
  });

  return {
    questions: [...chosenUnseen, ...sortedSeen.slice(0, needed)],
    unseenCount: chosenUnseen.length,
  };
}

export function pickMixedSession(
  part1Pool: PracticeQuestion[],
  part2Pool: PracticeQuestion[],
  part5Pool: PracticeQuestion[],
  attempts: AttemptRecord[],
  totalCount: 10 | 15,
  filter: DifficultyFilter = 'all'
): { questions: PracticeQuestion[]; unseenCount: number } {
  const p1Target = totalCount === 15 ? 3 : 2;
  const p2Target = totalCount === 15 ? 6 : 4;
  const p5Target = totalCount - p1Target - p2Target;

  const r1 = pickSmartQuestions(part1Pool, attempts, p1Target, filter);
  const r2 = pickSmartQuestions(part2Pool, attempts, p2Target, filter);
  const r5 = pickSmartQuestions(part5Pool, attempts, p5Target, filter);

  return {
    questions: [...r1.questions, ...r2.questions, ...r5.questions],
    unseenCount: r1.unseenCount + r2.unseenCount + r5.unseenCount,
  };
}
