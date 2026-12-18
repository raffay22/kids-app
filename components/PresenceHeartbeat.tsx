"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { scheduleIdleTask } from "@/utils/idleCallback";
import { normalizePageRoute } from "@/utils/pageAnalytics";

const CHANNEL = "online-users";

function sessionPresenceKey(): string {
  try {
    const existing = window.sessionStorage.getItem("kl_presence_key");
    if (existing) return existing;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `anon-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    window.sessionStorage.setItem("kl_presence_key", id);
    return id;
  } catch {
    return `anon-${Date.now()}`;
  }
}

/**
 * Lightweight Supabase Realtime presence heartbeat for the whole app.
 * Admin listens on the same channel for 🟢 LIVE NOW counts.
 */
export default function PresenceHeartbeat() {
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const trackRef = useRef<(() => Promise<void>) | null>(null);
  const subscribedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let teardown: (() => void) | null = null;

    const cancelIdle = scheduleIdleTask(
      () => {
        if (cancelled) return;
        let supabase: ReturnType<typeof createClient>;

        try {
          supabase = createClient();
        } catch {
          return;
        }

        const key = sessionPresenceKey();
        const channel = supabase.channel(CHANNEL, {
          config: { presence: { key } },
        });

        const track = async () => {
          if (cancelled || !subscribedRef.current) return;
          if (typeof document !== "undefined" && document.visibilityState === "hidden") {
            return;
          }
          const currentPath = pathnameRef.current;
          const route = normalizePageRoute(currentPath) ?? currentPath;
          await channel.track({
            online_at: new Date().toISOString(),
            path: route,
          });
        };
        trackRef.current = track;

        channel.subscribe(async (status) => {
          if (status === "SUBSCRIBED") {
            subscribedRef.current = true;
            await track();
          } else if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            subscribedRef.current = false;
          }
        });

        const heartbeat = window.setInterval(() => {
          void trackRef.current?.();
        }, 25_000);

        const handleVisibility = () => {
          if (document.visibilityState === "visible") {
            void trackRef.current?.();
          }
        };
        document.addEventListener("visibilitychange", handleVisibility);

        teardown = () => {
          subscribedRef.current = false;
          trackRef.current = null;
          window.clearInterval(heartbeat);
          document.removeEventListener("visibilitychange", handleVisibility);
          void supabase.removeChannel(channel);
        };
      },
      2500,
      1200,
    );

    return () => {
      cancelled = true;
      cancelIdle();
      teardown?.();
    };
  }, []);

  useEffect(() => {
    void trackRef.current?.();
  }, [pathname]);

  return null;
}
