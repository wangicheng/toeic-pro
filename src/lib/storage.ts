import type { AppState, DailyActivity, VocabCategory, VocabWord } from '../types/toeic';

const STORAGE_KEY = 'toeic_pro_state_v1';

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultState(): AppState {
  const todayKey = getLocalDateKey();
  return {
    version: 1,
    settings: {
      dailyNewVocabLimit: 18,
      listeningFirstVocab: true,
      autoPlayAudio: true,
      accent: 'en-US',
      speechRate: 0.9,
      trialStartDate: todayKey,
      targetScore: 600,
      targetListening: 340,
      targetReading: 260,
    },
    vocabProgress: {},
    customVocab: [],
    attempts: [],
    mistakes: {},
    dailyActivity: {},
    mockLogs: [],
    completedTrialDays: [],
  };
}

export function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      settings: {
        ...defaults.settings,
        ...(parsed.settings || {}),
      },
      vocabProgress: parsed.vocabProgress || {},
      customVocab: Array.isArray(parsed.customVocab) ? parsed.customVocab : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      mistakes: parsed.mistakes || {},
      dailyActivity: parsed.dailyActivity || {},
      mockLogs: Array.isArray(parsed.mockLogs) ? parsed.mockLogs : [],
      completedTrialDays: Array.isArray(parsed.completedTrialDays)
        ? parsed.completedTrialDays
        : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getOrCreateDaily(
  dailyMap: Record<string, DailyActivity>,
  dateKey: string
): DailyActivity {
  return (
    dailyMap[dateKey] || {
      dateKey,
      vocabReviewed: 0,
      vocabNew: 0,
      questionsAnswered: 0,
      questionsCorrect: 0,
      mistakesReviewed: 0,
      minutesLogged: 0,
    }
  );
}

export function calculateStreak(dailyMap: Record<string, DailyActivity>): number {
  let streak = 0;
  const cursor = new Date();

  for (let i = 0; i < 365; i++) {
    const key = getLocalDateKey(cursor);
    const act = dailyMap[key];
    const hasActivity =
      act &&
      (act.vocabReviewed > 0 ||
        act.questionsAnswered > 0 ||
        act.mistakesReviewed > 0);

    if (hasActivity) {
      streak += 1;
    } else if (i === 0) {
      // Allow today to still be in progress without breaking yesterday's streak
    } else {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getTrialDayNumber(trialStartDate: string): number {
  const start = new Date(`${trialStartDate}T00:00:00`);
  const today = new Date(`${getLocalDateKey()}T00:00:00`);
  const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, Math.min(7, diffDays + 1));
}

export function exportStateJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseCustomVocabInput(raw: string): VocabWord[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // Try JSON first
  if (trimmed.startsWith('[')) {
    const arr = JSON.parse(trimmed) as Array<Partial<VocabWord>>;
    return arr
      .filter((item) => item.word && item.meaning)
      .map((item, idx) => ({
        id: item.id || `custom-${Date.now()}-${idx}`,
        word: String(item.word).trim(),
        phonetic: item.phonetic ? String(item.phonetic).trim() : '',
        pos: item.pos ? String(item.pos).trim() : 'n./v.',
        meaning: String(item.meaning).trim(),
        category: (item.category as VocabCategory) || 'office',
        example: item.example
          ? String(item.example).trim()
          : `We need to review the ${String(item.word).trim()} before Friday.`,
        exampleZh: item.exampleZh ? String(item.exampleZh).trim() : '自訂匯入單字。',
        collocation: item.collocation ? String(item.collocation).trim() : String(item.word).trim(),
        synonymTip: item.synonymTip ? String(item.synonymTip).trim() : undefined,
        isCustom: true,
      }));
  }

  // Otherwise parse CSV/TSV lines: word,meaning,pos,example,exampleZh
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const words: VocabWord[] = [];
  lines.forEach((line, idx) => {
    // Skip header row if detected
    if (idx === 0 && /^word[,\t]/i.test(line)) return;
    const parts = line.includes('\t') ? line.split('\t') : line.split(',');
    const word = parts[0]?.trim();
    const meaning = parts[1]?.trim();
    if (!word || !meaning) return;

    words.push({
      id: `custom-${Date.now()}-${idx}`,
      word,
      phonetic: '',
      pos: parts[2]?.trim() || 'v./n.',
      meaning,
      category: 'office',
      example: parts[3]?.trim() || `Please check the ${word} as soon as possible.`,
      exampleZh: parts[4]?.trim() || '請儘快確認此項目。',
      collocation: word,
      isCustom: true,
    });
  });

  return words;
}
