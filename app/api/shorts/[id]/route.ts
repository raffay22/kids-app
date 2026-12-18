import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import type { ShortRecord } from "@/utils/shorts";

export const dynamic = "force-dynamic";

const SELECT_COLS =
  "id, youtube_id, title, category, age_group, thumbnail_url, published_at, view_count, is_active, created_at";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("shorts")
      .select(SELECT_COLS)
      .eq("id", id)
      .eq("is_active", true)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ short: null }, { status: 404 });
    }

    // Also return a compact fallback ordered ID list so Prev/Next work even on direct links
    const { data: siblings } = await supabase
      .from("shorts")
      .select("id")
      .eq("is_active", true)
      .order("published_at", { ascending: false })
      .limit(100);

    const fallbackIds = (siblings ?? []).map((s) => s.id as string);

    return NextResponse.json({
      short: data as ShortRecord,
      fallbackIds,
    });
  } catch {
    return NextResponse.json({ short: null }, { status: 500 });
  }
}
