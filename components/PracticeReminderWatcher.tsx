"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useActiveChild } from "@/hooks/useActiveChild";
import { maybeShowPracticeReminder } from "@/utils/notifications";

const SENSORY_QUIET_PREFIXES = ["/calm", "/pecs", "/asd"];

/** Checks local daily streak reminder on mount, visibility return, and periodically while open. */
export default function PracticeReminderWatcher() {
  const pathname = usePathname();
  const { activeChild } = useActiveChild();
  const childId = activeChild?.id ?? null;
  const isQuietRoute = SENSORY_QUIET_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  useEffect(() => {
    if (isQuietRoute) return;

    void maybeShowPracticeReminder(childId);

    const onVis = () => {
      if (document.visibilityState === "visible") {
        void maybeShowPracticeReminder(childId);
      }
    };
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void maybeShowPracticeReminder(childId);
      }
    }, 30 * 60 * 1000);

    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.clearInterval(intervalId);
    };
  }, [childId, isQuietRoute]);

  return null;
}
