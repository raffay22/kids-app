"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Crown,
  Pause,
  Play,
  RotateCcw,
  Star,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import { isProUser } from "@/lib/membership";
import { createClient } from "@/utils/supabase/client";
import { handleGuestAward } from "@/utils/awardProgress";
import { burstConfetti, playDing } from "@/utils/celebrate";
import { triggerHaptic } from "@/utils/haptics";
import { stopKidsSpeech } from "@/utils/speech";
import {
  ADVENTURE_MAX_SHORTS_PER_STEP,
  getAdventureStepShortsWatched,
  recordAdventureStepShortWatched,
  triggerAdventureStepComplete,
} from "@/utils/dailyAdventure";
import {
  FREE_SHORTS_DAILY_LIMIT,
  formatCategoryLabel,
  isShortBlockedByFreeDailyLimit,
  markShortWatched,
  readShortsQueue,
  recordDailyShortWatch,
  type ShortRecord,
} from "@/utils/shorts";
import type { YTPlayerEvent, YTPlayerInstance } from "@/types/youtube";

type ShortPlayerProps = {
  shortId: string;
};

const STARS_PER_SHORT_WATCH = 2;

declare global {
  interface Window {
    __shortsYtPromise?: Promise<void>;
  }
}

function loadYouTubeApiOnDemand(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (window.__shortsYtPromise) return window.__shortsYtPromise;

  window.__shortsYtPromise = new Promise<void>((resolve) => {
    const existing = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]',
    );
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === "function") prev();
      resolve();
    };
    if (!existing) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return window.__shortsYtPromise;
}

export default function ShortPlayer({ shortId }: ShortPlayerProps) {
  const router = useRouter();
  const { user, profile, refreshProfile } = useAuth();
  const { activeChild, refreshChildren } = useActiveChild();
  const isPaid = isProUser(profile);

  const [short, setShort] = useState<ShortRecord | null>(null);
  const [fallbackIds, setFallbackIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [starEarned, setStarEarned] = useState(false);
  const [dailyLimitReached, setDailyLimitReached] = useState(false);
  const [origin, setOrigin] = useState("");
  const [adventureStepNum, setAdventureStepNum] = useState<number | null>(null);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const viewCountedRef = useRef(false);
  const rewardAwardedRef = useRef(false);
  const adventureAutoShiftedRef = useRef(false);
  const adventureStepRef = useRef<number | null>(null);
  const activeChildIdRef = useRef<string | undefined>(activeChild?.id);

  useEffect(() => {
    activeChildIdRef.current = activeChild?.id;
  }, [activeChild?.id]);

  // Lock page scroll on the player page (NO swipe / NO scroll feed — buttons only)
  useEffect(() => {
    setOrigin(window.location.origin);
    stopKidsSpeech();
    const params = new URLSearchParams(window.location.search);
    if (params.get("adventure") === "1") {
      const parsed = Number(params.get("step") ?? "0");
      const resolved = Number.isInteger(parsed) && parsed >= 1 && parsed <= 6 ? parsed : 2;
      adventureStepRef.current = resolved;
      setAdventureStepNum(resolved);
    } else {
      adventureStepRef.current = null;
      setAdventureStepNum(null);
    }
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, []);

  // Check free daily limit (6 videos/day for free, unlimited for paid)
  useEffect(() => {
    setDailyLimitReached(
      isShortBlockedByFreeDailyLimit(shortId, isPaid, activeChild?.id),
    );
  }, [shortId, isPaid, activeChild?.id]);

  // Load short record
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setEnded(false);
    setIsPlaying(false);
    setStarEarned(false);
    viewCountedRef.current = false;
    rewardAwardedRef.current = false;

    (async () => {
      try {
        const res = await fetch(`/api/shorts/${encodeURIComponent(shortId)}`, {
          cache: "no-store",
        });
        if (!res.ok) {
          if (!cancelled) setShort(null);
          return;
        }
        const data = (await res.json()) as {
          short: ShortRecord | null;
          fallbackIds?: string[];
        };
        if (cancelled) return;
        setShort(data.short);
        setFallbackIds(Array.isArray(data.fallbackIds) ? data.fallbackIds : []);
      } catch {
        if (!cancelled) setShort(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [shortId]);

  // Compute Previous / Next strictly from current filtered queue (looping at ends)
  const { prevId, nextId } = useMemo(() => {
    const queue = readShortsQueue();
    const ids =
      queue && queue.ids.length > 0 && queue.ids.includes(shortId)
        ? queue.ids
        : fallbackIds.length > 0
          ? fallbackIds
          : [shortId];

    const idx = ids.indexOf(shortId);
    if (idx === -1 || ids.length <= 1) {
      return { prevId: null, nextId: null };
    }
    const prev = ids[(idx - 1 + ids.length) % ids.length];
    const next = ids[(idx + 1) % ids.length];
    return { prevId: prev, nextId: next };
  }, [shortId, fallbackIds]);

  const recordViewOnce = useCallback(
    async (id: string) => {
      if (viewCountedRef.current) return;
      viewCountedRef.current = true;
      markShortWatched(id, activeChild?.id);
      recordDailyShortWatch(id, activeChild?.id);
      if (adventureStepNum !== null) {
        recordAdventureStepShortWatched(id, adventureStepNum, activeChild?.id);
      }
      try {
        const supabase = createClient();
        await supabase.rpc("increment_short_view", { short_id: id });
      } catch {
        // ignore offline
      }
    },
    [activeChild?.id, adventureStepNum],
  );

  const awardWatchStarOnce = useCallback(async () => {
    if (rewardAwardedRef.current) return;
    rewardAwardedRef.current = true;
    setStarEarned(true);
    playDing();
    burstConfetti();

    if (
      handleGuestAward({
        userId: user?.id,
        childId: activeChild?.id,
        deltaStars: STARS_PER_SHORT_WATCH,
      })
    ) {
      return;
    }

    if (!user || !activeChild) return;
    try {
      const supabase = createClient();
      await supabase
        .from("children")
        .update({ stars: (activeChild.stars ?? 0) + STARS_PER_SHORT_WATCH })
        .eq("id", activeChild.id);
      await refreshChildren();
      await refreshProfile();
    } catch {
      // ignore offline
    }
  }, [activeChild, refreshChildren, refreshProfile, user]);

  // Attach YouTube IFrame Player API to our sandboxed privacy-domain iframe
  useEffect(() => {
    if (!short || !origin) return;
    let cancelled = false;

    void loadYouTubeApiOnDemand().then(() => {
      if (cancelled || !iframeRef.current || !window.YT?.Player) return;

      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }

      try {
        playerRef.current = new window.YT.Player(iframeRef.current, {
          events: {
            onStateChange: (event: YTPlayerEvent) => {
              if (cancelled) return;
              // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
              if (event.data === 1) {
                setIsPlaying(true);
                setEnded(false);
                void recordViewOnce(short.id);
              } else if (event.data === 2) {
                setIsPlaying(false);
              } else if (event.data === 0) {
                setIsPlaying(false);
                setEnded(true);
                void awardWatchStarOnce();

                // Silent Today's Adventure rule: max 2 shorts per adventure step, then auto-shift to next step (no text shown)
                const stepNum = adventureStepRef.current;
                if (stepNum !== null && !adventureAutoShiftedRef.current) {
                  const count = recordAdventureStepShortWatched(
                    short.id,
                    stepNum,
                    activeChildIdRef.current,
                  );
                  if (count >= ADVENTURE_MAX_SHORTS_PER_STEP) {
                    adventureAutoShiftedRef.current = true;
                    window.setTimeout(() => {
                      triggerAdventureStepComplete();
                    }, 900);
                  }
                }
              }
            },
          },
        });
      } catch {
        // ignore init errors
      }
    });

    return () => {
      cancelled = true;
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
    };
  }, [short, origin, recordViewOnce, awardWatchStarOnce]);

  const handlePlayPause = () => {
    triggerHaptic(20);
    const p = playerRef.current;
    if (!p) return;
    try {
      if (isPlaying) {
        p.pauseVideo();
      } else {
        setEnded(false);
        p.playVideo();
      }
    } catch {
      // ignore
    }
  };

  const handleReplay = () => {
    triggerHaptic(20);
    const p = playerRef.current;
    setEnded(false);
    if (!p) return;
    try {
      p.seekTo(0, true);
      p.playVideo();
    } catch {
      // ignore
    }
  };

  const adventureQuery =
    adventureStepNum !== null ? `?adventure=1&step=${adventureStepNum}` : "";

  const goPrev = () => {
    if (!prevId) return;
    triggerHaptic(20);
    router.push(`/shorts/${prevId}${adventureQuery}`);
  };

  const goNext = () => {
    triggerHaptic(20);
    // Hidden Adventure rule: if 2 shorts have already been watched in this step, silently shift to next Adventure step
    if (adventureStepNum !== null && short) {
      const existingCount = getAdventureStepShortsWatched(
        adventureStepNum,
        activeChild?.id,
      ).length;
      const count = viewCountedRef.current
        ? recordAdventureStepShortWatched(short.id, adventureStepNum, activeChild?.id)
        : existingCount;
      if (count >= ADVENTURE_MAX_SHORTS_PER_STEP) {
        if (!adventureAutoShiftedRef.current) {
          adventureAutoShiftedRef.current = true;
          triggerAdventureStepComplete();
        }
        return;
      }
    }
    if (!nextId) return;
    router.push(`/shorts/${nextId}${adventureQuery}`);
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100dvh-5.5rem)] items-center justify-center">
        <div className="glass-card px-6 py-4 text-sm font-bold text-slate-600">
          Loading Learning Short…
        </div>
      </div>
    );
  }

  if (!short) {
    return (
      <div className="flex h-[calc(100dvh-5.5rem)] flex-col items-center justify-center gap-4 text-center">
        <p className="text-lg font-extrabold text-slate-800">Video not found</p>
        <button
          type="button"
          onClick={() => router.push(`/shorts${adventureQuery}`)}
          className="btn-3d-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to Learning Shorts
        </button>
      </div>
    );
  }

  if (dailyLimitReached) {
    return (
      <div className="mx-auto flex h-[calc(100dvh-5.5rem)] max-w-sm flex-col items-center justify-center px-3 text-center">
        <div className="glass-card flex w-full flex-col items-center gap-3 border-2 border-amber-200 bg-gradient-to-b from-amber-50 via-white to-indigo-50 p-5 shadow-xl">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-500">
            <Crown className="h-8 w-8" aria-hidden />
          </div>
          <h2 className="text-lg font-black text-slate-800">
            {FREE_SHORTS_DAILY_LIMIT} Free Shorts Watched Today!
          </h2>
          <p className="text-xs font-semibold text-slate-600 sm:text-sm">
            Free accounts can watch up to {FREE_SHORTS_DAILY_LIMIT} Learning Shorts per day. Upgrade to Pro for unlimited Shorts every day!
          </p>
          <div className="mt-1 flex w-full flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(20);
                router.push("/upgrade");
              }}
              className="btn-3d-primary flex w-full items-center justify-center gap-2 py-2.5 text-xs sm:text-sm"
            >
              <Crown className="h-4 w-4" aria-hidden />
              Unlock Unlimited Shorts
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(15);
                router.push("/shorts");
              }}
              className="btn-3d-white flex w-full items-center justify-center gap-2 py-2 text-xs text-slate-700 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back to Shorts
            </button>
          </div>
        </div>
      </div>
    );
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${short.youtube_id}?enablejsapi=1&controls=0&rel=0&fs=0&disablekb=1&playsinline=1&iv_load_policy=3&autoplay=0${
    origin ? `&origin=${encodeURIComponent(origin)}` : ""
  }`;

  return (
    <div className="fixed inset-0 z-40 flex h-[100dvh] w-full flex-col overflow-hidden bg-black md:static md:z-auto md:mx-auto md:h-[calc(100dvh-5.25rem)] md:max-w-md md:items-center md:justify-between md:gap-2 md:bg-transparent md:pb-1">
      {/* Top bar: hidden on mobile for full YouTube Shorts video view, visible on desktop */}
      <div className="hidden w-full shrink-0 items-center justify-between gap-2 md:flex">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            router.push(`/shorts${adventureQuery}`);
          }}
          aria-label="Back to Learning Shorts list"
          className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-white bg-white/95 px-4 py-2 text-sm font-extrabold text-slate-700 shadow-md transition hover:bg-slate-50 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back
        </button>

        <div className="min-w-0 flex-1 text-center">
          <p className="truncate text-base font-extrabold text-slate-800">
            {short.title}
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-indigo-100 px-2.5 py-1 text-[11px] font-extrabold text-indigo-700">
          {formatCategoryLabel(short.category)}
        </span>
      </div>

      {/* Full-screen vertical player on mobile; centered 9:16 card on desktop */}
      <div className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden bg-black md:bg-transparent">
        {!ended ? (
          <div className="relative h-full w-full overflow-hidden bg-black md:aspect-[9/16] md:h-full md:max-h-[68dvh] md:w-auto md:rounded-3xl md:border-4 md:border-white md:shadow-2xl">
            <iframe
              ref={iframeRef}
              key={short.youtube_id}
              src={embedUrl}
              title={short.title}
              className="absolute inset-0 h-full w-full border-0"
              sandbox="allow-scripts allow-same-origin"
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : (
          /* Calm end card shown ONLY after video finishes (Autoplay next: OFF) */
          <div className="glass-card mx-4 flex max-h-[82dvh] w-full max-w-sm flex-col items-center justify-center gap-3 border-2 border-indigo-200 bg-gradient-to-b from-indigo-50 via-white to-amber-50 p-5 text-center shadow-2xl md:mx-0 md:aspect-[9/16] md:h-full md:max-h-[68dvh] md:w-auto md:max-w-none md:gap-4 md:border-4 md:p-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-500 shadow-inner md:h-16 md:w-16">
              <Star className="h-8 w-8 fill-amber-400 text-amber-500 md:h-9 md:w-9" aria-hidden />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-800 md:text-xl">Great Watching!</h2>
              {starEarned && (
                <p className="mt-1 text-xs font-extrabold text-amber-600 md:text-sm">
                  +{STARS_PER_SHORT_WATCH} stars earned!
                </p>
              )}
              <p className="mt-1 hidden text-xs font-semibold text-slate-500 md:block">
                {short.title}
              </p>
            </div>
            <div className="flex w-full flex-col gap-2 pt-1 md:gap-2.5 md:pt-2">
              <button
                type="button"
                onClick={handleReplay}
                className="btn-3d-white flex w-full items-center justify-center gap-1.5 py-2 text-xs text-indigo-700 md:gap-2 md:py-2.5 md:text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5 md:h-4 md:w-4" aria-hidden />
                Replay
              </button>
              {nextId && (
                <button
                  type="button"
                  onClick={goNext}
                  className="btn-3d-primary flex w-full items-center justify-center gap-1.5 py-2 text-xs md:gap-2 md:py-2.5 md:text-sm"
                >
                  Next Video
                  <ChevronRight className="h-3.5 w-3.5 md:h-4 md:w-4" aria-hidden />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Sleek bottom bar on mobile (never clipped); rounded card controls on desktop */}
      <div className="flex w-full shrink-0 items-center justify-center gap-1.5 border-t border-white/10 bg-slate-950/95 px-2.5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:glass-card md:gap-3 md:rounded-2xl md:border-2 md:border-white md:bg-white/95 md:p-3 md:shadow-xl">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            router.push(`/shorts${adventureQuery}`);
          }}
          aria-label="Back to Learning Shorts"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-slate-800 text-white shadow transition active:scale-95 md:hidden"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </button>

        <button
          type="button"
          onClick={goPrev}
          disabled={!prevId}
          aria-label="Previous video"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-slate-800 text-white shadow transition active:translate-y-0.5 disabled:opacity-40 md:h-12 md:w-12 md:rounded-2xl md:border-0 md:border-b-4 md:border-slate-300 md:bg-slate-100 md:text-slate-700"
        >
          <ChevronLeft className="h-4 w-4 md:h-6 md:w-6" aria-hidden />
        </button>

        <button
          type="button"
          onClick={handlePlayPause}
          aria-label={isPlaying ? "Pause video" : "Play video"}
          className="btn-3d-primary flex h-9 flex-1 items-center justify-center gap-1.5 px-3 text-xs md:h-12 md:gap-2 md:px-4 md:text-base"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4 md:h-5 md:w-5" aria-hidden />
              Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-white md:h-5 md:w-5" aria-hidden />
              Play
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReplay}
          aria-label="Replay video"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/20 text-amber-200 shadow transition active:translate-y-0.5 md:h-12 md:w-12 md:rounded-2xl md:border-0 md:border-b-4 md:border-amber-400 md:bg-amber-100 md:text-amber-900"
        >
          <RotateCcw className="h-4 w-4 md:h-5 md:w-5" aria-hidden />
        </button>

        <button
          type="button"
          onClick={goNext}
          disabled={!nextId}
          aria-label="Next video"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-slate-800 text-white shadow transition active:translate-y-0.5 disabled:opacity-40 md:h-12 md:w-12 md:rounded-2xl md:border-0 md:border-b-4 md:border-slate-300 md:bg-slate-100 md:text-slate-700"
        >
          <ChevronRight className="h-4 w-4 md:h-6 md:w-6" aria-hidden />
        </button>
      </div>
    </div>
  );
}
