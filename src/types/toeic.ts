export type VocabCategory =
  | 'office'
  | 'meeting'
  | 'action'
  | 'travel'
  | 'service'
  | 'finance';

export type VocabLevel = 'basic' | 'target600' | 'advanced';
export type VocabCorpus = 'tsl' | 'ngsl' | 'supplement';

export interface VocabWord {
  id: string;
  word: string;
  phonetic: string;
  pos: string;
  meaning: string;
  category: VocabCategory;
  level?: VocabLevel;
  corpus?: VocabCorpus;
  tslRank?: number;
  ngslRank?: number;
  example: string;
  exampleZh: string;
  collocation: string;
  synonymTip?: string;
  isCustom?: boolean;
}

export type FSRSCardState = 'new' | 'learning' | 'review' | 'relearning';
export type FSRSRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export interface FSRSProgress {
  wordId: string;
  state: FSRSCardState;
  stability: number; // days
  difficulty: number; // 1..10
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  due: string; // ISO timestamp
  lastReview?: string; // ISO timestamp
}

export type PracticePart = 'part1' | 'part2' | 'part5' | 'part6';
export type QuestionDifficulty = 'core' | 'advanced';

export type Part1SceneId =
  | 'office-laptop'
  | 'meeting-whiteboard'
  | 'cafe-counter'
  | 'warehouse-boxes'
  | 'street-crosswalk'
  | 'library-bookshelf'
  | 'park-bench'
  | 'airport-gate'
  | 'kitchen-chef'
  | 'store-display'
  | 'repair-ladder'
  | 'conference-hall'
  | 'office-copier'
  | 'harbor-boats'
  | 'outdoor-patio'
  | 'construction-site'
  | 'train-platform'
  | 'garden-plants'
  | 'hotel-lobby'
  | 'art-gallery'
  | 'bakery-display'
  | 'parking-garage'
  | 'laboratory-desk'
  | 'stage-musicians';

export interface Part1Question {
  id: string;
  part: 'part1';
  difficulty?: QuestionDifficulty;
  sceneId: Part1SceneId;
  sceneCaption: string;
  statements: [string, string, string, string];
  statementsZh: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  keyVerbs: string[];
  trapTip: string;
  explanationZh: string;
}

export interface Part2Question {
  id: string;
  part: 'part2';
  difficulty?: QuestionDifficulty;
  question: string;
  questionZh: string;
  questionType: string;
  choices: [string, string, string];
  choicesZh: [string, string, string];
  answer: 0 | 1 | 2;
  trapWords: string[];
  trapTip: string;
  explanationZh: string;
}

export interface Part5Question {
  id: string;
  part: 'part5';
  difficulty?: QuestionDifficulty;
  sentence: string;
  choices: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  grammarTag: string;
  fastTip: string;
  translationZh: string;
  explanationZh: string;
}

export type Part6DocumentType =
  | 'Memo'
  | 'Email'
  | 'Notice'
  | 'Letter'
  | 'Advertisement'
  | 'Article';

export interface Part6Passage {
  passageId: string;
  difficulty: QuestionDifficulty;
  documentType: Part6DocumentType;
  title: string;
  meta: string[];
  body: string; // contains ____[1]____ .. ____[4]____
  bodyZh: string;
}

export interface Part6Question {
  id: string; // e.g. 'p6-01-1'
  part: 'part6';
  passageId: string;
  blankNumber: 1 | 2 | 3 | 4;
  isSentenceInsertion: boolean;
  difficulty?: QuestionDifficulty;
  documentType: Part6DocumentType;
  title: string;
  meta: string[];
  body: string;
  bodyZh: string;
  choices: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  grammarTag: string;
  fastTip: string;
  explanationZh: string;
}

export type PracticeQuestion =
  | Part1Question
  | Part2Question
  | Part5Question
  | Part6Question;

export type MistakeReason =
  | 'vocab'
  | 'linking'
  | 'homophone'
  | 'grammar'
  | 'slow';

export interface MistakeRecord {
  questionId: string;
  part: PracticePart;
  wrongCount: number;
  lastWrongAt: string;
  reasons: MistakeReason[];
  resolved: boolean;
  threeStepCompleted: boolean;
  note?: string;
}

export interface AttemptRecord {
  id: string;
  questionId: string;
  part: PracticePart;
  selected: number;
  correct: boolean;
  durationSec: number;
  timestamp: string;
  dateKey: string;
}

export interface DailyActivity {
  dateKey: string; // YYYY-MM-DD
  vocabReviewed: number;
  vocabNew: number;
  questionsAnswered: number;
  questionsCorrect: number;
  mistakesReviewed: number;
  minutesLogged: number;
}

export interface MockScoreLog {
  id: string;
  date: string;
  source: string;
  listening: number;
  reading: number;
  total: number;
  note?: string;
}

export type AccentOption = 'en-US' | 'en-GB' | 'en-AU';
export type SpeechRate = 0.75 | 0.9 | 1.0 | 1.15;

export interface AppSettings {
  dailyNewVocabLimit: number;
  listeningFirstVocab: boolean;
  autoPlayAudio: boolean;
  accent: AccentOption;
  speechRate: SpeechRate;
  trialStartDate: string; // YYYY-MM-DD
  targetScore: number;
  targetListening: number;
  targetReading: number;
}

export interface AppState {
  version: number;
  settings: AppSettings;
  vocabProgress: Record<string, FSRSProgress>;
  customVocab: VocabWord[];
  attempts: AttemptRecord[];
  mistakes: Record<string, MistakeRecord>;
  dailyActivity: Record<string, DailyActivity>;
  mockLogs: MockScoreLog[];
  completedTrialDays: number[];
}

export type NavTab = 'today' | 'vocab' | 'practice' | 'review';
