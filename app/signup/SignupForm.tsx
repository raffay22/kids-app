"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GraduationCap, Lock, Mail, Smile } from "lucide-react";
import AuthCard from "@/components/auth/AuthCard";
import FloatingInput from "@/components/auth/FloatingInput";
import { useAuth } from "@/components/AuthProvider";
import { detectCountrySilently, saveProfileCountrySafe } from "@/utils/country";
import { mergeGuestProgressToAccount } from "@/utils/guestProgress";
import { createClient } from "@/utils/supabase/client";

type SchoolPreview = {
  school_name: string;
  city?: string | null;
  discount_type: string;
  monthly_price_pkr: number;
  granted_basic_pro: boolean;
};

export default function SignupForm() {
  const router = useRouter();
  const { user, refreshProfile } = useAuth();
  const searchParams = useSearchParams();
  const schoolToken = searchParams.get("school_token")?.trim() || "";
  const rawRedirect = searchParams.get("redirect")?.trim() || "";
  const safeRedirect =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "";

  const supabase = useMemo(() => {
    try {
      return createClient();
    } catch {
      return null;
    }
  }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [childNickname, setChildNickname] = useState("");
  const [tosAccepted, setTosAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [emailConfirmationSent, setEmailConfirmationSent] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<string | null>(null);
  const [school, setSchool] = useState<SchoolPreview | null>(null);
  const [schoolError, setSchoolError] = useState<string | null>(null);

  useEffect(() => {
    if (!schoolToken) {
      setSchool(null);
      setSchoolError(null);
      return;
    }
    try {
      localStorage.setItem("pending_school_token", schoolToken);
    } catch {
      /* ignore */
    }
    let cancelled = false;
    (async () => {
      const res = await fetch(
        `/api/schools/by-token?school_token=${encodeURIComponent(schoolToken)}`,
      );
      const data = await res.json();
      if (cancelled) return;
      if (!res.ok) {
        setSchool(null);
        setSchoolError(data.error ?? "Invalid school invite link");
        return;
      }
      setSchoolError(null);
      setSchool(data.school as SchoolPreview);

      // If parent is ALREADY signed in and opened a 100% free / partner invite link, activate immediately
      if (user) {
        const act = await fetch("/api/schools/activate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ school_token: schoolToken }),
        });
        if (act.ok && !cancelled) {
          const actJson = await act.json();
          try {
            localStorage.removeItem("pending_school_token");
          } catch {
            /* ignore */
          }
          await refreshProfile();
          if (actJson.granted_basic_pro) {
            router.replace("/");
            router.refresh();
          }
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [schoolToken, user, refreshProfile, router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!tosAccepted) {
      setError("You must agree to the Terms of Service and Privacy Policy to sign up.");
      return;
    }

    if (!supabase) {
      setError("Supabase is not configured. Add credentials to .env.local");
      return;
    }

    setLoading(true);
    setError(null);

    const detectedCountry = detectCountrySilently();

    if (schoolToken) {
      try {
        localStorage.setItem("pending_school_token", schoolToken);
      } catch {
        /* ignore */
      }
    }

    const trimmedEmail = email.trim();
    const nextLoginParams = new URLSearchParams({
      verified: "true",
      email: trimmedEmail,
    });
    if (schoolToken) {
      nextLoginParams.set("school_token", schoolToken);
    }
    if (safeRedirect) {
      nextLoginParams.set("redirect", safeRedirect);
    }
    const emailRedirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            `/login?${nextLoginParams.toString()}`,
          )}`
        : undefined;

    const { data, error: authError } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        emailRedirectTo,
        data: {
          country: detectedCountry,
          ...(schoolToken ? { school_token: schoolToken } : {}),
        },
      },
    });

    if (authError) {
      setLoading(false);
      setError(authError.message);
      return;
    }

    if (data.user) {
      // Check if user already exists (Supabase returns empty identities array when user already exists with email confirm)
      if (data.user.identities && data.user.identities.length === 0) {
        setLoading(false);
        setError("An account with this email already exists. Please sign in instead.");
        return;
      }

      // If Supabase has email confirmation enabled, data.session is null until confirmed
      if (!data.session) {
        setLoading(false);
        setEmailConfirmationSent(true);
        return;
      }

      await supabase.from("profiles").upsert({
        id: data.user.id,
        parent_email: email,
        tos_accepted_at: new Date().toISOString(),
      });

      // Silently save detected country (falls back to user_metadata if 022 migration isn't applied yet)
      await saveProfileCountrySafe(supabase, data.user.id, detectedCountry);

      // If parent provided an optional child nickname, create the permanent child now and merge guest progress
      const trimmedNickname = childNickname.trim();
      let createdChildId: string | null = null;
      if (trimmedNickname) {
        const { data: childRow } = await supabase
          .from("children")
          .insert({
            parent_user_id: data.user.id,
            nickname: trimmedNickname,
            avatar_id: "cat-indigo",
            age_group: null,
            onboarding_completed: true,
          })
          .select("id")
          .single();

        if (childRow?.id) {
          createdChildId = childRow.id as string;
          await mergeGuestProgressToAccount(supabase, data.user.id, createdChildId);
        }
      }

      if (schoolToken) {
        const act = await fetch("/api/schools/activate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ school_token: schoolToken }),
        });
        const actJson = await act.json();
        if (!act.ok) {
          setLoading(false);
          setError(actJson.error ?? "Could not apply school discount");
          return;
        }
        // Persist token for checkout if paid school plan
        try {
          localStorage.removeItem("pending_school_token");
          sessionStorage.setItem("school_token", schoolToken);
          if (actJson.monthly_price_pkr != null) {
            sessionStorage.setItem(
              "school_monthly_price_pkr",
              String(actJson.monthly_price_pkr),
            );
          }
        } catch {
          /* ignore */
        }

        await refreshProfile();
        setLoading(false);
        if (actJson.granted_basic_pro) {
          router.push(createdChildId ? "/" : "/onboarding?school=free");
        } else {
          router.push(`/upgrade?school_token=${encodeURIComponent(schoolToken)}`);
        }
        router.refresh();
        return;
      }

      if (createdChildId) {
        setLoading(false);
        router.push("/");
        router.refresh();
        return;
      }
    }

    setLoading(false);
    router.push(safeRedirect || "/onboarding");
    router.refresh();
  };

  if (emailConfirmationSent) {
    const trimmedEmail = email.trim();
    const loginParams = new URLSearchParams({
      email: trimmedEmail,
      from: "signup",
    });
    if (schoolToken) {
      loginParams.set("school_token", schoolToken);
    }
    if (safeRedirect) {
      loginParams.set("redirect", safeRedirect);
    }
    const loginHref = `/login?${loginParams.toString()}`;

    const handleResendLink = async () => {
      if (!supabase || resending || !trimmedEmail) return;
      setResending(true);
      setResendFeedback(null);
      try {
        const resendNextParams = new URLSearchParams({
          verified: "true",
          email: trimmedEmail,
        });
        if (schoolToken) {
          resendNextParams.set("school_token", schoolToken);
        }
        const redirectUrl =
          typeof window !== "undefined"
            ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(
                `/login?${resendNextParams.toString()}`,
              )}`
            : undefined;
        const { error: resendErr } = await supabase.auth.resend({
          type: "signup",
          email: trimmedEmail,
          options: { emailRedirectTo: redirectUrl },
        });
        if (resendErr) {
          setResendFeedback(resendErr.message);
        } else {
          setResendFeedback("Verification link resent! Please check your inbox & spam folder.");
        }
      } catch {
        setResendFeedback("Could not resend right now. Please try again in a moment.");
      } finally {
        setResending(false);
      }
    };

    return (
      <AuthCard
        title="Check Your Email! 📩"
        subtitle="اپنا ای میل چیک کریں! · Verification link sent"
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-5">
          {/* Animated Mail Delivery Header */}
          <div className="flex flex-col items-center justify-center gap-2 text-center">
            <div className="inline-flex items-center gap-3 rounded-full border-2 border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-indigo-50 px-5 py-2.5 shadow-sm">
              <span className="animate-bounce text-2xl sm:text-3xl" aria-hidden>
                ✉️
              </span>
              <span className="text-lg font-black text-emerald-500" aria-hidden>
                ➔
              </span>
              <span className="animate-pulse text-2xl sm:text-3xl" aria-hidden>
                📬
              </span>
            </div>
            <p className="mt-1 rounded-xl border border-slate-200 bg-slate-100/90 px-4 py-2 font-mono text-sm font-extrabold text-slate-900 break-all">
              {trimmedEmail}
            </p>
          </div>

          {/* Bilingual Confirmation Instructions (Side-by-Side on Desktop, Stacked on Mobile) */}
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {/* English Column */}
            <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/90 p-4 text-left text-emerald-950 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                🇬🇧 English
              </p>
              <h2 className="mt-1 text-base font-extrabold text-emerald-900">
                Check Your Email! 📩
              </h2>
              <p className="mt-1.5 text-sm text-emerald-900/90">
                We have sent a verification link to:{" "}
                <strong className="break-all font-bold text-slate-900">{trimmedEmail}</strong>
              </p>
              <p className="mt-3 text-xs font-extrabold uppercase tracking-wide text-emerald-800">
                Important Next Steps:
              </p>
              <ol className="mt-1.5 list-decimal space-y-1.5 pl-4 text-sm font-medium leading-relaxed text-emerald-950">
                <li>Open your email inbox and tap the confirmation link.</li>
                <li>
                  <strong>Come back to this screen</strong> and tap the button below to log in with
                  your email and password.
                </li>
              </ol>
            </div>

            {/* Urdu Column */}
            <div
              dir="rtl"
              className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/90 p-4 text-right text-indigo-950 shadow-sm"
            >
              <p className="text-xs font-extrabold text-indigo-700">🇵🇰 اردو (Urdu)</p>
              <h2 className="mt-1 text-base font-extrabold text-indigo-900">
                اپنا ای میل چیک کریں! 📩
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-indigo-900/90">
                ہم نے آپ کے ای میل ایڈریس پر تصدیقی لنک بھیج دیا ہے:{" "}
                <strong dir="ltr" className="inline-block break-all font-mono text-xs font-bold text-slate-900">
                  {trimmedEmail}
                </strong>
              </p>
              <p className="mt-3 text-xs font-extrabold text-indigo-800">ضروری اگلے اقدامات:</p>
              <ol className="mt-1.5 space-y-1.5 text-sm font-medium leading-relaxed text-indigo-950">
                <li>۱. اپنا ای میل ان باکس کھول کر تصدیقی لنک پر کلک کریں۔</li>
                <li>
                  ۲. <strong>واپس اسی اسکرین پر آئیں</strong> اور نیچے دیے گئے بٹن پر کلک کر کے
                  اپنے ای میل اور پاس ورڈ سے لاگ ان کریں۔
                </li>
              </ol>
            </div>
          </div>

          {/* Prominent Failsafe Sign-In Button */}
          <div className="pt-1">
            <Link
              href={loginHref}
              className="flex w-full flex-col items-center justify-center gap-0.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3.5 text-center text-white shadow-lg transition hover:opacity-95 active:scale-[0.99]"
            >
              <span className="text-base font-extrabold">Already Confirmed? Go to Sign In</span>
              <span dir="rtl" className="text-sm font-bold text-indigo-100">
                میں نے تصدیق کر لی ہے، لاگ ان کریں
              </span>
            </Link>
          </div>

          {/* Secondary Resend Helper */}
          <div className="text-center text-xs text-slate-600">
            <span>Didn&apos;t get the email? Check Spam folder or </span>
            <button
              type="button"
              onClick={() => void handleResendLink()}
              disabled={resending}
              className="font-bold text-indigo-600 underline-offset-2 hover:underline disabled:opacity-50"
            >
              {resending ? "Resending…" : "Resend Link"}
            </button>
            {resendFeedback && (
              <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                {resendFeedback}
              </p>
            )}
          </div>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create Account"
      subtitle="Parent email and password only — no phone required"
      footer={
        <>
          Already registered?{" "}
          <Link
            href={
              schoolToken
                ? `/login?school_token=${encodeURIComponent(schoolToken)}`
                : "/login"
            }
            className="font-semibold text-indigo-600 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      {schoolToken && (
        <div
          className={`mb-4 rounded-2xl border-2 px-3 py-3 text-sm ${
            school
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : schoolError
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-slate-200 bg-slate-50 text-slate-600"
          }`}
        >
          <p className="flex items-center gap-2 font-bold">
            <GraduationCap className="h-4 w-4" aria-hidden />
            School partner invite
          </p>
          {school ? (
            <p className="mt-1 font-medium">
              {school.school_name}
              {school.city ? ` · ${school.city}` : ""} —{" "}
              {school.granted_basic_pro
                ? "100% Free Basic Pro on sign-up"
                : `School Partner Discount: Rs. ${school.monthly_price_pkr}/month`}
            </p>
          ) : (
            <p className="mt-1">{schoolError || "Checking invite…"}</p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <FloatingInput
          id="signup-email"
          label="Parent Email"
          type="email"
          icon={Mail}
          value={email}
          onChange={setEmail}
          required
          autoComplete="email"
        />
        <FloatingInput
          id="signup-password"
          label="Password"
          type="password"
          icon={Lock}
          value={password}
          onChange={setPassword}
          required
          autoComplete="new-password"
          minLength={6}
        />
        <FloatingInput
          id="signup-child-nickname"
          label="Child Nickname (optional — defaults to Explorer)"
          type="text"
          icon={Smile}
          value={childNickname}
          onChange={setChildNickname}
          autoComplete="off"
        />

        <label className="flex items-start gap-3 rounded-2xl bg-white/60 p-3 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={tosAccepted}
            onChange={(e) => setTosAccepted(e.target.checked)}
            required
            className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span>
            I agree to the{" "}
            <Link href="/terms" target="_blank" className="font-semibold text-indigo-600 hover:underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" target="_blank" className="font-semibold text-indigo-600 hover:underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
        )}

        <p className="text-xs text-slate-500">
          COPPA/GDPR safe: we never collect child photos — only a nickname and vector avatar during onboarding.
          School access is activated only by this secure invite link (no manual school code box).
        </p>

        <button
          type="submit"
          disabled={loading || !tosAccepted || Boolean(schoolToken && schoolError)}
          className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-70"
        >
          {loading ? "Creating account…" : "Sign Up"}
        </button>
      </form>
    </AuthCard>
  );
}
