/**
 * Local PWA daily streak & practice reminders (state-aware, gentle parent-facing copy).
 * - Never sends a reminder if the child already practiced today.
 * - Respects streak freeze / grace dates if active.
 * - Uses positive, curiosity-driven copy (zero guilt or loss-framing).
 */

import { isGuestChild, readGuestProgress } from "@/utils/guestProgress";
import { markDailyReminderEnabled } from "@/lib/reminderFrequency";
import {
  COLORING_STICKER_TARGET,
  FLASHCARD_STICKER_TARGET,
  GAME_WINS_STICKER_TARGET,
  PHONICS_ROUND_STICKER_TARGET,
  PRACTICE_SHEET_STICKER_TARGET,
  READING_CARD_STICKER_TARGET,
  readStickerProgress,
} from "@/utils/stickers";
import {
  readCachedStreak,
  todayLocalISO,
  yesterdayLocalISO,
} from "@/utils/streaks";

const PERM_KEY = "practice_reminder_permission";
const LAST_SHOWN_KEY = "practice_reminder_last_shown";
const PREF_HOUR_KEY = "practice_reminder_hour"; // default 18 (6:00 PM)
const STREAK_FREEZE_DATE_KEY = "practice_streak_freeze_date";

export type ReminderPermission = NotificationPermission | "unsupported";

export type StreakReminderStage =
  | "habit_building"
  | "momentum"
  | "milestone_teaser"
  | "grace_recovery";

export function getReminderPermission(): ReminderPermission {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  const stored = window.localStorage.getItem(PERM_KEY) as ReminderPermission | null;
  return stored || Notification.permission;
}

export async function enablePracticeReminders(): Promise<ReminderPermission> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  const result = await Notification.requestPermission();
  window.localStorage.setItem(PERM_KEY, result);
  if (!window.localStorage.getItem(PREF_HOUR_KEY)) {
    window.localStorage.setItem(PREF_HOUR_KEY, "18");
  }
  if (result === "granted") {
    markDailyReminderEnabled();
    void maybeShowPracticeReminder(null);
  }
  return result;
}

function reminderHour(): number {
  if (typeof window === "undefined") return 18;
  const raw = Number(window.localStorage.getItem(PREF_HOUR_KEY) || "18");
  return Number.isFinite(raw) ? Math.min(23, Math.max(0, raw)) : 18;
}

function resolveStreakSnapshot(childId: string | null): {
  current: number;
  last: string | null;
} {
  if (!childId || isGuestChild(childId)) {
    const guest = readGuestProgress();
    return {
      current: guest.streakCount,
      last: guest.lastPlayedDate,
    };
  }
  return readCachedStreak(childId);
}

function practicedToday(childId: string | null): boolean {
  const snapshot = resolveStreakSnapshot(childId);
  return snapshot.last === todayLocalISO();
}

function isStreakFrozenToday(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STREAK_FREEZE_DATE_KEY) === todayLocalISO();
  } catch {
    return false;
  }
}

function isOneStepFromStickerOrMilestone(
  childId: string | null,
  streakCount: number,
  isStreakActiveFromYesterday: boolean,
): boolean {
  // 1 day away from a 3-day, 7-day, or 14-day streak reward
  if (
    isStreakActiveFromYesterday &&
    (streakCount === 2 || streakCount === 6 || streakCount === 13)
  ) {
    return true;
  }

  // 1 activity away from unlocking a Sticker Book sticker
  const progress = readStickerProgress(childId);
  const flashcardRem = progress.flashcardsPlayed % FLASHCARD_STICKER_TARGET;
  const gameRem = progress.gamesWon % GAME_WINS_STICKER_TARGET;
  const coloringRem = progress.coloringCompleted % COLORING_STICKER_TARGET;
  const practiceRem =
    progress.practiceSheetsCompleted % PRACTICE_SHEET_STICKER_TARGET;
  const readingRem =
    progress.readingCardsCompleted % READING_CARD_STICKER_TARGET;

  return (
    flashcardRem === FLASHCARD_STICKER_TARGET - 1 ||
    progress.phonicsRoundLetters.length === PHONICS_ROUND_STICKER_TARGET - 1 ||
    gameRem === GAME_WINS_STICKER_TARGET - 1 ||
    coloringRem === COLORING_STICKER_TARGET - 1 ||
    practiceRem === PRACTICE_SHEET_STICKER_TARGET - 1 ||
    readingRem === READING_CARD_STICKER_TARGET - 1
  );
}

export function buildStreakReminder(childId: string | null): {
  stage: StreakReminderStage;
  title: string;
  body: string;
  url: string;
} {
  const { current, last } = resolveStreakSnapshot(childId);
  const yesterday = yesterdayLocalISO();
  const isActiveFromYesterday = Boolean(last && last === yesterday && current > 0);
  const missedYesterday = Boolean(last && last !== todayLocalISO() && last !== yesterday);

  // Stage: Milestone Teaser (1 day / 1 quick activity away from a reward or sticker)
  if (isOneStepFromStickerOrMilestone(childId, current, isActiveFromYesterday)) {
    return {
      stage: "milestone_teaser",
      title: "GrowvaJunior · Almost There!",
      body: "🌟 Almost there! Complete 1 quick activity today to unlock a new sticker.",
      url: "/",
    };
  }

  // Stage: Missed Yesterday (Grace / Recovery — gentle re-engagement without shame)
  if (missedYesterday) {
    return {
      stage: "grace_recovery",
      title: "GrowvaJunior · Welcome Back!",
      body: "Welcome back! Ready to start a fresh learning streak today?",
      url: "/",
    };
  }

  // Stage: Days 4–14+ (Momentum — celebrate active streaks)
  if (isActiveFromYesterday && current >= 4) {
    return {
      stage: "momentum",
      title: "GrowvaJunior · Streak Glowing!",
      body: `🔥 ${current} days in a row! One quick round keeps your sticker streak glowing.`,
      url: "/",
    };
  }

  // Stage: Days 1–3 (Habit Building — easy 2-minute shared activity)
  return {
    stage: "habit_building",
    title: "GrowvaJunior · 2-Minute Play Time",
    body: "Ready for 2 minutes of phonics or logic games with GrowvaJunior? Tap to unlock today's sticker!",
    url: "/",
  };
}

async function showViaServiceWorker(
  title: string,
  body: string,
  url: string,
): Promise<boolean> {
  if (!("serviceWorker" in navigator)) return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification(title, {
      body,
      icon: "/icons/icon-192.svg",
      badge: "/icons/icon-192.svg",
      tag: "practice-streak-reminder",
      data: { url },
    });
    return true;
  } catch {
    return false;
  }
}

function showViaNotificationApi(title: string, body: string, url: string): void {
  try {
    const n = new Notification(title, {
      body,
      icon: "/icons/icon-192.svg",
      tag: "practice-streak-reminder",
    });
    n.onclick = () => {
      window.focus();
      window.location.href = url;
      n.close();
    };
  } catch {
    // ignore
  }
}

/**
 * State-aware daily streak reminder:
 * - Only fires when notification permission is granted
 * - Never fires if the child already practiced today or is covered by a streak freeze
 * - Fires at most once per local calendar day after the preferred hour (default 6:00 PM)
 */
export async function maybeShowPracticeReminder(
  childId: string | null,
): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;
  if (practicedToday(childId)) return false;
  if (isStreakFrozenToday()) return false;

  const hour = new Date().getHours();
  if (hour < reminderHour()) return false;

  const today = todayLocalISO();
  if (window.localStorage.getItem(LAST_SHOWN_KEY) === today) return false;

  const { title, body, url } = buildStreakReminder(childId);
  const viaSw = await showViaServiceWorker(title, body, url);
  if (!viaSw) showViaNotificationApi(title, body, url);
  window.localStorage.setItem(LAST_SHOWN_KEY, today);
  return true;
}
