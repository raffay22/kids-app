import { readCoinWallet, writeCoinWallet } from "@/utils/coinShop";
import { GUEST_CHILD_ID } from "@/utils/guestProgress";

export const DAILY_PLAY_COIN_CAP = 30;
export const DAILY_CAP_MESSAGE = "You earned lots today! Come back tomorrow.";
export const HOME_COINS_UPDATED_EVENT = "kids:home-coins-updated";

export interface DailyEarnedCoinsState {
  date: string;
  earnedToday: number;
}

const DAILY_EARNED_PREFIX = "kids_home_daily_coins_v1_";

/**
 * Feature flag: NEXT_PUBLIC_HOME.
 * Zero-dependency check so HomeDashboard never pulls in localforage or room catalogs!
 */
export function isHomeFeatureEnabled(): boolean {
  const flag = process.env.NEXT_PUBLIC_HOME;
  if (flag === "false" || flag === "0") return false;
  return true;
}

export function todayUTCDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function readDailyEarnedCoins(
  childId?: string | null,
): DailyEarnedCoinsState {
  const today = todayUTCDateString();
  if (typeof window === "undefined") {
    return { date: today, earnedToday: 0 };
  }
  const key = `${DAILY_EARNED_PREFIX}${childId || GUEST_CHILD_ID}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return { date: today, earnedToday: 0 };
    const parsed = JSON.parse(raw) as Partial<DailyEarnedCoinsState>;
    if (parsed.date !== today) {
      return { date: today, earnedToday: 0 };
    }
    const safe = Number.isFinite(Number(parsed.earnedToday))
      ? Math.min(
          DAILY_PLAY_COIN_CAP,
          Math.max(0, Math.floor(Number(parsed.earnedToday))),
        )
      : 0;
    return { date: today, earnedToday: safe };
  } catch {
    return { date: today, earnedToday: 0 };
  }
}

/**
 * Awards play coins from completing learning activities, capped at 30 coins/day.
 * Never takes existing coins away!
 */
export function awardPlayCoins(
  requestedCoins: number,
  childId?: string | null,
): {
  added: number;
  walletCoins: number;
  earnedToday: number;
  capReached: boolean;
} {
  const resolvedId = childId || GUEST_CHILD_ID;
  const currentWallet = readCoinWallet(resolvedId);
  if (typeof window === "undefined" || requestedCoins <= 0) {
    return {
      added: 0,
      walletCoins: currentWallet,
      earnedToday: 0,
      capReached: false,
    };
  }

  const daily = readDailyEarnedCoins(resolvedId);
  const remainingAllowance = Math.max(
    0,
    DAILY_PLAY_COIN_CAP - daily.earnedToday,
  );
  const added = Math.min(Math.floor(requestedCoins), remainingAllowance);
  const nextEarnedToday = daily.earnedToday + added;
  const nextWallet =
    added > 0
      ? writeCoinWallet(resolvedId, currentWallet + added)
      : currentWallet;

  try {
    window.localStorage.setItem(
      `${DAILY_EARNED_PREFIX}${resolvedId}`,
      JSON.stringify({
        date: daily.date,
        earnedToday: nextEarnedToday,
      } satisfies DailyEarnedCoinsState),
    );
  } catch {
    // ignore storage errors
  }

  const capReached = nextEarnedToday >= DAILY_PLAY_COIN_CAP;
  window.dispatchEvent(
    new CustomEvent(HOME_COINS_UPDATED_EVENT, {
      detail: {
        childId: resolvedId,
        walletCoins: nextWallet,
        earnedToday: nextEarnedToday,
        capReached,
      },
    }),
  );

  return {
    added,
    walletCoins: nextWallet,
    earnedToday: nextEarnedToday,
    capReached,
  };
}
