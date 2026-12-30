import localforage from "localforage";
import { createClient } from "@/utils/supabase/client";
import { GUEST_CHILD_ID, isGuestChild } from "@/utils/guestProgress";

export type StickerActivity =
  | "phonics"
  | "flashcards"
  | "reading"
  | "coloring"
  | "practice"
  | "games"
  | "streak";

export interface StickerDef {
  id: string;
  name: string;
  page: number;
  imageUrl: string;
  activity: StickerActivity;
  unlockRule: string;
  activityHref: string;
}

export interface StickerPageMeta {
  page: number;
  title: string;
  subtitle: string;
  emoji: string;
  ribbonClass: string;
  pageTint: string;
  accentBorder: string;
}

const ACTIVE_CHILD_STORAGE_KEY = "kids_active_child_id";
const STICKER_BADGE_PREFIX = "sticker:";
export const STICKERS_UPDATED_EVENT = "kids:stickers-updated";

export type StickersUpdatedDetail = {
  childId: string;
  stickerId: string;
  ownedIds: string[];
};

const stickerStore =
  typeof window !== "undefined"
    ? localforage.createInstance({
        name: "growva-junior",
        storeName: "sticker_book_v2",
      })
    : null;

export const STICKER_BOOK_PAGES: StickerPageMeta[] = [
  {
    page: 1,
    title: "Cartoons Collection",
    subtitle: "Super dino, robot buddy, wizard bunny & friends",
    emoji: "🎬",
    ribbonClass: "from-sky-500 to-indigo-600",
    pageTint: "bg-[#FFFDF7]",
    accentBorder: "border-sky-200",
  },
  {
    page: 2,
    title: "Doll & Princess Collection",
    subtitle: "Princess doll, sparkle gown, wand, tiara & bows",
    emoji: "🎀",
    ribbonClass: "from-pink-500 to-fuchsia-600",
    pageTint: "bg-[#FFF9FC]",
    accentBorder: "border-pink-200",
  },
  {
    page: 3,
    title: "Cars & Speed Collection",
    subtitle: "Race cars, monster truck, jets, fire truck & rocket",
    emoji: "🏎️",
    ribbonClass: "from-red-500 to-orange-500",
    pageTint: "bg-[#FFFBF5]",
    accentBorder: "border-orange-200",
  },
  {
    page: 4,
    title: "Toys Collection",
    subtitle: "Teddy bear, wooden train, blocks, plush dino & pop-it",
    emoji: "🧸",
    ribbonClass: "from-emerald-500 to-teal-600",
    pageTint: "bg-[#F9FEFB]",
    accentBorder: "border-emerald-200",
  },
  {
    page: 5,
    title: "Hero Badges Collection",
    subtitle: "Streak flames, hero shields, trophies & explorer medals",
    emoji: "🛡️",
    ribbonClass: "from-amber-500 to-yellow-600",
    pageTint: "bg-[#FFFDF4]",
    accentBorder: "border-amber-200",
  },
  {
    page: 6,
    title: "Cute Stationery Collection",
    subtitle: "Rainbow pencil, strawberry eraser, crayons & notebook",
    emoji: "✏️",
    ribbonClass: "from-violet-500 to-purple-600",
    pageTint: "bg-[#FCF9FF]",
    accentBorder: "border-purple-200",
  },
];

// ============================================================================
// BOOK 1: 36 REAL 3D AMAZON/REDBUBBLE-STYLE GLOSSY DIE-CUT VINYL STICKERS
// Every single sticker is unlocked ONLY by completing its real activity!
// ============================================================================
export const BOOK_1_STICKERS: StickerDef[] = [
  // -------- PAGE 1: Cartoons Collection (6) --------
  {
    id: "space-dino",
    name: "Super Space Dino",
    page: 1,
    imageUrl: "/stickers/space-dino.webp",
    activity: "phonics",
    unlockRule: "Listen to 1 full Phonics round (A–Z) to unlock!",
    activityHref: "/phonics",
  },
  {
    id: "robot-buddy",
    name: "Robot Buddy",
    page: 1,
    imageUrl: "/stickers/robot-buddy.webp",
    activity: "games",
    unlockRule: "Win 25 Brain Games levels to unlock!",
    activityHref: "/games",
  },
  {
    id: "wizard-bunny",
    name: "Wizard Bunny",
    page: 1,
    imageUrl: "/stickers/wizard-bunny.webp",
    activity: "reading",
    unlockRule: "Read 15 Picture Reading cards to unlock!",
    activityHref: "/reading",
  },
  {
    id: "ninja-panda",
    name: "Ninja Panda",
    page: 1,
    imageUrl: "/stickers/ninja-panda.webp",
    activity: "practice",
    unlockRule: "Solve 20 Digital Practice Sheets to unlock!",
    activityHref: "/practice-sheets",
  },
  {
    id: "astro-cat",
    name: "Astronaut Cat",
    page: 1,
    imageUrl: "/stickers/astro-cat.webp",
    activity: "flashcards",
    unlockRule: "Play 50 Flashcards across any category to unlock!",
    activityHref: "/flashcards",
  },
  {
    id: "rainbow-unicorn",
    name: "Rainbow Unicorn",
    page: 1,
    imageUrl: "/stickers/rainbow-unicorn.webp",
    activity: "coloring",
    unlockRule: "Finish 15 Colouring Board pictures to unlock!",
    activityHref: "/coloring",
  },

  // -------- PAGE 2: Doll & Princess Collection (6) --------
  {
    id: "princess-doll",
    name: "Royal Princess Doll",
    page: 2,
    imageUrl: "/stickers/princess-doll.webp",
    activity: "reading",
    unlockRule: "Read 15 Picture Reading cards to unlock!",
    activityHref: "/reading",
  },
  {
    id: "fairy-dress",
    name: "Sparkle Party Gown",
    page: 2,
    imageUrl: "/stickers/fairy-dress.webp",
    activity: "coloring",
    unlockRule: "Finish 15 Colouring Board pictures to unlock!",
    activityHref: "/coloring",
  },
  {
    id: "magic-wand",
    name: "Fairy Star Wand",
    page: 2,
    imageUrl: "/stickers/magic-wand.webp",
    activity: "phonics",
    unlockRule: "Listen to 1 full Phonics round (A–Z) to unlock!",
    activityHref: "/phonics",
  },
  {
    id: "heart-purse",
    name: "Pink Heart Purse",
    page: 2,
    imageUrl: "/stickers/heart-purse.webp",
    activity: "flashcards",
    unlockRule: "Play 50 Flashcards across any category to unlock!",
    activityHref: "/flashcards",
  },
  {
    id: "gem-tiara",
    name: "Diamond Tiara",
    page: 2,
    imageUrl: "/stickers/gem-tiara.webp",
    activity: "practice",
    unlockRule: "Solve 20 Digital Practice Sheets to unlock!",
    activityHref: "/practice-sheets",
  },
  {
    id: "butterfly-bow",
    name: "Butterfly Bow Clip",
    page: 2,
    imageUrl: "/stickers/butterfly-bow.webp",
    activity: "games",
    unlockRule: "Win 25 Brain Games levels to unlock!",
    activityHref: "/games",
  },

  // -------- PAGE 3: Cars & Speed Collection (6) --------
  {
    id: "race-car",
    name: "Turbo Race Car",
    page: 3,
    imageUrl: "/stickers/race-car.webp",
    activity: "games",
    unlockRule: "Win 25 Brain Games levels to unlock!",
    activityHref: "/games",
  },
  {
    id: "monster-truck",
    name: "Blue Monster Truck",
    page: 3,
    imageUrl: "/stickers/monster-truck.webp",
    activity: "practice",
    unlockRule: "Solve 20 Digital Practice Sheets to unlock!",
    activityHref: "/practice-sheets",
  },
  {
    id: "police-cruiser",
    name: "Super Police Cruiser",
    page: 3,
    imageUrl: "/stickers/police-cruiser.webp",
    activity: "flashcards",
    unlockRule: "Play 50 Flashcards across any category to unlock!",
    activityHref: "/flashcards",
  },
  {
    id: "sky-jet",
    name: "Sky Jet Airplane",
    page: 3,
    imageUrl: "/stickers/sky-jet.webp",
    activity: "reading",
    unlockRule: "Read 15 Picture Reading cards to unlock!",
    activityHref: "/reading",
  },
  {
    id: "fire-truck",
    name: "Fire Rescue Truck",
    page: 3,
    imageUrl: "/stickers/fire-truck.webp",
    activity: "phonics",
    unlockRule: "Listen to 1 full Phonics round (A–Z) to unlock!",
    activityHref: "/phonics",
  },
  {
    id: "space-rocket",
    name: "Space Rocket",
    page: 3,
    imageUrl: "/stickers/space-rocket.webp",
    activity: "coloring",
    unlockRule: "Finish 15 Colouring Board pictures to unlock!",
    activityHref: "/coloring",
  },

  // -------- PAGE 4: Toys Collection (6) --------
  {
    id: "teddy-bear",
    name: "Fluffy Teddy Bear",
    page: 4,
    imageUrl: "/stickers/teddy-bear.webp",
    activity: "reading",
    unlockRule: "Read 15 Picture Reading cards to unlock!",
    activityHref: "/reading",
  },
  {
    id: "wooden-train",
    name: "Wooden Toy Train",
    page: 4,
    imageUrl: "/stickers/wooden-train.webp",
    activity: "phonics",
    unlockRule: "Listen to 1 full Phonics round (A–Z) to unlock!",
    activityHref: "/phonics",
  },
  {
    id: "toy-blocks",
    name: "Pastel Toy Blocks",
    page: 4,
    imageUrl: "/stickers/toy-blocks.webp",
    activity: "games",
    unlockRule: "Win 25 Brain Games levels to unlock!",
    activityHref: "/games",
  },
  {
    id: "rainbow-pinwheel",
    name: "Rainbow Pinwheel",
    page: 4,
    imageUrl: "/stickers/rainbow-pinwheel.webp",
    activity: "coloring",
    unlockRule: "Finish 15 Colouring Board pictures to unlock!",
    activityHref: "/coloring",
  },
  {
    id: "plush-dino",
    name: "Plush Baby Dino",
    page: 4,
    imageUrl: "/stickers/plush-dino.webp",
    activity: "flashcards",
    unlockRule: "Play 50 Flashcards across any category to unlock!",
    activityHref: "/flashcards",
  },
  {
    id: "star-popit",
    name: "Rainbow Star Pop-It",
    page: 4,
    imageUrl: "/stickers/star-popit.webp",
    activity: "practice",
    unlockRule: "Solve 20 Digital Practice Sheets to unlock!",
    activityHref: "/practice-sheets",
  },

  // -------- PAGE 5: Hero Badges Collection (6) --------
  {
    id: "streak-flame-badge",
    name: "3-Day Streak Flame",
    page: 5,
    imageUrl: "/stickers/streak-flame-badge.webp",
    activity: "streak",
    unlockRule: "Reach a 3-Day Practice Streak to unlock!",
    activityHref: "/",
  },
  {
    id: "hero-shield-badge",
    name: "Phonics Hero Shield",
    page: 5,
    imageUrl: "/stickers/hero-shield-badge.webp",
    activity: "phonics",
    unlockRule: "Listen to 1 full Phonics round (A–Z) to unlock!",
    activityHref: "/phonics",
  },
  {
    id: "crown-rosette-badge",
    name: "Reading Crown Medal",
    page: 5,
    imageUrl: "/stickers/crown-rosette-badge.webp",
    activity: "reading",
    unlockRule: "Read 15 Picture Reading cards to unlock!",
    activityHref: "/reading",
  },
  {
    id: "star-trophy-badge",
    name: "Champion Star Trophy",
    page: 5,
    imageUrl: "/stickers/star-trophy-badge.webp",
    activity: "games",
    unlockRule: "Win 25 Brain Games levels to unlock!",
    activityHref: "/games",
  },
  {
    id: "art-palette-badge",
    name: "Art Master Palette",
    page: 5,
    imageUrl: "/stickers/art-palette-badge.webp",
    activity: "coloring",
    unlockRule: "Finish 15 Colouring Board pictures to unlock!",
    activityHref: "/coloring",
  },
  {
    id: "explorer-compass-badge",
    name: "Explorer Compass",
    page: 5,
    imageUrl: "/stickers/explorer-compass-badge.webp",
    activity: "practice",
    unlockRule: "Solve 20 Digital Practice Sheets to unlock!",
    activityHref: "/practice-sheets",
  },

  // -------- PAGE 6: Cute Stationery Collection (6) --------
  {
    id: "rainbow-pencil",
    name: "Kawaii Rainbow Pencil",
    page: 6,
    imageUrl: "/stickers/rainbow-pencil.webp",
    activity: "practice",
    unlockRule: "Solve 20 Digital Practice Sheets to unlock!",
    activityHref: "/practice-sheets",
  },
  {
    id: "strawberry-eraser",
    name: "Strawberry Eraser",
    page: 6,
    imageUrl: "/stickers/strawberry-eraser.webp",
    activity: "coloring",
    unlockRule: "Finish 15 Colouring Board pictures to unlock!",
    activityHref: "/coloring",
  },
  {
    id: "unicorn-pouch",
    name: "Unicorn Pencil Case",
    page: 6,
    imageUrl: "/stickers/unicorn-pouch.webp",
    activity: "reading",
    unlockRule: "Read 15 Picture Reading cards to unlock!",
    activityHref: "/reading",
  },
  {
    id: "crayon-box",
    name: "Happy Crayon Box",
    page: 6,
    imageUrl: "/stickers/crayon-box.webp",
    activity: "phonics",
    unlockRule: "Listen to 1 full Phonics round (A–Z) to unlock!",
    activityHref: "/phonics",
  },
  {
    id: "star-notebook",
    name: "Starry Spiral Notebook",
    page: 6,
    imageUrl: "/stickers/star-notebook.webp",
    activity: "flashcards",
    unlockRule: "Play 50 Flashcards across any category to unlock!",
    activityHref: "/flashcards",
  },
  {
    id: "cat-sharpener",
    name: "Kitty Sharpener",
    page: 6,
    imageUrl: "/stickers/cat-sharpener.webp",
    activity: "games",
    unlockRule: "Win 25 Brain Games levels to unlock!",
    activityHref: "/games",
  },
];

export function getStickerById(id: string): StickerDef | undefined {
  return BOOK_1_STICKERS.find((s) => s.id === id);
}

function resolveChildId(explicitChildId?: string | null): string {
  if (explicitChildId && explicitChildId.trim()) return explicitChildId.trim();
  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem(ACTIVE_CHILD_STORAGE_KEY);
      if (stored && stored.trim()) return stored.trim();
    } catch {
      // ignore
    }
  }
  return GUEST_CHILD_ID;
}

function ownedStorageKey(childId: string): string {
  return `owned_stickers_${childId}`;
}

function placedStorageKey(childId: string): string {
  return `placed_stickers_${childId}`;
}

export async function loadOwnedStickers(
  explicitChildId?: string | null,
): Promise<string[]> {
  const childId = resolveChildId(explicitChildId);
  let localIds: string[] = [];

  if (stickerStore) {
    try {
      const saved = await stickerStore.getItem<string[]>(ownedStorageKey(childId));
      if (Array.isArray(saved)) {
        localIds = saved.filter((x): x is string => typeof x === "string");
      }
    } catch {
      // ignore
    }
  }

  if (!isGuestChild(childId) && typeof window !== "undefined") {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: row } = await supabase
          .from("children")
          .select("unlocked_badges")
          .eq("id", childId)
          .maybeSingle();

        const badges = Array.isArray(row?.unlocked_badges)
          ? (row.unlocked_badges as string[])
          : [];
        const remoteStickerIds = badges
          .filter((b) => b.startsWith(STICKER_BADGE_PREFIX))
          .map((b) => b.slice(STICKER_BADGE_PREFIX.length));

        const merged = Array.from(new Set([...localIds, ...remoteStickerIds]));
        if (stickerStore && merged.length !== localIds.length) {
          await stickerStore.setItem(ownedStorageKey(childId), merged);
        }
        return merged;
      }
    } catch {
      // offline fallback
    }
  }

  return localIds;
}

/**
 * Award a specific sticker to the active child.
 * Saves to localforage per active child, syncs to Supabase if logged in,
 * and dispatches STICKERS_UPDATED_EVENT so the fly-to-book reward celebrates it.
 */
export async function awardSticker(
  id: string,
  explicitChildId?: string | null,
): Promise<boolean> {
  const def = getStickerById(id);
  if (!def) return false;

  const childId = resolveChildId(explicitChildId);
  const current = await loadOwnedStickers(childId);
  if (current.includes(id)) return false;

  const nextOwned = [...current, id];

  if (stickerStore) {
    try {
      await stickerStore.setItem(ownedStorageKey(childId), nextOwned);
    } catch {
      // ignore
    }
  }

  if (!isGuestChild(childId) && typeof window !== "undefined") {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: row } = await supabase
          .from("children")
          .select("unlocked_badges")
          .eq("id", childId)
          .maybeSingle();

        const existingBadges = Array.isArray(row?.unlocked_badges)
          ? (row.unlocked_badges as string[])
          : [];
        const stickerTag = `${STICKER_BADGE_PREFIX}${id}`;
        if (!existingBadges.includes(stickerTag)) {
          await supabase
            .from("children")
            .update({ unlocked_badges: [...existingBadges, stickerTag] })
            .eq("id", childId);
        }
      }
    } catch {
      // offline fallback
    }
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<StickersUpdatedDetail>(STICKERS_UPDATED_EVENT, {
        detail: { childId, stickerId: id, ownedIds: nextOwned },
      }),
    );
  }

  return true;
}

/**
 * Honestly awards the next unowned sticker promised for a completed activity
 * (phonics, flashcards, reading, coloring, practice, games, streak).
 * NEVER awards without a real completed achievement!
 */
export async function awardStickerForActivity(
  activity: StickerActivity,
  explicitChildId?: string | null,
): Promise<StickerDef | null> {
  if (typeof window === "undefined") return null;
  const childId = resolveChildId(explicitChildId);
  const owned = await loadOwnedStickers(childId);

  const nextForActivity = BOOK_1_STICKERS.find(
    (s) => s.activity === activity && !owned.includes(s.id),
  );
  if (!nextForActivity) return null;

  const ok = await awardSticker(nextForActivity.id, childId);
  return ok ? nextForActivity : null;
}

/**
 * Immediate random Sticker reward awarded upon completing all 6 steps of
 * "Today's Adventure". Picks a random unowned sticker from Book 1 and saves it
 * via `awardSticker` (or returns a random favorite sticker if all 36 are owned).
 */
export async function awardRandomStickerForDailyAdventure(
  explicitChildId?: string | null,
): Promise<StickerDef | null> {
  if (typeof window === "undefined") return null;
  const childId = resolveChildId(explicitChildId);
  const owned = await loadOwnedStickers(childId);
  const unowned = BOOK_1_STICKERS.filter((s) => !owned.includes(s.id));

  if (unowned.length > 0) {
    const pick = unowned[Math.floor(Math.random() * unowned.length)];
    await awardSticker(pick.id, childId);
    return pick;
  }

  // Child already collected all 36 Book 1 stickers — celebrate with a random bonus sticker!
  const bonus =
    BOOK_1_STICKERS[Math.floor(Math.random() * BOOK_1_STICKERS.length)] ?? null;
  if (bonus) {
    window.dispatchEvent(
      new CustomEvent<StickersUpdatedDetail>(STICKERS_UPDATED_EVENT, {
        detail: { childId, stickerId: bonus.id, ownedIds: owned },
      }),
    );
  }
  return bonus;
}

// ============================================================================
// ACTIVITY PROGRESS COUNTERS FOR STICKER UNLOCK THRESHOLDS
// - Flashcards: 50 total cards played across ALL tabs/categories combined
// - Phonics: 1 full A–Z round (26 unique A–Z sounds listened, not all 5 rounds)
// - Games: 25 total game wins across Brain Games
// - Colouring Board: 15 completed colouring pictures
// - Digital Practice Sheets: 20 solved practice sheets
// - Picture Reading: 15 reading cards completed
// ============================================================================
export const FLASHCARD_STICKER_TARGET = 50;
export const PHONICS_ROUND_STICKER_TARGET = 26;
export const GAME_WINS_STICKER_TARGET = 25;
export const COLORING_STICKER_TARGET = 15;
export const PRACTICE_SHEET_STICKER_TARGET = 20;
export const READING_CARD_STICKER_TARGET = 15;

export interface StickerProgressState {
  flashcardsPlayed: number;
  phonicsRoundLetters: string[];
  phonicsRoundsCompleted: number;
  gamesWon: number;
  coloringCompleted: number;
  practiceSheetsCompleted: number;
  readingCardsCompleted: number;
}

function progressStorageKey(childId: string): string {
  return `growva_sticker_progress_v1_${childId}`;
}

export function readStickerProgress(
  explicitChildId?: string | null,
): StickerProgressState {
  const empty: StickerProgressState = {
    flashcardsPlayed: 0,
    phonicsRoundLetters: [],
    phonicsRoundsCompleted: 0,
    gamesWon: 0,
    coloringCompleted: 0,
    practiceSheetsCompleted: 0,
    readingCardsCompleted: 0,
  };
  if (typeof window === "undefined") return empty;
  const childId = resolveChildId(explicitChildId);
  try {
    const raw = window.localStorage.getItem(progressStorageKey(childId));
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<StickerProgressState>;
    return {
      flashcardsPlayed: Number.isFinite(Number(parsed.flashcardsPlayed))
        ? Math.max(0, Math.floor(Number(parsed.flashcardsPlayed)))
        : 0,
      phonicsRoundLetters: Array.isArray(parsed.phonicsRoundLetters)
        ? Array.from(
            new Set(
              parsed.phonicsRoundLetters
                .filter((x): x is string => typeof x === "string")
                .map((x) => x.trim().toUpperCase().slice(0, 1))
                .filter((x) => /^[A-Z]$/.test(x)),
            ),
          )
        : [],
      phonicsRoundsCompleted: Number.isFinite(
        Number(parsed.phonicsRoundsCompleted),
      )
        ? Math.max(0, Math.floor(Number(parsed.phonicsRoundsCompleted)))
        : 0,
      gamesWon: Number.isFinite(Number(parsed.gamesWon))
        ? Math.max(0, Math.floor(Number(parsed.gamesWon)))
        : 0,
      coloringCompleted: Number.isFinite(Number(parsed.coloringCompleted))
        ? Math.max(0, Math.floor(Number(parsed.coloringCompleted)))
        : 0,
      practiceSheetsCompleted: Number.isFinite(
        Number(parsed.practiceSheetsCompleted),
      )
        ? Math.max(0, Math.floor(Number(parsed.practiceSheetsCompleted)))
        : 0,
      readingCardsCompleted: Number.isFinite(
        Number(parsed.readingCardsCompleted),
      )
        ? Math.max(0, Math.floor(Number(parsed.readingCardsCompleted)))
        : 0,
    };
  } catch {
    return empty;
  }
}

function writeStickerProgress(
  childId: string,
  state: StickerProgressState,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      progressStorageKey(childId),
      JSON.stringify(state),
    );
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Counts 1 completed flashcard across ANY category tab (nouns, objects, verbs,
 * pronouns, adjectives, vowels & consonants, ABC). Awards a flashcard sticker
 * every 50 cards played overall.
 */
export async function recordFlashcardPlayedForSticker(
  explicitChildId?: string | null,
): Promise<{ count: number; target: number; sticker: StickerDef | null }> {
  if (typeof window === "undefined") {
    return { count: 0, target: FLASHCARD_STICKER_TARGET, sticker: null };
  }
  const childId = resolveChildId(explicitChildId);
  const prev = readStickerProgress(childId);
  const nextCount = prev.flashcardsPlayed + 1;

  writeStickerProgress(childId, {
    ...prev,
    flashcardsPlayed: nextCount,
  });

  let sticker: StickerDef | null = null;
  if (
    Math.floor(nextCount / FLASHCARD_STICKER_TARGET) >
    Math.floor(prev.flashcardsPlayed / FLASHCARD_STICKER_TARGET)
  ) {
    sticker = await awardStickerForActivity("flashcards", childId);
  }

  return { count: nextCount, target: FLASHCARD_STICKER_TARGET, sticker };
}

/**
 * Tracks 1 phonics sound listened (A–Z) toward the current round.
 * Awards a phonics sticker once 1 full A–Z round (all 26 sounds) is finished,
 * then resets the round tracker for the next A–Z round.
 */
export async function recordPhonicsSoundListenedForSticker(
  letter: string,
  explicitChildId?: string | null,
): Promise<{
  listenedCount: number;
  target: number;
  roundCompleted: boolean;
  sticker: StickerDef | null;
}> {
  if (typeof window === "undefined") {
    return {
      listenedCount: 0,
      target: PHONICS_ROUND_STICKER_TARGET,
      roundCompleted: false,
      sticker: null,
    };
  }
  const childId = resolveChildId(explicitChildId);
  const prev = readStickerProgress(childId);
  const normalized = letter.trim().toUpperCase().slice(0, 1);
  if (!/^[A-Z]$/.test(normalized)) {
    return {
      listenedCount: prev.phonicsRoundLetters.length,
      target: PHONICS_ROUND_STICKER_TARGET,
      roundCompleted: false,
      sticker: null,
    };
  }

  const nextLetters = prev.phonicsRoundLetters.includes(normalized)
    ? prev.phonicsRoundLetters
    : [...prev.phonicsRoundLetters, normalized];

  if (nextLetters.length >= PHONICS_ROUND_STICKER_TARGET) {
    writeStickerProgress(childId, {
      ...prev,
      phonicsRoundLetters: [],
      phonicsRoundsCompleted: prev.phonicsRoundsCompleted + 1,
    });
    const sticker = await awardStickerForActivity("phonics", childId);
    return {
      listenedCount: PHONICS_ROUND_STICKER_TARGET,
      target: PHONICS_ROUND_STICKER_TARGET,
      roundCompleted: true,
      sticker,
    };
  }

  writeStickerProgress(childId, {
    ...prev,
    phonicsRoundLetters: nextLetters,
  });

  return {
    listenedCount: nextLetters.length,
    target: PHONICS_ROUND_STICKER_TARGET,
    roundCompleted: false,
    sticker: null,
  };
}

/**
 * Counts 1 game win across Brain Games. Awards a games sticker every 25 wins.
 */
export async function recordGameWinForSticker(
  explicitChildId?: string | null,
): Promise<{ wins: number; target: number; sticker: StickerDef | null }> {
  if (typeof window === "undefined") {
    return { wins: 0, target: GAME_WINS_STICKER_TARGET, sticker: null };
  }
  const childId = resolveChildId(explicitChildId);
  const prev = readStickerProgress(childId);
  const nextWins = prev.gamesWon + 1;

  writeStickerProgress(childId, {
    ...prev,
    gamesWon: nextWins,
  });

  let sticker: StickerDef | null = null;
  if (
    Math.floor(nextWins / GAME_WINS_STICKER_TARGET) >
    Math.floor(prev.gamesWon / GAME_WINS_STICKER_TARGET)
  ) {
    sticker = await awardStickerForActivity("games", childId);
  }

  return { wins: nextWins, target: GAME_WINS_STICKER_TARGET, sticker };
}

/**
 * Counts 1 completed Colouring Board picture. Awards a coloring sticker every 15 pictures.
 */
export async function recordColoringCompletedForSticker(
  explicitChildId?: string | null,
): Promise<{ count: number; target: number; sticker: StickerDef | null }> {
  if (typeof window === "undefined") {
    return { count: 0, target: COLORING_STICKER_TARGET, sticker: null };
  }
  const childId = resolveChildId(explicitChildId);
  const prev = readStickerProgress(childId);
  const nextCount = prev.coloringCompleted + 1;

  writeStickerProgress(childId, {
    ...prev,
    coloringCompleted: nextCount,
  });

  let sticker: StickerDef | null = null;
  if (
    Math.floor(nextCount / COLORING_STICKER_TARGET) >
    Math.floor(prev.coloringCompleted / COLORING_STICKER_TARGET)
  ) {
    sticker = await awardStickerForActivity("coloring", childId);
  }

  return { count: nextCount, target: COLORING_STICKER_TARGET, sticker };
}

/**
 * Counts 1 solved Digital Practice Sheet. Awards a practice sticker every 20 sheets.
 */
export async function recordPracticeSheetCompletedForSticker(
  explicitChildId?: string | null,
): Promise<{ count: number; target: number; sticker: StickerDef | null }> {
  if (typeof window === "undefined") {
    return { count: 0, target: PRACTICE_SHEET_STICKER_TARGET, sticker: null };
  }
  const childId = resolveChildId(explicitChildId);
  const prev = readStickerProgress(childId);
  const nextCount = prev.practiceSheetsCompleted + 1;

  writeStickerProgress(childId, {
    ...prev,
    practiceSheetsCompleted: nextCount,
  });

  let sticker: StickerDef | null = null;
  if (
    Math.floor(nextCount / PRACTICE_SHEET_STICKER_TARGET) >
    Math.floor(prev.practiceSheetsCompleted / PRACTICE_SHEET_STICKER_TARGET)
  ) {
    sticker = await awardStickerForActivity("practice", childId);
  }

  return { count: nextCount, target: PRACTICE_SHEET_STICKER_TARGET, sticker };
}

/**
 * Counts 1 Picture Reading card completed. Awards a reading sticker every 15 cards.
 */
export async function recordReadingCardCompletedForSticker(
  explicitChildId?: string | null,
): Promise<{ count: number; target: number; sticker: StickerDef | null }> {
  if (typeof window === "undefined") {
    return { count: 0, target: READING_CARD_STICKER_TARGET, sticker: null };
  }
  const childId = resolveChildId(explicitChildId);
  const prev = readStickerProgress(childId);
  const nextCount = prev.readingCardsCompleted + 1;

  writeStickerProgress(childId, {
    ...prev,
    readingCardsCompleted: nextCount,
  });

  let sticker: StickerDef | null = null;
  if (
    Math.floor(nextCount / READING_CARD_STICKER_TARGET) >
    Math.floor(prev.readingCardsCompleted / READING_CARD_STICKER_TARGET)
  ) {
    sticker = await awardStickerForActivity("reading", childId);
  }

  return { count: nextCount, target: READING_CARD_STICKER_TARGET, sticker };
}

export async function loadPlacedStickers(
  explicitChildId?: string | null,
): Promise<string[]> {
  const childId = resolveChildId(explicitChildId);
  if (!stickerStore) return [];
  try {
    const saved = await stickerStore.getItem<string[]>(placedStorageKey(childId));
    return Array.isArray(saved)
      ? saved.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

export async function savePlacedStickers(
  placedIds: string[],
  explicitChildId?: string | null,
): Promise<void> {
  const childId = resolveChildId(explicitChildId);
  if (!stickerStore) return;
  try {
    await stickerStore.setItem(placedStorageKey(childId), placedIds);
  } catch {
    // ignore
  }
}

/** Happy ascending Web Audio sparkle melody (zero MP3, zero auto-TTS). */
export function playStickerRewardChime(): void {
  if (typeof window === "undefined") return;
  try {
    const rawSfx = window.localStorage.getItem("kids_app_sfx_volume");
    const sfxPct = rawSfx == null ? 80 : Number(rawSfx);
    const sfxScale = Number.isFinite(sfxPct)
      ? Math.min(1, Math.max(0, sfxPct / 100))
      : 0.8;
    if (sfxScale <= 0.001) return;

    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    if (ctx.state === "suspended") void ctx.resume();

    const notes = [
      { freq: 523.25, t: 0, dur: 0.16, vol: 0.16 },
      { freq: 659.25, t: 0.08, dur: 0.16, vol: 0.17 },
      { freq: 783.99, t: 0.16, dur: 0.18, vol: 0.18 },
      { freq: 1046.5, t: 0.25, dur: 0.34, vol: 0.2 },
      { freq: 1318.5, t: 0.36, dur: 0.38, vol: 0.14 },
    ];

    for (const n of notes) {
      const scaledVol = n.vol * sfxScale;
      if (scaledVol <= 0.001) continue;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = n.freq;
      gain.gain.setValueAtTime(0, ctx.currentTime + n.t);
      gain.gain.linearRampToValueAtTime(scaledVol, ctx.currentTime + n.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + n.t + n.dur,
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + n.t);
      osc.stop(ctx.currentTime + n.t + n.dur + 0.05);
    }
  } catch {
    // ignore
  }
}
