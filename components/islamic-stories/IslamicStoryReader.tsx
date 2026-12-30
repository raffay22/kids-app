"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Film,
  Languages,
  Sparkles,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  type IslamicStoryDetail,
} from "@/lib/islamic-stories/types";
import {
  isInAdventureModeUrl,
  triggerAdventureStepComplete,
} from "@/utils/dailyAdventure";
import IslamicStoriesShell from "./IslamicStoriesShell";
import styles from "./islamicStories.module.css";

type IslamicStoryReaderProps = {
  story: IslamicStoryDetail;
};

export default function IslamicStoryReader({ story }: IslamicStoryReaderProps) {
  const moralRef = useRef<HTMLElement | null>(null);
  const completedAdventureRef = useRef(false);
  const isUrdu = story.language === "ur";

  useEffect(() => {
    if (!isInAdventureModeUrl() || !moralRef.current) return;
    let timer: number | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !completedAdventureRef.current) {
          completedAdventureRef.current = true;
          timer = window.setTimeout(() => {
            triggerAdventureStepComplete();
          }, 1500);
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(moralRef.current);
    return () => {
      observer.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, [story.slug]);
  const catLabel = isUrdu
    ? CATEGORY_LABELS[story.category].ur
    : CATEGORY_LABELS[story.category].en;

  const altLanguage = isUrdu ? "en" : "ur";
  const hasAltLanguage = story.published_languages.includes(altLanguage);

  const orderedPages = [...story.pages].sort(
    (a, b) => a.page_number - b.page_number,
  );

  return (
    <IslamicStoriesShell
      activeTab="read"
      language={story.language}
      languageHrefBuilder={(targetLang) =>
        `/islamic-stories/read/${story.slug}?lang=${targetLang}`
      }
    >
      <article dir={isUrdu ? "rtl" : "ltr"} className="space-y-6">
        {/* Story Top Action & Title Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/islamic-stories/read?lang=${story.language}&category=${story.category}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-200 bg-white px-4 py-2 text-sm font-bold text-emerald-900 shadow-sm transition hover:bg-amber-50"
          >
            <ArrowLeft
              className={`h-4 w-4 ${isUrdu ? "rotate-180" : ""}`}
              aria-hidden
            />
            <span>{isUrdu ? "تمام کہانیاں" : "All Stories"}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {hasAltLanguage && (
              <Link
                href={`/islamic-stories/read/${story.slug}?lang=${altLanguage}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-900 transition hover:bg-emerald-100"
              >
                <Languages className="h-4 w-4" aria-hidden />
                <span>
                  {altLanguage === "ur" ? "اردو میں پڑھیں" : "Read in English"}
                </span>
              </Link>
            )}

            <Link
              href={`/islamic-stories/videos/${story.slug}?lang=${story.language}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-sm font-extrabold text-white shadow-sm transition hover:bg-amber-700"
            >
              <Film className="h-4 w-4" aria-hidden />
              <span>
                {isUrdu ? "ویڈیو کہانی سنیں" : "Watch & Listen Video"}
              </span>
            </Link>
          </div>
        </div>

        <header
          className={`${styles.heroBanner} rounded-3xl p-6 text-white shadow-md sm:p-8`}
        >
          <div className="relative z-10 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-white/10 px-3 py-1 text-xs font-bold text-amber-200">
              <BookOpen className="h-3.5 w-3.5" aria-hidden />
              {catLabel}
            </span>
            <h1
              className={`text-2xl font-black text-amber-50 sm:text-4xl ${
                isUrdu ? styles.urduCopy : "leading-tight"
              }`}
            >
              {story.title}
            </h1>
          </div>
        </header>

        {/* Notebook-Style Pages (Page 1 followed by Page 2 where present) */}
        <div className="space-y-6">
          {orderedPages.map((page) => (
            <section
              key={page.id}
              aria-label={`Page ${page.page_number}`}
              className={`${styles.pageCard} overflow-hidden rounded-3xl p-4 sm:p-6`}
            >
              <div className="mb-4 flex items-center justify-between border-b border-amber-200/80 pb-2">
                <span className="rounded-full bg-emerald-800 px-3.5 py-1 text-xs font-extrabold text-amber-100">
                  {isUrdu
                    ? `صفحہ ${page.page_number}`
                    : `Page ${page.page_number}`}
                </span>
                <span className="text-xs font-bold text-amber-800">
                  {`${page.page_number} / ${orderedPages.length}`}
                </span>
              </div>

              <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                <div className="overflow-hidden rounded-2xl border border-amber-200/80 bg-amber-50/60 lg:col-span-6">
                  {page.image_url ? (
                    <img
                      src={page.image_url}
                      alt={`${story.title} — Page ${page.page_number}`}
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full object-contain"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center p-6 text-center text-sm font-bold text-emerald-900/70">
                      {isUrdu
                        ? "صفحہ کی تصویر جلد دستیاب ہوگی"
                        : "Story illustration unavailable"}
                    </div>
                  )}
                </div>

                <div
                  className={`${styles.notebookText} rounded-2xl border border-amber-200/60 bg-white/85 p-5 lg:col-span-6`}
                >
                  <p
                    className={`whitespace-pre-line text-base text-slate-800 sm:text-lg ${
                      isUrdu ? `${styles.urduCopy} text-xl sm:text-2xl` : "leading-9"
                    }`}
                  >
                    {page.exact_page_text}
                  </p>
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* Dedicated Moral Section */}
        <section
          ref={moralRef}
          aria-label={isUrdu ? "اخلاقی سبق" : "Moral of the Story"}
          className="rounded-3xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-6 shadow-sm"
        >
          <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-emerald-800">
            <Sparkles className="h-5 w-5 text-amber-600" aria-hidden />
            <span>{isUrdu ? "اخلاقی سبق" : "Moral of the Story"}</span>
          </div>
          <p
            className={`mt-3 text-base font-bold text-emerald-950 sm:text-xl ${
              isUrdu ? `${styles.urduCopy} text-xl sm:text-2xl` : "leading-relaxed"
            }`}
          >
            {story.moral}
          </p>
        </section>
      </article>
    </IslamicStoriesShell>
  );
}
