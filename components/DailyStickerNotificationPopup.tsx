"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCircle2, Gift, Sparkles, X } from "lucide-react";
import {
  isDailyReminderAlreadyEnabled,
  markDailyReminderEnabled,
} from "@/lib/reminderFrequency";
import { enablePracticeReminders } from "@/utils/notifications";
import { todayLocalISO } from "@/utils/streaks";
import { triggerHaptic } from "@/utils/haptics";

const POPUP_DISMISSED_DATE_KEY = "growva_sticker_notif_popup_date_v1";

/**
 * Kid- & parent-friendly popup inviting families to turn ON notifications
 * for Today's Adventure Sticker & Day Streak.
 * - Shows at most once per local calendar day.
 * - Never shows if notifications are already granted, blocked, or unsupported.
 */
export default function DailyStickerNotificationPopup() {
  const [open, setOpen] = useState(false);
  const [enabling, setEnabling] = useState(false);
  const [enabledDone, setEnabledDone] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (isDailyReminderAlreadyEnabled()) return;
    if (Notification.permission !== "default") return;

    const today = todayLocalISO();
    try {
      if (window.localStorage.getItem(POPUP_DISMISSED_DATE_KEY) === today) {
        return;
      }
    } catch {
      // ignore storage errors
    }

    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(POPUP_DISMISSED_DATE_KEY, today);
      } catch {
        // ignore
      }
      setOpen(true);
    }, 1400);

    return () => window.clearTimeout(timer);
  }, []);

  if (!open) return null;

  const handleClose = () => {
    triggerHaptic(15);
    setOpen(false);
  };

  const handleTurnOn = async () => {
    triggerHaptic(25);
    setEnabling(true);
    try {
      const result = await enablePracticeReminders();
      if (result === "granted") {
        markDailyReminderEnabled();
        setEnabledDone(true);
        window.setTimeout(() => setOpen(false), 1200);
      } else {
        setOpen(false);
      }
    } finally {
      setEnabling(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Turn on notifications for today's sticker"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md rounded-[2rem] border-4 border-amber-300 bg-gradient-to-b from-amber-50 via-white to-indigo-50 p-6 text-center shadow-2xl">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close notification popup"
          className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow-sm transition hover:bg-slate-100 hover:text-slate-800"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg">
          {enabledDone ? (
            <CheckCircle2 className="h-9 w-9" aria-hidden />
          ) : (
            <Bell className="h-8 w-8" aria-hidden />
          )}
        </div>

        <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-black uppercase tracking-wider text-amber-800">
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          Today&apos;s Free Sticker
        </span>

        <h2 className="mt-2 text-xl font-black text-slate-900 sm:text-2xl">
          {enabledDone
            ? "Sticker Alerts Are ON!"
            : "Turn On Notifications for Today's Sticker!"}
        </h2>

        <p className="mt-1.5 text-sm font-semibold leading-relaxed text-slate-600">
          {enabledDone
            ? "Yay! We'll send a gentle daily reminder so your child never misses their Sticker & Day Streak!"
            : "Get a friendly daily reminder so your child can finish Today's Adventure and unlock a new 3D Sticker every day!"}
        </p>

        {!enabledDone && (
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={enabling}
              onClick={() => void handleTurnOn()}
              className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-amber-600 bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 text-base font-black text-white shadow-lg transition hover:opacity-95 active:translate-y-0.5 disabled:opacity-60"
            >
              <Gift className="h-5 w-5" aria-hidden />
              {enabling ? "Turning On…" : "Turn On Sticker Notifications"}
            </button>

            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] w-full rounded-2xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-200"
            >
              Maybe Later
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
