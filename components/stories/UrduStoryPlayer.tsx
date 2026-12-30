"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Home, Moon } from "lucide-react";
import OnePageStoryPlayer from "@/components/stories/OnePageStoryPlayer";
import {
  getOnePageUrduStory,
  getUrduAnimatedStory,
  ONE_PAGE_URDU_STORIES,
  URDU_ANIMATED_STORIES,
} from "@/utils/onePageBedtimeStories";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import {
  isInAdventureModeUrl,
  triggerAdventureStepComplete,
} from "@/utils/dailyAdventure";
import { recordStoryCompleted } from "@/utils/trophies";

export default function UrduStoryPlayer({ storyId }: { storyId: string }) {
  const { user } = useAuth();
  const { activeChild } = useActiveChild();
  const [adventureQuery, setAdventureQuery] = useState("");
  const adventureCompletedRef = useRef(false);

  useEffect(() => {
    adventureCompletedRef.current = false;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("adventure") === "1") {
      const step = params.get("step");
      setAdventureQuery(
        `?adventure=1${step ? `&step=${encodeURIComponent(step)}` : ""}`,
      );
    }
  }, [storyId]);

  const finishAdventureIfActive = useCallback(() => {
    if (adventureCompletedRef.current || !isInAdventureModeUrl()) return;
    adventureCompletedRef.current = true;
    window.setTimeout(() => {
      triggerAdventureStepComplete();
    }, 700);
  }, []);

  const onePage = getOnePageUrduStory(storyId);
  if (onePage) {
    const idx = ONE_PAGE_URDU_STORIES.findIndex((s) => s.story_id === storyId);
    const nextOnePage =
      idx >= 0 && idx + 1 < ONE_PAGE_URDU_STORIES.length
        ? ONE_PAGE_URDU_STORIES[idx + 1]
        : null;

    return (
      <OnePageStoryPlayer
        story={onePage}
        backHref={`/urdu-stories${adventureQuery}`}
        backLabel="All Urdu Stories"
        nextHref={
          nextOnePage
            ? `/urdu-stories/${nextOnePage.story_id}${adventureQuery}`
            : null
        }
        nextLabel={nextOnePage ? `Next: ${nextOnePage.title}` : null}
        onComplete={() => {
          void recordStoryCompleted(`urdu:${onePage.story_id}`, {
            userId: user?.id,
            childId: activeChild?.id,
            existingTrophies: activeChild?.unlocked_trophies,
          });
          finishAdventureIfActive();
        }}
      />
    );
  }

  const animated = getUrduAnimatedStory(storyId);
  if (!animated) {
    return (
      <div className="kid-card space-y-4 border-rose-200 bg-white p-6 text-center">
        <p className="text-lg font-bold text-slate-800">Urdu story not found</p>
        <Link
          href="/urdu-stories"
          className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          All Urdu Stories
        </Link>
      </div>
    );
  }

  const animIdx = URDU_ANIMATED_STORIES.findIndex((s) => s.story_id === storyId);
  const nextAnim =
    animIdx >= 0 && animIdx + 1 < URDU_ANIMATED_STORIES.length
      ? URDU_ANIMATED_STORIES[animIdx + 1]
      : null;

  return (
    <div className="space-y-4">
      <section className="kid-card border-rose-200 bg-gradient-to-r from-rose-50 via-white to-amber-50 p-4 sm:p-5">
        <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-rose-600">
          <Moon className="h-4 w-4" aria-hidden />
          Urdu Animated Storybook
        </p>
        <h1 dir="rtl" lang="ur" className="mt-1 text-right text-xl font-extrabold text-slate-800 sm:text-3xl">
          {animated.title_ur}
        </h1>
        <p className="text-xs font-semibold text-slate-500 sm:text-sm">{animated.title_en}</p>
        <p dir="rtl" lang="ur" className="mt-1 text-right text-sm font-bold text-amber-900">
          سبق: {animated.moral}
        </p>
      </section>

      <div className="kid-card overflow-hidden border-slate-200 bg-slate-950 p-0 shadow-xl">
        <video
          key={animated.video_url}
          src={animated.video_url}
          controls
          playsInline
          preload="metadata"
          className="aspect-video w-full bg-black object-contain"
          onEnded={() => {
            void recordStoryCompleted(`urdu:${animated.story_id}`, {
              userId: user?.id,
              childId: activeChild?.id,
              existingTrophies: activeChild?.unlocked_trophies,
            });
            finishAdventureIfActive();
          }}
        />
      </div>

      <nav
        aria-label="Urdu story navigation"
        className={`grid gap-2 sm:gap-3 ${nextAnim ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2"}`}
      >
        <Link
          href={`/urdu-stories${adventureQuery}`}
          className="flex items-center justify-center gap-1.5 rounded-2xl border-b-4 border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-md"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          All Urdu Stories
        </Link>
        {nextAnim ? (
          <Link
            href={`/urdu-stories/${nextAnim.story_id}${adventureQuery}`}
            className="flex items-center justify-center gap-1.5 rounded-2xl border-b-4 border-rose-700 bg-rose-600 px-4 py-3 text-sm font-extrabold text-white shadow-md"
          >
            Next Story
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        ) : null}
        <Link
          href="/"
          className="flex items-center justify-center gap-1.5 rounded-2xl border-b-4 border-indigo-300 bg-indigo-500 px-4 py-3 text-sm font-bold text-white shadow-md"
        >
          <Home className="h-4 w-4" aria-hidden />
          Home
        </Link>
      </nav>
    </div>
  );
}
