import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";
import {
  getMembershipMonthKey,
  getMembershipTier,
  getMonthlyPdfCredits,
  type MembershipProfile,
} from "@/lib/membership";
import { STATIC_PRINTABLE_WORKSHEETS } from "@/utils/printableWorksheets";

export const dynamic = "force-dynamic";

const SIGNED_URL_EXPIRES_SECONDS = 60;

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createAdminClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function resolveUserMembership(
  userId: string,
  adminClient: ReturnType<typeof getServiceClient>,
): Promise<MembershipProfile> {
  if (!adminClient) return null;
  const { data } = await adminClient
    .from("profiles")
    .select(
      "is_admin, is_pro, subscription_status, subscription_expires_at, family_pack, school_id, school_monthly_price_pkr",
    )
    .eq("id", userId)
    .maybeSingle();
  return (data as MembershipProfile) ?? null;
}

export async function GET() {
  const billingPeriod = getMembershipMonthKey();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({
      authenticated: false,
      tier: "free",
      limit: 0,
      used: 0,
      remaining: 0,
      unlockedIds: [],
      billingPeriod,
    });
  }

  const admin = getServiceClient();
  const profile = await resolveUserMembership(user.id, admin);
  const tier = getMembershipTier(profile);
  const limit = getMonthlyPdfCredits(profile);
  const safeLimit = Number.isFinite(limit) ? limit : 0;

  let unlockedIds: string[] = [];
  if (admin) {
    const { data: rows } = await admin
      .from("worksheet_downloads")
      .select("worksheet_id")
      .eq("user_id", user.id)
      .eq("billing_period", billingPeriod);
    if (Array.isArray(rows)) {
      unlockedIds = rows
        .map((r) => String(r.worksheet_id ?? ""))
        .filter(Boolean);
    }
  }

  const used = unlockedIds.length;
  const remaining = Math.max(0, safeLimit - used);

  return NextResponse.json({
    authenticated: true,
    tier,
    limit: safeLimit,
    used,
    remaining,
    unlockedIds,
    billingPeriod,
  });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      {
        error: "Please sign in with an active Pro or Full Membership account to download PDFs.",
        code: "AUTH_REQUIRED",
      },
      { status: 401 },
    );
  }

  const admin = getServiceClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Server storage credentials are not configured." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => ({}));
  const worksheetId = String(body?.worksheetId ?? "").trim();
  if (!worksheetId) {
    return NextResponse.json({ error: "worksheetId is required" }, { status: 400 });
  }

  const profile = await resolveUserMembership(user.id, admin);
  const tier = getMembershipTier(profile);
  const limit = getMonthlyPdfCredits(profile);

  if (tier === "free" || limit <= 0) {
    return NextResponse.json(
      {
        error: "Upgrade to Basic Pro (1 PDF/month) or Full Membership (6 PDFs/month) to download full PDFs.",
        code: "UPGRADE_REQUIRED",
        tier,
      },
      { status: 403 },
    );
  }

  // Resolve worksheet storage_path from DB first, then static seed fallback
  let storagePath: string | null = null;
  let fileName = "worksheet.pdf";

  const { data: dbSheet } = await admin
    .from("printable_worksheets")
    .select("id, storage_path, file_name, is_active")
    .eq("id", worksheetId)
    .eq("is_active", true)
    .maybeSingle();

  if (dbSheet?.storage_path) {
    storagePath = String(dbSheet.storage_path);
    fileName = String(dbSheet.file_name || "worksheet.pdf");
  } else {
    const seed = STATIC_PRINTABLE_WORKSHEETS.find((s) => s.id === worksheetId);
    if (seed?.storage_path) {
      storagePath = seed.storage_path;
      fileName = seed.file_name;
    }
  }

  if (!storagePath) {
    return NextResponse.json({ error: "Worksheet not found" }, { status: 404 });
  }

  const billingPeriod = getMembershipMonthKey();
  const { data: existingRows, error: quotaErr } = await admin
    .from("worksheet_downloads")
    .select("worksheet_id")
    .eq("user_id", user.id)
    .eq("billing_period", billingPeriod);

  if (quotaErr) {
    return NextResponse.json(
      { error: `Could not verify monthly quota: ${quotaErr.message}` },
      { status: 500 },
    );
  }

  const unlockedSet = new Set(
    (existingRows ?? []).map((r) => String(r.worksheet_id ?? "")).filter(Boolean),
  );
  const alreadyUnlocked = unlockedSet.has(worksheetId);

  if (!alreadyUnlocked) {
    if (unlockedSet.size >= limit) {
      return NextResponse.json(
        {
          error: `Monthly PDF limit reached (${unlockedSet.size}/${limit} used this month).`,
          code: "QUOTA_EXCEEDED",
          tier,
          limit,
          used: unlockedSet.size,
          remaining: 0,
        },
        { status: 403 },
      );
    }

    const { error: insertErr } = await admin.from("worksheet_downloads").upsert(
      {
        user_id: user.id,
        worksheet_id: worksheetId,
        billing_period: billingPeriod,
      },
      { onConflict: "user_id,worksheet_id,billing_period", ignoreDuplicates: true },
    );

    if (insertErr) {
      return NextResponse.json(
        { error: `Could not record worksheet download: ${insertErr.message}` },
        { status: 500 },
      );
    }
    unlockedSet.add(worksheetId);
  }

  const { data: signedData, error: signErr } = await admin.storage
    .from("worksheets")
    .createSignedUrl(storagePath, SIGNED_URL_EXPIRES_SECONDS, {
      download: fileName,
    });

  if (signErr || !signedData?.signedUrl) {
    return NextResponse.json(
      { error: signErr?.message ?? "Could not generate signed PDF download link." },
      { status: 500 },
    );
  }

  const used = unlockedSet.size;
  const remaining = Math.max(0, limit - used);

  return NextResponse.json({
    signedUrl: signedData.signedUrl,
    expiresIn: SIGNED_URL_EXPIRES_SECONDS,
    tier,
    limit,
    used,
    remaining,
    unlockedIds: Array.from(unlockedSet),
    alreadyUnlocked,
    billingPeriod,
  });
}
