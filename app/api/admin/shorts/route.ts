import { NextResponse } from "next/server";
import { requireAdmin } from "@/utils/supabase/admin";
import {
  extractYouTubeId,
  getShortThumbnailUrl,
  isValidYouTubeId,
  type ShortAgeGroup,
} from "@/utils/shorts";

export const dynamic = "force-dynamic";

function normalizeAge(raw: unknown): ShortAgeGroup {
  if (raw === "1-3" || raw === "3-6" || raw === "all") return raw;
  return "all";
}

function normalizeCategory(raw: unknown): string {
  const s = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  return s || "objects";
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.supabase
    .from("shorts")
    .select(
      "id, youtube_id, title, category, age_group, thumbnail_url, published_at, view_count, is_active, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    return NextResponse.json({ error: error.message, shorts: [] }, { status: 500 });
  }

  return NextResponse.json({ shorts: data ?? [] });
}

type IncomingShort = {
  youtube_url?: string;
  youtube_id?: string;
  title?: string;
  category?: string;
  age_group?: string;
  published_at?: string;
};

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const body = (await request.json().catch(() => null)) as
    | (IncomingShort & { items?: IncomingShort[] })
    | null;

  if (!body) {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const rawList: IncomingShort[] = Array.isArray(body.items) ? body.items : [body];
  if (rawList.length === 0) {
    return NextResponse.json({ error: "No videos provided" }, { status: 400 });
  }

  const rejected: { input: string; reason: string }[] = [];
  const seenInBatch = new Set<string>();
  const validRows: Array<{
    youtube_id: string;
    title: string;
    category: string;
    age_group: ShortAgeGroup;
    thumbnail_url: string;
    published_at: string;
    is_active: boolean;
  }> = [];

  for (let i = 0; i < rawList.length; i++) {
    const entry = rawList[i];
    const source = String(entry.youtube_url ?? entry.youtube_id ?? "").trim();
    const ytId = extractYouTubeId(source);

    if (!ytId || !isValidYouTubeId(ytId)) {
      rejected.push({
        input: source || `Row ${i + 1}`,
        reason: "Invalid YouTube URL or 11-character video ID",
      });
      continue;
    }

    if (seenInBatch.has(ytId)) {
      rejected.push({
        input: source,
        reason: `Duplicate video ID (${ytId}) in pasted list`,
      });
      continue;
    }
    seenInBatch.add(ytId);

    const category = normalizeCategory(entry.category);
    const ageGroup = normalizeAge(entry.age_group);
    const title =
      typeof entry.title === "string" && entry.title.trim().length > 0
        ? entry.title.trim().slice(0, 140)
        : `${category.charAt(0).toUpperCase() + category.slice(1)} Learning Short`;

    validRows.push({
      youtube_id: ytId,
      title,
      category,
      age_group: ageGroup,
      thumbnail_url: getShortThumbnailUrl({ youtube_id: ytId, thumbnail_url: null }),
      published_at:
        typeof entry.published_at === "string" && entry.published_at.trim()
          ? entry.published_at
          : new Date().toISOString(),
      is_active: true,
    });
  }

  if (validRows.length === 0) {
    return NextResponse.json(
      {
        error: rejected[0]?.reason ?? "No valid YouTube videos found",
        inserted: [],
        rejected,
      },
      { status: 400 },
    );
  }

  // Reject duplicates already in the database before insert
  const ids = validRows.map((r) => r.youtube_id);
  const { data: existing } = await auth.supabase
    .from("shorts")
    .select("youtube_id")
    .in("youtube_id", ids);

  const existingSet = new Set((existing ?? []).map((r) => r.youtube_id as string));
  const toInsert = [];
  for (const row of validRows) {
    if (existingSet.has(row.youtube_id)) {
      rejected.push({
        input: row.youtube_id,
        reason: `Already exists in Learning Shorts (${row.youtube_id})`,
      });
    } else {
      toInsert.push(row);
    }
  }

  if (toInsert.length === 0) {
    return NextResponse.json(
      {
        error: "All submitted videos are duplicates already in the database",
        inserted: [],
        rejected,
      },
      { status: 409 },
    );
  }

  const { data: inserted, error: insertError } = await auth.supabase
    .from("shorts")
    .insert(toInsert)
    .select(
      "id, youtube_id, title, category, age_group, thumbnail_url, published_at, view_count, is_active, created_at",
    );

  if (insertError) {
    return NextResponse.json(
      { error: insertError.message, inserted: [], rejected },
      { status: 500 },
    );
  }

  return NextResponse.json({
    inserted: inserted ?? [],
    rejected,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const body = (await request.json().catch(() => null)) as {
    id?: string;
    is_active?: boolean;
    title?: string;
    category?: string;
    age_group?: string;
  } | null;

  if (!body?.id) {
    return NextResponse.json({ error: "Missing short id" }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (typeof body.is_active === "boolean") patch.is_active = body.is_active;
  if (typeof body.title === "string" && body.title.trim()) patch.title = body.title.trim().slice(0, 140);
  if (typeof body.category === "string" && body.category.trim()) patch.category = normalizeCategory(body.category);
  if (body.age_group !== undefined) patch.age_group = normalizeAge(body.age_group);

  const { data, error } = await auth.supabase
    .from("shorts")
    .update(patch)
    .eq("id", body.id)
    .select(
      "id, youtube_id, title, category, age_group, thumbnail_url, published_at, view_count, is_active, created_at",
    )
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ short: data });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const { error } = await auth.supabase.from("shorts").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
