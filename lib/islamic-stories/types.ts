export const ISLAMIC_STORIES_BUCKET = "islamic-stories-media";

export type IslamicStoryCategory = "quranic" | "seerah_sahaba";
export type IslamicStoryLanguage = "ur" | "en";
export type IslamicStoryStatus = "draft" | "published";
export type IslamicStoryPageNumber = number;

export type IslamicStoryRecord = {
  id: string;
  slug: string;
  category: IslamicStoryCategory;
  status: IslamicStoryStatus;
  created_at: string;
  updated_at: string;
};

export type IslamicStoryTranslationRecord = {
  id: string;
  story_id: string;
  language: IslamicStoryLanguage;
  title: string;
  complete_script: string;
  moral: string;
  voiceover_object_key: string | null;
  status: IslamicStoryStatus;
  created_at: string;
  updated_at: string;
};

export type IslamicStoryPageRecord = {
  id: string;
  translation_id: string;
  page_number: IslamicStoryPageNumber;
  image_object_key: string;
  exact_page_text: string;
  created_at: string;
};

export type IslamicStoryPageView = {
  id: string;
  page_number: IslamicStoryPageNumber;
  image_object_key: string;
  image_url: string | null;
  exact_page_text: string;
};

export type IslamicStorySummary = {
  id: string;
  slug: string;
  category: IslamicStoryCategory;
  language: IslamicStoryLanguage;
  translation_id: string;
  title: string;
  moral: string;
  cover_image_url: string | null;
  page_count: number;
  has_voiceover: boolean;
  published_languages: IslamicStoryLanguage[];
  created_at: string;
  updated_at: string;
};

export type IslamicStoryDetail = IslamicStorySummary & {
  complete_script: string;
  voiceover_object_key: string | null;
  voiceover_url: string | null;
  pages: IslamicStoryPageView[];
};

export const CATEGORY_FOLDER_MAP: Record<IslamicStoryCategory, string> = {
  quranic: "quranic-stories",
  seerah_sahaba: "seerah-sahaba",
};

export const CATEGORY_LABELS: Record<
  IslamicStoryCategory,
  { en: string; ur: string; subtitleEn: string; subtitleUr: string }
> = {
  quranic: {
    en: "Quranic Stories",
    ur: "قرآنی کہانیاں",
    subtitleEn: "Timeless stories inspired by the Holy Quran",
    subtitleUr: "قرآنِ مجید سے ماخوذ ایمان افروز کہانیاں",
  },
  seerah_sahaba: {
    en: "Seerah & Sahaba",
    ur: "سیرت و صحابہؓ",
    subtitleEn: "Stories from Seerah & noble Companions",
    subtitleUr: "سیرتِ طیبہ ﷺ اور صحابہ کرامؓ کے سنہرے واقعات",
  },
};

export function normalizeIslamicCategory(
  raw: string | null | undefined,
): IslamicStoryCategory | "all" {
  const clean = (raw ?? "").trim().toLowerCase();
  if (clean === "quranic" || clean === "quranic-stories") return "quranic";
  if (clean === "seerah_sahaba" || clean === "seerah-sahaba") return "seerah_sahaba";
  return "all";
}

export function normalizeIslamicLanguage(
  raw: string | null | undefined,
): IslamicStoryLanguage {
  return (raw ?? "").trim().toLowerCase() === "en" ? "en" : "ur";
}
