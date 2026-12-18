-- =============================================================================
-- Migration 030: Learning Shorts (/shorts, /shorts/[id], /admin/shorts)
-- Child-safe embedded educational YouTube Shorts curated by Growva Junior admins.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.shorts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  youtube_id text UNIQUE NOT NULL CHECK (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text NOT NULL,
  category text NOT NULL,
  age_group text NOT NULL DEFAULT 'all' CHECK (age_group IN ('1-3', '3-6', 'all')),
  thumbnail_url text NULL,
  published_at timestamptz NOT NULL DEFAULT now(),
  view_count integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Performance indexes for 1,000+ rows (category filter, New/Old/Popular sorts, age filter)
CREATE INDEX IF NOT EXISTS idx_shorts_category ON public.shorts (category);
CREATE INDEX IF NOT EXISTS idx_shorts_published_at ON public.shorts (published_at DESC);
CREATE INDEX IF NOT EXISTS idx_shorts_view_count ON public.shorts (view_count DESC);
CREATE INDEX IF NOT EXISTS idx_shorts_active_age ON public.shorts (is_active, age_group);

-- Enable Row Level Security
ALTER TABLE public.shorts ENABLE ROW LEVEL SECURITY;

-- Public (anon + authenticated) can read only active shorts
DROP POLICY IF EXISTS "shorts_public_select_active" ON public.shorts;
CREATE POLICY "shorts_public_select_active"
  ON public.shorts
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Admins can read all shorts (including inactive)
DROP POLICY IF EXISTS "shorts_admin_select_all" ON public.shorts;
CREATE POLICY "shorts_admin_select_all"
  ON public.shorts
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Only admins can insert new shorts
DROP POLICY IF EXISTS "shorts_admin_insert" ON public.shorts;
CREATE POLICY "shorts_admin_insert"
  ON public.shorts
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- Only admins can update shorts
DROP POLICY IF EXISTS "shorts_admin_update" ON public.shorts;
CREATE POLICY "shorts_admin_update"
  ON public.shorts
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Only admins can delete shorts
DROP POLICY IF EXISTS "shorts_admin_delete" ON public.shorts;
CREATE POLICY "shorts_admin_delete"
  ON public.shorts
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Atomic view counter RPC (called once when a video starts playing)
CREATE OR REPLACE FUNCTION public.increment_short_view(short_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.shorts
  SET view_count = view_count + 1
  WHERE id = short_id
    AND is_active = true;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_short_view(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_short_view(uuid) TO anon, authenticated;
