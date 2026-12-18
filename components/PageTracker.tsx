"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { normalizePageRoute, titleForRoute } from "@/utils/pageAnalytics";

const IGNORED_PREFIXES = [
  "/admin",
  "/api",
  "/login",
  "/signup",
  "/sign-up",
  "/brand-stats",
];

function isIgnoredAnalyticsPath(path: string | null | undefined): boolean {
  if (!path || !path.startsWith("/")) return true;
  return IGNORED_PREFIXES.some((prefix) => path.startsWith(prefix));
}

function sendRouteViewBeacon(routePath: string) {
  const payload = JSON.stringify({ route_path: routePath });
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/analytics/route-view", blob)) return;
    }
  } catch {
    // fallback to keepalive fetch
  }

  void fetch("/api/analytics/route-view", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {
    /* offline */
  });
}

/**
 * Debounced page view tracker:
 * - Skips admin/auth/internal routes on the client before any network call.
 * - Uses a single 600ms debounce so instant redirects don't fire wasted writes.
 */
export default function PageTracker() {
  const pathname = usePathname();
  const lastCounted = useRef<string | null>(null);
  const lastGranular = useRef<string | null>(null);

  useEffect(() => {
    if (isIgnoredAnalyticsPath(pathname)) return;

    const timer = window.setTimeout(() => {
      const route = normalizePageRoute(pathname);
      if (route && lastCounted.current !== route) {
        lastCounted.current = route;
        try {
          const supabase = createClient();
          void supabase.rpc("increment_page_view", {
            p_route: route,
            p_title: titleForRoute(route),
          });
        } catch {
          /* Supabase not configured */
        }
      }

      if (pathname && lastGranular.current !== pathname) {
        lastGranular.current = pathname;
        sendRouteViewBeacon(pathname);
      }
    }, 600);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
