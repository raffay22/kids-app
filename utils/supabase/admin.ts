import { NextResponse } from "next/server";
import { isAdminEmail } from "@/lib/adminEmails";
import { createClient } from "@/utils/supabase/server";

export async function requireAdmin() {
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

  // Only trust verified Supabase Auth user.email (never user-editable profiles.parent_email)
  const allowlisted = Boolean(user.email_confirmed_at) && isAdminEmail(user.email);

  if (profileError || (!profile?.is_admin && !allowlisted)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { supabase, user };
}
