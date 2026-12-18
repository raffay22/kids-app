-- =============================================================================
-- Migration 033: Security RLS & Billing Audit Hardening
-- Safe, idempotent migration for live production Supabase.
-- Fixes:
--   1. Drops legacy permissive `"payment_submissions_user_insert"` from migration 023
--      so only `"payment_submissions_insert_own"` (requiring status='pending',
--      approved_by IS NULL, approved_at IS NULL) governs user INSERTs.
--   2. Re-affirms explicit WITH CHECK on `"profiles_update_own"`.
--   3. Ensures `"payment_receipts"` bucket stays private with no public read policy.
--   4. Adds admin SELECT policy on `child_daily_progress` if table exists.
-- =============================================================================

-- 1. Drop legacy permissive INSERT policy on payment_submissions (migration 023)
DROP POLICY IF EXISTS "payment_submissions_user_insert" ON public.payment_submissions;

DROP POLICY IF EXISTS "payment_submissions_insert_own" ON public.payment_submissions;
CREATE POLICY "payment_submissions_insert_own" ON public.payment_submissions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'pending'
    AND approved_by IS NULL
    AND approved_at IS NULL
  );

-- 2. Explicit WITH CHECK on profiles_update_own
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- 3. Re-affirm private payment_receipts storage bucket
UPDATE storage.buckets
SET public = FALSE
WHERE id = 'payment_receipts';

DROP POLICY IF EXISTS "payment_receipts_public_read" ON storage.objects;

-- 4. Admin read policy on child_daily_progress (if migrated)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'child_daily_progress'
  ) THEN
    DROP POLICY IF EXISTS "Admins read child daily progress" ON public.child_daily_progress;
    CREATE POLICY "Admins read child daily progress" ON public.child_daily_progress
      FOR SELECT
      USING (public.is_admin());
  END IF;
END $$;
