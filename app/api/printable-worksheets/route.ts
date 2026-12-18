import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  mapDbWorksheet,
  STATIC_PRINTABLE_WORKSHEETS,
  toPublicWorksheetPreview,
} from "@/utils/printableWorksheets";

export const dynamic = "force-dynamic";

export async function GET() {
  const fallbackPreviews = STATIC_PRINTABLE_WORKSHEETS.map(toPublicWorksheetPreview);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return NextResponse.json({
      source: "static",
      worksheets: fallbackPreviews,
    });
  }

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase
      .from("printable_worksheets")
      .select(
        "id, title, age_group, category, description, file_name, storage_path, total_pages, file_size, price_pkr",
      )
      .eq("is_active", true)
      .order("age_group", { ascending: true });

    if (error || !data?.length) {
      return NextResponse.json({
        source: "static",
        worksheets: fallbackPreviews,
      });
    }

    return NextResponse.json({
      source: "db",
      worksheets: data.map(mapDbWorksheet),
    });
  } catch (err) {
    return NextResponse.json({
      source: "static",
      worksheets: fallbackPreviews,
      error: err instanceof Error ? err.message : "unknown",
    });
  }
}
