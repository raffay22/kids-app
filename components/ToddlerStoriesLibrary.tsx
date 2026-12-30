"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, Home, Lock } from "lucide-react";
import MotionPressable from "@/components/MotionPressable";
import ProUpgradeModal from "@/components/ProUpgradeModal";
import { FREE_STORY_COUNT, useProAccess } from "@/hooks/useProAccess";
import {
  fetchStories,
  getStoryCoverUrl,
  type StoryRecord,
} from "@/utils/iqStories";
import { triggerHaptic } from "@/utils/haptics";
import { appendAdventureQuery } from "@/utils/dailyAdventure";

type ToddlerStoriesLibraryProps = {
  routeLabel: string;
};

type ToddlerSortMode = "new" | "old" | "popular";

const POPULAR_TODDLER_ORDER = [
  "story_toddler_01",
  "story_toddler_03",
  "story_toddler_02",
  "story_toddler_04",
  "story_toddler_05",
  "story_toddler_06",
];

export default function ToddlerStoriesLibrary({ routeLabel }: ToddlerStoriesLibraryProps) {
  const router = useRouter();
  const { isPro } = useProAccess();
  const [lockedTitle, setLockedTitle] = useState<string | null>(null);
  const [stories, setStories] = useState<StoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<ToddlerSortMode>("old");

  const sortedStories = useMemo(() => {
    const withIdx = stories.map((story, originalIndex) => ({ story, originalIndex }));
    if (sortBy === "new") {
      return [...withIdx].reverse();
    }
    if (sortBy === "popular") {
      return [...withIdx].sort((a, b) => {
        const ai = POPULAR_TODDLER_ORDER.indexOf(a.story.story_id);
        const bi = POPULAR_TODDLER_ORDER.indexOf(b.story.story_id);
        const rankA = ai === -1 ? 999 + a.originalIndex : ai;
        const rankB = bi === -1 ? 999 + b.originalIndex : bi;
        return rankA - rankB;
      });
    }
    return withIdx;
  }, [stories, sortBy]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const list = await fetchStories("1-3");
      setStories(list);
      setLoading(false);
    };
    void load();
  }, []);

  const openStory = (story: StoryRecord, index: number) => {
    triggerHaptic(30);
    if (!isPro && index >= FREE_STORY_COUNT) {
      setLockedTitle(story.title);
      return;
    }
    router.push(appendAdventureQuery(`/games/stories/toddlers/${story.story_id}`));
  };

  if (loading) {
    return (
      <div className="space-y-5" aria-label="Loading toddler stories">
        <section className="kid-card animate-pulse border-sky-100 bg-sky-50/70 p-5">
          <div className="h-4 w-32 rounded bg-sky-200" />
          <div className="mt-2 h-7 w-48 rounded bg-slate-200" />
          <div className="mt-2 h-4 w-64 rounded bg-slate-100" />
        </section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={`tod-skel-${n}`}
              className="kid-card animate-pulse overflow-hidden border-sky-100 bg-white p-0 shadow-md"
            >
              <div className="aspect-video w-full bg-sky-100" />
              <div className="space-y-2 p-4">
                <div className="h-5 w-3/4 rounded bg-slate-200" />
                <div className="h-3.5 w-1/3 rounded bg-sky-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-5">
      <section className="rounded-2xl border-2 border-sky-200 bg-gradient-to-r from-sky-50 via-white to-cyan-50 px-3.5 py-2.5 shadow-sm sm:kid-card sm:p-5">
        <p className="hidden items-center gap-1.5 text-sm font-bold uppercase text-sky-600 sm:flex">
          <BookOpen className="h-4 w-4" aria-hidden />
          {routeLabel}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-base font-bold text-slate-800 sm:mt-1 sm:text-3xl">
            Pick a story
          </h1>
          <div className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-white/90 p-0.5 shadow-sm">
            {(
              [
                { id: "new", label: "New" },
                { id: "old", label: "Old" },
                { id: "popular", label: "Popular" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  setSortBy(opt.id);
                }}
                aria-pressed={sortBy === opt.id}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  sortBy === opt.id
                    ? "bg-sky-500 text-white shadow-sm"
                    : "text-slate-600 hover:bg-sky-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-1 hidden text-base text-slate-600 sm:block">
          Tap a cover to jump into that adventure.
        </p>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {sortedStories.map(({ story, originalIndex }, displayIdx) => {
          const cover = getStoryCoverUrl(story);
          const isLocked = !isPro && originalIndex >= FREE_STORY_COUNT;
          return (
            <motion.button
              key={story.story_id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: displayIdx * 0.04, type: "spring", stiffness: 380, damping: 24 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => openStory(story, originalIndex)}
              className="kid-card relative overflow-hidden border-sky-200 bg-white p-0 text-left shadow-lg"
            >
              <div className="relative aspect-video w-full bg-gradient-to-br from-sky-200 to-cyan-300">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cover}
                    alt=""
                    className={`h-full w-full object-cover ${isLocked ? "opacity-75" : ""}`}
                    onError={(event) => {
                      (event.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : null}
                {isLocked && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border-2 border-amber-200 bg-gradient-to-r from-amber-400 to-yellow-500 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-amber-950 shadow-md">
                    <Lock className="h-3.5 w-3.5" aria-hidden />
                    Pro 🔒
                  </span>
                )}
              </div>
              <div className="space-y-1 p-4">
                <h2 className="text-lg font-bold text-slate-800">{story.title}</h2>
                <p className="text-sm font-semibold capitalize text-sky-600">{story.theme}</p>
              </div>
            </motion.button>
          );
        })}
      </div>

      <ProUpgradeModal
        open={Boolean(lockedTitle)}
        onClose={() => setLockedTitle(null)}
        title={`Unlock "${lockedTitle ?? "Toddler Story"}"`}
        description="Stories 1–6 are permanently free! Upgrade to Growva Junior Pro to unlock Stories 7+ and every new toddler story added."
      />

      <MotionPressable
        onClick={() => router.push("/")}
        ariaLabel="Go to homepage"
        className="mx-auto flex items-center justify-center gap-1.5 rounded-xl border-b-2 border-sky-300 bg-sky-500 px-4 py-2 text-xs font-bold text-white shadow-md sm:gap-2 sm:rounded-2xl sm:border-b-4 sm:px-5 sm:py-3 sm:text-base sm:shadow-lg"
      >
        <Home className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
        Home
      </MotionPressable>
    </div>
  );
}
