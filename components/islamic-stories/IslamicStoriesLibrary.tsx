"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, BookOpen, Film, RefreshCw } from "lucide-react";
import {
  CATEGORY_LABELS,
  type IslamicStoryCategory,
  type IslamicStoryLanguage,
  type IslamicStorySummary,
} from "@/lib/islamic-stories/types";
import IslamicStoriesShell from "./IslamicStoriesShell";
import IslamicStoryCard from "./IslamicStoryCard";
import styles from "./islamicStories.module.css";

type IslamicStoriesLibraryProps = {
  mode: "read" | "video";
  initialLanguage?: IslamicStoryLanguage;
  initialCategory?: IslamicStoryCategory | "all";
};

export default function IslamicStoriesLibrary({
  mode,
  initialLanguage = "ur",
  initialCategory = "all",
}: IslamicStoriesLibraryProps) {
  const [language, setLanguage] = useState<IslamicStoryLanguage>(initialLanguage);
  const [category, setCategory] = useState<IslamicStoryCategory | "all">(
    initialCategory,
  );
  const [items, setItems] = useState<IslamicStorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [setupPending, setSetupPending] = useState(false);

  const isUrdu = language === "ur";

  const loadStories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        lang: language,
        category,
      });
      const res = await fetch(`/api/islamic-stories?${params.toString()}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as {
        items?: IslamicStorySummary[];
        setupPending?: boolean;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Unable to load Islamic stories.");
      }
      setItems(Array.isArray(data.items) ? data.items : []);
      setSetupPending(Boolean(data.setupPending));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Islamic stories right now.",
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [category, language]);

  useEffect(() => {
    void loadStories();
  }, [loadStories]);

  const quranicItems = items.filter((s) => s.category === "quranic");
  const seerahItems = items.filter((s) => s.category === "seerah_sahaba");

  const headingTitle =
    mode === "video"
      ? isUrdu
        ? "اسلامی کہانیوں کی ویڈیوز"
        : "Islamic Stories Videos"
      : isUrdu
        ? "اسلامی کہانیاں"
        : "Islamic Stories";

  const headingSubtitle =
    mode === "video"
      ? isUrdu
        ? "آواز اور خوبصورت تصاویر کے ساتھ کہانیاں دیکھیں اور سنیں"
        : "Watch and listen to narrated Islamic stories with calm page motion"
      : isUrdu
        ? "قرآنی اور سیرت و صحابہؓ کی سبق آموز کہانیاں پڑھیں"
        : "Read illustrated Quranic and Seerah & Sahaba stories page by page";

  const renderSection = (
    catKey: IslamicStoryCategory,
    sectionItems: IslamicStorySummary[],
  ) => {
    if (sectionItems.length === 0) return null;
    const labels = CATEGORY_LABELS[catKey];
    return (
      <section key={catKey} className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-amber-200/80 pb-2">
          <div>
            <h2
              className={`text-xl font-black text-emerald-950 ${
                isUrdu ? styles.urduCopy : ""
              }`}
            >
              {isUrdu ? labels.ur : labels.en}
            </h2>
            <p
              className={`text-xs text-slate-600 sm:text-sm ${
                isUrdu ? styles.urduCopy : ""
              }`}
            >
              {isUrdu ? labels.subtitleUr : labels.subtitleEn}
            </p>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-900">
            {sectionItems.length}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sectionItems.map((story) => (
            <IslamicStoryCard key={story.id} story={story} mode={mode} />
          ))}
        </div>
      </section>
    );
  };

  return (
    <IslamicStoriesShell
      activeTab={mode === "video" ? "videos" : "read"}
      language={language}
      onLanguageChange={setLanguage}
    >
      <div dir={isUrdu ? "rtl" : "ltr"} className="space-y-6">
        {/* Header & Category Tabs */}
        <section className="rounded-2xl border border-amber-200/80 bg-white/90 p-5 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-800 text-amber-100 shadow-sm">
                {mode === "video" ? (
                  <Film className="h-6 w-6" aria-hidden />
                ) : (
                  <BookOpen className="h-6 w-6" aria-hidden />
                )}
              </div>
              <div>
                <h1
                  className={`text-2xl font-black text-emerald-950 sm:text-3xl ${
                    isUrdu ? styles.urduCopy : ""
                  }`}
                >
                  {headingTitle}
                </h1>
                <p
                  className={`mt-1 text-sm text-slate-600 ${
                    isUrdu ? styles.urduCopy : ""
                  }`}
                >
                  {headingSubtitle}
                </p>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Story category filter"
              className="flex flex-wrap gap-2"
            >
              {(
                [
                  { key: "all", en: "All Stories", ur: "تمام کہانیاں" },
                  {
                    key: "quranic",
                    en: CATEGORY_LABELS.quranic.en,
                    ur: CATEGORY_LABELS.quranic.ur,
                  },
                  {
                    key: "seerah_sahaba",
                    en: CATEGORY_LABELS.seerah_sahaba.en,
                    ur: CATEGORY_LABELS.seerah_sahaba.ur,
                  },
                ] as const
              ).map((tab) => {
                const active = category === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(tab.key)}
                    className={`min-h-[42px] rounded-xl px-4 py-2 text-sm font-bold transition ${
                      active
                        ? "bg-amber-600 text-white shadow-sm"
                        : "border border-amber-200 bg-amber-50/70 text-emerald-950 hover:bg-amber-100"
                    }`}
                  >
                    <span className={isUrdu ? styles.urduCopy : undefined}>
                      {isUrdu ? tab.ur : tab.en}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Body States */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={`islamic-skel-${idx}`}
                className={`${styles.pageCard} animate-pulse overflow-hidden rounded-2xl`}
              >
                <div className="aspect-[4/3] w-full bg-amber-100/70" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-3/4 rounded bg-emerald-100" />
                  <div className="h-4 w-full rounded bg-amber-100/70" />
                  <div className="h-4 w-1/2 rounded bg-amber-100/70" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/90 p-6 text-center">
            <AlertCircle className="mx-auto h-9 w-9 text-rose-600" aria-hidden />
            <h2 className="mt-2 text-lg font-extrabold text-rose-950">
              {isUrdu ? "کہانیاں لوڈ نہیں ہو سکیں" : "Could Not Load Stories"}
            </h2>
            <p className="mt-1 text-sm text-rose-800">{error}</p>
            <button
              type="button"
              onClick={() => void loadStories()}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-rose-700 px-5 py-2 text-sm font-bold text-white transition hover:bg-rose-800"
            >
              <RefreshCw className="h-4 w-4" aria-hidden />
              {isUrdu ? "دوبارہ کوشش کریں" : "Try Again"}
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className={`${styles.pageCard} rounded-3xl p-8 text-center`}>
            <BookOpen
              className="mx-auto h-11 w-11 text-emerald-700/80"
              aria-hidden
            />
            <h2
              className={`mt-3 text-xl font-black text-emerald-950 ${
                isUrdu ? styles.urduCopy : ""
              }`}
            >
              {isUrdu
                ? "اس حصے میں ابھی کوئی شائع شدہ کہانی موجود نہیں"
                : "No Published Stories Here Yet"}
            </h2>
            <p
              className={`mx-auto mt-2 max-w-md text-sm text-slate-600 ${
                isUrdu ? styles.urduCopy : ""
              }`}
            >
              {setupPending
                ? isUrdu
                  ? "ڈیٹا بیس سیٹ اپ مکمل ہونے کے بعد یہاں اسلامی کہانیاں نظر آئیں گی۔"
                  : "Stories will appear here once the Islamic Stories database migration has been applied and stories are published."
                : isUrdu
                  ? "جلد ہی نئی خوبصورت کہانیاں شامل کی جائیں گی۔ براہ کرم دوسری زبان یا زمرہ چیک کریں۔"
                  : "New stories for this category and language are being prepared. Try switching language or category."}
            </p>
            {category !== "all" && (
              <button
                type="button"
                onClick={() => setCategory("all")}
                className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-emerald-800 px-5 py-2 text-sm font-bold text-white transition hover:bg-emerald-900"
              >
                {isUrdu ? "تمام کہانیاں دیکھیں" : "Show All Categories"}
              </button>
            )}
          </div>
        ) : category === "all" ? (
          <div className="space-y-8">
            {renderSection("quranic", quranicItems)}
            {renderSection("seerah_sahaba", seerahItems)}
          </div>
        ) : (
          renderSection(category, items)
        )}
      </div>
    </IslamicStoriesShell>
  );
}
