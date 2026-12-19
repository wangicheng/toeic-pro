import type { AccentOption, SpeechRate } from '../types/toeic';

let sequenceToken = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let sharedAudioEl: HTMLAudioElement | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let unlocked = false;
let preferHumanWordAudio = false;
const lockedVoiceUriByAccent = new Map<AccentOption, string>();

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
const PREFER_MP3_KEY = 'toeic_pro_prefer_mp3_v2';

// Default OFF everywhere so the voice stays 100% consistent (no random male/female dictionary clips).
// Online MP3 is only used if user explicitly toggles it ON or if device has zero TTS / TTS fails.
try {
  if (typeof window !== 'undefined') {
    preferHumanWordAudio = window.localStorage.getItem(PREFER_MP3_KEY) === '1';
  }
} catch {
  // ignore
}

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioEl) {
    sharedAudioEl = new Audio();
    sharedAudioEl.setAttribute('playsinline', 'true');
  }
  return sharedAudioEl;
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
 * Unlocks Web Speech & HTML5 audio on the very first tap/click on mobile browsers.
 */
export function initMobileAudioUnlock(): () => void {
  if (typeof window === 'undefined') return () => {};

  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    try {
      if (isSpeechSupported()) {
        refreshVoices();
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      }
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
 * Picks and LOCKS ONE consistent voice per accent so the speaker gender/style never jumps mid-session.
 */
function pickConsistentVoice(accent: AccentOption): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (!voices.length) return null;

  // Reuse previously locked voice for this accent if still available
  const lockedUri = lockedVoiceUriByAccent.get(accent);
  if (lockedUri) {
    const locked = voices.find((v) => v.voiceURI === lockedUri);
    if (locked) return locked;
  }

  const target = normalizeLang(accent);
  const exactMatches = voices.filter((v) => normalizeLang(v.lang) === target);

  // Ordered preference lists for clean, consistent standard voices across iOS, Android, macOS, Windows
  const PREFERRED_BY_ACCENT: Record<AccentOption, RegExp[]> = {
    'en-US': [
      /^samantha$/i,
      /samantha/i,
      /aria.*online|aria/i,
      /jenny|zira/i,
      /google us english/i,
      /allison|ava|nicky/i,
    ],
    'en-GB': [
      /serena|kate|martha|stephanie/i,
      /libby|sonia|hazel/i,
      /google uk english female/i,
      /daniel/i,
    ],
    'en-AU': [/karen/i, /natasha|catherine/i, /google.*au/i],
  };

  // Avoid novelty / distorted voices on iOS/macOS (e.g. Albert, Fred, Whisper, Zarvox, Trinoids, Bells, etc.)
  const NOVELTY_BLOCKLIST =
    /albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|hysterical|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|eloquence/i;

  const chooseBest = (pool: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null => {
    const cleanPool = pool.filter((v) => !NOVELTY_BLOCKLIST.test(v.name));
    if (!cleanPool.length) return null;

    // Prefer localService=true first for stability on mobile networks
    const localFirst = [
      ...cleanPool.filter((v) => v.localService),
      ...cleanPool.filter((v) => !v.localService),
    ];

    for (const pattern of PREFERRED_BY_ACCENT[accent]) {
      const hit = localFirst.find((v) => pattern.test(v.name));
      if (hit) return hit;
    }

    // Prefer OS default English voice if clean
    const def = localFirst.find((v) => v.default);
    if (def) return def;

    return localFirst[0];
  };

  let picked = chooseBest(exactMatches);
  if (!picked) {
    const enPool = voices.filter((v) => normalizeLang(v.lang).startsWith('en'));
    picked = chooseBest(enPool);
  }

  if (picked) {
    lockedVoiceUriByAccent.set(accent, picked.voiceURI);
  }
  return picked;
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
  const type = accent === 'en-GB' ? 1 : 2;
  return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word.trim())}&type=${type}`;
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

      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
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

  // Use online MP3 only if user explicitly enabled it, OR if Web Speech API is unavailable
  if (singleWord && (preferHumanWordAudio || !isSpeechSupported())) {
    void playAudioUrl(
      getDirectDictMp3Url(cleanText, options.accent),
      options.rate,
      currentToken,
      options
    ).then((ok) => {
      if (!ok && currentToken === sequenceToken) {
        if (isSpeechSupported()) {
          speakWithWebSpeech(cleanText, options, currentToken, false);
        } else {
          options.onError?.();
        }
      }
    });
    return;
  }

  if (!isSpeechSupported()) {
    options.onError?.();
    return;
  }

  // Only pause 70ms when cancelling an actively speaking utterance (keeps fresh taps 100% synchronous!)
  if (wasBusy) {
    window.setTimeout(() => {
      if (currentToken === sequenceToken) {
        speakWithWebSpeech(cleanText, options, currentToken, singleWord);
      }
    }, 70);
  } else {
    speakWithWebSpeech(cleanText, options, currentToken, singleWord);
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
  allowEmergencyFallback: boolean
): void {
  if (!isSpeechSupported() || token !== sequenceToken) return;

  try {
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

  const voice = pickConsistentVoice(options.accent);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  }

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

  utterance.onerror = (ev) => {
    clearWatchdog();
    if (activeUtterance === utterance) activeUtterance = null;
    if (finished || token !== sequenceToken) return;
    finished = true;

    // Ignore intentional cancellation errors ("interrupted" / "canceled")
    if (ev.error === 'interrupted' || ev.error === 'canceled') {
      options.onEnd?.();
      return;
    }

    if (allowEmergencyFallback) {
      void playAudioUrl(
        getDirectDictMp3Url(text, options.accent),
        options.rate,
        token,
        options
      ).then((ok) => {
        if (!ok && token === sequenceToken) options.onError?.();
      });
    } else {
      options.onError?.();
    }
  };

  // Emergency fallback ONLY if the device has 0 English voices AND fails to start within 1400ms
  const hasEnglishVoice = Boolean(voice);
  if (allowEmergencyFallback && !hasEnglishVoice) {
    watchdogTimer = window.setTimeout(() => {
      if (!started && !finished && token === sequenceToken) {
        finished = true;
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
        void playAudioUrl(
          getDirectDictMp3Url(text, options.accent),
          options.rate,
          token,
          options
        ).then((ok) => {
          if (!ok && token === sequenceToken) options.onError?.();
        });
      }
    }, 1400);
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
  const voice = pickConsistentVoice(options.accent);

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
    window.setTimeout(() => runNext(0), 70);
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
  const best = pickConsistentVoice(accent);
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
