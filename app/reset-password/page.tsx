"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { CheckCircle2, Lock } from "lucide-react";
import AuthCard from "@/components/auth/AuthCard";
import FloatingInput from "@/components/auth/FloatingInput";
import { createClient } from "@/utils/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = useMemo(() => {
    try {
      return createClient();
    } catch {
      return null;
    }
  }, []);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [sessionReady, setSessionReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setCheckingSession(false);
      setError("Supabase is not configured.");
      return;
    }

    let cancelled = false;

    const verifyRecovery = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const urlError = params.get("error");
        const code = params.get("code");
        const tokenHash = params.get("token_hash");
        const type = params.get("type") as EmailOtpType | null;

        if (urlError === "expired") {
          if (!cancelled) {
            setError("This reset link has expired. Please request a new reset link.");
            setSessionReady(false);
            setCheckingSession(false);
          }
          return;
        }

        if (code) {
          const { error: exErr } = await supabase.auth.exchangeCodeForSession(code);
          if (exErr && !cancelled) {
            setError("This reset link is invalid or expired. Please request a new one.");
            setSessionReady(false);
            setCheckingSession(false);
            return;
          }
        } else if (tokenHash && type) {
          const { error: otpErr } = await supabase.auth.verifyOtp({
            type,
            token_hash: tokenHash,
          });
          if (otpErr && !cancelled) {
            setError("This reset link is invalid or expired. Please request a new one.");
            setSessionReady(false);
            setCheckingSession(false);
            return;
          }
        }

        const { data } = await supabase.auth.getSession();
        if (!cancelled) {
          if (data.session) {
            setSessionReady(true);
            setError(null);
          } else {
            // Give hash-based recovery a short moment to hydrate
            window.setTimeout(async () => {
              const { data: retryData } = await supabase.auth.getSession();
              if (cancelled) return;
              if (retryData.session) {
                setSessionReady(true);
                setError(null);
              } else {
                setSessionReady(false);
                setError(
                  "No active reset session found. Please open the latest link from your email or request a new one.",
                );
              }
              setCheckingSession(false);
            }, 600);
            return;
          }
          setCheckingSession(false);
        }
      } catch {
        if (!cancelled) {
          setError("Could not verify reset link. Please request a new one.");
          setSessionReady(false);
          setCheckingSession(false);
        }
      }
    };

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled) return;
      if ((event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") && session) {
        setSessionReady(true);
        setError(null);
        setCheckingSession(false);
      }
    });

    void verifyRecovery();

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!supabase) return;

    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please enter the same password twice.");
      return;
    }

    setSaving(true);
    const { error: updateErr } = await supabase.auth.updateUser({ password });
    setSaving(false);

    if (updateErr) {
      setError(updateErr.message);
      return;
    }

    try {
      window.localStorage.removeItem("pending_password_reset");
    } catch {
      /* ignore */
    }
    setDone(true);
    window.setTimeout(() => {
      router.replace("/");
    }, 1800);
  };

  return (
    <AuthCard
      title="Set New Password"
      subtitle="Create a new password so you can sign in easily next time"
      footer={
        <>
          Need a fresh link?{" "}
          <Link href="/forgot-password" className="font-semibold text-indigo-600 hover:underline">
            Send reset link again
          </Link>
        </>
      }
    >
      {checkingSession ? (
        <p className="py-4 text-center text-sm font-medium text-slate-600">
          Verifying your reset link…
        </p>
      ) : done ? (
        <div className="space-y-4 py-2 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" aria-hidden />
          <p className="text-base font-bold text-emerald-700">
            Your new password has been saved!
          </p>
          <p className="text-sm text-slate-600">
            Taking you to your dashboard now…
          </p>
          <Link
            href="/"
            className="inline-block w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3 text-sm font-semibold text-white shadow-lg"
          >
            Continue to App
          </Link>
        </div>
      ) : !sessionReady ? (
        <div className="space-y-4 py-2 text-center">
          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
          )}
          <Link
            href="/forgot-password"
            className="inline-block w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3 text-sm font-semibold text-white shadow-lg"
          >
            Request New Reset Link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <FloatingInput
            id="new-password"
            label="New Password"
            type="password"
            icon={Lock}
            value={password}
            onChange={setPassword}
            required
            autoComplete="new-password"
          />

          <FloatingInput
            id="confirm-new-password"
            label="Confirm New Password"
            type="password"
            icon={Lock}
            value={confirmPassword}
            onChange={setConfirmPassword}
            required
            autoComplete="new-password"
          />

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-70"
          >
            {saving ? "Saving…" : "Save New Password"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
