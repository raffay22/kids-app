import { GUEST_CHILD_ID } from "@/utils/guestProgress";
import { PURCHASABLE_ROOM_ITEMS, type RoomItemDef } from "@/utils/rooms/items";
import {
  awardPlayCoins,
  seededShuffle,
  todayUTCDateString,
} from "@/utils/rooms/storage";
import type { GrovyLineContext } from "@/utils/grovyLines";

export type GrovyMood =
  | "stand"
  | "wave"
  | "cheer"
  | "sleep"
  | "eat"
  | "think"
  | "caring"
  | "surprise";

/**
 * Maps each Grovy mood to an optional 2D override path (empty = uses the live 3D Lion Cub pose!).
 */
export const GROVY_MOOD_IMAGES: Record<GrovyMood, string> = {
  stand: "",
  wave: "",
  cheer: "",
  sleep: "",
  eat: "",
  think: "",
  caring: "",
  surprise: "",
};

const QUIET_GROVY_KEY = "kids_quiet_grovy_v1";
const WISH_DONE_PREFIX = "kids_grovy_wish_done_v1_";
const STREAK_GREETED_PREFIX = "kids_grovy_streak_greeted_v1_";

/**
 * Returns true when local wall-clock time is between 21:00 and 05:00.
 */
export function isGrovyNightTime(now = new Date()): boolean {
  const hour = now.getHours();
  return hour >= 21 || hour < 5;
}

export function getTimeOfDayGreetingContext(
  now = new Date(),
): GrovyLineContext {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return "enter_morning";
  if (hour >= 12 && hour < 18) return "enter_afternoon";
  return "enter_evening";
}

export function readQuietGrovy(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(QUIET_GROVY_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeQuietGrovy(quiet: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QUIET_GROVY_KEY, quiet ? "1" : "0");
  } catch {
    // ignore
  }
}

/**
 * Date-seeded daily item wish from Grovy (picks an affordable shop/mart item for today).
 */
export function getGrovyDailyWishItem(dateISO = todayUTCDateString()): RoomItemDef {
  const pool = PURCHASABLE_ROOM_ITEMS.filter((i) => i.price <= 4);
  const shuffled = seededShuffle(pool, `grovy-wish-${dateISO}`);
  return shuffled[0] ?? PURCHASABLE_ROOM_ITEMS[0];
}

export function isGrovyWishCompletedToday(
  childId?: string | null,
  dateISO = todayUTCDateString(),
): boolean {
  if (typeof window === "undefined") return false;
  try {
    return (
      window.localStorage.getItem(
        `${WISH_DONE_PREFIX}${childId || GUEST_CHILD_ID}`,
      ) === dateISO
    );
  } catch {
    return false;
  }
}

/**
 * Completes Grovy's daily wish once per day (+3 coins, respecting the 30-coin daily cap).
 */
export function completeGrovyDailyWish(childId?: string | null): {
  justCompleted: boolean;
  coinsAdded: number;
  walletCoins: number;
} {
  const resolvedId = childId || GUEST_CHILD_ID;
  const today = todayUTCDateString();
  if (isGrovyWishCompletedToday(resolvedId, today)) {
    return { justCompleted: false, coinsAdded: 0, walletCoins: 0 };
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(`${WISH_DONE_PREFIX}${resolvedId}`, today);
    } catch {
      // ignore
    }
  }
  const reward = awardPlayCoins(3, resolvedId);
  return {
    justCompleted: true,
    coinsAdded: reward.added,
    walletCoins: reward.walletCoins,
  };
}

/**
 * Checks if Grovy hasn't yet cheered for a 3, 7, or 30-day streak milestone.
 */
export function consumeGrovyStreakCheer(
  streakDays: number,
  childId?: string | null,
): "streak_3" | "streak_7" | "streak_30" | null {
  if (typeof window === "undefined" || !Number.isFinite(streakDays)) return null;
  const milestone =
    streakDays >= 30 ? 30 : streakDays >= 7 ? 7 : streakDays >= 3 ? 3 : 0;
  if (!milestone) return null;

  const key = `${STREAK_GREETED_PREFIX}${childId || GUEST_CHILD_ID}_${milestone}`;
  try {
    if (window.localStorage.getItem(key) === "1") return null;
    window.localStorage.setItem(key, "1");
    return milestone === 30
      ? "streak_30"
      : milestone === 7
        ? "streak_7"
        : "streak_3";
  } catch {
    return null;
  }
}
