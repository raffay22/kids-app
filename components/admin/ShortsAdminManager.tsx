"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clapperboard,
  Eye,
  EyeOff,
  ListPlus,
  Plus,
  Trash2,
} from "lucide-react";
import {
  SUGGESTED_SHORT_CATEGORIES,
  extractYouTubeId,
  formatCategoryLabel,
  getShortThumbnailUrl,
  type ShortAgeGroup,
  type ShortRecord,
} from "@/utils/shorts";

export default function ShortsAdminManager() {
  const [shorts, setShorts] = useState<ShortRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rejectedRows, setRejectedRows] = useState<{ input: string; reason: string }[]>([]);

  // Single-add form state
  const [singleUrl, setSingleUrl] = useState("");
  const [singleTitle, setSingleTitle] = useState("");
  const [singleCategory, setSingleCategory] = useState("objects");
  const [singleAge, setSingleAge] = useState<ShortAgeGroup>("all");
  const [submittingSingle, setSubmittingSingle] = useState(false);

  // Bulk-paste form state
  const [bulkText, setBulkText] = useState("");
  const [bulkCategory, setBulkCategory] = useState("objects");
  const [bulkAge, setBulkAge] = useState<ShortAgeGroup>("all");
  const [submittingBulk, setSubmittingBulk] = useState(false);

  const previewId = extractYouTubeId(singleUrl);

  const loadShorts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/shorts", { cache: "no-store" });
      const data = (await res.json()) as { shorts?: ShortRecord[]; error?: string };
      setShorts(Array.isArray(data.shorts) ? data.shorts : []);
      if (data.error) setErrorMsg(data.error);
    } catch {
      setErrorMsg("Failed to load shorts list.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadShorts();
  }, [loadShorts]);

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    setRejectedRows([]);

    const ytId = extractYouTubeId(singleUrl);
    if (!ytId) {
      setErrorMsg("Please paste a valid YouTube link (shorts, youtu.be, watch?v=, embed, or 11-char ID).");
      return;
    }
    if (!singleTitle.trim()) {
      setErrorMsg("Please enter a short kid-friendly title.");
      return;
    }

    setSubmittingSingle(true);
    try {
      const res = await fetch("/api/admin/shorts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          youtube_url: singleUrl.trim(),
          title: singleTitle.trim(),
          category: singleCategory.trim().toLowerCase() || "objects",
          age_group: singleAge,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not add video.");
        if (Array.isArray(data.rejected)) setRejectedRows(data.rejected);
        return;
      }
      setSingleUrl("");
      setSingleTitle("");
      setStatusMsg(`Added "${data.inserted?.[0]?.title ?? ytId}" (${ytId})!`);
      await loadShorts();
    } catch {
      setErrorMsg("Network error while saving short.");
    } finally {
      setSubmittingSingle(false);
    }
  };

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setErrorMsg(null);
    setRejectedRows([]);

    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setErrorMsg("Paste at least one YouTube link (one per line).");
      return;
    }

    const cat = bulkCategory.trim().toLowerCase() || "objects";
    const items = lines.map((line, idx) => {
      // Optional format: "https://youtube.com/shorts/abc12345678 | Red Apple"
      const [rawUrl, ...titleParts] = line.split("|");
      const customTitle = titleParts.join("|").trim();
      return {
        youtube_url: rawUrl.trim(),
        title: customTitle || `${formatCategoryLabel(cat)} Short #${idx + 1}`,
        category: cat,
        age_group: bulkAge,
      };
    });

    setSubmittingBulk(true);
    try {
      const res = await fetch("/api/admin/shorts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      const insertedCount = Array.isArray(data.inserted) ? data.inserted.length : 0;
      const rejected = Array.isArray(data.rejected) ? data.rejected : [];
      setRejectedRows(rejected);

      if (!res.ok && insertedCount === 0) {
        setErrorMsg(data.error || "No videos were added.");
        return;
      }

      setBulkText("");
      setStatusMsg(
        `Added ${insertedCount} video${insertedCount === 1 ? "" : "s"}${
          rejected.length > 0 ? ` (${rejected.length} skipped/duplicate)` : ""
        }.`,
      );
      await loadShorts();
    } catch {
      setErrorMsg("Network error during bulk add.");
    } finally {
      setSubmittingBulk(false);
    }
  };

  const toggleActive = async (short: ShortRecord) => {
    try {
      const res = await fetch("/api/admin/shorts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: short.id, is_active: !short.is_active }),
      });
      if (res.ok) {
        setShorts((prev) =>
          prev.map((s) => (s.id === short.id ? { ...s, is_active: !s.is_active } : s)),
        );
      }
    } catch {
      // ignore
    }
  };

  const deleteShort = async (short: ShortRecord) => {
    if (!window.confirm(`Delete "${short.title}" (${short.youtube_id})?`)) return;
    try {
      const res = await fetch(`/api/admin/shorts?id=${encodeURIComponent(short.id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setShorts((prev) => prev.filter((s) => s.id !== short.id));
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-black text-slate-800">
          <Clapperboard className="h-6 w-6 text-indigo-600" aria-hidden />
          Learning Shorts Manager
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Add educational YouTube Shorts to the child-safe <code>/shorts</code> tab.
        </p>
      </div>

      {/* Child Safety Reminder */}
      <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
        <p className="font-medium">
          <strong>Child Safety Reminder:</strong> Only embed your own YouTube uploads that are
          marked as <strong>&ldquo;Yes, it&apos;s made for kids&rdquo;</strong> in YouTube Studio.
        </p>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
          {errorMsg}
        </div>
      )}

      {rejectedRows.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
          <p className="font-extrabold">Skipped / Rejected ({rejectedRows.length}):</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {rejectedRows.slice(0, 10).map((r, i) => (
              <li key={`${r.input}-${i}`}>
                <code>{r.input}</code> — {r.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Single Add Form */}
      <form
        onSubmit={handleSingleSubmit}
        className="space-y-4 rounded-3xl border-2 border-slate-200 bg-white p-4 sm:p-5"
      >
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-800">
          <Plus className="h-5 w-5 text-indigo-600" aria-hidden />
          Add Single Short
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-bold uppercase text-slate-500">
              YouTube Link or 11-Char ID
            </span>
            <input
              type="text"
              value={singleUrl}
              onChange={(e) => setSingleUrl(e.target.value)}
              placeholder="https://youtube.com/shorts/XXXXXXXXXXX"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              required
            />
            {singleUrl.trim() && (
              <p className={`text-xs font-bold ${previewId ? "text-emerald-600" : "text-rose-600"}`}>
                {previewId ? `Detected ID: ${previewId}` : "Invalid YouTube link / ID"}
              </p>
            )}
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold uppercase text-slate-500">Title</span>
            <input
              type="text"
              value={singleTitle}
              onChange={(e) => setSingleTitle(e.target.value)}
              placeholder="e.g. Spot 3 Differences Underwater!"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              required
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold uppercase text-slate-500">Category</span>
            <input
              type="text"
              list="shorts-category-suggestions"
              value={singleCategory}
              onChange={(e) => setSingleCategory(e.target.value)}
              placeholder="opposites, objects, colors, shapes..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              required
            />
            <datalist id="shorts-category-suggestions">
              {SUGGESTED_SHORT_CATEGORIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-bold uppercase text-slate-500">Age Group</span>
            <select
              value={singleAge}
              onChange={(e) => setSingleAge(e.target.value as ShortAgeGroup)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="all">All Ages (1–6)</option>
              <option value="1-3">Ages 1–3</option>
              <option value="3-6">Ages 3–6</option>
            </select>
          </label>
        </div>

        <button
          type="submit"
          disabled={submittingSingle}
          className="rounded-2xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white shadow hover:bg-indigo-700 disabled:opacity-50"
        >
          {submittingSingle ? "Saving…" : "Add Learning Short"}
        </button>
      </form>

      {/* Bulk Paste Form */}
      <form
        onSubmit={handleBulkSubmit}
        className="space-y-4 rounded-3xl border-2 border-indigo-100 bg-indigo-50/40 p-4 sm:p-5"
      >
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-800">
          <ListPlus className="h-5 w-5 text-indigo-600" aria-hidden />
          Bulk Paste (20+ Videos Fast)
        </h2>
        <p className="text-xs font-medium text-slate-600">
          Paste one YouTube link per line. Optionally add a title after <code>|</code> (example:{" "}
          <code>https://youtu.be/abc12345678 | Big and Small</code>). Invalid IDs and duplicates are
          automatically rejected.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-bold uppercase text-slate-500">Category for Batch</span>
            <input
              type="text"
              list="shorts-category-suggestions"
              value={bulkCategory}
              onChange={(e) => setBulkCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              required
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold uppercase text-slate-500">Age Group for Batch</span>
            <select
              value={bulkAge}
              onChange={(e) => setBulkAge(e.target.value as ShortAgeGroup)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="all">All Ages (1–6)</option>
              <option value="1-3">Ages 1–3</option>
              <option value="3-6">Ages 3–6</option>
            </select>
          </label>
        </div>

        <textarea
          rows={6}
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
          placeholder={"https://youtube.com/shorts/abcdefghijk | Red Apple\nhttps://youtu.be/1234567890a | Blue Ball"}
          className="w-full rounded-2xl border border-slate-300 bg-white p-3 font-mono text-xs"
        />

        <button
          type="submit"
          disabled={submittingBulk}
          className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white shadow hover:bg-emerald-700 disabled:opacity-50"
        >
          {submittingBulk ? "Importing…" : "Import Bulk Links"}
        </button>
      </form>

      {/* Existing Shorts Table */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-slate-800">
          Saved Shorts ({shorts.length})
        </h2>
        {loading ? (
          <p className="text-sm text-slate-500">Loading shorts…</p>
        ) : shorts.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            No Learning Shorts added yet. Paste your first YouTube Short link above!
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-2.5">Thumb</th>
                  <th className="p-2.5">Title &amp; ID</th>
                  <th className="p-2.5">Category</th>
                  <th className="p-2.5">Age</th>
                  <th className="p-2.5">Views</th>
                  <th className="p-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shorts.map((s) => (
                  <tr key={s.id} className={!s.is_active ? "bg-slate-50 opacity-60" : ""}>
                    <td className="p-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getShortThumbnailUrl(s)}
                        alt=""
                        className="h-12 w-16 rounded-lg object-cover"
                      />
                    </td>
                    <td className="p-2.5">
                      <p className="font-bold text-slate-800">{s.title}</p>
                      <p className="font-mono text-[11px] text-slate-500">{s.youtube_id}</p>
                    </td>
                    <td className="p-2.5">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                        {formatCategoryLabel(s.category)}
                      </span>
                    </td>
                    <td className="p-2.5 font-semibold text-slate-600">{s.age_group}</td>
                    <td className="p-2.5 font-bold text-slate-700">{s.view_count}</td>
                    <td className="p-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void toggleActive(s)}
                          title={s.is_active ? "Hide from kids" : "Show to kids"}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                        >
                          {s.is_active ? <Eye className="h-4 w-4 text-emerald-600" /> : <EyeOff className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteShort(s)}
                          title="Delete short"
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
