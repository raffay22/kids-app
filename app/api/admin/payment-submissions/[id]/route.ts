import { NextResponse } from "next/server";
import { requireAdmin } from "@/utils/supabase/admin";

export const dynamic = "force-dynamic";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteParams) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const action = body.action === "reject" ? "reject" : "approve";
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";

  const { data: sub, error: fetchErr } = await auth.supabase
    .from("payment_submissions")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr || !sub) {
    return NextResponse.json(
      { error: fetchErr?.message ?? "Payment submission not found" },
      { status: 404 },
    );
  }

  if (action === "reject") {
    const now = new Date().toISOString();
    let { error: rejErr } = await auth.supabase
      .from("payment_submissions")
      .update({
        status: "rejected",
        approved_by: auth.user.id,
        approved_at: now,
        ...(reason ? { rejection_reason: reason } : {}),
      })
      .eq("id", id);

    // Safe fallback if rejection_reason column hasn't been migrated yet
    if (rejErr && rejErr.message.includes("rejection_reason")) {
      const retry = await auth.supabase
        .from("payment_submissions")
        .update({
          status: "rejected",
          approved_by: auth.user.id,
          approved_at: now,
        })
        .eq("id", id);
      rejErr = retry.error;
    }

    if (rejErr) {
      return NextResponse.json({ error: rejErr.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, status: "rejected", reason });
  }

  // Approve submission & activate Pro on the user's profile (30 days or 1 year if annual)
  const nowDate = new Date();
  const now = nowDate.toISOString();
  const amountText = String(sub.amount ?? "").toLowerCase();
  const isAnnual = amountText.includes("year") || amountText.includes("annual");
  const isFullMembership =
    amountText.includes("full membership") ||
    amountText.includes("full_member") ||
    amountText.includes("family");
  const expiresAt = new Date(
    nowDate.getTime() + (isAnnual ? 365 : 30) * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { error: updateSubErr } = await auth.supabase
    .from("payment_submissions")
    .update({
      status: "approved",
      approved_by: auth.user.id,
      approved_at: now,
    })
    .eq("id", id);

  if (updateSubErr) {
    return NextResponse.json({ error: updateSubErr.message }, { status: 500 });
  }

  // Flip user profile to Pro (and family_pack = true when Full Membership was purchased)
  let { error: profErr } = await auth.supabase
    .from("profiles")
    .update({
      is_pro: true,
      subscription_status: "pro",
      subscription_expires_at: expiresAt,
      ...(isFullMembership ? { family_pack: true } : {}),
      updated_at: now,
    })
    .eq("id", sub.user_id);

  // Safe fallbacks if optional columns haven't been migrated yet
  if (profErr && profErr.message.includes("subscription_expires_at")) {
    const retry = await auth.supabase
      .from("profiles")
      .update({
        is_pro: true,
        subscription_status: "pro",
        ...(isFullMembership ? { family_pack: true } : {}),
        updated_at: now,
      })
      .eq("id", sub.user_id);
    profErr = retry.error;
  }

  if (profErr && profErr.message.includes("is_pro")) {
    const retry = await auth.supabase
      .from("profiles")
      .update({
        subscription_status: "pro",
        ...(isFullMembership ? { family_pack: true } : {}),
        updated_at: now,
      })
      .eq("id", sub.user_id);
    profErr = retry.error;
  }

  if (profErr) {
    return NextResponse.json({ error: profErr.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    status: "approved",
    userId: sub.user_id,
    expiresAt,
  });
}
