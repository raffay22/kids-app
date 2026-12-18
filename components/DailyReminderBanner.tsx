"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, X } from "lucide-react";
import {
  canShowDailyReminderPrompt,
  isDailyReminderAlreadyEnabled,
  markDailyReminderEnabled,
  recordDailyReminderImpression,
} from "@/lib/reminderFrequency";
import { enablePracticeReminders } from "@/utils/notifications";

export default function DailyReminderBanner() {
  const [visible, setVisible] = useState(false);
  const [enabling, setEnabling] = useState(false);
  const checkedRef = useRef(false);

  useEffect(() => {
    if (checkedRef.current) return;
    checkedRef.current = true;

    if (typeof window === "undefined" || !("Notification" in window)) return;
    // Never show if already enabled / granted or explicitly blocked by browser
    if (isDailyReminderAlreadyEnabled()) return;
    if (Notification.permission === "denied") return;
    // Cap at 2 impressions per local calendar day
    if (!canShowDailyReminderPrompt(2)) return;

    recordDailyReminderImpression();
    setVisible(true);
  }, []);

  if (!visible) return null;

  const handleTurnOn = async () => {
    setEnabling(true);
    try {
      const result = await enablePracticeReminders();
      if (result === "granted") {
        markDailyReminderEnabled();
      }
      setVisible(false);
    } finally {
      setEnabling(false);
    }
  };

  return (
    <section
      aria-label="Daily practice reminder"
      className="relative flex flex-col gap-3 rounded-3xl border-2 border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50/80 to-rose-50/70 p-4 shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss reminder"
        className="absolute right-3 top-3 rounded-full bg-white/80 p-1.5 text-slate-500 transition hover:bg-white hover:text-slate-800 sm:hidden"
      >
        <X className="h-4 w-4" aria-hidden />
      </button>

      <div className="flex items-start gap-3 pr-7 sm:pr-0">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow">
          <Bell className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-sm font-extrabold text-slate-800 sm:text-base">
            ⏰ Keep the Daily Learning Streak Alive!
          </h2>
          <p className="mt-0.5 text-xs font-medium leading-relaxed text-slate-600 sm:text-sm">
            Turn on a quick daily practice reminder so your little one never loses their learning
            flame 🔥.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
        <button
          type="button"
          disabled={enabling}
          onClick={() => void handleTurnOn()}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-xs font-extrabold text-white shadow transition hover:opacity-95 disabled:opacity-60 sm:flex-none sm:text-sm"
        >
          <Bell className="h-4 w-4" aria-hidden />
          {enabling ? "Enabling…" : "Turn On Reminder"}
        </button>
        <button
          type="button"
          onClick={() => setVisible(false)}
          className="rounded-2xl bg-white/90 px-3.5 py-2.5 text-xs font-bold text-slate-600 ring-1 ring-slate-200 transition hover:bg-white sm:text-sm"
        >
          Maybe Later
        </button>
      </div>
    </section>
  );
}
