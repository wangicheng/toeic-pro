import type { PracticePart } from '../types/toeic';

export interface TrialDayPlan {
  day: number;
  title: string;
  subtitle: string;
  vocabNewTarget: number;
  practicePart: PracticePart | 'mixed' | 'review';
  practiceCount: number;
  focusTip: string;
  questionIds?: string[];
}

export const WEEK1_TRIAL_PLAN: TrialDayPlan[] = [
  {
    day: 1,
    title: '聽力熱身：開頭疑問詞',
    subtitle: 'Part 2 應答問題（基礎 Wh- 與 Yes/No）',
    vocabNewTarget: 18,
    practicePart: 'part2',
    practiceCount: 8,
    focusTip: '先聽出開頭第 1 個字（When / Who / Where / Why），聽到 Yes/No 回 Wh- 題直接刪掉！',
    questionIds: ['p2-01', 'p2-02', 'p2-03', 'p2-04', 'p2-05', 'p2-06', 'p2-07', 'p2-08'],
  },
  {
    day: 2,
    title: '閱讀止血：詞性與結構秒解',
    subtitle: 'Part 5 單句填空（詞性、介系詞、時態）',
    vocabNewTarget: 18,
    practicePart: 'part5',
    practiceCount: 8,
    focusTip: '不要每個字逐字翻中文！先看空格前後詞性（a + ___ + of、be + ___ + Vpp）就能秒解一半。',
    questionIds: ['p5-01', 'p5-02', 'p5-03', 'p5-04', 'p5-05', 'p5-06', 'p5-07', 'p5-08'],
  },
  {
    day: 3,
    title: '最穩拿分：照片動作與場所',
    subtitle: 'Part 1 照片描述（人物動作 vs 無人狀態）',
    vocabNewTarget: 18,
    practicePart: 'part1',
    practiceCount: 6,
    focusTip: '無人圖聽到 `is/are being + Vpp` 幾乎必錯；有人圖專心抓「正在做什麼動詞」。',
    questionIds: ['p1-01', 'p1-02', 'p1-03', 'p1-04', 'p1-05', 'p1-06'],
  },
  {
    day: 4,
    title: '避開陷阱：同音字與陳述句',
    subtitle: 'Part 2 進階應答（請求、否定問句、陳述句）',
    vocabNewTarget: 18,
    practicePart: 'part2',
    practiceCount: 8,
    focusTip: '聽到題目跟選項出現「長得很像或同音字」（如 launch/lunch、close/closing）先抱持懷疑！',
    questionIds: ['p2-09', 'p2-10', 'p2-11', 'p2-12', 'p2-13', 'p2-14', 'p2-15', 'p2-16'],
  },
  {
    day: 5,
    title: '文法提速：連接詞與高頻搭配',
    subtitle: 'Part 5 單句填空（搭配詞、比較級、反身代名詞）',
    vocabNewTarget: 18,
    practicePart: 'part5',
    practiceCount: 8,
    focusTip: '分辨「空格後有沒有動詞」就能一秒區分 because vs because of、although vs despite。',
    questionIds: ['p5-09', 'p5-10', 'p5-11', 'p5-12', 'p5-13', 'p5-14', 'p5-15', 'p5-16'],
  },
  {
    day: 6,
    title: '實戰混搭：聽讀節奏切換',
    subtitle: 'Part 1（6 題）＋ Part 2/5 混搭小測',
    vocabNewTarget: 18,
    practicePart: 'mixed',
    practiceCount: 10,
    focusTip: '練習從聽力快速切換到閱讀的感覺，答錯一樣落實「聽力三步檢討」與錯因標記。',
    questionIds: [
      'p1-07',
      'p1-08',
      'p1-09',
      'p1-10',
      'p2-17',
      'p2-18',
      'p2-19',
      'p5-17',
      'p5-18',
      'p5-19',
    ],
  },
  {
    day: 7,
    title: '第 1 週復盤與手感校準',
    subtitle: '不背新字！清空到期單字＋重刷本週錯題',
    vocabNewTarget: 0,
    practicePart: 'review',
    practiceCount: 0,
    focusTip: '打開「復盤儀表板」看你這週在 Part 1/2/5 的真實答對率與主要錯因，決定第 2 週的題量配比！',
  },
];

export interface ScoreTargetPart {
  key: 'part1' | 'part2' | 'part34' | 'part5' | 'part6' | 'part7';
  label: string;
  section: 'L' | 'R';
  totalQuestions: number;
  targetMin: number;
  targetMax: number;
  targetRate: number; // %
  priority: 1 | 2 | 3;
  inV1: boolean;
  tip: string;
}

export const SCORE_600_TARGETS: ScoreTargetPart[] = [
  {
    key: 'part1',
    label: 'Part 1 照片描述',
    section: 'L',
    totalQuestions: 6,
    targetMin: 5,
    targetMax: 6,
    targetRate: 83,
    priority: 3,
    inV1: true,
    tip: '專背動作動詞與場所名詞，最容易拿高分',
  },
  {
    key: 'part2',
    label: 'Part 2 應答問題',
    section: 'L',
    totalQuestions: 25,
    targetMin: 18,
    targetMax: 20,
    targetRate: 76,
    priority: 3,
    inV1: true,
    tip: '抓開頭 Wh- 疑問詞與間接回答，避開同音陷阱',
  },
  {
    key: 'part34',
    label: 'Part 3–4 對話與獨白',
    section: 'L',
    totalQuestions: 69,
    targetMin: 42,
    targetMax: 45,
    targetRate: 63,
    priority: 2,
    inV1: false,
    tip: '第 2 個月加入：先看題目關鍵字，抓同義替換',
  },
  {
    key: 'part5',
    label: 'Part 5 單句填空',
    section: 'R',
    totalQuestions: 30,
    targetMin: 20,
    targetMax: 22,
    targetRate: 70,
    priority: 3,
    inV1: true,
    tip: '詞性、時態、介系詞速解，壓在 12 分鐘內',
  },
  {
    key: 'part6',
    label: 'Part 6 短文填空',
    section: 'R',
    totalQuestions: 16,
    targetMin: 9,
    targetMax: 10,
    targetRate: 60,
    priority: 2,
    inV1: false,
    tip: '第 2 個月加入：短版 Part 5＋上下文邏輯',
  },
  {
    key: 'part7',
    label: 'Part 7 閱讀測驗',
    section: 'R',
    totalQuestions: 54,
    targetMin: 28,
    targetMax: 32,
    targetRate: 55,
    priority: 1,
    inV1: false,
    tip: '先穩拿前段單篇信件與公告，後段多篇策略取捨',
  },
];
