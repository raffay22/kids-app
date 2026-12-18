"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock, Mail } from "lucide-react";
import AuthCard from "@/components/auth/AuthCard";
import FloatingInput from "@/components/auth/FloatingInput";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/utils/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const supabase = useMemo(() => {
    try {
      return createClient();
    } catch {
      return null;
    }
  }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isVerifiedBanner, setIsVerifiedBanner] = useState(false);
  const [showPasswordTip, setShowPasswordTip] = useState(false);
  const [redirectTo, setRedirectTo] = useState<string | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const prefillEmail = params.get("email")?.trim();
      const verified = params.get("verified") === "true";
      const fromSignup = params.get("from") === "signup";
      const rawRedirect = params.get("redirect")?.trim();
      if (rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")) {
        setRedirectTo(rawRedirect);
      }
      if (prefillEmail) {
        setEmail(prefillEmail);
        setShowPasswordTip(true);
      }
      if (verified) {
        setIsVerifiedBanner(true);
        setShowPasswordTip(true);
      } else if (fromSignup) {
        setShowPasswordTip(true);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase) {
      setError("Supabase is not configured. Add credentials to .env.local");
      return;
    }

    setLoading(true);
    setError(null);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setLoading(false);
      if (authError.message.toLowerCase().includes("email not confirmed")) {
        setError(
          "📩 Please check your inbox (and spam folder) to activate your account before signing in.",
        );
      } else {
        setError(authError.message);
      }
      return;
    }

    // Activate any pending 100% free / partner school invite token right after sign-in
    let pendingToken = "";
    try {
      const urlToken = new URLSearchParams(window.location.search)
        .get("school_token")
        ?.trim();
      pendingToken = urlToken || localStorage.getItem("pending_school_token")?.trim() || "";
    } catch {
      /* ignore */
    }

    if (pendingToken) {
      try {
        const res = await fetch("/api/schools/activate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ school_token: pendingToken }),
        });
        if (res.ok) {
          localStorage.removeItem("pending_school_token");
        }
      } catch {
        /* ignore */
      }
      await refreshProfile();
    }

    setLoading(false);
    router.push(redirectTo || "/");
    router.refresh();
  };

  return (
    <AuthCard
      title="Welcome Back"
      subtitle="Sign in with your parent email"
      footer={
        <>
          No account?{" "}
          <Link href="/signup" className="font-semibold text-indigo-600 hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {isVerifiedBanner ? (
          <div className="flex items-start gap-2.5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-3.5 py-3 text-sm font-semibold text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
            <div>
              <p className="font-bold">Email verified! Enter your password to start learning!</p>
              <p dir="rtl" className="mt-0.5 text-xs font-medium text-emerald-800">
                ای میل کی تصدیق ہو گئی! سیکھنا شروع کرنے کے لیے اپنا پاس ورڈ درج کریں۔
              </p>
            </div>
          </div>
        ) : showPasswordTip ? (
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-center text-sm font-semibold text-indigo-900">
            <p>Enter your password to start learning!</p>
            <p dir="rtl" className="mt-0.5 text-xs font-medium text-indigo-700">
              سیکھنا شروع کرنے کے لیے اپنا پاس ورڈ درج کریں!
            </p>
          </div>
        ) : null}

        <FloatingInput
          id="login-email"
          label="Parent Email"
          type="email"
          icon={Mail}
          value={email}
          onChange={setEmail}
          required
          autoComplete="email"
        />
        <FloatingInput
          id="login-password"
          label="Password"
          type="password"
          icon={Lock}
          value={password}
          onChange={setPassword}
          required
          autoComplete="current-password"
          minLength={6}
        />

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-70"
        >
          {loading ? "Signing in…" : "Sign In"}
        </button>

        <p className="text-center text-sm">
          <Link href="/forgot-password" className="text-indigo-600 hover:underline">
            Forgot password?
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
