import { NextResponse } from "next/server";
import { requireAdmin } from "@/utils/supabase/admin";
import {
  buildIslamicStoryObjectKey,
  getIslamicMediaPublicUrl,
  isValidIslamicStoryObjectKey,
  validateIslamicMediaFile,
  type IslamicMediaAssetType,
} from "@/lib/islamic-stories/media";
import {
  ISLAMIC_STORIES_BUCKET,
  type IslamicStoryCategory,
  type IslamicStoryLanguage,
} from "@/lib/islamic-stories/types";

export const dynamic = "force-dynamic";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isValidAssetType(v: string): v is IslamicMediaAssetType {
  return /^page-(?:[1-9]|1[0-9]|20)$/.test(v) || v === "voiceover";
}

function isValidCategory(v: string): v is IslamicStoryCategory {
  return v === "quranic" || v === "seerah_sahaba";
}

function isValidLanguage(v: string): v is IslamicStoryLanguage {
  return v === "ur" || v === "en";
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const form = await request.formData();
  const file = form.get("file");
  const categoryRaw = String(form.get("category") ?? "").trim();
  const slugRaw = String(form.get("slug") ?? "").trim().toLowerCase();
  const langRaw = String(form.get("language") ?? "").trim().toLowerCase();
  const assetRaw = String(form.get("asset") ?? "").trim().toLowerCase();

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required." }, { status: 400 });
  }
  if (!isValidCategory(categoryRaw)) {
    return NextResponse.json(
      { error: "category must be 'quranic' or 'seerah_sahaba'." },
      { status: 400 },
    );
  }
  if (!SLUG_RE.test(slugRaw)) {
    return NextResponse.json(
      { error: "slug must be lowercase alphanumeric with hyphens only." },
      { status: 400 },
    );
  }
  if (!isValidLanguage(langRaw)) {
    return NextResponse.json(
      { error: "language must be 'ur' or 'en'." },
      { status: 400 },
    );
  }
  if (!isValidAssetType(assetRaw)) {
    return NextResponse.json(
      { error: "asset must be 'page-1', 'page-2', or 'voiceover'." },
      { status: 400 },
    );
  }

  const fileCheck = validateIslamicMediaFile(file, assetRaw);
  if (!fileCheck.ok) {
    return NextResponse.json({ error: fileCheck.error }, { status: 400 });
  }

  const objectKey = buildIslamicStoryObjectKey({
    category: categoryRaw,
    slug: slugRaw,
    language: langRaw,
    asset: assetRaw,
  });

  if (!isValidIslamicStoryObjectKey(objectKey)) {
    return NextResponse.json(
      { error: "Generated object key failed validation." },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await auth.supabase.storage
    .from(ISLAMIC_STORIES_BUCKET)
    .upload(objectKey, buffer, {
      contentType: fileCheck.contentType,
      upsert: true,
      cacheControl: "31536000",
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const publicUrl = getIslamicMediaPublicUrl(auth.supabase, objectKey);

  return NextResponse.json({
    bucket: ISLAMIC_STORIES_BUCKET,
    object_key: objectKey,
    public_url: publicUrl,
    content_type: fileCheck.contentType,
  });
}
