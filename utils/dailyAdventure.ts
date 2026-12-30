/**
 * Age-Wise 6-Step "Today's Adventure" Daily Pattern engine.
 * - Required Age Selection stored in localStorage (`2-4`, `5-6`, `7-8`, `9-12`)
 * - Fixed 6-step Learning <-> Entertainment rhythm ending in an instant Sticker Reward
 * - Deterministic daily 3-game rotation + localStorage ring buffer (never crams all games in 1 day)
 * - Clean single Pro check: Free = 1 full 6-step pattern/day (zero locked items); Pro = unlimited patterns/day
 */

export type AdventureAgeGroup = "2-4" | "5-6" | "7-8" | "9-12";

export type AdventureAgeMeta = {
  id: AdventureAgeGroup;
  label: string;
  subtitle: string;
  emoji: string;
  accentClass: string;
};

export const ADVENTURE_AGE_GROUPS: AdventureAgeMeta[] = [
  {
    id: "2-4",
    label: "Ages 2–4",
    subtitle: "Little Stars",
    emoji: "🌟",
    accentClass: "from-amber-100 to-yellow-50 border-amber-300 text-amber-900",
  },
  {
    id: "5-6",
    label: "Ages 5–6",
    subtitle: "Explorers",
    emoji: "🧭",
    accentClass: "from-emerald-100 to-teal-50 border-emerald-300 text-emerald-900",
  },
  {
    id: "7-8",
    label: "Ages 7–8",
    subtitle: "Rising Stars",
    emoji: "🚀",
    accentClass: "from-sky-100 to-indigo-50 border-sky-300 text-sky-900",
  },
  {
    id: "9-12",
    label: "Ages 9–12",
    subtitle: "Champions",
    emoji: "🏆",
    accentClass: "from-purple-100 to-fuchsia-50 border-purple-300 text-purple-900",
  },
];

export const ADVENTURE_AGE_STORAGE_KEY = "growva_adventure_age_v1";
export const ADVENTURE_STATE_STORAGE_PREFIX = "growva_adventure_state_v1_";
export const ADVENTURE_RING_STORAGE_KEY = "growva_adventure_game_ring_v1";
export const DAILY_ADVENTURE_UPDATED_EVENT = "kids:daily-adventure-updated";
export const ADVENTURE_STEP_COMPLETE_EVENT = "kids:daily-adventure-step-complete";
export const ADVENTURE_STEP_PROGRESS_EVENT = "kids:daily-adventure-step-progress";

export type AdventureStepProgressDetail = {
  current: number;
  target: number;
  unit: string;
};

export const ADVENTURE_COMPLETION_STARS = 10;

export type AdventureStepKind = "learning" | "entertainment" | "story";

export type AdventureStep = {
  stepNumber: 1 | 2 | 3 | 4 | 5 | 6;
  slotLabel: string;
  title: string;
  subtitle: string;
  emoji: string;
  kind: AdventureStepKind;
  href: string;
};

type RotatingGameItem = {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  href: string;
  /** Suitable for youngest toddlers (2-4) as well as older kids */
  toddlerFriendly: boolean;
};

const ROTATING_GAME_POOL: RotatingGameItem[] = [
  {
    id: "bloom-blast",
    title: "Bloom Blast",
    subtitle: "Pop matching target cards",
    emoji: "🌸",
    href: "/games/bloom-blast",
    toddlerFriendly: true,
  },
  {
    id: "shape-ninja",
    title: "Shape Ninja",
    subtitle: "Slice matching shapes & angles",
    emoji: "⚔️",
    href: "/games/shape-ninja",
    toddlerFriendly: true,
  },
  {
    id: "trolley",
    title: "Supermarket Trolley",
    subtitle: "Shop & collect fun items",
    emoji: "🛒",
    href: "/games/trolley",
    toddlerFriendly: true,
  },
  {
    id: "coin-shop",
    title: "Coin Toy Shop",
    subtitle: "Count coins & pick toys",
    emoji: "🪙",
    href: "/games/coin-shop",
    toddlerFriendly: false,
  },
  {
    id: "logic",
    title: "Brain Logic Puzzle",
    subtitle: "Spot clever visual patterns",
    emoji: "🧠",
    href: "/games/logic",
    toddlerFriendly: false,
  },
  {
    id: "memory",
    title: "Memory Match",
    subtitle: "Flip cards & find pairs",
    emoji: "🃏",
    href: "/games/memory",
    toddlerFriendly: true,
  },
  {
    id: "coloring",
    title: "Colouring Board",
    subtitle: "Tap to paint a colorful scene",
    emoji: "🎨",
    href: "/coloring",
    toddlerFriendly: true,
  },
  {
    id: "shorts",
    title: "Learning Shorts",
    subtitle: "Watch a quick fun learning clip",
    emoji: "🎬",
    href: "/shorts",
    toddlerFriendly: true,
  },
  {
    id: "math",
    title: "Math Lab Mini-Game",
    subtitle: "Play a quick number challenge",
    emoji: "🔢",
    href: "/games/math",
    toddlerFriendly: true,
  },
  {
    id: "picture-puzzle",
    title: "Picture Puzzle",
    subtitle: "Drag pieces to build 3D pictures",
    emoji: "🧩",
    href: "/games/picture-puzzle",
    toddlerFriendly: true,
  },
  {
    id: "word-search",
    title: "Word Search",
    subtitle: "Find hidden words in the puzzle grid",
    emoji: "🔍",
    href: "/games/word-search",
    toddlerFriendly: false,
  },
];

export type DailyAdventureState = {
  dateKey: string;
  patternIndex: number;
  completedSteps: number[];
  completedPatternsToday: number;
  lastEarnedStickerId: string | null;
  showingReward: boolean;
  /** Guards daily streak increment so it triggers once per local calendar day (on Step 1). */
  streakRecordedToday: boolean;
};

type GameRingBuffer = {
  recentIds: string[];
  lastSeedKey: string;
  cachedPicks: string[];
};

/** Child's local calendar date (YYYY-MM-DD, never UTC) so streaks & resets match local midnight. */
export function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getAgeGroupMeta(age: AdventureAgeGroup): AdventureAgeMeta {
  return (
    ADVENTURE_AGE_GROUPS.find((item) => item.id === age) ??
    ADVENTURE_AGE_GROUPS[0]
  );
}

export function getSavedAdventureAge(): AdventureAgeGroup | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ADVENTURE_AGE_STORAGE_KEY);
    if (raw === "2-4" || raw === "5-6" || raw === "7-8" || raw === "9-12") {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveAdventureAge(age: AdventureAgeGroup): AdventureAgeGroup {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ADVENTURE_AGE_STORAGE_KEY, age);
    } catch {
      // ignore storage quota errors
    }
    emitAdventureUpdated();
  }
  return age;
}

function resolveStateKey(childId?: string | null): string {
  const safeChild = childId && childId.trim() ? childId.trim() : "guest";
  return `${ADVENTURE_STATE_STORAGE_PREFIX}${safeChild}`;
}

function createFreshDailyState(dateKey = getTodayDateKey()): DailyAdventureState {
  return {
    dateKey,
    patternIndex: 0,
    completedSteps: [],
    completedPatternsToday: 0,
    lastEarnedStickerId: null,
    showingReward: false,
    streakRecordedToday: false,
  };
}

export function loadDailyAdventureState(
  childId?: string | null,
): DailyAdventureState {
  const today = getTodayDateKey();
  if (typeof window === "undefined") return createFreshDailyState(today);

  try {
    const raw = window.localStorage.getItem(resolveStateKey(childId));
    if (!raw) return createFreshDailyState(today);
    const parsed = JSON.parse(raw) as Partial<DailyAdventureState>;
    // Reset cleanly on every new calendar day
    if (parsed.dateKey !== today) {
      const fresh = createFreshDailyState(today);
      window.localStorage.setItem(resolveStateKey(childId), JSON.stringify(fresh));
      return fresh;
    }
    return {
      dateKey: today,
      patternIndex:
        Number.isFinite(Number(parsed.patternIndex)) && Number(parsed.patternIndex) >= 0
          ? Math.floor(Number(parsed.patternIndex))
          : 0,
      completedSteps: Array.isArray(parsed.completedSteps)
        ? Array.from(
            new Set(
              parsed.completedSteps
                .map((n) => Number(n))
                .filter((n) => Number.isInteger(n) && n >= 1 && n <= 6),
            ),
          ).sort((a, b) => a - b)
        : [],
      completedPatternsToday:
        Number.isFinite(Number(parsed.completedPatternsToday)) &&
        Number(parsed.completedPatternsToday) >= 0
          ? Math.floor(Number(parsed.completedPatternsToday))
          : 0,
      lastEarnedStickerId:
        typeof parsed.lastEarnedStickerId === "string"
          ? parsed.lastEarnedStickerId
          : null,
      showingReward: Boolean(parsed.showingReward),
      streakRecordedToday: Boolean(parsed.streakRecordedToday),
    };
  } catch {
    return createFreshDailyState(today);
  }
}

export function saveDailyAdventureState(
  state: DailyAdventureState,
  childId?: string | null,
): DailyAdventureState {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(resolveStateKey(childId), JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
    emitAdventureUpdated();
  }
  return state;
}

export function emitAdventureUpdated(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(DAILY_ADVENTURE_UPDATED_EVENT));
}

/** Check whether the current URL is actively running inside Today's Adventure (`?adventure=1`). */
export function isInAdventureModeUrl(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("adventure") === "1";
}

/**
 * Notify `DailyAdventureBar` that the child finished the current step's activity
 * so Today's Adventure can automatically celebrate and advance to the next step.
 * No-ops completely when opened outside Today's Adventure (e.g., from Explore All).
 */
export function triggerAdventureStepComplete(): boolean {
  if (!isInAdventureModeUrl()) return false;
  window.dispatchEvent(new CustomEvent(ADVENTURE_STEP_COMPLETE_EVENT));
  return true;
}

/**
 * Broadcast live step progress (e.g., 2/5 placed, 3/5 cards) to `DailyAdventureBar`.
 * Strictly no-ops outside Today's Adventure (`?adventure=1`).
 */
export function reportAdventureStepProgress(
  current: number,
  target: number,
  unit: string,
): void {
  if (!isInAdventureModeUrl()) return;
  window.dispatchEvent(
    new CustomEvent<AdventureStepProgressDetail>(ADVENTURE_STEP_PROGRESS_EVENT, {
      detail: {
        current: Math.min(target, Math.max(0, current)),
        target,
        unit,
      },
    }),
  );
}

/**
 * Preserve `?adventure=1&step=N` on sub-navigation links (e.g., Story Library -> Story Player).
 * Returns `href` untouched when outside Today's Adventure.
 */
export function appendAdventureQuery(href: string): string {
  if (typeof window === "undefined") return href;
  const params = new URLSearchParams(window.location.search);
  if (params.get("adventure") !== "1") return href;
  const step = params.get("step");
  const separator = href.includes("?") ? "&" : "?";
  return `${href}${separator}adventure=1${step ? `&step=${encodeURIComponent(step)}` : ""}`;
}

/** Hidden internal cap: max 2 Learning Shorts per Adventure step before auto-shifting to next step. */
export const ADVENTURE_MAX_SHORTS_PER_STEP = 2;
const ADVENTURE_SHORTS_SESSION_KEY = "growva_adventure_shorts_step_v1";

type AdventureShortsSession = {
  scopeKey: string;
  watchedIds: string[];
};

function readAdventureShortsScopeKey(stepNumber: number, childId?: string | null): string {
  const state = loadDailyAdventureState(childId);
  return `${state.dateKey}|p${state.patternIndex}|s${stepNumber}|${childId || "guest"}`;
}

export function getAdventureStepShortsWatched(
  stepNumber: number,
  childId?: string | null,
): string[] {
  if (typeof window === "undefined") return [];
  const scopeKey = readAdventureShortsScopeKey(stepNumber, childId);
  try {
    const raw = window.sessionStorage.getItem(ADVENTURE_SHORTS_SESSION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<AdventureShortsSession>;
    if (parsed.scopeKey !== scopeKey || !Array.isArray(parsed.watchedIds)) {
      return [];
    }
    return parsed.watchedIds.filter((x): x is string => typeof x === "string");
  } catch {
    return [];
  }
}

export function recordAdventureStepShortWatched(
  shortId: string,
  stepNumber: number,
  childId?: string | null,
): number {
  if (typeof window === "undefined") return 0;
  const scopeKey = readAdventureShortsScopeKey(stepNumber, childId);
  const existing = getAdventureStepShortsWatched(stepNumber, childId);
  const nextIds = existing.includes(shortId) ? existing : [...existing, shortId];
  try {
    window.sessionStorage.setItem(
      ADVENTURE_SHORTS_SESSION_KEY,
      JSON.stringify({ scopeKey, watchedIds: nextIds }),
    );
  } catch {
    // ignore sessionStorage errors
  }
  return nextIds.length;
}

/** Deterministic string hash for daily rotation seeding. */
function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Pick exactly 3 fresh games for a given (dateKey, patternIndex, ageGroup)
 * using the date seed + a localStorage ring buffer so every calendar day
 * and every new Pro pattern surfaces a fresh trio without cramming all games at once.
 */
export function getDailyThreeGames(
  ageGroup: AdventureAgeGroup,
  dateKey: string,
  patternIndex: number,
): [RotatingGameItem, RotatingGameItem, RotatingGameItem] {
  const seedKey = `${dateKey}|p${patternIndex}|${ageGroup}`;
  const eligible =
    ageGroup === "2-4"
      ? ROTATING_GAME_POOL.filter((g) => g.toddlerFriendly)
      : ROTATING_GAME_POOL;

  let ring: GameRingBuffer = { recentIds: [], lastSeedKey: "", cachedPicks: [] };
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(ADVENTURE_RING_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<GameRingBuffer>;
        ring = {
          recentIds: Array.isArray(parsed.recentIds)
            ? parsed.recentIds.filter((x): x is string => typeof x === "string")
            : [],
          lastSeedKey:
            typeof parsed.lastSeedKey === "string" ? parsed.lastSeedKey : "",
          cachedPicks: Array.isArray(parsed.cachedPicks)
            ? parsed.cachedPicks.filter((x): x is string => typeof x === "string")
            : [],
        };
      }
    } catch {
      // ignore
    }
  }

  // Reuse cached picks for the exact same (date, patternIndex, ageGroup)
  if (ring.lastSeedKey === seedKey && ring.cachedPicks.length === 3) {
    const resolved = ring.cachedPicks
      .map((id) => eligible.find((g) => g.id === id))
      .filter((g): g is RotatingGameItem => Boolean(g));
    if (resolved.length === 3) {
      return [resolved[0], resolved[1], resolved[2]];
    }
  }

  // Prefer games NOT in the recent ring buffer, then fall back to the full pool
  const freshPool = eligible.filter((g) => !ring.recentIds.includes(g.id));
  const fallbackPool = eligible.filter((g) => ring.recentIds.includes(g.id));

  const seededSort = (arr: RotatingGameItem[]) =>
    [...arr].sort((a, b) => {
      const ha = hashString(`${seedKey}:${a.id}`);
      const hb = hashString(`${seedKey}:${b.id}`);
      return ha - hb;
    });

  const ordered = [...seededSort(freshPool), ...seededSort(fallbackPool)];
  const picks: [RotatingGameItem, RotatingGameItem, RotatingGameItem] = [
    ordered[0] ?? ROTATING_GAME_POOL[0],
    ordered[1] ?? ROTATING_GAME_POOL[1],
    ordered[2] ?? ROTATING_GAME_POOL[2],
  ];

  if (typeof window !== "undefined") {
    const nextRecent = [
      ...ring.recentIds,
      ...picks.map((p) => p.id),
    ].slice(-6); // Ring buffer remembers the last 2 trios (6 games)
    const nextRing: GameRingBuffer = {
      recentIds: nextRecent,
      lastSeedKey: seedKey,
      cachedPicks: picks.map((p) => p.id),
    };
    try {
      window.localStorage.setItem(
        ADVENTURE_RING_STORAGE_KEY,
        JSON.stringify(nextRing),
      );
    } catch {
      // ignore
    }
  }

  return picks;
}

/**
 * Fixed 6-step alternating rhythm (Learning <-> Entertainment) ending in a Wind-Down Story
 * and immediate Sticker Reward.
 * Free users receive 100% free/unlocked activities inside their daily pattern (zero paywalls).
 */
export function buildDailyAdventureSteps(
  ageGroup: AdventureAgeGroup,
  dateKey: string,
  patternIndex: number,
  isPro: boolean,
): AdventureStep[] {
  const [game1, game2, game3] = getDailyThreeGames(ageGroup, dateKey, patternIndex);
  const dayHash = hashString(`${dateKey}:${patternIndex}`);

  // Step 1 — Quick Learning (Age-matched)
  // Ages 2–4 stays strictly on Basic A–Z Phonics; Ages 5–6 rotates Blends & Digraphs, Picture Reading, and Daily Sentences.
  const step1: AdventureStep =
    ageGroup === "2-4"
      ? {
          stepNumber: 1,
          slotLabel: "Quick Learning",
          title: "Basic A–Z Phonics",
          subtitle: "Pure single letter sounds A–Z",
          emoji: "🔤",
          kind: "learning",
          href: "/phonics",
        }
      : ageGroup === "5-6"
        ? dayHash % 3 === 0
          ? {
              stepNumber: 1,
              slotLabel: "Quick Learning",
              title: "Blends & Digraphs",
              subtitle: "Practice sh, ch, th & blends",
              emoji: "✨",
              kind: "learning",
              href: "/phonics?deck=blends",
            }
          : dayHash % 3 === 1
            ? {
                stepNumber: 1,
                slotLabel: "Quick Learning",
                title: "Picture Reading Card",
                subtitle: "Read & build vocabulary",
                emoji: "📖",
                kind: "learning",
                href: "/reading",
              }
            : {
                stepNumber: 1,
                slotLabel: "Quick Learning",
                title: "Daily Sentences",
                subtitle: "Build fun sentences step by step",
                emoji: "💬",
                kind: "learning",
                href: "/sentences",
              }
        : dayHash % 2 === 0
          ? {
              stepNumber: 1,
              slotLabel: "Quick Learning",
              title: "Picture Reading Card",
              subtitle: "Read & build vocabulary",
              emoji: "📖",
              kind: "learning",
              href: "/reading",
            }
          : {
              stepNumber: 1,
              slotLabel: "Quick Learning",
              title: "Daily Sentences",
              subtitle: "Build smart sentences step by step",
              emoji: "💬",
              kind: "learning",
              href: "/sentences",
            };

  // Step 2 — Entertainment (Game Slot 1 from today's 3-game rotation)
  const step2: AdventureStep = {
    stepNumber: 2,
    slotLabel: "Fun Game 1",
    title: game1.title,
    subtitle: game1.subtitle,
    emoji: game1.emoji,
    kind: "entertainment",
    href: game1.href,
  };

  // Step 3 — Flashcard / Practice
  const usePractice =
    ageGroup === "7-8" || ageGroup === "9-12"
      ? dayHash % 3 !== 0
      : dayHash % 2 === 1;
  const step3: AdventureStep = usePractice
    ? {
        stepNumber: 3,
        slotLabel: "Practice",
        title: "Digital Practice Sheet",
        subtitle: "Solve a quick interactive sheet",
        emoji: "✏️",
        kind: "learning",
        href: "/practice-sheets",
      }
    : {
        stepNumber: 3,
        slotLabel: "Flashcards",
        title: "Picture Flashcards",
        subtitle: "Nouns, Action Verbs & Adjectives",
        emoji: "🃏",
        kind: "learning",
        href: "/flashcards",
      };

  // Step 4 — Creative / Game Slot 2 (Guaranteed different from Step 2)
  const step4: AdventureStep = {
    stepNumber: 4,
    slotLabel: "Creative & Play",
    title: game2.title,
    subtitle: game2.subtitle,
    emoji: game2.emoji,
    kind: "entertainment",
    href: game2.href,
  };

  // Step 5 — Skill Challenge (Math Lab matched to age, or 3rd free rotating game for Free 7-12)
  const step5: AdventureStep =
    ageGroup === "2-4"
      ? {
          stepNumber: 5,
          slotLabel: "Skill Challenge",
          title: "Math Lab · Toddler",
          subtitle: "Playful counting & numbers",
          emoji: "🔢",
          kind: "learning",
          href: "/games/math",
        }
      : ageGroup === "5-6"
        ? {
            stepNumber: 5,
            slotLabel: "Skill Challenge",
            title: "Math Lab · Explorer",
            subtitle: "Early addition & number sense",
            emoji: "➕",
            kind: "learning",
            href: "/games/math",
          }
        : isPro
          ? {
              stepNumber: 5,
              slotLabel: "Skill Challenge",
              title:
                ageGroup === "7-8"
                  ? "Math Lab · Pro (Ages 7–8)"
                  : "Math Lab · Master (Grades 5–6)",
              subtitle:
                ageGroup === "7-8"
                  ? "Multiplication, word problems & speed"
                  : "Fractions, percentages & logic math",
              emoji: "🧮",
              kind: "learning",
              href: "/games/math",
            }
          : {
              stepNumber: 5,
              slotLabel: "Skill Challenge",
              title: game3.id === "math" ? "Math Lab Challenge" : game3.title,
              subtitle: game3.subtitle,
              emoji: game3.emoji,
              kind: "learning",
              href: game3.href,
            };

  // Step 6 — Wind-Down Story -> Instant Sticker Reward
  // Rotates cleanly across Moral Stories (age-matched), Islamic Stories, and Urdu Bedtime Stories.
  const storySlot = dayHash % 3;
  const step6: AdventureStep =
    storySlot === 1
      ? {
          stepNumber: 6,
          slotLabel: "Wind-Down Story",
          title: "Islamic Story",
          subtitle: "Finish to unlock today's Sticker!",
          emoji: "🕌",
          kind: "story",
          href: "/islamic-stories",
        }
      : storySlot === 2
        ? {
            stepNumber: 6,
            slotLabel: "Wind-Down Story",
            title: "Urdu Bedtime Story",
            subtitle: "Finish to unlock today's Sticker!",
            emoji: "🌙",
            kind: "story",
            href: "/urdu-stories",
          }
        : ageGroup === "2-4"
          ? {
              stepNumber: 6,
              slotLabel: "Wind-Down Story",
              title: "Toddler Moral Story",
              subtitle: "Finish to unlock today's Sticker!",
              emoji: "📚",
              kind: "story",
              href: "/games/stories/toddlers",
            }
          : {
              stepNumber: 6,
              slotLabel: "Wind-Down Story",
              title: "Bedtime Moral Story",
              subtitle: "Finish to unlock today's Sticker!",
              emoji: "🌙",
              kind: "story",
              href: "/games/stories/bedtime",
            };

  return [step1, step2, step3, step4, step5, step6];
}

/** Build the Pattern-Mode URL for a step (`?adventure=1&step=N`). */
export function buildAdventureStepHref(step: AdventureStep): string {
  const separator = step.href.includes("?") ? "&" : "?";
  return `${step.href}${separator}adventure=1&step=${step.stepNumber}`;
}

/**
 * Single separate Pro rule for Daily Adventure:
 * - Free users: 1 complete 6-step pattern per day FREE.
 * - Pro / Full Members: unlimited patterns per day.
 */
export function canStartAnotherPatternToday(
  isPro: boolean,
  completedPatternsToday: number,
): boolean {
  if (!isPro && completedPatternsToday >= 1) return false;
  return true;
}

/** Find the next incomplete step (1..6), or null if all 6 are done. */
export function getNextPendingStepNumber(completedSteps: number[]): number | null {
  for (let n = 1; n <= 6; n += 1) {
    if (!completedSteps.includes(n)) return n;
  }
  return null;
}

/** Mark a single step completed (1..5) and persist. */
export function markAdventureStepComplete(
  stepNumber: number,
  childId?: string | null,
): DailyAdventureState {
  const state = loadDailyAdventureState(childId);
  if (state.completedSteps.includes(stepNumber)) return state;
  const next: DailyAdventureState = {
    ...state,
    completedSteps: [...state.completedSteps, stepNumber].sort((a, b) => a - b),
  };
  return saveDailyAdventureState(next, childId);
}

/** Mark today's daily streak as recorded (once per local calendar day). */
export function markAdventureStreakRecordedToday(
  childId?: string | null,
): DailyAdventureState {
  const state = loadDailyAdventureState(childId);
  if (state.streakRecordedToday) return state;
  return saveDailyAdventureState(
    {
      ...state,
      streakRecordedToday: true,
    },
    childId,
  );
}

/** Complete Step 6 & record the earned sticker + pattern count for today. */
export function finalizeAdventurePattern(
  earnedStickerId: string | null,
  childId?: string | null,
): DailyAdventureState {
  const state = loadDailyAdventureState(childId);
  const next: DailyAdventureState = {
    ...state,
    completedSteps: [1, 2, 3, 4, 5, 6],
    completedPatternsToday: state.completedPatternsToday + 1,
    lastEarnedStickerId: earnedStickerId,
    showingReward: true,
  };
  return saveDailyAdventureState(next, childId);
}

/** Start a fresh 6-step pattern on the same day (Pro unlimited patterns). */
export function startNextAdventurePatternToday(
  childId?: string | null,
): DailyAdventureState {
  const state = loadDailyAdventureState(childId);
  const next: DailyAdventureState = {
    ...state,
    patternIndex: state.patternIndex + 1,
    completedSteps: [],
    showingReward: false,
  };
  return saveDailyAdventureState(next, childId);
}
