"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Globe, GraduationCap, Lock, Sparkles, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import ManualPaymentModal from "@/components/ManualPaymentModal";
import { isProUser, TIER_PRICING } from "@/lib/membership";
import {
  COUNTRIES,
  detectCountrySilently,
  isPakistanCountry,
  saveCountryOverride,
  saveProfileCountrySafe,
} from "@/utils/country";
import { createClient } from "@/utils/supabase/client";

type SchoolPreview = {
  school_name: string;
  monthly_price_pkr: number;
  granted_basic_pro: boolean;
  discount_type: string;
};

/**
 * Checkout: standard Basic Pro / Full, or school-partner discounted Basic Pro.
 */
export default function UpgradeCheckout() {
  const { user, profile, refreshProfile } = useAuth();
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get("school_token")?.trim() || "";

  const [schoolToken, setSchoolToken] = useState(tokenFromUrl);
  const [school, setSchool] = useState<SchoolPreview | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [country, setCountry] = useState<string>("PK");
  const [activePlanModal, setActivePlanModal] = useState<{
    plan: "basic_pro" | "full_member";
    label: string;
    amountDisplay: string;
  } | null>(null);
  const [authGatePlan, setAuthGatePlan] = useState<
    "basic_pro" | "full_member" | null
  >(null);

  useEffect(() => {
    const metaCountry =
      typeof user?.user_metadata?.country === "string"
        ? user.user_metadata.country
        : null;
    setCountry(detectCountrySilently(profile?.country, metaCountry));
  }, [profile?.country, user?.user_metadata?.country]);

  const handleCountryChange = (nextCode: string) => {
    setCountry(nextCode);
    saveCountryOverride(nextCode);
    if (user) {
      try {
        const supabase = createClient();
        void saveProfileCountrySafe(supabase, user.id, nextCode);
      } catch {
        /* ignore */
      }
    }
  };

  const isPK = isPakistanCountry(country);
  const alreadyPro = isProUser(profile);

  useEffect(() => {
    if (tokenFromUrl) {
      setSchoolToken(tokenFromUrl);
      return;
    }
    try {
      const stored = sessionStorage.getItem("school_token");
      if (stored) setSchoolToken(stored);
    } catch {
      /* ignore */
    }
  }, [tokenFromUrl]);

  useEffect(() => {
    if (!schoolToken) {
      setSchool(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const res = await fetch(
        `/api/schools/by-token?school_token=${encodeURIComponent(schoolToken)}`,
      );
      const data = await res.json();
      if (cancelled) return;
      if (res.ok) setSchool(data.school as SchoolPreview);
      else setSchool(null);
    })();
    return () => {
      cancelled = true;
    };
  }, [schoolToken]);

  const listPricePkr = TIER_PRICING.basic_pro.pkr;
  const schoolPrice = school?.monthly_price_pkr;
  const payPricePkr =
    schoolPrice != null && !school?.granted_basic_pro ? schoolPrice : listPricePkr;

  const schoolBanner = useMemo(() => {
    if (!school) return null;
    if (school.granted_basic_pro) {
      return `${school.school_name}: 100% Free Basic Pro already applied.`;
    }
    return `School Partner Discount: Rs. ${school.monthly_price_pkr}/month (was Rs. ${listPricePkr})`;
  }, [school, listPricePkr]);

  const openPaymentModal = (plan: "basic_pro" | "full_member") => {
    if (!user) {
      setAuthGatePlan(plan);
      return;
    }
    setStatus(null);
    const amount = isPK
      ? plan === "full_member"
        ? TIER_PRICING.full_member.pkr
        : school && !school.granted_basic_pro
          ? payPricePkr
          : TIER_PRICING.basic_pro.pkr
      : plan === "full_member"
        ? TIER_PRICING.full_member.usd
        : TIER_PRICING.basic_pro.usd;

    const amountDisplay = isPK
      ? `Rs. ${amount.toLocaleString()} / Month (PKR)`
      : `$${amount} / Month (USD)`;

    setActivePlanModal({
      plan,
      label:
        plan === "full_member"
          ? TIER_PRICING.full_member.label
          : TIER_PRICING.basic_pro.label,
      amountDisplay,
    });
  };

  // If user returned from /signup or /login with ?plan=basic_pro|full_member, auto-open modal
  const planFromUrl = searchParams.get("plan");
  useEffect(() => {
    if (!user || alreadyPro || activePlanModal) return;
    if (planFromUrl === "basic_pro" || planFromUrl === "full_member") {
      openPaymentModal(planFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, alreadyPro, planFromUrl]);

  return (
    <div className="space-y-5">
      {alreadyPro && (
        <section className="rounded-3xl border-2 border-emerald-300 bg-emerald-50 p-5 text-center shadow-md">
          <p className="text-lg font-extrabold text-emerald-900">
            🎉 Your Growva Junior Pro Access is Active!
          </p>
          <p className="mt-1 text-sm font-medium text-emerald-800">
            {profile?.school_code
              ? `100% Free Partner Access (${profile.school_code}) — all games, stories, flashcards & worksheets are unlocked.`
              : "All Pro games, stories, flashcards, and worksheets are already unlocked for your account."}
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex items-center justify-center rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700"
          >
            Go to Learning Home
          </Link>
        </section>
      )}
      <section className="rounded-3xl border-4 border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-6 shadow-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-800">
              <Sparkles className="h-6 w-6 text-indigo-500" aria-hidden />
              Upgrade
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600">
              Unlock Basic Pro or Full Membership. School partners use a secure invite link only.
            </p>
          </div>

          <label className="flex shrink-0 items-center gap-2 rounded-2xl border-2 border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm">
            <Globe className="h-4 w-4 text-indigo-500" aria-hidden />
            <span className="sr-only">Billing Country</span>
            <select
              aria-label="Billing Country"
              value={country}
              onChange={(e) => handleCountryChange(e.target.value)}
              className="bg-transparent text-sm font-bold text-slate-800 outline-none"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="mt-2 text-xs font-semibold text-indigo-700">
          {isPK
            ? "🇵🇰 Pakistan pricing selected — shown in PKR (Rs.)"
            : "🌍 International pricing selected — shown in USD ($)"}
        </p>

        {schoolBanner && (
          <p className="mt-3 flex items-start gap-2 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-900">
            <GraduationCap className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {schoolBanner}
          </p>
        )}
        {profile?.school_code && (
          <p className="mt-2 text-xs font-semibold text-slate-500">
            Linked school code: {profile.school_code}
            {profile.school_monthly_price_pkr != null
              ? ` · stored price Rs. ${profile.school_monthly_price_pkr}/mo`
              : ""}
          </p>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-3xl border-4 border-white bg-white/95 p-5 shadow-lg">
          <h2 className="text-lg font-extrabold text-slate-800">
            {TIER_PRICING.basic_pro.label}
          </h2>
          <p className="mt-2 text-3xl font-black text-indigo-700">
            {isPK
              ? `Rs. ${school && !school.granted_basic_pro ? payPricePkr : listPricePkr}`
              : `$${TIER_PRICING.basic_pro.usd}`}
            <span className="text-sm font-bold text-slate-500"> / month</span>
          </p>
          {isPK && school && !school.granted_basic_pro && payPricePkr < listPricePkr && (
            <p className="text-xs font-semibold text-emerald-700">
              Partner price (list Rs. {listPricePkr})
            </p>
          )}
          <ul className="mt-3 space-y-1 text-sm font-medium text-slate-600">
            <li>Unlimited learning games, stories &amp; flashcards</li>
            <li>1 Child Profile</li>
            <li>1 worksheet PDF / month</li>
          </ul>
          <button
            type="button"
            disabled={Boolean(school?.granted_basic_pro)}
            onClick={() => openPaymentModal("basic_pro")}
            className="mt-4 w-full rounded-2xl bg-indigo-500 py-3 text-sm font-extrabold text-white shadow transition hover:bg-indigo-600 disabled:opacity-50"
          >
            {school?.granted_basic_pro
              ? "Already included (school free)"
              : "Subscribe — Basic Pro"}
          </button>
        </article>

        <article className="rounded-3xl border-4 border-white bg-white/95 p-5 shadow-lg">
          <h2 className="text-lg font-extrabold text-slate-800">
            {TIER_PRICING.full_member.label}
          </h2>
          <p className="mt-2 text-3xl font-black text-violet-700">
            {isPK
              ? `Rs. ${TIER_PRICING.full_member.pkr}`
              : `$${TIER_PRICING.full_member.usd}`}
            <span className="text-sm font-bold text-slate-500"> / month</span>
          </p>
          <ul className="mt-3 space-y-1 text-sm font-medium text-slate-600">
            <li>Everything in Basic Pro</li>
            <li>Ad-free learning</li>
            <li>Up to 6 child profiles</li>
            <li>6 worksheet PDFs / month</li>
          </ul>
          <button
            type="button"
            onClick={() => openPaymentModal("full_member")}
            className="mt-4 w-full rounded-2xl bg-violet-500 py-3 text-sm font-extrabold text-white shadow transition hover:bg-violet-600 disabled:opacity-50"
          >
            Subscribe — Full Membership
          </button>
        </article>
      </div>

      {/* Authentication Gate Modal for Guest / Unauthenticated Users */}
      {authGatePlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Create an account to subscribe"
          onClick={() => setAuthGatePlan(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border-4 border-white bg-white p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAuthGatePlan(null)}
              aria-label="Close"
              className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
              <Lock className="h-7 w-7" aria-hidden />
            </div>

            <h2 className="mt-4 text-xl font-extrabold text-slate-800">
              Create an Account to Subscribe 🚀
            </h2>
            <p className="mt-2 text-sm font-medium leading-relaxed text-slate-600">
              To activate your Pro subscription and save your child&apos;s progress, you need to
              create an account first.
            </p>

            <div className="mt-5 space-y-3">
              <Link
                href={`/signup?redirect=${encodeURIComponent(
                  `/upgrade?plan=${authGatePlan}`,
                )}`}
                className="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg transition hover:opacity-95"
              >
                Sign Up Now
              </Link>
              <p className="text-xs font-semibold text-slate-600">
                Already have an account?{" "}
                <Link
                  href={`/login?redirect=${encodeURIComponent(
                    `/upgrade?plan=${authGatePlan}`,
                  )}`}
                  className="font-extrabold text-indigo-600 hover:underline"
                >
                  Log In
                </Link>
              </p>
            </div>
          </div>
        </div>
      )}

      <ManualPaymentModal
        open={Boolean(activePlanModal)}
        onClose={() => setActivePlanModal(null)}
        planLabel={activePlanModal?.label ?? "Pro Membership"}
        amountDisplay={activePlanModal?.amountDisplay ?? ""}
        isPakistan={isPK}
        userEmail={user?.email ?? ""}
        defaultParentName={profile?.child_nickname ?? ""}
        onSuccess={() => {
          if (schoolToken) {
            void fetch("/api/schools/activate", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ school_token: schoolToken }),
            }).then(() => refreshProfile());
          }
        }}
      />

      {!user && (
        <p className="text-center text-sm font-semibold text-slate-600">
          <Link href="/signup" className="text-indigo-600 underline">
            Create an account
          </Link>{" "}
          or{" "}
          <Link href="/login" className="text-indigo-600 underline">
            Sign in
          </Link>{" "}
          to save your child&apos;s stars &amp; submit a payment request.
        </p>
      )}
      {status && (
        <p className="rounded-2xl bg-slate-50 px-4 py-3 text-center text-sm font-semibold text-slate-700" role="status">
          {status}
        </p>
      )}
    </div>
  );
}
