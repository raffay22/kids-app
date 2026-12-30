"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clapperboard, Loader2 } from "lucide-react";
import ShortCard from "@/components/shorts/ShortCard";
import ShortsFilters from "@/components/shorts/ShortsFilters";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import { isProUser } from "@/lib/membership";
import {
  FREE_SHORTS_DAILY_LIMIT,
  SHORTS_PAGE_SIZE,
  getShortsVisitSeed,
  readDailyWatchedShortIds,
  readShortsFilters,
  readWatchedShortIds,
  saveShortsFilters,
  saveShortsQueue,
  type ShortAgeGroup,
  type ShortRecord,
  type ShortSortMode,
} from "@/utils/shorts";
import { triggerHaptic } from "@/utils/haptics";
import {
  ADVENTURE_MAX_SHORTS_PER_STEP,
  getAdventureStepShortsWatched,
  triggerAdventureStepComplete,
} from "@/utils/dailyAdventure";

export default function ShortsGrid() {
  const { profile } = useAuth();
  const { activeChild } = useActiveChild();
  const isPaid = isProUser(profile);
  const [categories, setCategories] = useState<string[]>([]);
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<ShortSortMode>("mix");
  const [ageGroup, setAgeGroup] = useState<ShortAgeGroup>("all");
  const [items, setItems] = useState<ShortRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [watchedSet, setWatchedSet] = useState<Set<string>>(new Set());
  const [dailyWatchedCount, setDailyWatchedCount] = useState(0);
  const [initialized, setInitialized] = useState(false);
  const [adventureQuery, setAdventureQuery] = useState("");
  const seedRef = useRef<string>("default");

  // Read persisted filter state + fresh visit seed on every mount
  useEffect(() => {
    const saved = readShortsFilters();
    setCategory(saved.category);
    setSort(saved.sort);
    setAgeGroup(saved.ageGroup);
    seedRef.current = getShortsVisitSeed(activeChild?.id);
    setWatchedSet(new Set(readWatchedShortIds(activeChild?.id)));
    setDailyWatchedCount(readDailyWatchedShortIds(activeChild?.id).length);

    // Silent Today's Adventure tracking: preserve ?adventure=1&step=N and auto-advance if 2 shorts already watched
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("adventure") === "1") {
        const stepNum = Number(params.get("step") ?? "0") || 2;
        setAdventureQuery(`?adventure=1&step=${stepNum}`);
        const watchedInStep = getAdventureStepShortsWatched(stepNum, activeChild?.id);
        if (watchedInStep.length >= ADVENTURE_MAX_SHORTS_PER_STEP) {
          triggerAdventureStepComplete();
        }
      } else {
        setAdventureQuery("");
      }
    }

    setInitialized(true);
  }, [activeChild?.id]);

  const fetchBatch = useCallback(
    async (
      nextOffset: number,
      append: boolean,
      opts: { cat: string; srt: ShortSortMode; age: ShortAgeGroup; fetchCats?: boolean },
    ) => {
      if (append) setLoadingMore(true);
      else setLoading(true);

      try {
        const params = new URLSearchParams({
          category: opts.cat,
          sort: opts.srt,
          age: opts.age,
          offset: String(nextOffset),
          limit: String(SHORTS_PAGE_SIZE),
          seed: seedRef.current,
        });
        if (opts.fetchCats) params.set("includeCategories", "1");

        const watchedIds = readWatchedShortIds(activeChild?.id);
        if (watchedIds.length > 0 && opts.srt === "mix") {
          params.set("watched", watchedIds.join(","));
        }

        const res = await fetch(`/api/shorts?${params.toString()}`, {
          cache: "no-store",
        });
        const data = (await res.json()) as {
          items?: ShortRecord[];
          total?: number;
          hasMore?: boolean;
          categories?: string[];
        };

        if (Array.isArray(data.categories)) {
          setCategories(data.categories);
        }

        const incoming = Array.isArray(data.items) ? data.items : [];
        setTotal(typeof data.total === "number" ? data.total : incoming.length);
        setHasMore(Boolean(data.hasMore));

        setItems((prev) => {
          const merged = append
            ? [...prev, ...incoming.filter((x) => !prev.some((p) => p.id === x.id))]
            : incoming;
          saveShortsQueue(
            merged.map((s) => s.id),
            { category: opts.cat, sort: opts.srt, ageGroup: opts.age },
          );
          return merged;
        });
      } catch {
        if (!append) {
          setItems([]);
          setHasMore(false);
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activeChild?.id],
  );

  // Fetch initial batch whenever filter/sort/age changes
  useEffect(() => {
    if (!initialized) return;
    saveShortsFilters({ category, sort, ageGroup });
    void fetchBatch(0, false, {
      cat: category,
      srt: sort,
      age: ageGroup,
      fetchCats: categories.length === 0,
    });
  }, [initialized, category, sort, ageGroup, fetchBatch, categories.length]);

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="glass-card border-2 border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-fuchsia-50 p-3.5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-indigo-600 sm:text-sm">
              <Clapperboard className="h-4 w-4" aria-hidden />
              Learning Shorts
            </p>
            <h1 className="mt-0.5 text-xl font-black text-slate-800 sm:text-3xl">
              Watch &amp; Learn!
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {total > 0 && (
              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-700">
                {total} {total === 1 ? "video" : "videos"}
              </span>
            )}
            {isPaid ? (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700">
                Unlimited
              </span>
            ) : (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800">
                {Math.max(0, FREE_SHORTS_DAILY_LIMIT - dailyWatchedCount)}/{FREE_SHORTS_DAILY_LIMIT} free today
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 sm:mt-4">
          <ShortsFilters
            categories={categories}
            selectedCategory={category}
            selectedSort={sort}
            selectedAge={ageGroup}
            onCategoryChange={setCategory}
            onSortChange={setSort}
            onAgeChange={setAgeGroup}
          />
        </div>
      </section>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={`short-skel-${i}`}
              className="glass-card animate-pulse overflow-hidden border-2 border-white bg-white p-0"
            >
              <div className="aspect-[9/14] w-full bg-slate-200" />
              <div className="space-y-2 p-3">
                <div className="h-4 w-4/5 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <section className="glass-card p-8 text-center">
          <Clapperboard className="mx-auto h-10 w-10 text-indigo-400" aria-hidden />
          <h2 className="mt-2 text-lg font-extrabold text-slate-800">
            No Learning Shorts here yet
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Try picking another category or age filter, or add shorts in Admin.
          </p>
          {(category !== "all" || ageGroup !== "all") && (
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setAgeGroup("all");
              }}
              className="btn-3d-primary mt-4 px-5 py-2.5 text-sm"
            >
              Show All Shorts
            </button>
          )}
        </section>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {items.map((short) => (
              <ShortCard
                key={short.id}
                short={short}
                watched={watchedSet.has(short.id)}
                hrefQuery={adventureQuery}
              />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loadingMore}
                onClick={() => {
                  triggerHaptic(20);
                  void fetchBatch(items.length, true, {
                    cat: category,
                    srt: sort,
                    age: ageGroup,
                  });
                }}
                className="btn-3d-primary inline-flex items-center gap-2 px-7 py-3 text-sm sm:text-base disabled:opacity-60"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    Loading more…
                  </>
                ) : (
                  "Load more"
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
