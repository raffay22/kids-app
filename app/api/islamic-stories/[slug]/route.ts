import { NextResponse } from "next/server";
import { getPublishedIslamicStoryBySlug } from "@/lib/islamic-stories/service";
import { normalizeIslamicLanguage } from "@/lib/islamic-stories/types";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const { searchParams } = new URL(request.url);
  const lang = normalizeIslamicLanguage(searchParams.get("lang"));

  const result = await getPublishedIslamicStoryBySlug(slug, lang);

  if (result.error) {
    return NextResponse.json(
      { story: null, error: result.error },
      { status: 500 },
    );
  }

  if (!result.story) {
    return NextResponse.json(
      {
        story: null,
        ...(result.setupPending ? { setupPending: true } : {}),
      },
      { status: 404 },
    );
  }

  return NextResponse.json(
    { story: result.story },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    },
  );
}
