import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import AdminPinGate from "@/components/admin/AdminPinGate";
import {
  ADMIN_PIN_COOKIE_NAME,
  verifyAdminPinCookie,
} from "@/lib/adminPin";
import { getRouteMeta } from "@/utils/navigation";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

const route = getRouteMeta("/admin");

export const metadata: Metadata = {
  title: route.label,
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return (
      <section className="glass-card p-6">
        <h2 className="text-xl font-bold text-slate-800">Admin Dashboard</h2>
        <p className="mt-2 text-sm text-slate-600">
          Sign in with an admin account to continue.
        </p>
        <Link href="/login" className="mt-4 inline-block text-indigo-600 hover:underline">
          Sign in →
        </Link>
      </section>
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.is_admin !== true) {
    return (
      <section className="glass-card p-6">
        <h2 className="text-xl font-bold text-rose-600">Access Denied</h2>
        <p className="mt-2 text-sm text-slate-600">
          Admin privileges are required to view this area.
        </p>
        <Link href="/" className="mt-4 inline-block text-indigo-600 hover:underline">
          Back to Home →
        </Link>
      </section>
    );
  }

  const expectedPin = (process.env.ADMIN_DASHBOARD_PIN ?? "").trim();
  if (expectedPin) {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_PIN_COOKIE_NAME)?.value;
    if (!verifyAdminPinCookie(token, user.id, expectedPin)) {
      return <AdminPinGate />;
    }
  }

  return children;
}
