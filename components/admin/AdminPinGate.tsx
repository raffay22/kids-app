"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function AdminPinGate() {
  const router = useRouter();
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinChecking, setPinChecking] = useState(false);

  const submitPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinChecking(true);
    setPinError(null);
    try {
      const res = await fetch("/api/admin/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPinError(data.error ?? "Invalid PIN");
        return;
      }
      setPinInput("");
      router.refresh();
    } catch {
      setPinError("Network error verifying PIN.");
    } finally {
      setPinChecking(false);
    }
  };

  return (
    <section className="mx-auto max-w-md glass-card p-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white">
          <Lock className="h-6 w-6" aria-hidden />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Admin PIN</h2>
          <p className="text-sm text-slate-600">
            Enter the dashboard passphrase to unlock admin tools.
          </p>
        </div>
      </div>
      <form onSubmit={submitPin} className="space-y-3">
        <input
          type="password"
          inputMode="numeric"
          autoComplete="one-time-code"
          className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
          placeholder="Secret PIN"
          value={pinInput}
          onChange={(e) => setPinInput(e.target.value)}
          required
        />
        {pinError ? <p className="text-sm text-rose-600">{pinError}</p> : null}
        <button
          type="submit"
          disabled={pinChecking}
          className="w-full rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {pinChecking ? "Checking…" : "Unlock dashboard"}
        </button>
      </form>
    </section>
  );
}
