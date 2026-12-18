import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

const MAX_DURATION_SECONDS = 14_400; // 4 hours cap per single page session

function sanitizeRoute(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.length > 200) return null;
  // Strip query strings / hashes if accidentally included
  const clean = trimmed.split("?")[0].split("#")[0];
  if (clean.length > 1 && clean.endsWith("/")) {
    return clean.slice(0, -1);
  }
  return clean || "/";
}

export async function POST(request: Request) {
  try {
    let payload: Record<string, unknown> = {};
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      payload = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    } else {
      const text = await request.text().catch(() => "");
      if (text) {
        payload = JSON.parse(text) as Record<string, unknown>;
      }
    }

    const route = sanitizeRoute(payload.route);
    const rawDuration = Number(payload.duration_seconds ?? 0);
    const durationSeconds = Number.isFinite(rawDuration)
      ? Math.max(0, Math.min(MAX_DURATION_SECONDS, Math.round(rawDuration)))
      : 0;

    if (!route || durationSeconds < 1) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));

    await supabase.from("page_views").insert({
      user_id: user?.id ?? null,
      route,
      duration_seconds: durationSeconds,
    });

    return NextResponse.json({ ok: true });
  } catch {
    // Never disrupt live learners if analytics table is unmigrated or transient error occurs
    return NextResponse.json({ ok: true });
  }
}
