import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  SHORTS_PAGE_SIZE,
  buildSmartMixOrder,
  type ShortAgeGroup,
  type ShortRecord,
  type ShortSortMode,
} from "@/utils/shorts";

export const dynamic = "force-dynamic";

const SELECT_COLS =
  "id, youtube_id, title, category, age_group, thumbnail_url, published_at, view_count, is_active, created_at";

function parseSort(raw: string | null): ShortSortMode {
  if (raw === "new" || raw === "old" || raw === "popular" || raw === "mix") {
    return raw;
  }
  return "mix";
}

function parseAge(raw: string | null): ShortAgeGroup {
  if (raw === "1-3" || raw === "3-6" || raw === "all") return raw;
  return "all";
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = (searchParams.get("category") ?? "all").trim().toLowerCase();
    const sort = parseSort(searchParams.get("sort"));
    const age = parseAge(searchParams.get("age"));
    const offset = Math.max(0, Number.parseInt(searchParams.get("offset") ?? "0", 10) || 0);
    const limit = Math.min(
      48,
      Math.max(1, Number.parseInt(searchParams.get("limit") ?? String(SHORTS_PAGE_SIZE), 10) || SHORTS_PAGE_SIZE),
    );
    const seed = (searchParams.get("seed") ?? "default").slice(0, 80);
    const includeCategories = searchParams.get("includeCategories") === "1";
    const watchedRaw = searchParams.get("watched") ?? "";
    const watchedIds = new Set(
      watchedRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 120),
    );

    const supabase = await createClient();

    // Optional distinct categories from DB (not hardcoded)
    let categories: string[] | undefined;
    if (includeCategories) {
      const { data: catRows } = await supabase
        .from("shorts")
        .select("category")
        .eq("is_active", true);
      if (Array.isArray(catRows)) {
        const set = new Set<string>();
        for (const r of catRows) {
          const c = typeof r.category === "string" ? r.category.trim().toLowerCase() : "";
          if (c) set.add(c);
        }
        categories = Array.from(set).sort((a, b) => a.localeCompare(b));
      } else {
        categories = [];
      }
    }

    const createFilteredQuery = (withCount = false) => {
      let next = supabase
        .from("shorts")
        .select(SELECT_COLS, withCount ? { count: "exact" } : undefined)
        .eq("is_active", true);
      if (category && category !== "all") {
        next = next.eq("category", category);
      }
      if (age !== "all") {
        // Show age-specific + 'all' shorts when filtering by 1-3 or 3-6
        next = next.in("age_group", [age, "all"]);
      }
      return next;
    };

    if (sort !== "mix") {
      let query = createFilteredQuery(true);

      if (sort === "new") {
        query = query.order("published_at", { ascending: false }).order("created_at", { ascending: false });
      } else if (sort === "old") {
        query = query.order("published_at", { ascending: true }).order("created_at", { ascending: true });
      } else if (sort === "popular") {
        query = query.order("view_count", { ascending: false }).order("published_at", { ascending: false });
      }

      const { data, error, count } = await query.range(offset, offset + limit - 1);
      if (error) {
        return NextResponse.json(
          { items: [], total: 0, hasMore: false, categories: categories ?? [], error: error.message },
          { status: 200 },
        );
      }

      const items = (data ?? []) as ShortRecord[];
      const total = count ?? offset + items.length;
      return NextResponse.json({
        items,
        total,
        hasMore: offset + items.length < total,
        ...(categories !== undefined ? { categories } : {}),
      });
    }

    // Smart Mix (server-side 3-pool query: 40% <=7d, 30% 8-30d, 30% >30d)
    // Fetch bounded candidate slices per pool on the server (never sending the full table to the client)
    const now = Date.now();
    const iso7d = new Date(now - 7 * 86_400_000).toISOString();
    const iso30d = new Date(now - 30 * 86_400_000).toISOString();
    const poolWindow = Math.min(600, Math.max(120, offset + limit * 3));

    const [recentRes, midRes, olderRes] = await Promise.all([
      createFilteredQuery()
        .gte("published_at", iso7d)
        .order("published_at", { ascending: false })
        .limit(poolWindow),
      createFilteredQuery()
        .lt("published_at", iso7d)
        .gte("published_at", iso30d)
        .order("published_at", { ascending: false })
        .limit(poolWindow),
      createFilteredQuery()
        .lt("published_at", iso30d)
        .order("published_at", { ascending: false })
        .limit(poolWindow),
    ]);

    if (recentRes.error && midRes.error && olderRes.error) {
      return NextResponse.json(
        {
          items: [],
          total: 0,
          hasMore: false,
          categories: categories ?? [],
          error: recentRes.error.message,
        },
        { status: 200 },
      );
    }

    const mixed = buildSmartMixOrder(
      (recentRes.data ?? []) as ShortRecord[],
      (midRes.data ?? []) as ShortRecord[],
      (olderRes.data ?? []) as ShortRecord[],
      watchedIds,
      seed,
    );

    const slice = mixed.slice(offset, offset + limit);
    return NextResponse.json({
      items: slice,
      total: mixed.length,
      hasMore: offset + slice.length < mixed.length,
      ...(categories !== undefined ? { categories } : {}),
    });
  } catch (err) {
    return NextResponse.json(
      {
        items: [],
        total: 0,
        hasMore: false,
        categories: [],
        error: err instanceof Error ? err.message : "Failed to load shorts",
      },
      { status: 200 },
    );
  }
}
