-- =============================================================================
-- Migration 031: Growva Junior Islamic Stories & Islamic Stories Videos
-- Strictly additive migration: zero changes to existing tables, policies,
-- triggers, functions, or existing storage buckets.
-- =============================================================================

-- 1. Core story records (language-independent metadata)
CREATE TABLE IF NOT EXISTS public.islamic_stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category text NOT NULL CHECK (category IN ('quranic', 'seerah_sahaba')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Language-specific translations (Urdu / English)
CREATE TABLE IF NOT EXISTS public.islamic_story_translations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id uuid NOT NULL REFERENCES public.islamic_stories(id) ON DELETE CASCADE,
  language text NOT NULL CHECK (language IN ('ur', 'en')),
  title text NOT NULL,
  complete_script text NOT NULL,
  moral text NOT NULL,
  voiceover_object_key text NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (story_id, language)
);

-- 3. Story pages (1 or 2 ordered pages per translation)
CREATE TABLE IF NOT EXISTS public.islamic_story_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  translation_id uuid NOT NULL REFERENCES public.islamic_story_translations(id) ON DELETE CASCADE,
  page_number smallint NOT NULL CHECK (page_number IN (1, 2)),
  image_object_key text NOT NULL,
  exact_page_text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (translation_id, page_number)
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_islamic_stories_cat_status_created
  ON public.islamic_stories (category, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_islamic_story_translations_story_lang_status
  ON public.islamic_story_translations (story_id, language, status);

CREATE INDEX IF NOT EXISTS idx_islamic_story_pages_translation_page
  ON public.islamic_story_pages (translation_id, page_number);

-- Dedicated updated_at trigger function for Islamic Stories tables only
CREATE OR REPLACE FUNCTION public.touch_islamic_stories_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_islamic_stories_updated_at ON public.islamic_stories;
CREATE TRIGGER trg_islamic_stories_updated_at
  BEFORE UPDATE ON public.islamic_stories
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_islamic_stories_updated_at();

DROP TRIGGER IF EXISTS trg_islamic_story_translations_updated_at ON public.islamic_story_translations;
CREATE TRIGGER trg_islamic_story_translations_updated_at
  BEFORE UPDATE ON public.islamic_story_translations
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_islamic_stories_updated_at();

-- Enable Row Level Security
ALTER TABLE public.islamic_stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.islamic_story_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.islamic_story_pages ENABLE ROW LEVEL SECURITY;

-- Public read policies: published content ONLY
DROP POLICY IF EXISTS "islamic_stories_public_select_published" ON public.islamic_stories;
CREATE POLICY "islamic_stories_public_select_published"
  ON public.islamic_stories
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

DROP POLICY IF EXISTS "islamic_story_translations_public_select_published" ON public.islamic_story_translations;
CREATE POLICY "islamic_story_translations_public_select_published"
  ON public.islamic_story_translations
  FOR SELECT
  TO anon, authenticated
  USING (
    status = 'published'
    AND EXISTS (
      SELECT 1
      FROM public.islamic_stories s
      WHERE s.id = story_id
        AND s.status = 'published'
    )
  );

DROP POLICY IF EXISTS "islamic_story_pages_public_select_published" ON public.islamic_story_pages;
CREATE POLICY "islamic_story_pages_public_select_published"
  ON public.islamic_story_pages
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.islamic_story_translations t
      JOIN public.islamic_stories s ON s.id = t.story_id
      WHERE t.id = translation_id
        AND t.status = 'published'
        AND s.status = 'published'
    )
  );

-- Admin full-access policies (restricted to public.is_admin())
DROP POLICY IF EXISTS "islamic_stories_admin_all" ON public.islamic_stories;
CREATE POLICY "islamic_stories_admin_all"
  ON public.islamic_stories
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "islamic_story_translations_admin_all" ON public.islamic_story_translations;
CREATE POLICY "islamic_story_translations_admin_all"
  ON public.islamic_story_translations
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "islamic_story_pages_admin_all" ON public.islamic_story_pages;
CREATE POLICY "islamic_story_pages_admin_all"
  ON public.islamic_story_pages
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Separate dedicated Supabase Storage bucket (public read via object URL only;
-- NO broad storage.objects SELECT policy so bucket listing remains blocked)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'islamic-stories-media',
  'islamic-stories-media',
  TRUE,
  15728640,
  ARRAY['image/webp', 'audio/mpeg']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "islamic_stories_media_admin_insert" ON storage.objects;
CREATE POLICY "islamic_stories_media_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'islamic-stories-media'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "islamic_stories_media_admin_update" ON storage.objects;
CREATE POLICY "islamic_stories_media_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'islamic-stories-media'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'islamic-stories-media'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "islamic_stories_media_admin_delete" ON storage.objects;
CREATE POLICY "islamic_stories_media_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'islamic-stories-media'
    AND public.is_admin()
  );
