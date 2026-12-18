import { NextResponse } from "next/server";
import { requireAdmin } from "@/utils/supabase/admin";
import { titleForRoute } from "@/utils/pageAnalytics";

export type PageEngagementRow = {
  route: string;
  pageName: string;
  totalVisits: number;
  totalDurationSeconds: number;
  avgDurationSeconds: number;
};

function isDateKey(value: string | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  const PAGE_SIZE = 1000;
  const MAX_PAGES = 20;
  const rows: { route: unknown; duration_seconds: unknown }[] = [];
  let queryError: { message?: string; code?: string } | null = null;

  for (let page = 0; page < MAX_PAGES; page++) {
    const from = page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    let query = auth.supabase
      .from("page_views")
      .select("route, duration_seconds, created_at")
      .order("created_at", { ascending: false })
      .range(from, to);

    if (isDateKey(startDate)) {
      query = query.gte("created_at", `${startDate}T00:00:00.000Z`);
    }
    if (isDateKey(endDate)) {
      query = query.lte("created_at", `${endDate}T23:59:59.999Z`);
    }

    const { data, error } = await query;
    if (error) {
      queryError = error;
      break;
    }

    const batch = (data ?? []) as { route: unknown; duration_seconds: unknown }[];
    rows.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }

  if (queryError) {
    // Gracefully handle missing table before migration 028 is executed
    const msg = queryError.message?.toLowerCase() ?? "";
    if (
      msg.includes("does not exist") ||
      msg.includes("could not find the table") ||
      queryError.code === "42P01" ||
      queryError.code === "PGRST205"
    ) {
      return NextResponse.json(
        { missingTable: true, pages: [] },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(
      { error: queryError.message ?? "Failed to load page engagement" },
      { status: 500 },
    );
  }

  const agg = new Map<string, { visits: number; totalSeconds: number }>();

  for (const row of rows) {
    const route = typeof row.route === "string" && row.route.trim() ? row.route.trim() : "/";
    const seconds = Math.max(0, Number(row.duration_seconds ?? 0));
    const current = agg.get(route) ?? { visits: 0, totalSeconds: 0 };
    current.visits += 1;
    current.totalSeconds += seconds;
    agg.set(route, current);
  }

  const pages: PageEngagementRow[] = Array.from(agg.entries())
    .map(([route, stats]) => ({
      route,
      pageName: titleForRoute(route),
      totalVisits: stats.visits,
      totalDurationSeconds: stats.totalSeconds,
      avgDurationSeconds: stats.visits > 0 ? Math.round(stats.totalSeconds / stats.visits) : 0,
    }))
    .sort((a, b) => b.totalVisits - a.totalVisits || b.avgDurationSeconds - a.avgDurationSeconds);

  return NextResponse.json(
    { missingTable: false, pages },
    { headers: { "Cache-Control": "no-store" } },
  );
}
