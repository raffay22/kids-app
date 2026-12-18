"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Mail,
  Phone,
  Smartphone,
  Upload,
  X,
} from "lucide-react";
import type { PaymentSettingsPayload } from "@/app/api/payment-settings/route";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ACCEPTED_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "application/pdf",
]);
const ACCEPTED_EXTS = new Set(["png", "jpg", "jpeg", "webp", "pdf"]);

const DEFAULT_SETTINGS: PaymentSettingsPayload = {
  bankName: "Meezan Bank",
  accountTitle: "Growva Business",
  accountNumber: "",
  jazzcashNumber: "",
  easypaisaNumber: "",
  proPriceDisplay: "Rs. 1,500 / Month",
};

export type ManualPaymentModalProps = {
  open: boolean;
  onClose: () => void;
  planLabel: string;
  amountDisplay: string;
  isPakistan: boolean;
  userEmail: string;
  defaultParentName?: string;
  onSuccess?: () => void;
};

export default function ManualPaymentModal({
  open,
  onClose,
  planLabel,
  amountDisplay,
  isPakistan,
  userEmail,
  defaultParentName = "",
  onSuccess,
}: ManualPaymentModalProps) {
  const [settings, setSettings] = useState<PaymentSettingsPayload>(DEFAULT_SETTINGS);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [parentName, setParentName] = useState(defaultParentName);
  const [parentPhone, setParentPhone] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPdf, setIsPdf] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"upload" | "success">("upload");

  useEffect(() => {
    if (!open) return;
    setStep("upload");
    setError(null);
    let cancelled = false;
    setLoadingSettings(true);
    (async () => {
      try {
        const res = await fetch("/api/payment-settings", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled && res.ok && data.settings) {
          setSettings(data.settings as PaymentSettingsPayload);
        }
      } catch {
        // keep defaults
      } finally {
        if (!cancelled) setLoadingSettings(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (defaultParentName && !parentName) {
      setParentName(defaultParentName);
    }
  }, [defaultParentName, parentName]);

  if (!open) return null;

  const copyValue = async (key: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const picked = e.target.files?.[0] ?? null;
    if (!picked) {
      setFile(null);
      setPreviewUrl(null);
      setIsPdf(false);
      return;
    }
    const ext = (picked.name.split(".").pop() ?? "").toLowerCase();
    if (!ACCEPTED_MIMES.has(picked.type.toLowerCase()) && !ACCEPTED_EXTS.has(ext)) {
      setError("Please select a PNG, JPG, JPEG, WebP, or PDF receipt (max 5 MB).");
      e.target.value = "";
      return;
    }
    if (picked.size <= 0 || picked.size > MAX_FILE_BYTES) {
      setError("Receipt file must be under 5 MB.");
      e.target.value = "";
      return;
    }
    const pdf = ext === "pdf" || picked.type === "application/pdf";
    setFile(picked);
    setIsPdf(pdf);
    setPreviewUrl(pdf ? null : URL.createObjectURL(picked));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError("Please attach your payment receipt or screenshot.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("parentPhone", parentPhone.trim());
      fd.append("parentName", parentName.trim() || userEmail || "Parent");
      fd.append("amount", `${planLabel} · ${amountDisplay}`);

      const res = await fetch("/api/payment-submissions", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not upload receipt. Please try again.");
        return;
      }
      setFile(null);
      setPreviewUrl(null);
      setIsPdf(false);
      setStep("success");
      onSuccess?.();
    } catch {
      setError("Network error while submitting payment proof. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Manual payment checkout"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border-4 border-white bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close payment modal"
          className="absolute right-4 top-4 rounded-full bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>

        {step === "success" ? (
          <div className="space-y-4 py-4 text-center" role="status">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-10 w-10" aria-hidden />
            </div>
            <h2 className="text-xl font-extrabold text-emerald-900 sm:text-2xl">
              Payment Proof Submitted Successfully! 🎉
            </h2>
            <p className="mx-auto max-w-md text-sm font-semibold leading-relaxed text-slate-700">
              Our billing team is verifying your transaction. Your Pro subscription will be
              activated within 24 hours. Thank you for your patience!
            </p>
            <div className="mx-auto max-w-md rounded-2xl border border-indigo-100 bg-indigo-50/80 px-4 py-3 text-xs font-semibold text-indigo-900">
              <p className="flex items-center justify-center gap-1.5">
                <Mail className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden />
                <span>
                  Need urgent activation or have questions? Contact us at{" "}
                  <a
                    href="mailto:support@growvabusiness.com"
                    className="font-extrabold text-indigo-700 underline"
                  >
                    support@growvabusiness.com
                  </a>
                </span>
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-emerald-700"
              >
                Back to Learning
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="pr-8">
              <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                {isPakistan ? "🇵🇰 Pakistan Manual Transfer (PKR)" : "🌍 International Transfer (USD)"}
              </p>
              <h2 className="mt-0.5 text-xl font-extrabold text-slate-800">
                Subscribe to {planLabel}
              </h2>
              <p className="mt-1 inline-flex rounded-full bg-emerald-100 px-3 py-0.5 text-sm font-extrabold text-emerald-800">
                {amountDisplay}
              </p>
            </div>

            <p className="rounded-2xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-amber-950">
              Please transfer the exact amount to the account below and upload your payment receipt
              / screenshot.
            </p>

            {/* Dynamic Bank & Wallet Details */}
            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-indigo-700">
                <Building2 className="h-4 w-4" aria-hidden />
                {isPakistan ? "Bank Transfer & Local Wallets" : "Bank Wire / IBAN Details"}
              </div>

              {loadingSettings ? (
                <div className="h-14 animate-pulse rounded-xl bg-slate-200/70" />
              ) : (
                <>
                  <div className="grid gap-2 text-xs sm:grid-cols-2">
                    <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200/80">
                      <span className="block text-[10px] font-bold uppercase text-slate-500">
                        Bank Name
                      </span>
                      <span className="font-extrabold text-slate-900">
                        {settings.bankName || "—"}
                      </span>
                    </div>
                    <div className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200/80">
                      <span className="block text-[10px] font-bold uppercase text-slate-500">
                        Account Title
                      </span>
                      <span className="font-extrabold text-slate-900">
                        {settings.accountTitle || "—"}
                      </span>
                    </div>
                  </div>

                  {settings.accountNumber ? (
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 ring-1 ring-indigo-100">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase text-slate-500">
                          Account Number / IBAN
                        </span>
                        <span className="block truncate font-mono text-xs font-extrabold text-slate-900 sm:text-sm">
                          {settings.accountNumber}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void copyValue("bank", settings.accountNumber)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-100 px-2.5 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-200"
                      >
                        {copiedKey === "bank" ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  ) : null}

                  {isPakistan && (settings.jazzcashNumber || settings.easypaisaNumber) && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {settings.jazzcashNumber && (
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-100 bg-rose-50/70 px-3 py-2">
                          <div className="min-w-0">
                            <span className="flex items-center gap-1 text-[10px] font-extrabold uppercase text-rose-700">
                              <Smartphone className="h-3 w-3" aria-hidden />
                              JazzCash
                            </span>
                            <span className="block truncate font-mono text-xs font-extrabold text-slate-900">
                              {settings.jazzcashNumber}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => void copyValue("jc", settings.jazzcashNumber)}
                            className="shrink-0 rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200"
                          >
                            {copiedKey === "jc" ? "Copied" : "Copy"}
                          </button>
                        </div>
                      )}
                      {settings.easypaisaNumber && (
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2">
                          <div className="min-w-0">
                            <span className="flex items-center gap-1 text-[10px] font-extrabold uppercase text-emerald-700">
                              <Smartphone className="h-3 w-3" aria-hidden />
                              EasyPaisa
                            </span>
                            <span className="block truncate font-mono text-xs font-extrabold text-slate-900">
                              {settings.easypaisaNumber}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => void copyValue("ep", settings.easypaisaNumber)}
                            className="shrink-0 rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200"
                          >
                            {copiedKey === "ep" ? "Copied" : "Copy"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Receipt Upload Form */}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-[11px] font-bold uppercase text-slate-600">
                  Your Name
                  <input
                    type="text"
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="Parent name"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-800"
                  />
                </label>
                <label className="block text-[11px] font-bold uppercase text-slate-600">
                  WhatsApp / Phone (Optional)
                  <div className="relative mt-1">
                    <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden />
                    <input
                      type="tel"
                      value={parentPhone}
                      onChange={(e) => setParentPhone(e.target.value)}
                      placeholder="e.g. 0300-1234567"
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm font-medium text-slate-800"
                    />
                  </div>
                </label>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase text-slate-600">
                  Upload Payment Receipt / Screenshot (PNG, JPG, WebP, PDF · Max 5 MB) *
                </p>
                <label className="mt-1 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-4 text-center transition hover:bg-indigo-50">
                  <Upload className="h-6 w-6 text-indigo-600" aria-hidden />
                  <span className="text-sm font-bold text-slate-800">
                    {file ? file.name : "Tap to select receipt screenshot or PDF"}
                  </span>
                  <span className="text-xs text-slate-500">
                    PNG, JPG, JPEG, WebP, or PDF up to 5 MB
                  </span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {previewUrl && (
                  <div className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Receipt preview"
                      className="mx-auto max-h-40 rounded-xl object-contain"
                    />
                  </div>
                )}

                {isPdf && file && (
                  <div className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-800">
                    <FileText className="h-4 w-4" aria-hidden />
                    PDF Ready: {file.name}
                  </div>
                )}
              </div>

              {error && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !file}
                className="w-full rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting ? "Uploading Receipt…" : "Submit Payment Proof"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
