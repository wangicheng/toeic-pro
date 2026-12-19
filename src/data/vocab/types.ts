import type { VocabCategory, VocabLevel } from '../../types/toeic';

export type CompactVocabTuple = [
  string, // word
  string, // pos
  string, // meaning (繁中)
  VocabLevel, // level
  string, // collocation
  string, // example
  string, // exampleZh
  string? // synonymTip
];

export interface VocabPack {
  category: VocabCategory;
  items: CompactVocabTuple[];
}
