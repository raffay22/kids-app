-- =============================================================================
-- Migration 029: Priority 1 Security & RLS Hardening
-- Safe, idempotent migration for live production Supabase.
-- Fixes:
--   1. Prevents self-escalation on public.profiles (is_admin, is_pro,
--      subscription_status, subscription_expires_at, family_pack, school_*).
--   2. Makes storage bucket `payment_receipts` PRIVATE (owner + admin only)
--      and scopes uploads to receipts/<auth.uid()>/...
--   3. Enforces status='pending' on payment_submissions & payment_requests INSERT.
--   4. Locks public SELECT on `partner_schools` (stops school_token dumping)
--      and adds safe SECURITY DEFINER RPC `lookup_school_by_token`.
--   5. Fixes `approve_payment_request` to trust auth.uid() / public.is_admin()
--      instead of caller-supplied approver_id.
--   6. Locks public SELECT on `brand_ads` (stops sponsor email/rent/proof_token
--      leak) and adds safe SECURITY DEFINER RPC `get_active_brand_ads`.
--   7. Revokes `set_page_active_users` from anon/authenticated and scopes
--      `page_views` inserts to user_id IS NULL OR user_id = auth.uid().
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Protect privileged columns on public.profiles against self-escalation
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  jwt_role TEXT := current_setting('request.jwt.claim.role', true);
  caller_is_admin BOOLEAN := FALSE;
BEGIN
  -- Allow migrations, SQL editor, service_role, and trusted SECURITY DEFINER RPCs
  -- (e.g., handle_new_user, activate_school_partner, approve_payment_request)
  IF jwt_role = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
    RETURN NEW;
  END IF;

  -- Check if caller is an existing admin via SECURITY DEFINER helper
  caller_is_admin := public.is_admin();

  IF TG_OP = 'INSERT' THEN
    IF NOT caller_is_admin THEN
      NEW.is_admin := FALSE;
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'is_pro'
      ) THEN
        NEW.is_pro := FALSE;
      END IF;
      NEW.subscription_status := 'free';
      NEW.subscription_expires_at := NULL;
      NEW.family_pack := FALSE;
      NEW.school_id := NULL;
      NEW.school_code := NULL;
      NEW.school_monthly_price_pkr := NULL;
    ELSE
      -- Even existing admins cannot mint new admins from client INSERT
      NEW.is_admin := FALSE;
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Never allow client-side changes to is_admin (must use service_role / SQL)
    NEW.is_admin := OLD.is_admin;

    -- Non-admin users cannot alter subscription, Pro, family_pack, or school fields directly
    IF NOT caller_is_admin THEN
      NEW.is_pro := OLD.is_pro;
      NEW.subscription_status := OLD.subscription_status;
      NEW.subscription_expires_at := OLD.subscription_expires_at;
      NEW.family_pack := OLD.family_pack;
      NEW.school_id := OLD.school_id;
      NEW.school_code := OLD.school_code;
      NEW.school_monthly_price_pkr := OLD.school_monthly_price_pkr;
    END IF;
    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_privileged_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_privileged_columns
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_privileged_columns();

-- ---------------------------------------------------------------------------
-- 2. Make payment_receipts bucket PRIVATE & scope reads/uploads strictly
-- ---------------------------------------------------------------------------
UPDATE storage.buckets
SET public = FALSE
WHERE id = 'payment_receipts';

DROP POLICY IF EXISTS "payment_receipts_public_read" ON storage.objects;
DROP POLICY IF EXISTS "payment_receipts_owner_or_admin_read" ON storage.objects;
CREATE POLICY "payment_receipts_owner_or_admin_read" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'payment_receipts'
    AND (
      public.is_admin()
      OR (
        (storage.foldername(name))[1] = 'receipts'
        AND (storage.foldername(name))[2] = auth.uid()::text
      )
    )
  );

DROP POLICY IF EXISTS "payment_receipts_auth_upload" ON storage.objects;
CREATE POLICY "payment_receipts_auth_upload" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'payment_receipts'
    AND (storage.foldername(name))[1] = 'receipts'
    AND (storage.foldername(name))[2] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- 3. Enforce pending-only inserts on payment_submissions & payment_requests
-- ---------------------------------------------------------------------------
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

DROP POLICY IF EXISTS payment_requests_insert_own ON public.payment_requests;
CREATE POLICY payment_requests_insert_own ON public.payment_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'pending'
    AND approved_by IS NULL
    AND approved_at IS NULL
  );

-- ---------------------------------------------------------------------------
-- 4. Lock partner_schools public SELECT & add safe lookup_school_by_token RPC
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS partner_schools_public_active_select ON public.partner_schools;

CREATE OR REPLACE FUNCTION public.lookup_school_by_token(p_token TEXT)
RETURNS TABLE (
  id UUID,
  school_name TEXT,
  city TEXT,
  school_code TEXT,
  discount_type TEXT,
  discount_percentage INTEGER,
  custom_price_pkr INTEGER,
  is_active BOOLEAN
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    ps.id,
    ps.school_name,
    ps.city,
    ps.school_code,
    ps.discount_type,
    ps.discount_percentage,
    ps.custom_price_pkr,
    ps.is_active
  FROM public.partner_schools ps
  WHERE ps.school_token = trim(p_token)
    AND ps.is_active = TRUE
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.lookup_school_by_token(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lookup_school_by_token(TEXT) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 5. Fix approve_payment_request to check auth.uid() / public.is_admin()
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.approve_payment_request(
  request_id UUID,
  approver_id UUID DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_plan TEXT;
  v_expires TIMESTAMPTZ;
  v_actor UUID := auth.uid();
BEGIN
  IF v_actor IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin only';
  END IF;

  SELECT user_id, plan_type INTO v_user_id, v_plan
  FROM public.payment_requests
  WHERE id = request_id AND status = 'pending'
  FOR UPDATE;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Payment request not found or already processed';
  END IF;

  v_expires := CASE
    WHEN v_plan = 'yearly' THEN NOW() + INTERVAL '365 days'
    ELSE NOW() + INTERVAL '30 days'
  END;

  UPDATE public.payment_requests
  SET status = 'approved',
      approved_by = v_actor,
      approved_at = NOW()
  WHERE id = request_id;

  UPDATE public.profiles
  SET subscription_status = 'pro',
      is_pro = TRUE,
      subscription_expires_at = v_expires,
      updated_at = NOW()
  WHERE id = v_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.approve_payment_request(UUID, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_payment_request(UUID, UUID) TO authenticated;

-- ---------------------------------------------------------------------------
-- 6. Lock brand_ads public SELECT (hide sponsor email/rent/proof_token)
--    and expose safe display-only RPC get_active_brand_ads(p_placements)
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS brand_ads_public_read_active ON public.brand_ads;

CREATE OR REPLACE FUNCTION public.get_active_brand_ads(p_placements TEXT[])
RETURNS TABLE (
  id UUID,
  brand_name TEXT,
  headline TEXT,
  media_type TEXT,
  media_url TEXT,
  click_url TEXT,
  whatsapp_phone TEXT,
  whatsapp_message TEXT,
  placement TEXT,
  target_page_route TEXT,
  banner_position TEXT,
  is_active BOOLEAN,
  sort_order INTEGER,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    ba.id,
    ba.brand_name,
    ba.headline,
    ba.media_type,
    ba.media_url,
    ba.click_url,
    ba.whatsapp_phone,
    ba.whatsapp_message,
    ba.placement,
    ba.target_page_route,
    ba.banner_position,
    ba.is_active,
    ba.sort_order,
    ba.starts_at,
    ba.ends_at
  FROM public.brand_ads ba
  WHERE ba.is_active = TRUE
    AND ba.placement = ANY(p_placements)
    AND (ba.starts_at IS NULL OR ba.starts_at <= NOW())
    AND (ba.ends_at IS NULL OR ba.ends_at >= NOW())
  ORDER BY ba.sort_order ASC;
$$;

REVOKE ALL ON FUNCTION public.get_active_brand_ads(TEXT[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_active_brand_ads(TEXT[]) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 7. Tighten analytics RPC & page_views user_id scoping
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'set_page_active_users'
  ) THEN
    REVOKE EXECUTE ON FUNCTION public.set_page_active_users(TEXT, INTEGER) FROM PUBLIC, anon, authenticated;
  END IF;
EXCEPTION WHEN OTHERS THEN
  -- ignore if signature differs
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'page_views'
  ) THEN
    DROP POLICY IF EXISTS page_views_insert_public ON public.page_views;
    CREATE POLICY page_views_insert_public ON public.page_views
      FOR INSERT
      TO anon, authenticated
      WITH CHECK (
        (user_id IS NULL OR user_id = auth.uid())
        AND duration_seconds >= 0
        AND duration_seconds <= 86400
        AND char_length(route) > 0
        AND char_length(route) <= 200
      );
  END IF;
END $$;
