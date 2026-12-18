-- =============================================================================
-- Migration 034: Private Worksheets Bucket & Monthly Download Quota Tracking
-- Safe, idempotent migration for live production Supabase.
-- =============================================================================

-- 1. Lock `worksheets` Storage Bucket (no direct public/anon listing or reads)
UPDATE storage.buckets
SET public = FALSE
WHERE id = 'worksheets';

DROP POLICY IF EXISTS "worksheets_storage_public_read" ON storage.objects;

-- 2. Create `worksheet_downloads` table to track monthly PDF credits per user
CREATE TABLE IF NOT EXISTS public.worksheet_downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  worksheet_id TEXT NOT NULL,
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  billing_period TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS worksheet_downloads_user_sheet_period_uidx
  ON public.worksheet_downloads (user_id, worksheet_id, billing_period);

CREATE INDEX IF NOT EXISTS worksheet_downloads_user_period_idx
  ON public.worksheet_downloads (user_id, billing_period);

ALTER TABLE public.worksheet_downloads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "worksheet_downloads_select_own" ON public.worksheet_downloads;
CREATE POLICY "worksheet_downloads_select_own"
  ON public.worksheet_downloads FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());
