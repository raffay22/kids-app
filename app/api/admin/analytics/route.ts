import { NextResponse } from "next/server";
import { requireAdmin } from "@/utils/supabase/admin";
import type {
  AdminUserChildSummary,
  AdminUserRecord,
  AnalyticsSummary,
} from "@/types/database";

function toUtcDateKey(input: string | Date): string {
  const d = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function addUtcDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function isDateKey(value: string | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const startParam = searchParams.get("startDate");
  const endParam = searchParams.get("endDate");

  const PAGE_SIZE = 1000;
  const MAX_PAGES = 20;

  async function fetchBounded<T>(
    runPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
  ): Promise<{ data: T[]; error: { message: string } | null }> {
    const all: T[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;
      const { data, error } = await runPage(from, to);
      if (error) return { data: all, error };
      const batch = data ?? [];
      all.push(...batch);
      if (batch.length < PAGE_SIZE) break;
    }
    return { data: all, error: null };
  }

  const { data: profiles, error } = await fetchBounded((from, to) =>
    auth.supabase
      .from("profiles")
      .select(
        "id, parent_email, child_nickname, target_age_group, avatar_id, subscription_status, stars, is_admin, created_at",
      )
      .order("created_at", { ascending: false })
      .range(from, to),
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Fetch children and streaks with bounded pagination (degrade gracefully if RLS or table unavailable)
  const [childrenRes, streaksRes] = await Promise.all([
    fetchBounded((from, to) =>
      auth.supabase
        .from("children")
        .select("id, parent_user_id, nickname, avatar_id, age_group, stars, created_at")
        .order("created_at", { ascending: true })
        .range(from, to),
    ),
    fetchBounded((from, to) =>
      auth.supabase
        .from("user_streaks")
        .select("user_id, child_id, current_streak, longest_streak, last_practice_date")
        .range(from, to),
    ),
  ]);

  const childrenByParent = new Map<string, AdminUserChildSummary[]>();
  if (!childrenRes.error && Array.isArray(childrenRes.data)) {
    for (const c of childrenRes.data) {
      const list = childrenByParent.get(c.parent_user_id) ?? [];
      list.push({
        id: c.id,
        nickname: c.nickname || "Little Learner",
        avatarId: c.avatar_id ?? null,
        ageGroup: c.age_group ?? null,
        stars: Number(c.stars ?? 0),
      });
      childrenByParent.set(c.parent_user_id, list);
    }
  }

  const maxStreakByUser = new Map<string, number>();
  if (!streaksRes.error && Array.isArray(streaksRes.data)) {
    for (const s of streaksRes.data) {
      const current = Number(s.current_streak ?? 0);
      const prev = maxStreakByUser.get(s.user_id) ?? 0;
      if (current > prev) {
        maxStreakByUser.set(s.user_id, current);
      }
    }
  }

  const rows = profiles ?? [];
  const totalUsers = rows.length;
  const freeUsers = rows.filter((p) => p.subscription_status !== "pro").length;
  const proUsers = rows.filter((p) => p.subscription_status === "pro").length;

  const now = new Date();
  const todayKey = toUtcDateKey(now);
  const yesterdayKey = toUtcDateKey(addUtcDays(now, -1));
  const weekStartKey = toUtcDateKey(addUtcDays(now, -6));
  const monthStartKey = toUtcDateKey(addUtcDays(now, -29));

  let todaySignups = 0;
  let yesterdaySignups = 0;
  let thisWeekSignups = 0;
  let thisMonthSignups = 0;

  const growthMap = new Map<string, number>();
  const ageMap = new Map<string, number>();

  const users: AdminUserRecord[] = rows.map((p) => {
    const dateKey = toUtcDateKey(p.created_at);
    if (dateKey) {
      growthMap.set(dateKey, (growthMap.get(dateKey) ?? 0) + 1);
      if (dateKey === todayKey) todaySignups += 1;
      if (dateKey === yesterdayKey) yesterdaySignups += 1;
      if (dateKey >= weekStartKey && dateKey <= todayKey) thisWeekSignups += 1;
      if (dateKey >= monthStartKey && dateKey <= todayKey) thisMonthSignups += 1;
    }

    const ageKey = p.target_age_group ?? "unknown";
    ageMap.set(ageKey, (ageMap.get(ageKey) ?? 0) + 1);

    const linkedChildren = childrenByParent.get(p.id) ?? [];
    const effectiveChildren: AdminUserChildSummary[] =
      linkedChildren.length > 0
        ? linkedChildren
        : p.child_nickname
          ? [
              {
                id: `profile-${p.id}`,
                nickname: p.child_nickname,
                avatarId: p.avatar_id ?? null,
                ageGroup: p.target_age_group ?? null,
                stars: Number(p.stars ?? 0),
              },
            ]
          : [];

    const childrenStars = linkedChildren.reduce((sum, c) => sum + c.stars, 0);
    const totalStars = Math.max(childrenStars, Number(p.stars ?? 0));

    return {
      id: p.id,
      email: p.parent_email ?? "No email",
      createdAt: p.created_at,
      subscriptionStatus: p.subscription_status === "pro" ? "pro" : "free",
      isAdmin: Boolean(p.is_admin),
      children: effectiveChildren,
      totalStars,
      activeStreak: maxStreakByUser.get(p.id) ?? 0,
    };
  });

  const ageDistribution = Array.from(ageMap.entries()).map(([ageGroup, count]) => ({
    ageGroup,
    count,
  }));

  // Build continuous daily series for the requested range (default: last 14 days)
  const rangeEndKey = isDateKey(endParam) ? endParam : todayKey;
  const rangeStartKey = isDateKey(startParam)
    ? startParam
    : toUtcDateKey(addUtcDays(new Date(`${rangeEndKey}T00:00:00Z`), -13));

  const safeStart = rangeStartKey <= rangeEndKey ? rangeStartKey : rangeEndKey;
  const safeEnd = rangeStartKey <= rangeEndKey ? rangeEndKey : rangeStartKey;

  const signUpGrowth: { date: string; count: number }[] = [];
  let filteredSignups = 0;

  const cursor = new Date(`${safeStart}T00:00:00Z`);
  const endDateObj = new Date(`${safeEnd}T00:00:00Z`);
  let safetyCounter = 0;

  while (cursor <= endDateObj && safetyCounter < 180) {
    const key = toUtcDateKey(cursor);
    const count = growthMap.get(key) ?? 0;
    signUpGrowth.push({ date: key, count });
    filteredSignups += count;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    safetyCounter += 1;
  }

  const summary: AnalyticsSummary = {
    totalUsers,
    freeUsers,
    proUsers,
    todaySignups,
    yesterdaySignups,
    thisWeekSignups,
    thisMonthSignups,
    filteredSignups,
    ageDistribution,
    signUpGrowth,
    users,
  };

  return NextResponse.json(summary);
}
