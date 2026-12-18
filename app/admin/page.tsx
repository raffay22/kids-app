"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Lock, ShieldCheck } from "lucide-react";
import LiveAnalyticsDashboard from "@/components/admin/LiveAnalyticsDashboard";
import { useAuth } from "@/components/AuthProvider";

const BrandAdManager = dynamic(() => import("@/components/admin/BrandAdManager"), {
  ssr: false,
});
const CouponManager = dynamic(() => import("@/components/admin/CouponManager"), {
  ssr: false,
});
const PartnerSchoolManager = dynamic(
  () => import("@/components/admin/PartnerSchoolManager"),
  { ssr: false },
);
const ManualPaymentDashboard = dynamic(
  () => import("@/components/admin/ManualPaymentDashboard"),
  { ssr: false },
);
const ShopProductManager = dynamic(
  () => import("@/components/admin/ShopProductManager"),
  { ssr: false },
);
const ShortsAdminManager = dynamic(
  () => import("@/components/admin/ShortsAdminManager"),
  { ssr: false },
);
const StoryCmsManager = dynamic(() => import("@/components/admin/StoryCmsManager"), {
  ssr: false,
});
const StreakBannerStudio = dynamic(
  () => import("@/components/admin/StreakBannerStudio"),
  { ssr: false },
);
const RegisteredUsersDirectory = dynamic(
  () => import("@/components/admin/RegisteredUsersDirectory"),
  { ssr: false },
);
const UserAnalytics = dynamic(() => import("@/components/admin/UserAnalytics"), {
  ssr: false,
});
const WorksheetPdfManager = dynamic(
  () => import("@/components/admin/WorksheetPdfManager"),
  { ssr: false },
);

type AdminTab =
  | "traffic"
  | "users"
  | "schools"
  | "coupons"
  | "analytics"
  | "payments"
  | "ads"
  | "shop"
  | "worksheets"
  | "shorts"
  | "stories"
  | "streaks";

const TABS: { id: AdminTab; label: string }[] = [
  { id: "traffic", label: "Live Traffic" },
  { id: "users", label: "Registered Users" },
  { id: "analytics", label: "User Analytics" },
  { id: "schools", label: "Partner Schools" },
  { id: "ads", label: "Brand Ads" },
  { id: "coupons", label: "Coupon Studio" },
  { id: "payments", label: "Payment Verification" },
  { id: "shop", label: "Shop Products" },
  { id: "worksheets", label: "Worksheet PDFs" },
  { id: "shorts", label: "Learning Shorts" },
  { id: "stories", label: "Stories CMS" },
  { id: "streaks", label: "Streak Banners" },
];

export default function AdminPage() {
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [tab, setTab] = useState<AdminTab>("traffic");
  const [pinRequired, setPinRequired] = useState(false);
  const [lockingPin, setLockingPin] = useState(false);
  const [pendingPaymentsCount, setPendingPaymentsCount] = useState(0);

  useEffect(() => {
    if (!profile?.is_admin) return;
    let cancelled = false;
    const fetchPendingCount = async () => {
      try {
        const res = await fetch("/api/admin/payment-submissions", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        const list = Array.isArray(data.submissions) ? data.submissions : [];
        const pending = list.filter(
          (row: { status?: string }) => row.status === "pending",
        ).length;
        setPendingPaymentsCount(pending);
      } catch {
        // ignore transient network errors
      }
    };
    void fetchPendingCount();
    const timer = window.setInterval(() => void fetchPendingCount(), 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [profile?.is_admin]);

  useEffect(() => {
    if (!loading && user && !profile?.is_admin) {
      router.replace("/");
    }
  }, [loading, user, profile?.is_admin, router]);

  useEffect(() => {
    if (!profile?.is_admin) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/verify-pin", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!cancelled) {
          setPinRequired(Boolean(data.pinRequired));
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [profile?.is_admin]);

  const lockPin = async () => {
    setLockingPin(true);
    try {
      await fetch("/api/admin/verify-pin", { method: "DELETE" });
      router.refresh();
    } finally {
      setLockingPin(false);
    }
  };

  if (loading) {
    return (
      <section className="glass-card p-6">
        <p className="text-sm text-slate-600">Loading admin dashboard…</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="glass-card p-6">
        <h2 className="text-xl font-bold text-slate-800">Admin Dashboard</h2>
        <p className="mt-2 text-sm text-slate-600">Sign in with an admin account to continue.</p>
        <Link href="/login" className="mt-4 inline-block text-indigo-600 hover:underline">
          Sign in →
        </Link>
      </section>
    );
  }

  if (!profile?.is_admin) {
    return (
      <section className="glass-card p-6">
        <div className="flex items-center gap-3 text-rose-600">
          <ShieldCheck className="h-6 w-6" aria-hidden />
          <h2 className="text-xl font-bold">Access Denied</h2>
        </div>
        <p className="mt-2 text-sm text-slate-600">Redirecting home…</p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="glass-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
              <ShieldCheck className="h-6 w-6" aria-hidden />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Admin Dashboard</h2>
              <p className="text-sm text-slate-600">
                Traffic · Schools · Ads · Shop · Worksheets · Shorts · Stories · Streaks · Coupons · Payments
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pendingPaymentsCount > 0 && (
              <Link
                href="/admin/payments"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-2 text-xs font-extrabold text-amber-950 shadow-sm transition hover:bg-amber-100"
              >
                <Bell className="h-4 w-4 animate-bounce text-amber-600" aria-hidden />
                <span>
                  🔔 {pendingPaymentsCount} New Payment{" "}
                  {pendingPaymentsCount === 1 ? "Proof" : "Proofs"} Pending
                </span>
              </Link>
            )}
            {pinRequired && (
              <button
                type="button"
                onClick={lockPin}
                disabled={lockingPin}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden />
                {lockingPin ? "Locking…" : "Lock PIN"}
              </button>
            )}
          </div>
        </div>
        <p className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
          <span>Quick links:</span>
          <Link href="/admin/traffic" className="font-semibold text-rose-700 hover:underline">
            /admin/traffic
          </Link>
          <span>·</span>
          <Link href="/admin/ads" className="font-semibold text-amber-700 hover:underline">
            /admin/ads
          </Link>
          <span>·</span>
          <Link href="/admin/payment-settings" className="font-semibold text-emerald-700 hover:underline">
            /admin/payment-settings
          </Link>
          <span>·</span>
          <Link href="/admin/payments" className="font-semibold text-indigo-700 hover:underline">
            /admin/payments
          </Link>
          <span>·</span>
          <Link href="/admin/worksheets" className="font-semibold text-sky-700 hover:underline">
            /admin/worksheets
          </Link>
          <span>·</span>
          <Link href="/admin/shorts" className="font-semibold text-fuchsia-700 hover:underline">
            /admin/shorts
          </Link>
          <span>·</span>
          <Link href="/admin/stories" className="font-semibold text-purple-700 hover:underline">
            /admin/stories
          </Link>
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
              tab === item.id
                ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md"
                : "glass-card text-slate-700 hover:bg-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "traffic" && (
        <section className="glass-card p-4 sm:p-6">
          <LiveAnalyticsDashboard />
        </section>
      )}
      {tab === "users" && (
        <section className="glass-card p-4 sm:p-6">
          <RegisteredUsersDirectory />
        </section>
      )}
      {tab === "schools" && (
        <section className="glass-card p-4 sm:p-6">
          <PartnerSchoolManager />
        </section>
      )}
      {tab === "ads" && (
        <section className="glass-card p-4 sm:p-6">
          <BrandAdManager />
        </section>
      )}
      {tab === "coupons" && <CouponManager />}
      {tab === "analytics" && <UserAnalytics />}
      {tab === "payments" && <ManualPaymentDashboard />}
      {tab === "shop" && (
        <section className="glass-card p-4 sm:p-6">
          <ShopProductManager />
        </section>
      )}
      {tab === "worksheets" && (
        <section className="glass-card p-4 sm:p-6">
          <WorksheetPdfManager />
        </section>
      )}
      {tab === "shorts" && (
        <section className="glass-card p-4 sm:p-6">
          <ShortsAdminManager />
        </section>
      )}
      {tab === "stories" && (
        <section className="glass-card p-4 sm:p-6">
          <StoryCmsManager />
        </section>
      )}
      {tab === "streaks" && (
        <section className="glass-card p-4 sm:p-6">
          <StreakBannerStudio />
        </section>
      )}
    </div>
  );
}
