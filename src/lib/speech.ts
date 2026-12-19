import type { AccentOption, SpeechRate } from '../types/toeic';

let sequenceToken = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let sharedAudioEl: HTMLAudioElement | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let unlocked = false;
let preferHumanWordAudio = false;

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
const PREFER_MP3_KEY = 'toeic_pro_prefer_mp3_v1';
const mp3UrlCache = new Map<string, string | null>();

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioEl) {
    sharedAudioEl = new Audio();
    sharedAudioEl.setAttribute('playsinline', 'true');
  }
  return sharedAudioEl;
}

function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent);
}

try {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(PREFER_MP3_KEY);
    // Default ON for mobile browsers where Web Speech API often fails silently
    preferHumanWordAudio = saved === null ? isMobileDevice() : saved === '1';
  }
} catch {
  // ignore
}

export function getPreferHumanWordAudio(): boolean {
  return preferHumanWordAudio;
}

export function setPreferHumanWordAudio(enabled: boolean): void {
  preferHumanWordAudio = enabled;
  try {
    window.localStorage.setItem(PREFER_MP3_KEY, enabled ? '1' : '0');
  } catch {
    // ignore
  }
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  const list = window.speechSynthesis.getVoices();
  if (list && list.length > 0) {
    cachedVoices = list;
  }
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    refreshVoices();
  });
}

/**
 * Unlocks Web Speech & HTML5 audio on the very first tap/click on iOS Safari & Android Chrome.
 */
export function initMobileAudioUnlock(): () => void {
  if (typeof window === 'undefined') return () => {};

  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    try {
      if (isSpeechSupported()) {
        refreshVoices();
        window.speechSynthesis.resume();
        const silent = new SpeechSynthesisUtterance(' ');
        silent.volume = 0;
        silent.rate = 2;
        window.speechSynthesis.speak(silent);
      }
      // Pre-unlock a shared HTMLAudioElement so iOS Safari allows MP3 playback after async fetch
      const audio = getSharedAudio();
      if (audio) {
        audio.src = SILENT_WAV_DATA_URI;
        audio.volume = 0;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            audio.pause();
            audio.volume = 1;
          }).catch(() => {
            audio.volume = 1;
          });
        }
      }
    } catch {
      // ignore
    }
    window.removeEventListener('touchstart', unlock, true);
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('click', unlock, true);
  };

  window.addEventListener('touchstart', unlock, true);
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('click', unlock, true);

  return () => {
    window.removeEventListener('touchstart', unlock, true);
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('click', unlock, true);
  };
}

export function stopSpeaking(): void {
  sequenceToken += 1;
  activeUtterance = null;
  if (sharedAudioEl) {
    try {
      sharedAudioEl.pause();
    } catch {
      // ignore
    }
  }
  if (isSpeechSupported()) {
    // Only call cancel() when actually speaking or pending to avoid iOS/Android silent-drop bug
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
  }
}

function normalizeLang(lang: string): string {
  return lang.replace('_', '-').toLowerCase();
}

function pickBestVoice(accent: AccentOption): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (!voices.length) return null;

  const target = normalizeLang(accent);
  const exactMatches = voices.filter((v) => normalizeLang(v.lang) === target);

  // On mobile, prefer localService=true first because remote voices frequently fail silently
  const pickFromPool = (pool: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null => {
    if (!pool.length) return null;
    const localPool = pool.filter((v) => v.localService);
    const preferredLocal =
      localPool.find((v) => /samantha|daniel|karen|alex|aria|ava|allison|natural|neural|enhanced/i.test(v.name)) ||
      localPool[0];
    if (preferredLocal) return preferredLocal;

    const preferredRemote =
      pool.find((v) => /natural|neural|google|samantha|daniel|karen/i.test(v.name)) ||
      pool[0];
    return preferredRemote || null;
  };

  const exactVoice = pickFromPool(exactMatches);
  if (exactVoice) return exactVoice;

  const enPool = voices.filter((v) => normalizeLang(v.lang).startsWith('en'));
  return pickFromPool(enPool);
}

function isWordOrShortPhrase(text: string): boolean {
  const clean = text.trim();
  const words = clean.split(/\s+/);
  return (
    words.length >= 1 &&
    words.length <= 2 &&
    /^[a-zA-Z\s'-]+$/.test(clean) &&
    clean.length >= 2 &&
    clean.length <= 36
  );
}

function getDirectDictMp3Url(word: string, accent: AccentOption): string {
  // type=1: UK English, type=2: US English (used for US & AU)
  const type = accent === 'en-GB' ? 1 : 2;
  return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word.trim())}&type=${type}`;
}

async function fetchDictionaryMp3Candidates(
  word: string,
  accent: AccentOption
): Promise<string[]> {
  const key = `${word.toLowerCase()}::${accent}`;
  const cached = mp3UrlCache.get(key);
  if (cached) return [cached];
  if (mp3UrlCache.has(key) && cached === null) return [];

  try {
    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.toLowerCase())}`
    );
    if (!res.ok) {
      mp3UrlCache.set(key, null);
      return [];
    }
    const entries = (await res.json()) as Array<{
      phonetics?: Array<{ audio?: string }>;
    }>;
    const audios: string[] = [];
    for (const entry of entries) {
      for (const p of entry.phonetics || []) {
        if (p.audio && p.audio.startsWith('http') && !audios.includes(p.audio)) {
          audios.push(p.audio);
        }
      }
    }
    if (audios.length === 0) {
      mp3UrlCache.set(key, null);
      return [];
    }
    const tag = accent === 'en-GB' ? '-uk' : accent === 'en-AU' ? '-au' : '-us';
    audios.sort((a, b) => {
      const aMatch = a.toLowerCase().includes(tag) ? 0 : 1;
      const bMatch = b.toLowerCase().includes(tag) ? 0 : 1;
      return aMatch - bMatch;
    });
    return audios;
  } catch {
    return [];
  }
}

function playAudioUrl(
  url: string,
  rate: SpeechRate,
  token: number,
  callbacks: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    try {
      const audio = getSharedAudio();
      if (!audio) {
        resolve(false);
        return;
      }
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };

      audio.pause();
      audio.src = url;
      audio.volume = 1;
      audio.playbackRate = Math.max(0.75, Math.min(1.25, rate));

      audio.onplay = () => {
        if (token === sequenceToken) callbacks.onStart?.();
      };
      audio.onended = () => {
        if (token === sequenceToken) callbacks.onEnd?.();
        done(true);
      };
      audio.onerror = () => {
        done(false);
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.catch(() => {
          done(false);
        });
      }
    } catch {
      resolve(false);
    }
  });
}

async function playHumanWordFallback(
  word: string,
  accent: AccentOption,
  rate: SpeechRate,
  token: number,
  callbacks: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): Promise<boolean> {
  if (token !== sequenceToken) return false;

  // Tier 1: Synchronous direct MP3 URL (no pre-fetch, preserves iOS Safari user gesture!)
  const directUrl = getDirectDictMp3Url(word, accent);
  const directOk = await playAudioUrl(directUrl, rate, token, callbacks);
  if (directOk || token !== sequenceToken) return directOk;

  // Tier 2: Try dictionaryapi.dev candidates if Tier 1 fails
  const candidates = await fetchDictionaryMp3Candidates(word, accent);
  const cacheKey = `${word.toLowerCase()}::${accent}`;
  for (const url of candidates) {
    if (token !== sequenceToken) return false;
    const ok = await playAudioUrl(url, rate, token, callbacks);
    if (ok) {
      mp3UrlCache.set(cacheKey, url);
      return true;
    }
  }
  return false;
}

export function speakText(
  text: string,
  options: {
    accent: AccentOption;
    rate: SpeechRate;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): void {
  const cleanText = text.trim();
  if (!cleanText) {
    options.onEnd?.();
    return;
  }

  const wasBusy =
    isSpeechSupported() &&
    (window.speechSynthesis.speaking || window.speechSynthesis.pending);

  stopSpeaking();
  const currentToken = sequenceToken;
  const singleWord = isWordOrShortPhrase(cleanText);

  // If user opted into Human Dictionary MP3 for single words, try MP3 first and fall back to TTS
  if (singleWord && preferHumanWordAudio) {
    void playHumanWordFallback(cleanText, options.accent, options.rate, currentToken, options).then(
      (ok) => {
        if (!ok && currentToken === sequenceToken) {
          speakWithWebSpeech(cleanText, options, currentToken, false, false);
        }
      }
    );
    return;
  }

  if (!isSpeechSupported()) {
    if (singleWord) {
      void playHumanWordFallback(cleanText, options.accent, options.rate, currentToken, options).then(
        (ok) => {
          if (!ok && currentToken === sequenceToken) options.onError?.();
        }
      );
    } else {
      options.onError?.();
    }
    return;
  }

  // Only add tiny 60ms cushion when interrupting an active utterance (never on fresh tap!)
  if (wasBusy) {
    window.setTimeout(() => {
      if (currentToken === sequenceToken) {
        speakWithWebSpeech(cleanText, options, currentToken, singleWord, true);
      }
    }, 60);
  } else {
    speakWithWebSpeech(cleanText, options, currentToken, singleWord, true);
  }
}

function speakWithWebSpeech(
  text: string,
  options: {
    accent: AccentOption;
    rate: SpeechRate;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  },
  token: number,
  allowMp3Fallback: boolean,
  allowWatchdog: boolean
): void {
  if (!isSpeechSupported() || token !== sequenceToken) return;

  try {
    // Recover from Chrome/Android stuck paused state
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  } catch {
    // ignore
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = options.accent;
  utterance.rate = options.rate;
  utterance.pitch = 1;
  utterance.volume = 1;

  const voice = pickBestVoice(options.accent);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  }

  // Retain module-level ref to prevent Safari/Chrome GC mid-speech
  activeUtterance = utterance;

  let started = false;
  let finished = false;
  let watchdogTimer: number | undefined;

  const clearWatchdog = () => {
    if (watchdogTimer !== undefined) {
      window.clearTimeout(watchdogTimer);
      watchdogTimer = undefined;
    }
  };

  utterance.onstart = () => {
    if (token !== sequenceToken) return;
    started = true;
    clearWatchdog();
    options.onStart?.();
  };

  utterance.onend = () => {
    clearWatchdog();
    if (activeUtterance === utterance) activeUtterance = null;
    if (finished || token !== sequenceToken) return;
    finished = true;
    options.onEnd?.();
  };

  utterance.onerror = () => {
    clearWatchdog();
    if (activeUtterance === utterance) activeUtterance = null;
    if (finished || token !== sequenceToken) return;
    finished = true;

    if (allowMp3Fallback) {
      void playHumanWordFallback(text, options.accent, options.rate, token, options).then((ok) => {
        if (!ok && token === sequenceToken) options.onError?.();
      });
    } else {
      options.onError?.();
    }
  };

  if (allowWatchdog && allowMp3Fallback) {
    // If mobile TTS hangs silently without firing onstart within 950ms, fall back to human MP3
    watchdogTimer = window.setTimeout(() => {
      if (!started && !finished && token === sequenceToken) {
        finished = true;
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
        void playHumanWordFallback(text, options.accent, options.rate, token, options).then(
          (ok) => {
            if (!ok && token === sequenceToken) options.onError?.();
          }
        );
      }
    }, 950);
  }

  window.speechSynthesis.speak(utterance);
}

export interface SpeechSegment {
  id: string;
  text: string;
  pauseAfterMs?: number;
  rateOverride?: number;
}

export function speakSequence(
  segments: SpeechSegment[],
  options: {
    accent: AccentOption;
    rate: SpeechRate;
    onSegmentStart?: (segmentId: string, index: number) => void;
    onComplete?: () => void;
  }
): void {
  if (!isSpeechSupported() || segments.length === 0) {
    options.onComplete?.();
    return;
  }

  const wasBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
  stopSpeaking();
  const currentToken = sequenceToken;
  const voice = pickBestVoice(options.accent);

  const runNext = (index: number) => {
    if (currentToken !== sequenceToken) return;
    if (index >= segments.length) {
      activeUtterance = null;
      options.onComplete?.();
      return;
    }

    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {
      // ignore
    }

    const seg = segments[index];
    const utterance = new SpeechSynthesisUtterance(seg.text);
    utterance.lang = voice ? voice.lang : options.accent;
    utterance.rate = seg.rateOverride ?? options.rate;
    utterance.volume = 1;
    if (voice) utterance.voice = voice;

    activeUtterance = utterance;

    utterance.onstart = () => {
      if (currentToken === sequenceToken) {
        options.onSegmentStart?.(seg.id, index);
      }
    };

    utterance.onend = () => {
      if (currentToken !== sequenceToken) return;
      const pause = seg.pauseAfterMs ?? 550;
      window.setTimeout(() => runNext(index + 1), pause);
    };

    utterance.onerror = () => {
      if (currentToken === sequenceToken) {
        activeUtterance = null;
        options.onComplete?.();
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  if (wasBusy) {
    window.setTimeout(() => runNext(0), 60);
  } else {
    runNext(0);
  }
}

export function getSpeechDiagnostics(accent: AccentOption): {
  supported: boolean;
  totalVoices: number;
  englishVoices: number;
  selectedVoiceName: string;
} {
  const supported = isSpeechSupported();
  const voices = refreshVoices();
  const enVoices = voices.filter((v) => normalizeLang(v.lang).startsWith('en'));
  const best = pickBestVoice(accent);
  return {
    supported,
    totalVoices: voices.length,
    englishVoices: enVoices.length,
    selectedVoiceName: best ? `${best.name} (${best.lang})` : '系統預設（未偵測到專用英文語音）',
  };
}

export const ACCENT_LABELS: Record<AccentOption, { short: string; label: string }> = {
  'en-US': { short: '美式 US', label: '美式口音 (US)' },
  'en-GB': { short: '英式 UK', label: '英式口音 (UK)' },
  'en-AU': { short: '澳式 AU', label: '澳式口音 (AU)' },
};
