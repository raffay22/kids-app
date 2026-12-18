-- =============================================================================
-- Additive Migration 028: Page Views & Duration Tracking (Time Spent Per Page)
-- Safe to run on live production DB (idempotent IF NOT EXISTS).
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  route TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_page_views_route_created
  ON public.page_views (route, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_page_views_created
  ON public.page_views (created_at DESC);

ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS page_views_insert_public ON public.page_views;
CREATE POLICY page_views_insert_public ON public.page_views
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    duration_seconds >= 0
    AND duration_seconds <= 86400
    AND char_length(route) > 0
    AND char_length(route) <= 200
  );

DROP POLICY IF EXISTS page_views_select_admin ON public.page_views;
CREATE POLICY page_views_select_admin ON public.page_views
  FOR SELECT
  TO authenticated
  USING (public.is_admin());
