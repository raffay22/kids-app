-- =============================================================================
-- GROWVA JUNIOR — ADDITIVE PAYMENT ENHANCEMENTS (WebP/PDF receipts, expiry, reject reason)
-- Safe additive migration — preserves all existing live data & tables.
-- =============================================================================

-- 1. Allow WebP and PDF receipts (alongside PNG/JPG/JPEG) up to 5 MB
UPDATE storage.buckets
SET
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY[
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'application/pdf'
  ]
WHERE id = 'payment_receipts';

-- 2. Optional rejection_reason on payment_submissions
ALTER TABLE IF EXISTS public.payment_submissions
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- 3. Optional subscription_expires_at on profiles
ALTER TABLE IF EXISTS public.profiles
  ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMPTZ;
