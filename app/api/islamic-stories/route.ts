import { NextResponse } from "next/server";
import { listPublishedIslamicStories } from "@/lib/islamic-stories/service";
import {
  normalizeIslamicCategory,
  normalizeIslamicLanguage,
} from "@/lib/islamic-stories/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = normalizeIslamicCategory(searchParams.get("category"));
  const language = normalizeIslamicLanguage(searchParams.get("lang"));

  const result = await listPublishedIslamicStories({ category, language });

  if (result.error) {
    return NextResponse.json(
      { items: [], error: result.error },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      items: result.items,
      ...(result.setupPending ? { setupPending: true } : {}),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    },
  );
}
