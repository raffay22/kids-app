import type { SupabaseClient } from "@supabase/supabase-js";
import {
  CATEGORY_FOLDER_MAP,
  ISLAMIC_STORIES_BUCKET,
  type IslamicStoryCategory,
  type IslamicStoryLanguage,
} from "./types";

export type IslamicMediaAssetType = `page-${number}` | "voiceover";

const OBJECT_KEY_REGEX =
  /^(quranic-stories|seerah-sahaba)\/[a-z0-9]+(?:-[a-z0-9]+)*\/(ur|en)\/(page-(?:[1-9]|1[0-9]|20)\.webp|voiceover\.mp3)$/;

const MAX_WEBP_BYTES = 2 * 1024 * 1024; // 2 MB per page WebP
const MAX_MP3_BYTES = 12 * 1024 * 1024; // 12 MB per narration MP3

export function buildIslamicStoryObjectKey(params: {
  category: IslamicStoryCategory;
  slug: string;
  language: IslamicStoryLanguage;
  asset: IslamicMediaAssetType;
}): string {
  const folder = CATEGORY_FOLDER_MAP[params.category];
  const cleanSlug = params.slug.trim().toLowerCase();
  const fileName =
    params.asset === "voiceover" ? "voiceover.mp3" : `${params.asset}.webp`;
  return `${folder}/${cleanSlug}/${params.language}/${fileName}`;
}

export function isValidIslamicStoryObjectKey(
  key: string | null | undefined,
): key is string {
  if (typeof key !== "string") return false;
  const trimmed = key.trim();
  if (!trimmed || trimmed.includes("..")) return false;
  return OBJECT_KEY_REGEX.test(trimmed);
}

export function validateIslamicMediaFile(
  file: Pick<File, "name" | "type" | "size">,
  asset: IslamicMediaAssetType,
): { ok: true; contentType: "image/webp" | "audio/mpeg" } | { ok: false; error: string } {
  const lowerName = (file.name || "").toLowerCase();
  const mime = (file.type || "").toLowerCase();

  if (file.size <= 0) {
    return { ok: false, error: "File is empty." };
  }

  if (asset === "voiceover") {
    const extOk = lowerName.endsWith(".mp3");
    const mimeOk = mime === "" || mime === "audio/mpeg" || mime === "audio/mp3";
    if (!extOk || !mimeOk) {
      return { ok: false, error: "Voiceover must be an MP3 file (.mp3, audio/mpeg)." };
    }
    if (file.size > MAX_MP3_BYTES) {
      return { ok: false, error: "Voiceover MP3 exceeds the 12 MB limit." };
    }
    return { ok: true, contentType: "audio/mpeg" };
  }

  const extOk = lowerName.endsWith(".webp");
  const mimeOk = mime === "" || mime === "image/webp";
  if (!extOk || !mimeOk) {
    return { ok: false, error: "Story page image must be a WebP file (.webp, image/webp)." };
  }
  if (file.size > MAX_WEBP_BYTES) {
    return { ok: false, error: "Story page WebP exceeds the 2 MB limit." };
  }
  return { ok: true, contentType: "image/webp" };
}

/**
 * Generates the official Supabase Storage public URL from a validated object key.
 * Keeps URL construction strictly centralized via the Supabase client.
 */
export function getIslamicMediaPublicUrl(
  supabase: Pick<SupabaseClient, "storage">,
  objectKey: string | null | undefined,
): string | null {
  if (!isValidIslamicStoryObjectKey(objectKey)) {
    return null;
  }
  const { data } = supabase.storage
    .from(ISLAMIC_STORIES_BUCKET)
    .getPublicUrl(objectKey);
  return data?.publicUrl ?? null;
}
