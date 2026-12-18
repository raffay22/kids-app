"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { scheduleIdleTask } from "@/utils/idleCallback";

const ENDPOINT = "/api/analytics/page-view";
const MIN_DURATION_SECONDS = 2;
const IGNORED_PREFIXES = [
  "/admin",
  "/api",
  "/login",
  "/signup",
  "/sign-up",
  "/brand-stats",
];

function isIgnoredRoute(route: string | null | undefined): boolean {
  if (!route || !route.startsWith("/")) return true;
  return IGNORED_PREFIXES.some((prefix) => route.startsWith(prefix));
}

function dispatchDuration(route: string, durationSeconds: number) {
  if (!route || durationSeconds < MIN_DURATION_SECONDS || isIgnoredRoute(route)) return;
  const payload = JSON.stringify({
    route,
    duration_seconds: durationSeconds,
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      const sent = navigator.sendBeacon(ENDPOINT, blob);
      if (sent) return;
    }
  } catch {
    // fall back to keepalive fetch
  }

  void fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {
    /* ignore offline / aborted requests */
  });
}

/**
 * Tracks time spent on each content route and reports duration on route navigation,
 * tab hide (visibilitychange), or pagehide via navigator.sendBeacon.
 */
export default function RouteTracker() {
  const pathname = usePathname();
  const routeRef = useRef<string | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!pathname) return;

    const flush = () => {
      const currentRoute = routeRef.current;
      if (!currentRoute || isIgnoredRoute(currentRoute)) return;
      const elapsedSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);
      startTimeRef.current = Date.now();
      if (elapsedSeconds >= MIN_DURATION_SECONDS) {
        dispatchDuration(currentRoute, elapsedSeconds);
      }
    };

    // If navigating from a previous route, capture elapsed time now and dispatch when main thread is idle
    let cancelIdleDispatch = () => {};
    if (routeRef.current && routeRef.current !== pathname) {
      const prevRoute = routeRef.current;
      const elapsedSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);
      if (elapsedSeconds >= MIN_DURATION_SECONDS && !isIgnoredRoute(prevRoute)) {
        cancelIdleDispatch = scheduleIdleTask(
          () => dispatchDuration(prevRoute, elapsedSeconds),
          1500,
          400,
        );
      }
    }

    routeRef.current = isIgnoredRoute(pathname) ? null : pathname;
    startTimeRef.current = Date.now();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        flush();
      } else if (document.visibilityState === "visible") {
        // Resume clock cleanly when user returns to tab
        startTimeRef.current = Date.now();
      }
    };

    const handlePageHide = () => {
      flush();
    };

    let listenersAttached = false;
    const cancelIdleListeners = scheduleIdleTask(
      () => {
        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("pagehide", handlePageHide);
        listenersAttached = true;
      },
      1500,
      500,
    );

    return () => {
      cancelIdleDispatch();
      cancelIdleListeners();
      if (listenersAttached) {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        window.removeEventListener("pagehide", handlePageHide);
      }
    };
  }, [pathname]);

  return null;
}
