import type { FSRSRating } from '../types/toeic';

export const RATING_CONFIG: Array<{
  rating: FSRSRating;
  label: string;
  keyHint: string;
  className: string;
}> = [
  {
    rating: 1,
    label: '再一次',
    keyHint: '1',
    className: 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100',
  },
  {
    rating: 2,
    label: '困難',
    keyHint: '2',
    className: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100',
  },
  {
    rating: 3,
    label: '良好',
    keyHint: '3',
    className: 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100',
  },
  {
    rating: 4,
    label: '簡單',
    keyHint: '4',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
  },
];
