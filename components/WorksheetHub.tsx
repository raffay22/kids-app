"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Download,
  Eye,
  FileText,
  Lock,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import ProUpgradeModal from "@/components/ProUpgradeModal";
import { useAuth } from "@/components/AuthProvider";
import {
  getMembershipTier,
  getMonthlyPdfCredits,
  type MembershipTier,
} from "@/lib/membership";
import {
  PRINTABLE_AGE_FILTERS,
  PRINTABLE_CATEGORY_FILTERS,
  STATIC_PRINTABLE_WORKSHEETS,
  toPublicWorksheetPreview,
  type PrintableAgeGroup,
  type PrintableCategory,
  type PrintableWorksheet,
} from "@/utils/printableWorksheets";

type QuotaState = {
  tier: MembershipTier;
  limit: number;
  used: number;
  remaining: number;
  unlockedIds: string[];
};

/**
 * Public worksheet previews for all visitors + tier-gated signed PDF downloads
 * (Free = 0/mo, Basic Pro = 1/mo, Full Membership = 6/mo).
 */
export default function WorksheetHub() {
  const { user, profile } = useAuth();
  const [proModalOpen, setProModalOpen] = useState(false);
  const [ageFilter, setAgeFilter] = useState<"all" | PrintableAgeGroup>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | PrintableCategory>(
    "all",
  );
  const [preview, setPreview] = useState<PrintableWorksheet | null>(null);
  const [quota, setQuota] = useState<QuotaState>(() => {
    const tier = getMembershipTier(profile);
    const limit = getMonthlyPdfCredits(profile);
    return { tier, limit, used: 0, remaining: limit, unlockedIds: [] };
  });
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rows, setRows] = useState<PrintableWorksheet[]>(() =>
    STATIC_PRINTABLE_WORKSHEETS.map(toPublicWorksheetPreview),
  );
  const [source, setSource] = useState<"db" | "static">("static");
  const [loadingSheets, setLoadingSheets] = useState(true);

  const loadQuota = useCallback(async () => {
    try {
      const res = await fetch("/api/worksheets/download", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setQuota({
        tier: (data.tier as MembershipTier) ?? "free",
        limit: Number(data.limit ?? 0),
        used: Number(data.used ?? 0),
        remaining: Number(data.remaining ?? 0),
        unlockedIds: Array.isArray(data.unlockedIds) ? (data.unlockedIds as string[]) : [],
      });
    } catch {
      // keep fallback quota
    }
  }, []);

  useEffect(() => {
    void loadQuota();
  }, [loadQuota, user?.id, profile?.subscription_status, profile?.family_pack, profile?.subscription_expires_at]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/printable-worksheets", { cache: "no-store" });
        const data = await res.json();
        if (cancelled) return;
        if (Array.isArray(data.worksheets) && data.worksheets.length > 0) {
          setRows(data.worksheets as PrintableWorksheet[]);
          setSource(data.source === "db" ? "db" : "static");
        }
      } catch {
        // keep static fallback
      } finally {
        if (!cancelled) setLoadingSheets(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const bundles = useMemo(
    () =>
      rows.filter(
        (b) =>
          (ageFilter === "all" || b.age_group === ageFilter) &&
          (categoryFilter === "all" || b.category === categoryFilter),
      ),
    [rows, ageFilter, categoryFilter],
  );

  const handleDownload = async (bundle: PrintableWorksheet) => {
    setErrorMsg(null);
    setMsg(null);

    if (!user || quota.tier === "free" || quota.limit <= 0) {
      setProModalOpen(true);
      return;
    }

    const alreadyUnlocked = quota.unlockedIds.includes(bundle.id);
    if (!alreadyUnlocked && quota.remaining <= 0) {
      setErrorMsg(
        quota.tier === "basic_pro"
          ? "You have used your 1/1 monthly PDF download. Upgrade to Full Membership for 6 PDFs/month!"
          : `You have used all ${quota.limit}/${quota.limit} PDF downloads for this month.`,
      );
      if (quota.tier === "basic_pro") setProModalOpen(true);
      return;
    }

    setDownloadingId(bundle.id);
    try {
      const res = await fetch("/api/worksheets/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ worksheetId: bundle.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.code === "UPGRADE_REQUIRED" || data.code === "AUTH_REQUIRED") {
          setProModalOpen(true);
        }
        setErrorMsg(data.error ?? "Could not start PDF download.");
        return;
      }

      setQuota({
        tier: (data.tier as MembershipTier) ?? quota.tier,
        limit: Number(data.limit ?? quota.limit),
        used: Number(data.used ?? quota.used),
        remaining: Number(data.remaining ?? quota.remaining),
        unlockedIds: Array.isArray(data.unlockedIds)
          ? (data.unlockedIds as string[])
          : quota.unlockedIds,
      });

      setMsg(
        data.alreadyUnlocked
          ? `Re-opened "${bundle.title}" (no extra credit used · ${data.remaining}/${data.limit} left this month).`
          : `Unlocked "${bundle.title}"! ${data.remaining}/${data.limit} left this month.`,
      );

      if (data.signedUrl) {
        window.open(data.signedUrl as string, "_blank", "noopener,noreferrer");
      }
    } catch {
      setErrorMsg("Network error while preparing your PDF download.");
    } finally {
      setDownloadingId(null);
    }
  };

  const creditPillText =
    quota.tier === "full_member"
      ? `${quota.remaining}/6 left this month · Full Membership`
      : quota.tier === "basic_pro"
        ? `${quota.remaining}/1 left this month · Basic Pro`
        : "Upgrade to download PDFs (Pro = 1/mo, Full = 6/mo)";

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-2xl border-4 border-white bg-white/95 px-4 py-2 text-sm font-bold text-slate-700 shadow-md"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Home
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-800"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden />
          Parent Shop
        </Link>
      </div>

      <section className="rounded-3xl border-4 border-amber-100 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-5 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
              Activity Sheets Hub
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600">
              Browse worksheet previews freely by age (2–4 / 4–6 / 6–9). Source:{" "}
              {source === "db" ? "Supabase catalog" : "offline preview catalog"}.
            </p>
          </div>
          {quota.tier === "free" ? (
            <button
              type="button"
              onClick={() => setProModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-md hover:opacity-95"
            >
              <Crown className="h-3.5 w-3.5" aria-hidden />
              {creditPillText}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
              {creditPillText}
            </span>
          )}
        </div>
      </section>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Age groups">
        {PRINTABLE_AGE_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={ageFilter === f.id}
            onClick={() => setAgeFilter(f.id)}
            className={`rounded-full border-2 px-3 py-1.5 text-xs font-extrabold ${
              ageFilter === f.id
                ? "border-amber-400 bg-amber-100 text-amber-950"
                : "border-white bg-white text-slate-600"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Categories">
        {PRINTABLE_CATEGORY_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={categoryFilter === f.id}
            onClick={() => setCategoryFilter(f.id)}
            className={`rounded-full border-2 px-3 py-1.5 text-xs font-extrabold ${
              categoryFilter === f.id
                ? "border-indigo-400 bg-indigo-100 text-indigo-950"
                : "border-white bg-white text-slate-600"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {msg && (
        <p className="rounded-2xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800" role="status">
          {msg}
        </p>
      )}
      {errorMsg && (
        <p className="rounded-2xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700" role="alert">
          {errorMsg}
        </p>
      )}

      {loadingSheets ? (
        <ul className="grid gap-3 sm:grid-cols-2" aria-label="Loading worksheets">
          {[1, 2, 3, 4].map((n) => (
            <li
              key={`ws-skel-${n}`}
              className="animate-pulse rounded-3xl border-4 border-white bg-white/80 p-4 shadow-md"
            >
              <div className="flex items-start gap-3">
                <div className="h-12 w-12 rounded-2xl bg-amber-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 rounded bg-slate-200" />
                  <div className="h-4 w-3/4 rounded bg-slate-200" />
                  <div className="h-3 w-full rounded bg-slate-100" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {bundles.map((bundle) => {
            const owned = quota.unlockedIds.includes(bundle.id);
            const busy = downloadingId === bundle.id;
            const isPaid = Boolean(user && quota.tier !== "free" && quota.limit > 0);
            return (
              <li
                key={bundle.id}
                className="rounded-3xl border-4 border-white bg-white/95 p-4 shadow-lg"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                    <FileText className="h-6 w-6" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400">
                      Ages {bundle.age_group} · {bundle.category} · {bundle.file_size ?? "PDF"}
                    </p>
                    <h2 className="text-base font-extrabold text-slate-800">
                      {bundle.title}
                    </h2>
                    <p className="text-xs font-medium text-slate-500">
                      {bundle.total_pages} pages · {bundle.description}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPreview(bundle)}
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden />
                    Preview
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDownload(bundle)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold text-white disabled:opacity-60 ${
                      !isPaid
                        ? "bg-amber-500 hover:bg-amber-600"
                        : owned
                          ? "bg-emerald-600 hover:bg-emerald-700"
                          : "bg-indigo-600 hover:bg-indigo-700"
                    }`}
                  >
                    {!isPaid ? (
                      <>
                        <Lock className="h-3.5 w-3.5" aria-hidden />
                        Upgrade to Download
                      </>
                    ) : owned ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                        {busy ? "Preparing…" : "Unlocked · Download PDF"}
                      </>
                    ) : (
                      <>
                        <Download className="h-3.5 w-3.5" aria-hidden />
                        {busy
                          ? "Generating Link…"
                          : quota.remaining > 0
                            ? `Download PDF (${quota.remaining}/${quota.limit} left)`
                            : `0/${quota.limit} Left This Month`}
                      </>
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${preview.title} preview`}
            className="relative max-h-[90vh] w-full max-w-lg overflow-hidden rounded-3xl border-4 border-white bg-white shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setPreview(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 shadow"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="border-b border-slate-100 p-4 pr-12">
              <h3 className="font-extrabold text-slate-800">{preview.title}</h3>
              <p className="text-xs font-medium text-slate-500">
                Public preview · Ages {preview.age_group} · {preview.total_pages} printable pages
              </p>
            </div>
            <div className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-white to-indigo-50 p-6">
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="-rotate-12 select-none text-4xl font-black uppercase tracking-widest text-slate-300/60">
                  Growva Preview
                </span>
              </div>
              <div className="relative z-10 space-y-3 rounded-2xl border-2 border-dashed border-amber-300 bg-white/90 p-5 text-center shadow-sm">
                <FileText className="mx-auto h-10 w-10 text-amber-500" aria-hidden />
                <p className="text-base font-extrabold text-slate-800">{preview.title}</p>
                <p className="text-xs font-medium text-slate-600">
                  {preview.description || "Structured printable activity workbook for home and classroom practice."}
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-1 text-[11px] font-bold text-indigo-700">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1">Ages {preview.age_group}</span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 capitalize">{preview.category}</span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1">{preview.total_pages} Pages</span>
                </div>
              </div>
            </div>
            <div className="space-y-2 p-4">
              <p className="text-center text-xs font-semibold text-slate-500">
                {creditPillText}
              </p>
              <button
                type="button"
                disabled={downloadingId === preview.id}
                onClick={() => void handleDownload(preview)}
                className="w-full rounded-2xl bg-indigo-600 py-3 text-sm font-extrabold text-white shadow hover:bg-indigo-700 disabled:opacity-60"
              >
                {!user || quota.tier === "free" || quota.limit <= 0
                  ? "Upgrade to Download Full PDF"
                  : quota.unlockedIds.includes(preview.id)
                    ? "Download Unlocked PDF (0 extra credits)"
                    : `Download Full PDF (${quota.remaining}/${quota.limit} left)`}
              </button>
            </div>
          </div>
        </div>
      )}

      <ProUpgradeModal
        open={proModalOpen}
        onClose={() => setProModalOpen(false)}
        title="Unlock Printable PDF Downloads"
        description="Worksheet previews are free for everyone! Upgrade to Basic Pro (1 PDF download/month) or Full Membership (6 PDF downloads/month) to download full printable workbooks."
      />
    </div>
  );
}
