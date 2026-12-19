import type { AccentOption, SpeechRate } from '../types/toeic';

let sequenceToken = 0;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  sequenceToken += 1;
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

function pickBestVoice(accent: AccentOption): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const exactMatches = voices.filter(
    (v) => v.lang.toLowerCase() === accent.toLowerCase()
  );

  // Prefer natural/neural/Google/Microsoft voices when available
  const preferredExact =
    exactMatches.find((v) => /natural|neural|google|samantha|daniel|karen/i.test(v.name)) ||
    exactMatches[0];
  if (preferredExact) return preferredExact;

  const prefix = accent.split('-')[0].toLowerCase();
  const langMatch = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  return langMatch || null;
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
  if (!isSpeechSupported()) {
    options.onError?.();
    return;
  }

  stopSpeaking();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = options.accent;
  utterance.rate = options.rate;
  utterance.pitch = 1;

  const voice = pickBestVoice(options.accent);
  if (voice) {
    utterance.voice = voice;
  }

  utterance.onstart = () => options.onStart?.();
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () => options.onError?.();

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

  stopSpeaking();
  const currentToken = sequenceToken;
  const voice = pickBestVoice(options.accent);

  const runNext = (index: number) => {
    if (currentToken !== sequenceToken) return;
    if (index >= segments.length) {
      options.onComplete?.();
      return;
    }

    const seg = segments[index];
    const utterance = new SpeechSynthesisUtterance(seg.text);
    utterance.lang = options.accent;
    utterance.rate = seg.rateOverride ?? options.rate;
    if (voice) utterance.voice = voice;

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
        options.onComplete?.();
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  runNext(0);
}

export const ACCENT_LABELS: Record<AccentOption, { short: string; label: string }> = {
  'en-US': { short: '美式 US', label: '美式口音 (US)' },
  'en-GB': { short: '英式 UK', label: '英式口音 (UK)' },
  'en-AU': { short: '澳式 AU', label: '澳式口音 (AU)' },
};
