import { createClient } from "@/utils/supabase/server";
import { getIslamicMediaPublicUrl } from "./media";
import type {
  IslamicStoryCategory,
  IslamicStoryDetail,
  IslamicStoryLanguage,
  IslamicStoryPageRecord,
  IslamicStoryPageView,
  IslamicStoryRecord,
  IslamicStorySummary,
  IslamicStoryTranslationRecord,
} from "./types";

function isMissingTableError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  if (err.code === "42P01" || err.code === "PGRST205") return true;
  const msg = (err.message ?? "").toLowerCase();
  return msg.includes("does not exist") || msg.includes("schema cache");
}

export async function listPublishedIslamicStories(options?: {
  category?: IslamicStoryCategory | "all";
  language?: IslamicStoryLanguage;
}): Promise<{ items: IslamicStorySummary[]; setupPending?: boolean; error?: string }> {
  const category = options?.category ?? "all";
  const language: IslamicStoryLanguage = options?.language ?? "en";

  try {
    const supabase = await createClient();

    let storyQuery = supabase
      .from("islamic_stories")
      .select("id, slug, category, status, created_at, updated_at")
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (category !== "all") {
      storyQuery = storyQuery.eq("category", category);
    }

    const { data: stories, error: storiesError } = await storyQuery;
    if (storiesError) {
      if (isMissingTableError(storiesError)) {
        return { items: [], setupPending: true };
      }
      return { items: [], error: storiesError.message };
    }

    const storyRows = (stories ?? []) as IslamicStoryRecord[];
    if (storyRows.length === 0) {
      return { items: [] };
    }

    const storyIds = storyRows.map((s) => s.id);
    const { data: translations, error: trError } = await supabase
      .from("islamic_story_translations")
      .select(
        "id, story_id, language, title, complete_script, moral, voiceover_object_key, status, created_at, updated_at",
      )
      .in("story_id", storyIds)
      .eq("status", "published");

    if (trError) {
      if (isMissingTableError(trError)) {
        return { items: [], setupPending: true };
      }
      return { items: [], error: trError.message };
    }

    const translationRows = (translations ?? []) as IslamicStoryTranslationRecord[];
    const matchingTranslations = translationRows.filter((t) => t.language === language);
    if (matchingTranslations.length === 0) {
      return { items: [] };
    }

    const translationIds = matchingTranslations.map((t) => t.id);
    const { data: pages, error: pageError } = await supabase
      .from("islamic_story_pages")
      .select("id, translation_id, page_number, image_object_key, exact_page_text, created_at")
      .in("translation_id", translationIds)
      .order("page_number", { ascending: true });

    if (pageError && !isMissingTableError(pageError)) {
      return { items: [], error: pageError.message };
    }

    const pageRows = (pages ?? []) as IslamicStoryPageRecord[];
    const pagesByTranslation = new Map<string, IslamicStoryPageRecord[]>();
    for (const page of pageRows) {
      const list = pagesByTranslation.get(page.translation_id) ?? [];
      list.push(page);
      pagesByTranslation.set(page.translation_id, list);
    }

    const langsByStory = new Map<string, IslamicStoryLanguage[]>();
    for (const tr of translationRows) {
      const langs = langsByStory.get(tr.story_id) ?? [];
      if (!langs.includes(tr.language)) langs.push(tr.language);
      langsByStory.set(tr.story_id, langs);
    }

    const storyById = new Map(storyRows.map((s) => [s.id, s]));
    const items: IslamicStorySummary[] = [];

    for (const story of storyRows) {
      const tr = matchingTranslations.find((t) => t.story_id === story.id);
      if (!tr) continue;
      const orderedPages = (pagesByTranslation.get(tr.id) ?? []).sort(
        (a, b) => a.page_number - b.page_number,
      );
      const firstPage = orderedPages[0];
      const baseStory = storyById.get(story.id);
      if (!baseStory) continue;

      items.push({
        id: baseStory.id,
        slug: baseStory.slug,
        category: baseStory.category,
        language: tr.language,
        translation_id: tr.id,
        title: tr.title,
        moral: tr.moral,
        cover_image_url: firstPage
          ? getIslamicMediaPublicUrl(supabase, firstPage.image_object_key)
          : null,
        page_count: orderedPages.length,
        has_voiceover: Boolean(getIslamicMediaPublicUrl(supabase, tr.voiceover_object_key)),
        published_languages: langsByStory.get(baseStory.id) ?? [tr.language],
        created_at: baseStory.created_at,
        updated_at: tr.updated_at,
      });
    }

    return { items };
  } catch (err) {
    return {
      items: [],
      error: err instanceof Error ? err.message : "Failed to load Islamic stories",
    };
  }
}

export async function getPublishedIslamicStoryBySlug(
  slug: string,
  preferredLanguage: IslamicStoryLanguage = "en",
): Promise<{ story: IslamicStoryDetail | null; setupPending?: boolean; error?: string }> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return { story: null };

  try {
    const supabase = await createClient();

    const { data: storyRow, error: storyError } = await supabase
      .from("islamic_stories")
      .select("id, slug, category, status, created_at, updated_at")
      .eq("slug", cleanSlug)
      .eq("status", "published")
      .maybeSingle();

    if (storyError) {
      if (isMissingTableError(storyError)) {
        return { story: null, setupPending: true };
      }
      return { story: null, error: storyError.message };
    }

    if (!storyRow) {
      return { story: null };
    }

    const baseStory = storyRow as IslamicStoryRecord;
    const { data: translations, error: trError } = await supabase
      .from("islamic_story_translations")
      .select(
        "id, story_id, language, title, complete_script, moral, voiceover_object_key, status, created_at, updated_at",
      )
      .eq("story_id", baseStory.id)
      .eq("status", "published");

    if (trError) {
      if (isMissingTableError(trError)) {
        return { story: null, setupPending: true };
      }
      return { story: null, error: trError.message };
    }

    const translationRows = (translations ?? []) as IslamicStoryTranslationRecord[];
    if (translationRows.length === 0) {
      return { story: null };
    }

    const selected =
      translationRows.find((t) => t.language === preferredLanguage) ??
      translationRows[0];

    const { data: pages, error: pageError } = await supabase
      .from("islamic_story_pages")
      .select("id, translation_id, page_number, image_object_key, exact_page_text, created_at")
      .eq("translation_id", selected.id)
      .order("page_number", { ascending: true });

    if (pageError && !isMissingTableError(pageError)) {
      return { story: null, error: pageError.message };
    }

    const pageRows = ((pages ?? []) as IslamicStoryPageRecord[]).sort(
      (a, b) => a.page_number - b.page_number,
    );

    const mappedPages: IslamicStoryPageView[] = pageRows.map((p) => ({
      id: p.id,
      page_number: p.page_number,
      image_object_key: p.image_object_key,
      image_url: getIslamicMediaPublicUrl(supabase, p.image_object_key),
      exact_page_text: p.exact_page_text,
    }));

    const voiceoverUrl = getIslamicMediaPublicUrl(
      supabase,
      selected.voiceover_object_key,
    );

    const publishedLanguages = translationRows.map((t) => t.language);

    return {
      story: {
        id: baseStory.id,
        slug: baseStory.slug,
        category: baseStory.category,
        language: selected.language,
        translation_id: selected.id,
        title: selected.title,
        complete_script: selected.complete_script,
        moral: selected.moral,
        cover_image_url: mappedPages[0]?.image_url ?? null,
        page_count: mappedPages.length,
        has_voiceover: Boolean(voiceoverUrl),
        voiceover_object_key: selected.voiceover_object_key,
        voiceover_url: voiceoverUrl,
        published_languages: publishedLanguages,
        pages: mappedPages,
        created_at: baseStory.created_at,
        updated_at: selected.updated_at,
      },
    };
  } catch (err) {
    return {
      story: null,
      error: err instanceof Error ? err.message : "Failed to load Islamic story",
    };
  }
}
