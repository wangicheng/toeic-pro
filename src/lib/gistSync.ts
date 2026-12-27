import type {
  AppState,
  AttemptRecord,
  DailyActivity,
  FSRSProgress,
  MistakeReason,
  MistakeRecord,
  MockScoreLog,
  VocabWord,
} from '../types/toeic';

const SYNC_CONFIG_KEY = 'toeic_pro_gist_sync_v1';
export const GIST_FILENAME = 'toeic-pro-state.json';

export interface GistSyncConfig {
  token: string;
  gistId: string;
  autoSync: boolean;
  username?: string;
  lastSyncedAt?: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export function loadSyncConfig(): GistSyncConfig | null {
  try {
    const raw = window.localStorage.getItem(SYNC_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GistSyncConfig>;
    if (!parsed.token) return null;
    return {
      token: parsed.token,
      gistId: parsed.gistId || '',
      autoSync: parsed.autoSync ?? true,
      username: parsed.username,
      lastSyncedAt: parsed.lastSyncedAt,
    };
  } catch {
    return null;
  }
}

export function saveSyncConfig(config: GistSyncConfig | null): void {
  try {
    if (!config) {
      window.localStorage.removeItem(SYNC_CONFIG_KEY);
    } else {
      window.localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(config));
    }
  } catch {
    // Ignore storage errors
  }
}

function toTs(iso?: string): number {
  if (!iso) return 0;
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? 0 : t;
}

/**
 * Conflict-free union merge of two AppState snapshots (e.g. phone offline + desktop home).
 * Neither device can accidentally wipe out the other's vocab reviews, attempts, or mistakes.
 */
export function mergeAppStates(local: AppState, remote: AppState): AppState {
  const localIsFresh =
    Object.keys(local.vocabProgress).length === 0 &&
    local.attempts.length === 0 &&
    local.mockLogs.length === 0;

  // 1. Vocab FSRS progress: pick newer lastReview (or higher reps on tie)
  const vocabProgress: Record<string, FSRSProgress> = { ...remote.vocabProgress };
  for (const [wordId, loc] of Object.entries(local.vocabProgress)) {
    const rem = vocabProgress[wordId];
    if (!rem) {
      vocabProgress[wordId] = loc;
      continue;
    }
    const locTs = toTs(loc.lastReview);
    const remTs = toTs(rem.lastReview);
    if (locTs > remTs || (locTs === remTs && loc.reps >= rem.reps)) {
      vocabProgress[wordId] = loc;
    }
  }

  // 2. Attempts: deduplicate by id, sort chronologically
  const attemptMap = new Map<string, AttemptRecord>();
  for (const a of remote.attempts) attemptMap.set(a.id, a);
  for (const a of local.attempts) attemptMap.set(a.id, a);
  const attempts = Array.from(attemptMap.values()).sort(
    (a, b) => toTs(a.timestamp) - toTs(b.timestamp)
  );

  // 3. Mistakes: union keys, merge reasons, keep max wrongCount & newer status
  const mistakes: Record<string, MistakeRecord> = { ...remote.mistakes };
  for (const [qId, loc] of Object.entries(local.mistakes)) {
    const rem = mistakes[qId];
    if (!rem) {
      mistakes[qId] = loc;
      continue;
    }
    const locTs = toTs(loc.lastWrongAt);
    const remTs = toTs(rem.lastWrongAt);
    const reasons = Array.from(
      new Set<MistakeReason>([...rem.reasons, ...loc.reasons])
    );
    const resolved =
      locTs > remTs
        ? loc.resolved
        : remTs > locTs
        ? rem.resolved
        : loc.resolved || rem.resolved;

    mistakes[qId] = {
      questionId: qId,
      part: loc.part || rem.part,
      wrongCount: Math.max(loc.wrongCount, rem.wrongCount),
      lastWrongAt: locTs >= remTs ? loc.lastWrongAt : rem.lastWrongAt,
      reasons,
      resolved,
      threeStepCompleted: loc.threeStepCompleted || rem.threeStepCompleted,
      note: loc.note || rem.note,
    };
  }

  // 4. Daily activity: take max per day so neither device loses counts
  const dailyActivity: Record<string, DailyActivity> = { ...remote.dailyActivity };
  for (const [dateKey, loc] of Object.entries(local.dailyActivity)) {
    const rem = dailyActivity[dateKey];
    if (!rem) {
      dailyActivity[dateKey] = loc;
      continue;
    }
    dailyActivity[dateKey] = {
      dateKey,
      vocabReviewed: Math.max(loc.vocabReviewed, rem.vocabReviewed),
      vocabNew: Math.max(loc.vocabNew, rem.vocabNew),
      questionsAnswered: Math.max(loc.questionsAnswered, rem.questionsAnswered),
      questionsCorrect: Math.max(loc.questionsCorrect, rem.questionsCorrect),
      mistakesReviewed: Math.max(loc.mistakesReviewed, rem.mistakesReviewed),
      minutesLogged: Math.max(loc.minutesLogged, rem.minutesLogged),
    };
  }

  // 5. Custom vocab: union by lowercase word
  const customMap = new Map<string, VocabWord>();
  for (const w of remote.customVocab) customMap.set(w.word.toLowerCase(), w);
  for (const w of local.customVocab) customMap.set(w.word.toLowerCase(), w);
  const customVocab = Array.from(customMap.values());

  // 6. Mock logs: union by id
  const mockMap = new Map<string, MockScoreLog>();
  for (const m of remote.mockLogs) mockMap.set(m.id, m);
  for (const m of local.mockLogs) mockMap.set(m.id, m);
  const mockLogs = Array.from(mockMap.values()).sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  // 7. Completed trial days: union
  const completedTrialDays = Array.from(
    new Set([...remote.completedTrialDays, ...local.completedTrialDays])
  ).sort((a, b) => a - b);

  // 8. Settings: adopt remote settings when connecting from a brand-new device (e.g. phone first login)
  const settings = localIsFresh
    ? { ...local.settings, ...remote.settings }
    : { ...remote.settings, ...local.settings };

  return {
    version: Math.max(local.version, remote.version),
    settings,
    vocabProgress,
    customVocab,
    attempts,
    mistakes,
    dailyActivity,
    mockLogs,
    completedTrialDays,
  };
}

function githubHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token.trim()}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
}

interface GithubGistFile {
  filename?: string;
  content?: string;
  truncated?: boolean;
  raw_url?: string;
}

interface GithubGistResponse {
  id: string;
  public: boolean;
  updated_at: string;
  files: Record<string, GithubGistFile>;
}

async function readGistState(
  token: string,
  gist: GithubGistResponse
): Promise<AppState | null> {
  const file = gist.files?.[GIST_FILENAME];
  if (!file) return null;

  let text = file.content || '';
  if (file.truncated && file.raw_url) {
    const rawRes = await fetch(file.raw_url, {
      headers: { Authorization: `Bearer ${token.trim()}` },
      cache: 'no-store',
    });
    if (!rawRes.ok) throw new Error('讀取雲端完整資料失敗');
    text = await rawRes.text();
  }

  if (!text.trim()) return null;
  const parsed = JSON.parse(text) as Partial<AppState>;
  if (!parsed || typeof parsed !== 'object' || !parsed.settings) return null;
  return parsed as AppState;
}

async function explainGithubError(res: Response): Promise<string> {
  if (res.status === 401) {
    return 'GitHub Token 無效或已過期，請重新確認並貼上正確的 Token。';
  }
  if (res.status === 403) {
    return '權限不足，請確認此 Token 已勾選「Gists (Read and write)」權限。';
  }
  if (res.status === 404) {
    return '找不到雲端同步 Gist，請確認 Token 已開啟 Gists 權限。';
  }
  try {
    const body = (await res.json()) as { message?: string };
    return body.message ? `GitHub API 錯誤：${body.message}` : `同步失敗（HTTP ${res.status}）`;
  } catch {
    return `同步失敗（HTTP ${res.status}）`;
  }
}

/**
 * First-time connection on any device:
 * 1) Verifies token and gets GitHub username
 * 2) Auto-discovers existing private `toeic-pro-state.json` Gist (so Phone doesn't need to copy Gist ID!)
 * 3) If found -> downloads, merges with local, pushes merged state
 * 4) If not found -> creates a new SECRET (private) Gist with current state
 */
export async function connectAndSyncGist(
  token: string,
  localState: AppState,
  existingGistId?: string
): Promise<{
  config: GistSyncConfig;
  mergedState: AppState;
  action: 'created' | 'connected-and-merged';
}> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error('請先貼上你的 GitHub Personal Access Token。');
  }

  // 1. Verify token
  const userRes = await fetch('https://api.github.com/user', {
    headers: githubHeaders(cleanToken),
    cache: 'no-store',
  });
  if (!userRes.ok) {
    throw new Error(await explainGithubError(userRes));
  }
  const userJson = (await userRes.json()) as { login?: string };
  const username = userJson.login || 'GitHub User';

  // 2. Locate existing Gist (either by explicit ID or auto-discover by filename)
  let targetGist: GithubGistResponse | null = null;
  if (existingGistId) {
    const byIdRes = await fetch(`https://api.github.com/gists/${existingGistId}`, {
      headers: githubHeaders(cleanToken),
      cache: 'no-store',
    });
    if (byIdRes.ok) {
      targetGist = (await byIdRes.json()) as GithubGistResponse;
    }
  }

  if (!targetGist) {
    const listRes = await fetch('https://api.github.com/gists?per_page=100', {
      headers: githubHeaders(cleanToken),
      cache: 'no-store',
    });
    if (!listRes.ok) {
      throw new Error(await explainGithubError(listRes));
    }
    const list = (await listRes.json()) as GithubGistResponse[];
    const found = list.find((g) => Boolean(g.files && g.files[GIST_FILENAME]));
    if (found) {
      const fullRes = await fetch(`https://api.github.com/gists/${found.id}`, {
        headers: githubHeaders(cleanToken),
        cache: 'no-store',
      });
      if (fullRes.ok) {
        targetGist = (await fullRes.json()) as GithubGistResponse;
      }
    }
  }

  const nowIso = new Date().toISOString();

  // 3. Create brand-new SECRET Gist if none exists yet
  if (!targetGist) {
    const createRes = await fetch('https://api.github.com/gists', {
      method: 'POST',
      headers: githubHeaders(cleanToken),
      body: JSON.stringify({
        description: 'TOEIC Pro — 跨裝置學習進度同步檔（私人存檔，請勿公開）',
        public: false,
        files: {
          [GIST_FILENAME]: {
            content: JSON.stringify(localState, null, 2),
          },
        },
      }),
    });
    if (!createRes.ok) {
      throw new Error(await explainGithubError(createRes));
    }
    const created = (await createRes.json()) as GithubGistResponse;
    return {
      config: {
        token: cleanToken,
        gistId: created.id,
        autoSync: true,
        username,
        lastSyncedAt: nowIso,
      },
      mergedState: localState,
      action: 'created',
    };
  }

  // 4. Existing Gist found -> pull, merge, and push back
  const remoteState = await readGistState(cleanToken, targetGist);
  const mergedState = remoteState ? mergeAppStates(localState, remoteState) : localState;

  const patchRes = await fetch(`https://api.github.com/gists/${targetGist.id}`, {
    method: 'PATCH',
    headers: githubHeaders(cleanToken),
    body: JSON.stringify({
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(mergedState, null, 2),
        },
      },
    }),
  });
  if (!patchRes.ok) {
    throw new Error(await explainGithubError(patchRes));
  }

  return {
    config: {
      token: cleanToken,
      gistId: targetGist.id,
      autoSync: true,
      username,
      lastSyncedAt: nowIso,
    },
    mergedState,
    action: 'connected-and-merged',
  };
}

/**
 * Standard two-way background sync: Pull latest Gist -> Smart Merge -> Push if needed.
 */
export async function syncWithGist(
  config: GistSyncConfig,
  localState: AppState
): Promise<{
  mergedState: AppState;
  syncedAt: string;
  gistId: string;
}> {
  if (!config.gistId) {
    const connected = await connectAndSyncGist(config.token, localState);
    return {
      mergedState: connected.mergedState,
      syncedAt: connected.config.lastSyncedAt || new Date().toISOString(),
      gistId: connected.config.gistId,
    };
  }

  const getRes = await fetch(`https://api.github.com/gists/${config.gistId}`, {
    headers: githubHeaders(config.token),
    cache: 'no-store',
  });
  if (!getRes.ok) {
    throw new Error(await explainGithubError(getRes));
  }
  const gist = (await getRes.json()) as GithubGistResponse;
  const remoteState = await readGistState(config.token, gist);
  const mergedState = remoteState ? mergeAppStates(localState, remoteState) : localState;

  const mergedJson = JSON.stringify(mergedState, null, 2);
  const remoteJson = remoteState ? JSON.stringify(remoteState, null, 2) : '';

  if (mergedJson !== remoteJson) {
    const patchRes = await fetch(`https://api.github.com/gists/${config.gistId}`, {
      method: 'PATCH',
      headers: githubHeaders(config.token),
      body: JSON.stringify({
        files: {
          [GIST_FILENAME]: {
            content: mergedJson,
          },
        },
      }),
    });
    if (!patchRes.ok) {
      throw new Error(await explainGithubError(patchRes));
    }
  }

  return {
    mergedState,
    syncedAt: new Date().toISOString(),
    gistId: config.gistId,
  };
}
