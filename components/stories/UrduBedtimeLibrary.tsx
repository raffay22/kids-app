"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Film, Home, Moon, Sparkles, Volume2 } from "lucide-react";
import {
  ONE_PAGE_URDU_STORIES,
  URDU_ANIMATED_STORIES,
} from "@/utils/onePageBedtimeStories";

type UrduFilter = "all" | "one-page" | "animated";

export default function UrduBedtimeLibrary() {
  const [filter, setFilter] = useState<UrduFilter>("all");
  const [adventureQuery, setAdventureQuery] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("adventure") === "1") {
      const step = params.get("step");
      setAdventureQuery(
        `?adventure=1${step ? `&step=${encodeURIComponent(step)}` : ""}`,
      );
    }
  }, []);

  const showOnePage = filter === "all" || filter === "one-page";
  const showAnimated = filter === "all" || filter === "animated";

  return (
    <div className="space-y-6 pb-8">
      <section className="kid-card border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-amber-50 p-5 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-sm font-extrabold uppercase text-emerald-700">
            <Moon className="h-4 w-4" aria-hidden />
            Urdu Bedtime Stories
          </p>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
            100% Free · 9 Stories
          </span>
        </div>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-800 sm:text-3xl">
          Urdu Bedtime Stories · اردو کہانیاں
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-600 sm:text-base">
          Cozy Urdu moral tales with gentle narration — One-Page Bedtime Stories and complete animated storybooks.
        </p>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Urdu story style filter">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            onClick={() => setFilter("all")}
            className={`rounded-2xl border-b-4 px-4 py-2 text-xs font-extrabold sm:text-sm ${
              filter === "all"
                ? "border-emerald-700 bg-emerald-600 text-white"
                : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            All Stories (9)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "one-page"}
            onClick={() => setFilter("one-page")}
            className={`rounded-2xl border-b-4 px-4 py-2 text-xs font-extrabold sm:text-sm ${
              filter === "one-page"
                ? "border-indigo-700 bg-indigo-600 text-white"
                : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            📖 One-Page Bedtime Stories (6)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === "animated"}
            onClick={() => setFilter("animated")}
            className={`rounded-2xl border-b-4 px-4 py-2 text-xs font-extrabold sm:text-sm ${
              filter === "animated"
                ? "border-rose-700 bg-rose-600 text-white"
                : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            🎬 Animated Storybooks (3)
          </button>
        </div>
      </section>

      {showOnePage && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-600" aria-hidden />
            <h2 className="text-lg font-extrabold text-slate-800 sm:text-xl">
              One-Page Bedtime Stories (ایک صفحے کی اردو کہانیاں)
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ONE_PAGE_URDU_STORIES.map((story) => (
              <Link
                key={story.story_id}
                href={`/urdu-stories/${story.story_id}${adventureQuery}`}
                className="kid-card group overflow-hidden border-indigo-200 bg-white p-0 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-amber-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={story.image_url}
                    alt={story.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-indigo-600/95 px-2.5 py-1 text-[11px] font-extrabold text-white shadow">
                    <Sparkles className="h-3 w-3" aria-hidden />
                    One-Page Bedtime Stories
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-bold text-white">
                    <Volume2 className="h-3 w-3" aria-hidden />
                    {story.duration_seconds}s Audio
                  </span>
                </div>

                <div className="space-y-1.5 p-4">
                  <h3
                    dir="rtl"
                    lang="ur"
                    className="text-right text-lg font-extrabold text-slate-800"
                  >
                    {story.title}
                  </h3>
                  {story.subtitle ? (
                    <p className="text-xs font-semibold text-indigo-600">{story.subtitle}</p>
                  ) : null}
                  <p
                    dir="rtl"
                    lang="ur"
                    className="text-right text-xs font-medium leading-relaxed text-slate-600"
                  >
                    {story.blurb}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {showAnimated && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Film className="h-5 w-5 text-rose-600" aria-hidden />
            <h2 className="text-lg font-extrabold text-slate-800 sm:text-xl">
              Animated Urdu Storybooks (مکمل ویڈیو کہانیاں)
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {URDU_ANIMATED_STORIES.map((story) => (
              <Link
                key={story.story_id}
                href={`/urdu-stories/${story.story_id}${adventureQuery}`}
                className="kid-card group overflow-hidden border-rose-200 bg-white p-0 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                <div
                  className={`relative flex aspect-video w-full flex-col items-center justify-center bg-gradient-to-br ${story.accent_gradient} p-4 text-center text-white`}
                >
                  <Moon className="mb-2 h-9 w-9 opacity-95 drop-shadow" aria-hidden />
                  <p dir="rtl" lang="ur" className="text-lg font-extrabold leading-snug drop-shadow">
                    {story.title_ur}
                  </p>
                  <span className="mt-2 rounded-full bg-white/25 px-3 py-0.5 text-xs font-bold backdrop-blur-sm">
                    🎬 Video · 2 min
                  </span>
                </div>

                <div className="space-y-1.5 p-4">
                  <p className="text-xs font-bold text-rose-600">{story.title_en}</p>
                  <p
                    dir="rtl"
                    lang="ur"
                    className="text-right text-xs font-medium leading-relaxed text-slate-600"
                  >
                    {story.blurb}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="flex justify-center pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-sky-300 bg-sky-500 px-6 py-3 text-base font-bold text-white shadow-lg"
        >
          <Home className="h-5 w-5" aria-hidden />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
