export type PracticeLevel = 1 | 2 | 3 | 4;
export type PracticeMode = "multiple_choice" | "finger_match" | "direct_write";
export type PracticeSubject = "English" | "Math" | "World & Logic" | "Urdu";

export interface McqQuestion {
  id: string;
  prompt: string;
  audioText: string;
  visual?: string;
  options: string[];
  answer: string;
}

export interface MatchPair {
  id: string;
  leftLabel: string;
  leftVisual?: string;
  leftAudio: string;
  rightLabel: string;
  rightVisual?: string;
  rightAudio: string;
}

export interface DirectWriteQuestion {
  id: string;
  prompt: string;
  audioText: string;
  acceptedAnswers: string[];
  sampleAnswer: string;
  hint?: string;
}

export interface PracticeSheet {
  id: string;
  sheetNumber: number;
  level: PracticeLevel;
  mode: PracticeMode;
  subject: PracticeSubject;
  title: string;
  emoji: string;
  instruction: string;
  wordBank?: string[];
  passage?: {
    title: string;
    text: string;
    emoji: string;
  };
  mcqQuestions?: McqQuestion[];
  matchPairs?: MatchPair[];
  writeQuestions?: DirectWriteQuestion[];
}

export interface PracticeLevelMeta {
  level: PracticeLevel;
  badge: string;
  ageRange: string;
  emoji: string;
  title: string;
  subtitle: string;
  description: string;
  gradient: string;
  borderClass: string;
  badgeBg: string;
  buttonBg: string;
  accentText: string;
  sheetCount: number;
}

export const PRACTICE_LEVELS: PracticeLevelMeta[] = [
  {
    level: 1,
    badge: "Level 1 • Ages 3–5",
    ageRange: "3–5 Years",
    emoji: "🟢",
    title: "Pre-K & Kindergarten",
    subtitle: "Big pictures, counting, colors & finger matching",
    description:
      "68 playful no-print sheets with giant touch choices, finger line matching, drawing pen, and Urdu (اردو) basics!",
    gradient: "from-emerald-50 via-green-50 to-teal-100/80",
    borderClass: "border-emerald-300 hover:border-emerald-400",
    badgeBg: "bg-emerald-500 text-white",
    buttonBg: "bg-emerald-500 hover:bg-emerald-600 text-white",
    accentText: "text-emerald-700",
    sheetCount: 68,
  },
  {
    level: 2,
    badge: "Level 2 • Ages 5–7",
    ageRange: "5–7 Years",
    emoji: "🟡",
    title: "Early Elementary",
    subtitle: "Grammar blanks, spelling, math & reading passages",
    description:
      "120 structured school-style worksheets with word banks, articles, pronouns, verbs, rhymes, math & Urdu (اردو)!",
    gradient: "from-amber-50 via-yellow-50 to-orange-100/80",
    borderClass: "border-amber-300 hover:border-amber-400",
    badgeBg: "bg-amber-500 text-white",
    buttonBg: "bg-amber-500 hover:bg-amber-600 text-white",
    accentText: "text-amber-700",
    sheetCount: 120,
  },
  {
    level: 3,
    badge: "Level 3 • Ages 7–10 (Pro)",
    ageRange: "7–10 Years",
    emoji: "🟣",
    title: "Mastery & Direct Write",
    subtitle: "Grammar, word problems, science & free-hand answers",
    description:
      "106 advanced sheets featuring direct answer writing (no hints!), helping verbs, grammar, logic & Urdu (اردو)!",
    gradient: "from-purple-50 via-violet-50 to-fuchsia-100/80",
    borderClass: "border-purple-300 hover:border-purple-400",
    badgeBg: "bg-purple-600 text-white",
    buttonBg: "bg-purple-600 hover:bg-purple-700 text-white",
    accentText: "text-purple-700",
    sheetCount: 106,
  },
  {
    level: 4,
    badge: "Level 4 • Ages 9–11 (Master)",
    ageRange: "9–11 Years",
    emoji: "🔵",
    title: "Master • Grammar, IQ & Math",
    subtitle: "Tenses, active/passive, IQ series, ciphers & multi-step math",
    description:
      "96 advanced Master sheets covering tenses, voice, homophones, relative clauses, deductive IQ riddles, math & Urdu (اردو)!",
    gradient: "from-sky-50 via-indigo-50 to-blue-100/80",
    borderClass: "border-indigo-400 hover:border-indigo-500",
    badgeBg: "bg-indigo-700 text-white",
    buttonBg: "bg-indigo-700 hover:bg-indigo-800 text-white",
    accentText: "text-indigo-800",
    sheetCount: 96,
  },
];

export const TOTAL_PRACTICE_SHEETS_COUNT = PRACTICE_LEVELS.reduce(
  (sum, lvl) => sum + lvl.sheetCount,
  0,
);

export type RawMcq = [
  prompt: string,
  options: string[],
  answer: string,
  visual?: string,
  audio?: string,
];
export type RawPair = [
  left: string,
  right: string,
  leftVis?: string,
  rightVis?: string,
];
export type RawWrite = [
  prompt: string,
  sample: string,
  accepted: string[],
  hint?: string,
];

export function mcqSheet(
  level: PracticeLevel,
  num: number,
  subject: PracticeSubject,
  title: string,
  emoji: string,
  instruction: string,
  items: RawMcq[],
  extra?: {
    wordBank?: string[];
    passage?: { title: string; text: string; emoji: string };
  },
): PracticeSheet {
  return {
    id: `ps-l${level}-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level,
    mode: "multiple_choice",
    subject,
    title,
    emoji,
    instruction,
    wordBank: extra?.wordBank,
    passage: extra?.passage,
    mcqQuestions: items.map(([prompt, options, answer, visual, audio], idx) => ({
      id: `l${level}-${num}-q${idx + 1}`,
      prompt,
      audioText: audio ?? prompt.replace(/_{2,}/g, "blank"),
      visual,
      options,
      answer,
    })),
  };
}

export function matchSheet(
  level: PracticeLevel,
  num: number,
  subject: PracticeSubject,
  title: string,
  emoji: string,
  instruction: string,
  pairs: RawPair[],
): PracticeSheet {
  return {
    id: `ps-l${level}-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level,
    mode: "finger_match",
    subject,
    title,
    emoji,
    instruction,
    matchPairs: pairs.map(([l, r, lv, rv], idx) => ({
      id: `l${level}-${num}-p${idx + 1}`,
      leftLabel: l,
      leftVisual: lv,
      leftAudio: l,
      rightLabel: r,
      rightVisual: rv,
      rightAudio: r,
    })),
  };
}

export function writeSheet(
  num: number,
  subject: PracticeSubject,
  title: string,
  emoji: string,
  instruction: string,
  items: RawWrite[],
  passage?: { title: string; text: string; emoji: string },
): PracticeSheet {
  return {
    id: `ps-l3-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level: 3,
    mode: "direct_write",
    subject,
    title,
    emoji,
    instruction,
    passage,
    writeQuestions: items.map(
      ([prompt, sampleAnswer, acceptedAnswers, hint], idx) => ({
        id: `l3-${num}-w${idx + 1}`,
        prompt,
        audioText: prompt.replace(/_{2,}/g, "blank"),
        sampleAnswer,
        acceptedAnswers,
        hint,
      }),
    ),
  };
}
