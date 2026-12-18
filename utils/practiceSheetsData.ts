import {
  PRACTICE_LEVELS,
  TOTAL_PRACTICE_SHEETS_COUNT,
  type PracticeLevel,
  type PracticeLevelMeta,
  type PracticeSheet,
} from "@/utils/practiceSheetsCore";

export type {
  DirectWriteQuestion,
  MatchPair,
  McqQuestion,
  PracticeLevel,
  PracticeLevelMeta,
  PracticeMode,
  PracticeSheet,
  PracticeSubject,
} from "@/utils/practiceSheetsCore";

export { PRACTICE_LEVELS, TOTAL_PRACTICE_SHEETS_COUNT };

const levelCache = new Map<PracticeLevel, PracticeSheet[]>();

export async function loadPracticeSheetsByLevel(
  level: PracticeLevel,
): Promise<PracticeSheet[]> {
  const cached = levelCache.get(level);
  if (cached) return cached;

  let sheets: PracticeSheet[];

  if (level === 1) {
    const [base, batch2, urdu] = await Promise.all([
      import("@/utils/practiceSheetsBaseL1"),
      import("@/utils/practiceSheetsBatch2"),
      import("@/utils/practiceSheetsUrdu"),
    ]);
    sheets = [
      ...base.BASE_LEVEL_1_SHEETS,
      ...batch2.BATCH2_LEVEL_1_SHEETS,
      ...urdu.URDU_PRACTICE_SHEETS.filter((s) => s.level === 1),
    ];
  } else if (level === 2) {
    const [base, extra, batch2, urdu] = await Promise.all([
      import("@/utils/practiceSheetsBaseL2"),
      import("@/utils/practiceSheetsExtraGrammar"),
      import("@/utils/practiceSheetsBatch2"),
      import("@/utils/practiceSheetsUrdu"),
    ]);
    sheets = [
      ...base.BASE_LEVEL_2_SHEETS,
      ...extra.EXTRA_LEVEL_2_SHEETS,
      ...batch2.BATCH2_LEVEL_2_SHEETS,
      ...urdu.URDU_PRACTICE_SHEETS.filter((s) => s.level === 2),
    ];
  } else if (level === 3) {
    const [base, extra, batch2, urdu] = await Promise.all([
      import("@/utils/practiceSheetsBaseL3"),
      import("@/utils/practiceSheetsExtraGrammar"),
      import("@/utils/practiceSheetsBatch2"),
      import("@/utils/practiceSheetsUrdu"),
    ]);
    sheets = [
      ...base.BASE_LEVEL_3_SHEETS,
      ...extra.EXTRA_LEVEL_3_SHEETS,
      ...batch2.BATCH2_LEVEL_3_SHEETS,
      ...urdu.URDU_PRACTICE_SHEETS.filter((s) => s.level === 3),
    ];
  } else {
    const [m1, m2, urdu] = await Promise.all([
      import("@/utils/practiceSheetsMasterLevel4"),
      import("@/utils/practiceSheetsMasterLevel4Part2"),
      import("@/utils/practiceSheetsUrdu"),
    ]);
    sheets = [
      ...m1.LEVEL_4_MASTER_SHEETS,
      ...m2.LEVEL_4_MASTER_PART2_SHEETS,
      ...urdu.URDU_PRACTICE_SHEETS.filter((s) => s.level === 4),
    ];
  }

  levelCache.set(level, sheets);
  return sheets;
}

export function getCachedPracticeSheetsByLevel(
  level: PracticeLevel,
): PracticeSheet[] {
  return levelCache.get(level) ?? [];
}

export function getPracticeLevelMeta(level: PracticeLevel): PracticeLevelMeta {
  return PRACTICE_LEVELS.find((l) => l.level === level) ?? PRACTICE_LEVELS[0];
}

const PRACTICE_PROGRESS_KEY = "growva_digital_practice_sheets_done_v1";

export function loadCompletedSheetIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(PRACTICE_PROGRESS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((v): v is string => typeof v === "string"));
    }
  } catch {
    // ignore storage errors
  }
  return new Set();
}

export function saveCompletedSheetIds(ids: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRACTICE_PROGRESS_KEY, JSON.stringify([...ids]));
  } catch {
    // ignore storage errors
  }
}
