import { NextResponse } from "next/server";
import { requireAdmin } from "@/utils/supabase/admin";
import { isValidIslamicStoryObjectKey } from "@/lib/islamic-stories/media";
import type {
  IslamicStoryCategory,
  IslamicStoryLanguage,
  IslamicStoryStatus,
} from "@/lib/islamic-stories/types";

export const dynamic = "force-dynamic";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isValidCategory(v: unknown): v is IslamicStoryCategory {
  return v === "quranic" || v === "seerah_sahaba";
}

function isValidLanguage(v: unknown): v is IslamicStoryLanguage {
  return v === "ur" || v === "en";
}

function isValidStatus(v: unknown): v is IslamicStoryStatus {
  return v === "draft" || v === "published";
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { data: stories, error } = await auth.supabase
    .from("islamic_stories")
    .select(
      `
      id,
      slug,
      category,
      status,
      created_at,
      updated_at,
      islamic_story_translations (
        id,
        language,
        title,
        complete_script,
        moral,
        voiceover_object_key,
        status,
        created_at,
        updated_at,
        islamic_story_pages (
          id,
          page_number,
          image_object_key,
          exact_page_text,
          created_at
        )
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ stories: stories ?? [] });
}

type PageInput = {
  page_number: number;
  image_object_key: string;
  exact_page_text: string;
};

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const body = (await request.json().catch(() => ({}))) as {
    slug?: string;
    category?: unknown;
    story_status?: unknown;
    language?: unknown;
    translation_status?: unknown;
    title?: string;
    complete_script?: string;
    moral?: string;
    voiceover_object_key?: string | null;
    pages?: PageInput[];
  };

  const slug = String(body.slug ?? "").trim().toLowerCase();
  if (!SLUG_RE.test(slug)) {
    return NextResponse.json(
      { error: "slug must be lowercase alphanumeric with hyphens only." },
      { status: 400 },
    );
  }
  if (!isValidCategory(body.category)) {
    return NextResponse.json(
      { error: "category must be 'quranic' or 'seerah_sahaba'." },
      { status: 400 },
    );
  }
  if (!isValidLanguage(body.language)) {
    return NextResponse.json(
      { error: "language must be 'ur' or 'en'." },
      { status: 400 },
    );
  }

  const storyStatus: IslamicStoryStatus = isValidStatus(body.story_status)
    ? body.story_status
    : "draft";
  const translationStatus: IslamicStoryStatus = isValidStatus(
    body.translation_status,
  )
    ? body.translation_status
    : "draft";

  const title = String(body.title ?? "").trim();
  const completeScript = String(body.complete_script ?? "").trim();
  const moral = String(body.moral ?? "").trim();
  if (!title || !completeScript || !moral) {
    return NextResponse.json(
      { error: "title, complete_script, and moral are required." },
      { status: 400 },
    );
  }

  let voiceoverKey: string | null = null;
  if (body.voiceover_object_key) {
    if (!isValidIslamicStoryObjectKey(body.voiceover_object_key)) {
      return NextResponse.json(
        { error: "Invalid voiceover_object_key format." },
        { status: 400 },
      );
    }
    voiceoverKey = body.voiceover_object_key.trim();
  }

  const pages = Array.isArray(body.pages) ? body.pages : [];
  if (pages.length < 1 || pages.length > 20) {
    return NextResponse.json(
      { error: "A story must have between 1 and 20 pages." },
      { status: 400 },
    );
  }
  for (const p of pages) {
    if (!Number.isInteger(p.page_number) || p.page_number < 1 || p.page_number > 20) {
      return NextResponse.json(
        { error: "page_number must be an integer between 1 and 20." },
        { status: 400 },
      );
    }
    if (!isValidIslamicStoryObjectKey(p.image_object_key)) {
      return NextResponse.json(
        { error: `Invalid image_object_key on page ${p.page_number}.` },
        { status: 400 },
      );
    }
    if (!String(p.exact_page_text ?? "").trim()) {
      return NextResponse.json(
        { error: `exact_page_text required on page ${p.page_number}.` },
        { status: 400 },
      );
    }
  }

  const { data: storyRow, error: storyErr } = await auth.supabase
    .from("islamic_stories")
    .upsert(
      {
        slug,
        category: body.category,
        status: storyStatus,
      },
      { onConflict: "slug" },
    )
    .select("id, slug, category, status")
    .single();

  if (storyErr || !storyRow) {
    return NextResponse.json(
      { error: storyErr?.message || "Failed to save story." },
      { status: 500 },
    );
  }

  const { data: trRow, error: trErr } = await auth.supabase
    .from("islamic_story_translations")
    .upsert(
      {
        story_id: storyRow.id,
        language: body.language,
        title,
        complete_script: completeScript,
        moral,
        voiceover_object_key: voiceoverKey,
        status: translationStatus,
      },
      { onConflict: "story_id,language" },
    )
    .select("id")
    .single();

  if (trErr || !trRow) {
    return NextResponse.json(
      { error: trErr?.message || "Failed to save story translation." },
      { status: 500 },
    );
  }

  // Upsert provided pages and prune page 2 if this translation is 1-page
  const pagePayload = pages.map((p) => ({
    translation_id: trRow.id,
    page_number: p.page_number,
    image_object_key: p.image_object_key.trim(),
    exact_page_text: String(p.exact_page_text).trim(),
  }));

  const { error: pagesErr } = await auth.supabase
    .from("islamic_story_pages")
    .upsert(pagePayload, { onConflict: "translation_id,page_number" });

  if (pagesErr) {
    return NextResponse.json({ error: pagesErr.message }, { status: 500 });
  }

  const maxPageNumber = Math.max(...pages.map((p) => p.page_number));
  await auth.supabase
    .from("islamic_story_pages")
    .delete()
    .eq("translation_id", trRow.id)
    .gt("page_number", maxPageNumber);

  return NextResponse.json(
    {
      story_id: storyRow.id,
      translation_id: trRow.id,
      slug: storyRow.slug,
      language: body.language,
    },
    { status: 201 },
  );
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const body = (await request.json().catch(() => ({}))) as {
    story_id?: string;
    story_status?: unknown;
    translation_id?: string;
    translation_status?: unknown;
  };

  if (body.story_id && isValidStatus(body.story_status)) {
    const { error } = await auth.supabase
      .from("islamic_stories")
      .update({ status: body.story_status })
      .eq("id", body.story_id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  if (body.translation_id && isValidStatus(body.translation_status)) {
    const { error } = await auth.supabase
      .from("islamic_story_translations")
      .update({ status: body.translation_status })
      .eq("id", body.translation_id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const storyId = searchParams.get("id")?.trim();
  if (!storyId) {
    return NextResponse.json({ error: "id is required." }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("islamic_stories")
    .delete()
    .eq("id", storyId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true, id: storyId });
}
