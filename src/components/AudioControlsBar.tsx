import { Volume2 } from 'lucide-react';
import { ACCENT_LABELS } from '../lib/speech';
import type { AccentOption, SpeechRate } from '../types/toeic';

interface Props {
  accent: AccentOption;
  rate: SpeechRate;
  onChangeAccent: (accent: AccentOption) => void;
  onChangeRate: (rate: SpeechRate) => void;
  compact?: boolean;
}

const ACCENTS: AccentOption[] = ['en-US', 'en-GB', 'en-AU'];
const RATES: SpeechRate[] = [0.75, 0.9, 1.0, 1.15];

export function AudioControlsBar({
  accent,
  rate,
  onChangeAccent,
  onChangeRate,
  compact = false,
}: Props) {
  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${
        compact ? 'text-xs' : 'text-xs sm:text-sm'
      }`}
    >
      <div className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white p-1">
        <Volume2 className="ml-1.5 h-3.5 w-3.5 text-teal-700" />
        {ACCENTS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onChangeAccent(item)}
            className={`rounded-lg px-2 py-1 font-medium transition ${
              accent === item
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            {ACCENT_LABELS[item].short}
          </button>
        ))}
      </div>

      <div className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white p-1">
        <span className="px-1.5 text-stone-400">語速</span>
        {RATES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => onChangeRate(r)}
            className={`font-mono-num rounded-lg px-2 py-1 font-medium transition ${
              rate === r
                ? 'bg-stone-900 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            {r}x
          </button>
        ))}
      </div>
    </div>
  );
}
