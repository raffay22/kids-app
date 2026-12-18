import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import {
  ADMIN_PIN_COOKIE_NAME,
  getAdminPinCookieOptions,
  signAdminPinCookie,
  verifyPinMatch,
} from "@/lib/adminPin";

export const dynamic = "force-dynamic";

async function requireStrictDbAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.is_admin !== true) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { user };
}

export async function POST(request: Request) {
  const auth = await requireStrictDbAdmin();
  if ("error" in auth) return auth.error;

  const expected = (process.env.ADMIN_DASHBOARD_PIN ?? "").trim();
  if (!expected) {
    return NextResponse.json({ ok: true, pinRequired: false });
  }

  const body = await request.json().catch(() => ({}));
  const pin = String(body?.pin ?? "").trim();
  if (!verifyPinMatch(pin, expected)) {
    return NextResponse.json({ error: "Invalid PIN" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true, pinRequired: true });
  res.cookies.set(
    ADMIN_PIN_COOKIE_NAME,
    signAdminPinCookie(auth.user.id, expected),
    getAdminPinCookieOptions(),
  );
  return res;
}

export async function GET() {
  const auth = await requireStrictDbAdmin();
  if ("error" in auth) return auth.error;

  const expected = (process.env.ADMIN_DASHBOARD_PIN ?? "").trim();
  return NextResponse.json({ pinRequired: Boolean(expected) });
}

export async function DELETE() {
  const auth = await requireStrictDbAdmin();
  if ("error" in auth) return auth.error;

  const res = NextResponse.json({ ok: true, locked: true });
  res.cookies.set(ADMIN_PIN_COOKIE_NAME, "", getAdminPinCookieOptions(0));
  return res;
}
