import type {
  AttemptRecord,
  Part6Question,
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

export function pickSmartPart6Passages(
  pool: Part6Question[],
  attempts: AttemptRecord[],
  passageCount: number,
  filter: DifficultyFilter = 'all'
): { questions: Part6Question[]; unseenPassageCount: number } {
  const scoped = filterByDifficulty(pool, filter);
  if (scoped.length === 0) return { questions: [], unseenPassageCount: 0 };

  // Group blanks by passageId keeping blankNumber 1..4 order
  const byPassage = new Map<string, Part6Question[]>();
  for (const q of scoped) {
    const arr = byPassage.get(q.passageId) ?? [];
    arr.push(q);
    byPassage.set(q.passageId, arr);
  }
  for (const arr of byPassage.values()) {
    arr.sort((a, b) => a.blankNumber - b.blankNumber);
  }

  const statsMap = new Map<string, { total: number; wrong: number; lastTs: number }>();
  for (const att of attempts) {
    const prev = statsMap.get(att.questionId) || { total: 0, wrong: 0, lastTs: 0 };
    const ts = new Date(att.timestamp).getTime() || 0;
    statsMap.set(att.questionId, {
      total: prev.total + 1,
      wrong: prev.wrong + (att.correct ? 0 : 1),
      lastTs: Math.max(prev.lastTs, ts),
    });
  }

  const unseenPassages: Part6Question[][] = [];
  const seenPassages: Array<{ items: Part6Question[]; wrongRate: number; lastTs: number }> = [];

  for (const items of byPassage.values()) {
    const anySeen = items.some((q) => statsMap.has(q.id));
    if (!anySeen) {
      unseenPassages.push(items);
    } else {
      let tot = 0;
      let wrg = 0;
      let lastTs = 0;
      for (const q of items) {
        const s = statsMap.get(q.id);
        if (s) {
          tot += s.total;
          wrg += s.wrong;
          lastTs = Math.max(lastTs, s.lastTs);
        }
      }
      seenPassages.push({ items, wrongRate: wrg / Math.max(1, tot), lastTs });
    }
  }

  const pickedUnseen = shuffleCopy(unseenPassages).slice(0, passageCount);
  if (pickedUnseen.length >= passageCount) {
    return {
      questions: pickedUnseen.flat(),
      unseenPassageCount: pickedUnseen.length,
    };
  }

  const needed = passageCount - pickedUnseen.length;
  seenPassages.sort((a, b) => {
    if (b.wrongRate !== a.wrongRate) return b.wrongRate - a.wrongRate;
    return a.lastTs - b.lastTs;
  });

  const pickedSeen = seenPassages.slice(0, needed).map((x) => x.items);
  return {
    questions: [...pickedUnseen, ...pickedSeen].flat(),
    unseenPassageCount: pickedUnseen.length,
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
