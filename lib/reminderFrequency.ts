/**
 * Daily Practice Reminder prompt state & frequency capping (max 2x per calendar day).
 * - Never shows if browser Notification permission is already granted OR user enabled reminders.
 * - Resets impression counter automatically on each new local calendar day.
 */

const REMINDER_ENABLED_KEY = "daily_reminder_enabled";
const REMINDER_IMPRESSIONS_KEY = "growva_daily_reminder_impressions_v1";
const LEGACY_PERM_KEY = "practice_reminder_permission";

export const MAX_DAILY_REMINDER_IMPRESSIONS = 2;

export type ReminderImpressionState = {
  date: string;
  impressions: number;
};

function getTodayLocalDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function isDailyReminderAlreadyEnabled(
  profileReminderEnabled?: boolean | null,
): boolean {
  if (profileReminderEnabled === true) return true;
  if (typeof window === "undefined") return false;

  try {
    if ("Notification" in window && Notification.permission === "granted") {
      return true;
    }
    if (window.localStorage.getItem(REMINDER_ENABLED_KEY) === "true") {
      return true;
    }
    if (window.localStorage.getItem(LEGACY_PERM_KEY) === "granted") {
      return true;
    }
  } catch {
    // ignore storage errors
  }
  return false;
}

export function markDailyReminderEnabled(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REMINDER_ENABLED_KEY, "true");
  } catch {
    // ignore storage errors
  }
}

export function readDailyReminderImpressions(): ReminderImpressionState {
  const today = getTodayLocalDateKey();
  if (typeof window === "undefined") {
    return { date: today, impressions: 0 };
  }
  try {
    const raw = window.localStorage.getItem(REMINDER_IMPRESSIONS_KEY);
    if (!raw) return { date: today, impressions: 0 };
    const parsed = JSON.parse(raw) as Partial<ReminderImpressionState>;
    if (parsed.date !== today) {
      const reset: ReminderImpressionState = { date: today, impressions: 0 };
      window.localStorage.setItem(REMINDER_IMPRESSIONS_KEY, JSON.stringify(reset));
      return reset;
    }
    const count =
      typeof parsed.impressions === "number" && Number.isFinite(parsed.impressions)
        ? Math.max(0, Math.floor(parsed.impressions))
        : 0;
    return { date: today, impressions: count };
  } catch {
    return { date: today, impressions: 0 };
  }
}

export function canShowDailyReminderPrompt(
  maxPerDay = MAX_DAILY_REMINDER_IMPRESSIONS,
): boolean {
  const state = readDailyReminderImpressions();
  return state.impressions < maxPerDay;
}

export function recordDailyReminderImpression(): number {
  const current = readDailyReminderImpressions();
  const nextCount = current.impressions + 1;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        REMINDER_IMPRESSIONS_KEY,
        JSON.stringify({
          date: current.date,
          impressions: nextCount,
        } satisfies ReminderImpressionState),
      );
    } catch {
      // ignore storage errors
    }
  }
  return nextCount;
}
