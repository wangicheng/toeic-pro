import type { AccentOption, SpeechRate } from '../types/toeic';

let sequenceToken = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let sharedAudioEl: HTMLAudioElement | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let unlocked = false;
let isAudioActivelyStarting = false;
const lockedVoiceUriByAccent = new Map<AccentOption, string>();

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioEl) {
    sharedAudioEl = new Audio();
    sharedAudioEl.setAttribute('playsinline', 'true');
    sharedAudioEl.preload = 'auto';
  }
  return sharedAudioEl;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function normalizeLang(lang: string): string {
  return lang.replace('_', '-').toLowerCase();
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
 * Unlocks the single shared HTMLAudioElement on the user's first tap on iPhone / Android,
 * without ever interrupting an explicit audio playback triggered by that same tap.
 */
export function initMobileAudioUnlock(): () => void {
  if (typeof window === 'undefined') return () => {};

  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    window.removeEventListener('touchstart', unlock, true);
    window.removeEventListener('pointerdown', unlock, true);

    if (isAudioActivelyStarting) return;
    try {
      const audio = getSharedAudio();
      if (audio && audio.paused && !audio.src) {
        audio.src = SILENT_WAV_DATA_URI;
        audio.volume = 0;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (audio.src === SILENT_WAV_DATA_URI) {
              audio.pause();
            }
            audio.volume = 1;
          }).catch(() => {
            audio.volume = 1;
          });
        }
      }
    } catch {
      // ignore
    }
  };

  window.addEventListener('touchstart', unlock, true);
  window.addEventListener('pointerdown', unlock, true);

  return () => {
    window.removeEventListener('touchstart', unlock, true);
    window.removeEventListener('pointerdown', unlock, true);
  };
}

export function stopSpeaking(): void {
  sequenceToken += 1;
  activeUtterance = null;
  if (sharedAudioEl) {
    try {
      sharedAudioEl.onloadedmetadata = null;
      sharedAudioEl.onplay = null;
      sharedAudioEl.onended = null;
      sharedAudioEl.onerror = null;
      sharedAudioEl.pause();
    } catch {
      // ignore
    }
  }
  if (isSpeechSupported()) {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
  }
}

/**
 * Single consistent HTTPS MP3 TTS stream (same clear female voice across US / UK / AU,
 * works identically for words, full sentences, and Part 1/2 audio on iPhone PWA & Safari).
 */
function buildConsistentTtsUrl(text: string, accent: AccentOption): string {
  const safeText = text.trim().slice(0, 195);
  return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
    accent
  )}&q=${encodeURIComponent(safeText)}`;
}

function playSharedMp3(
  url: string,
  rate: number,
  token: number,
  callbacks: {
    onStart?: () => void;
    onEnd?: () => void;
  }
): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    const audio = getSharedAudio();
    if (!audio) {
      resolve(false);
      return;
    }

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      isAudioActivelyStarting = false;
      resolve(ok);
    };

    const clampedRate = Math.max(0.75, Math.min(1.25, rate));
    isAudioActivelyStarting = true;
    unlocked = true;

    audio.onloadedmetadata = null;
    audio.onplay = null;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.volume = 1;
    audio.src = url;
    audio.playbackRate = clampedRate;

    // Re-apply playbackRate on iOS Safari once metadata loads (iOS resets rate on src change)
    audio.onloadedmetadata = () => {
      try {
        audio.playbackRate = clampedRate;
      } catch {
        // ignore
      }
    };

    audio.onplay = () => {
      isAudioActivelyStarting = false;
      try {
        audio.playbackRate = clampedRate;
      } catch {
        // ignore
      }
      if (token === sequenceToken) callbacks.onStart?.();
    };

    audio.onended = () => {
      if (token === sequenceToken) callbacks.onEnd?.();
      finish(true);
    };

    audio.onerror = () => {
      finish(false);
    };

    try {
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.catch(() => {
          finish(false);
        });
      }
    } catch {
      finish(false);
    }
  });
}

function pickConsistentSystemVoice(accent: AccentOption): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (!voices.length) return null;

  const lockedUri = lockedVoiceUriByAccent.get(accent);
  if (lockedUri) {
    const locked = voices.find((v) => v.voiceURI === lockedUri);
    if (locked) return locked;
  }

  const NOVELTY_BLOCKLIST =
    /albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|hysterical|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|eloquence/i;

  const target = normalizeLang(accent);
  const pool = voices
    .filter((v) => !NOVELTY_BLOCKLIST.test(v.name))
    .filter((v) => normalizeLang(v.lang) === target || normalizeLang(v.lang).startsWith('en'));

  const exact = pool.filter((v) => normalizeLang(v.lang) === target);
  const candidates = exact.length > 0 ? exact : pool;
  if (!candidates.length) return null;

  const picked =
    candidates.find((v) => v.localService && /samantha|aria|jenny|zira|serena|karen/i.test(v.name)) ||
    candidates.find((v) => v.localService) ||
    candidates[0];

  if (picked) {
    lockedVoiceUriByAccent.set(accent, picked.voiceURI);
  }
  return picked;
}

function speakOfflineSystemFallback(
  text: string,
  accent: AccentOption,
  rate: number,
  token: number,
  callbacks: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): void {
  if (!isSpeechSupported() || token !== sequenceToken) {
    callbacks.onError?.();
    return;
  }
  try {
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
  } catch {
    // ignore
  }

  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickConsistentSystemVoice(accent);
  utterance.lang = voice ? voice.lang : accent;
  utterance.rate = rate;
  utterance.pitch = 1;
  utterance.volume = 1;
  if (voice) utterance.voice = voice;

  activeUtterance = utterance;
  utterance.onstart = () => {
    if (token === sequenceToken) callbacks.onStart?.();
  };
  utterance.onend = () => {
    if (activeUtterance === utterance) activeUtterance = null;
    if (token === sequenceToken) callbacks.onEnd?.();
  };
  utterance.onerror = () => {
    if (activeUtterance === utterance) activeUtterance = null;
    if (token === sequenceToken) callbacks.onError?.();
  };

  window.speechSynthesis.speak(utterance);
}

/**
 * Plays a single word or sentence with 100% consistent voice via HTML5 <audio> (iPhone-proof),
 * falling back seamlessly to offline system TTS if there is no internet connection.
 */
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

  stopSpeaking();
  const currentToken = sequenceToken;

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  if (isOffline) {
    speakOfflineSystemFallback(cleanText, options.accent, options.rate, currentToken, options);
    return;
  }

  const url = buildConsistentTtsUrl(cleanText, options.accent);
  void playSharedMp3(url, options.rate, currentToken, options).then((ok) => {
    if (!ok && currentToken === sequenceToken) {
      speakOfflineSystemFallback(cleanText, options.accent, options.rate, currentToken, options);
    }
  });
}

export interface SpeechSegment {
  id: string;
  text: string;
  pauseAfterMs?: number;
  rateOverride?: number;
}

/**
 * Plays multi-segment listening questions (Part 1 & Part 2) with crisp pauses between option labels
 * and sentences using the exact same consistent HTML5 MP3 voice (with offline TTS fallback).
 */
export function speakSequence(
  segments: SpeechSegment[],
  options: {
    accent: AccentOption;
    rate: SpeechRate;
    onSegmentStart?: (segmentId: string, index: number) => void;
    onComplete?: () => void;
  }
): void {
  if (segments.length === 0) {
    options.onComplete?.();
    return;
  }

  stopSpeaking();
  const currentToken = sequenceToken;
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  const runNext = (index: number) => {
    if (currentToken !== sequenceToken) return;
    if (index >= segments.length) {
      options.onComplete?.();
      return;
    }

    const seg = segments[index];
    const segRate = seg.rateOverride ?? options.rate;
    const pause = seg.pauseAfterMs ?? 550;

    const proceed = () => {
      if (currentToken !== sequenceToken) return;
      window.setTimeout(() => runNext(index + 1), pause);
    };

    if (isOffline) {
      speakOfflineSystemFallback(seg.text, options.accent, segRate, currentToken, {
        onStart: () => options.onSegmentStart?.(seg.id, index),
        onEnd: proceed,
        onError: () => {
          if (currentToken === sequenceToken) options.onComplete?.();
        },
      });
      return;
    }

    const url = buildConsistentTtsUrl(seg.text, options.accent);
    void playSharedMp3(url, segRate, currentToken, {
      onStart: () => options.onSegmentStart?.(seg.id, index),
      onEnd: proceed,
    }).then((ok) => {
      if (!ok && currentToken === sequenceToken) {
        speakOfflineSystemFallback(seg.text, options.accent, segRate, currentToken, {
          onStart: () => options.onSegmentStart?.(seg.id, index),
          onEnd: proceed,
          onError: () => {
            if (currentToken === sequenceToken) options.onComplete?.();
          },
        });
      }
    });
  };

  runNext(0);
}

export const ACCENT_LABELS: Record<AccentOption, { short: string; label: string }> = {
  'en-US': { short: '美式 US', label: '美式口音 (US)' },
  'en-GB': { short: '英式 UK', label: '英式口音 (UK)' },
  'en-AU': { short: '澳式 AU', label: '澳式口音 (AU)' },
};
