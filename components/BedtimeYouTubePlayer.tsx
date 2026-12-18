"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Moon,
  RotateCcw,
  RotateCw,
  ChevronRight,
  BookOpen,
  Play,
  Pause,
  Maximize2,
  Minimize2,
} from "lucide-react";
import MotionPressable from "@/components/MotionPressable";
import type { BedtimeStory } from "@/utils/bedtimeStories";
import { triggerHaptic } from "@/utils/haptics";
import { stopKidsSpeech } from "@/utils/speech";
import type { YTPlayerEvent, YTPlayerInstance } from "@/types/youtube";

declare global {
  interface Window {
    __ytApiLoadingPromise?: Promise<void>;
  }
}

function loadYouTubeIframeApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT && window.YT.Player) return Promise.resolve();

  if (window.__ytApiLoadingPromise) {
    return window.__ytApiLoadingPromise;
  }

  window.__ytApiLoadingPromise = new Promise<void>((resolve) => {
    const existing = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]',
    );
    const prevOnReady = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevOnReady === "function") prevOnReady();
      resolve();
    };

    if (!existing) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return window.__ytApiLoadingPromise;
}

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

type BedtimeYouTubePlayerProps = {
  videoId: string;
  story: BedtimeStory;
  nextStoryId?: string | null;
  onStoryComplete?: () => void;
};

// Cut 7.5 seconds before total duration so the story plays out fully while stopping right before the promo animation
const END_SUPPRESSION_SECONDS = 7.5;
const TARGET_PLAYBACK_RATE = 0.8;
const FALLBACK_PLAYBACK_RATE = 0.8;

export default function BedtimeYouTubePlayer({
  videoId,
  story,
  nextStoryId,
  onStoryComplete,
}: BedtimeYouTubePlayerProps) {
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const elementId = `bedtime-yt-${videoId}`;

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isEndedEarly, setIsEndedEarly] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPortraitViewport, setIsPortraitViewport] = useState(false);
  const completedFiredRef = useRef(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentRate, setCurrentRate] = useState<number>(TARGET_PLAYBACK_RATE);

  const isRotatedLandscape = isFullscreen && isPortraitViewport;

  useEffect(() => {
    const syncOrientation = () => {
      if (typeof window === "undefined") return;
      setIsPortraitViewport(window.innerHeight > window.innerWidth);
    };
    syncOrientation();
    window.addEventListener("resize", syncOrientation);
    window.addEventListener("orientationchange", syncOrientation);
    return () => {
      window.removeEventListener("resize", syncOrientation);
      window.removeEventListener("orientationchange", syncOrientation);
    };
  }, []);

  useEffect(() => {
    const syncFullscreen = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const fsEl = document.fullscreenElement || doc.webkitFullscreenElement || null;
      const active = Boolean(fsEl && wrapperRef.current && fsEl === wrapperRef.current);
      setIsFullscreen(active);
      if (!active) {
        try {
          window.screen?.orientation?.unlock?.();
        } catch {
          // ignore
        }
      }
    };
    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("webkitfullscreenchange", syncFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("webkitfullscreenchange", syncFullscreen);
      try {
        window.screen?.orientation?.unlock?.();
      } catch {
        // ignore
      }
    };
  }, []);

  const toggleFullscreen = async () => {
    triggerHaptic(20);
    const el = wrapperRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const tryLockLandscape = async () => {
      try {
        const orientation = window.screen?.orientation as
          | (ScreenOrientation & { lock?: (mode: string) => Promise<void> })
          | undefined;
        await orientation?.lock?.("landscape");
      } catch {
        // iOS / desktop / emulator lock not supported — CSS rotation fallback handles portrait viewports
      }
    };
    try {
      const activeFs = document.fullscreenElement || doc.webkitFullscreenElement;
      if (activeFs || isFullscreen) {
        try {
          window.screen?.orientation?.unlock?.();
        } catch {
          // ignore
        }
        if (document.exitFullscreen && document.fullscreenElement) {
          await document.exitFullscreen();
        } else if (doc.webkitExitFullscreen && doc.webkitFullscreenElement) {
          await doc.webkitExitFullscreen();
        } else {
          setIsFullscreen(false);
        }
      } else if (el?.requestFullscreen) {
        await el.requestFullscreen();
        await tryLockLandscape();
      } else if (el?.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
        await tryLockLandscape();
      } else {
        setIsFullscreen((v) => !v);
        await tryLockLandscape();
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  useEffect(() => {
    completedFiredRef.current = false;
  }, [videoId]);

  useEffect(() => {
    if (isEndedEarly && !completedFiredRef.current) {
      completedFiredRef.current = true;
      onStoryComplete?.();
    }
  }, [isEndedEarly, onStoryComplete]);

  const effectiveDuration = Math.max(0, duration - END_SUPPRESSION_SECONDS);

  const enforcePlaybackRate = useCallback((player: YTPlayerInstance) => {
    try {
      const available: number[] = player.getAvailablePlaybackRates?.() || [];
      const rateToApply = available.includes(TARGET_PLAYBACK_RATE)
        ? TARGET_PLAYBACK_RATE
        : available.includes(FALLBACK_PLAYBACK_RATE)
          ? FALLBACK_PLAYBACK_RATE
          : TARGET_PLAYBACK_RATE;

      player.setPlaybackRate?.(rateToApply);
      setCurrentRate(rateToApply);
    } catch {
      // ignore
    }
  }, []);

  const togglePlayPause = () => {
    triggerHaptic(20);
    const player = playerRef.current;
    if (!player) return;

    try {
      if (isPlaying) {
        player.pauseVideo();
      } else {
        setHasStarted(true);
        enforcePlaybackRate(player);
        player.playVideo();
      }
    } catch {
      // ignore
    }
  };

  const handleSeek = (newTime: number) => {
    const player = playerRef.current;
    if (!player) return;
    try {
      const clamped = Math.max(0, Math.min(newTime, effectiveDuration - 1));
      player.seekTo(clamped, true);
      setCurrentTime(clamped);
      if (isEndedEarly) {
        setIsEndedEarly(false);
        player.playVideo();
      }
    } catch {
      // ignore
    }
  };

  const handleRewind10 = () => {
    triggerHaptic(15);
    handleSeek(currentTime - 10);
  };

  const handleForward10 = () => {
    triggerHaptic(15);
    handleSeek(currentTime + 10);
  };

  const handleReplay = () => {
    triggerHaptic(25);
    setIsEndedEarly(false);
    setCurrentTime(0);
    const player = playerRef.current;
    if (player) {
      try {
        player.seekTo(0, true);
        enforcePlaybackRate(player);
        player.playVideo();
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    stopKidsSpeech();
    let isCancelled = false;

    const safetyTimer = setTimeout(() => {
      if (!isCancelled) setIsReady(true);
    }, 1500);

    loadYouTubeIframeApi().then(() => {
      if (isCancelled) return;

      const targetEl =
        playerContainerRef.current || document.getElementById(elementId);
      if (!targetEl || !window.YT?.Player) return;

      try {
        playerRef.current = new window.YT.Player(targetEl, {
          width: "100%",
          height: "100%",
          videoId,
          playerVars: {
            autoplay: 0,
            modestbranding: 1,
            rel: 0,
            controls: 0, // Disabled YouTube native controls: we use our safe custom in-app controls
            fs: 0, // Child Lock: no fullscreen YouTube links
            playsinline: 1,
            disablekb: 1,
            iv_load_policy: 3, // Disable annotations/subscribe buttons
            cc_load_policy: 0,
            origin: typeof window !== "undefined" ? window.location.origin : "",
          },
          events: {
            onReady: (event: YTPlayerEvent) => {
              if (isCancelled) return;
              setIsReady(true);
              enforcePlaybackRate(event.target);
              try {
                const total = event.target.getDuration?.() ?? 0;
                setDuration(total);
              } catch {
                // ignore
              }
            },
            onStateChange: (event: YTPlayerEvent) => {
              if (isCancelled) return;
              const state = event.data;
              // YT.PlayerState.PLAYING = 1
              if (state === 1) {
                setIsPlaying(true);
                setHasStarted(true);
                setIsReady(true);
                stopKidsSpeech();
                enforcePlaybackRate(event.target);
              } else {
                setIsPlaying(false);
              }

              // YT.PlayerState.ENDED = 0
              if (state === 0) {
                setIsEndedEarly(true);
              }
            },
          },
        });
      } catch (err) {
        console.error("YouTube Player init error:", err);
        setIsReady(true);
      }
    });

    return () => {
      isCancelled = true;
      clearTimeout(safetyTimer);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (playerRef.current?.destroy) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
      }
    };
  }, [videoId, elementId, enforcePlaybackRate]);

  // High-frequency active monitor (every 100ms): Cut before promo animation
  useEffect(() => {
    if (!isPlaying) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      const player = playerRef.current;
      if (!player) return;

      try {
        const totalDuration = player.getDuration?.() ?? duration;
        const cur = player.getCurrentTime?.() ?? 0;

        if (totalDuration > 0 && totalDuration !== duration) {
          setDuration(totalDuration);
        }
        setCurrentTime(cur);

        // Strict cut: pause and trigger end card before the 7-second promo
        if (
          totalDuration > END_SUPPRESSION_SECONDS &&
          cur >= totalDuration - END_SUPPRESSION_SECONDS
        ) {
          player.pauseVideo();
          setIsEndedEarly(true);
          setIsPlaying(false);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
        }
      } catch {
        // ignore
      }
    }, 100);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying, duration]);

  const progressPercent =
    effectiveDuration > 0
      ? Math.min(100, (currentTime / effectiveDuration) * 100)
      : 0;

  return (
    <div
      ref={wrapperRef}
      className={
        isFullscreen
          ? "fixed inset-0 z-50 overflow-hidden bg-black"
          : "relative -mx-4 overflow-hidden rounded-none border-y-2 border-indigo-200 bg-slate-950 shadow-2xl sm:mx-0 sm:rounded-[2rem] sm:border-4"
      }
    >
      <div
        style={
          isRotatedLandscape
            ? {
                position: "fixed",
                top: "50%",
                left: "50%",
                width: "100dvh",
                height: "100dvw",
                transform: "translate(-50%, -50%) rotate(90deg)",
              }
            : undefined
        }
        className={
          isRotatedLandscape
            ? "relative flex flex-col overflow-hidden bg-black"
            : isFullscreen
              ? "relative flex h-full w-full flex-col overflow-hidden bg-black"
              : "w-full"
        }
      >
        {/* 16:9 Video Canvas Frame */}
        <div
          className={
            isFullscreen
              ? "relative h-full w-full flex-1 overflow-hidden bg-black select-none"
              : "relative aspect-video w-full overflow-hidden bg-black select-none"
          }
        >
        {/* =================================================================== */}
        {/* IMPENETRABLE CHILD LOCK: `pointer-events-none` on YouTube iframe    */}
        {/* It is physically impossible to click ANY YouTube link, logo, or UI */}
        {/* =================================================================== */}
        <div className="pointer-events-none absolute inset-0 h-full w-full [&>iframe]:absolute [&>iframe]:inset-0 [&>iframe]:h-full [&>iframe]:w-full">
          <div
            ref={playerContainerRef}
            id={elementId}
            className="h-full w-full"
          />
        </div>

        {/* =================================================================== */}
        {/* CUSTOM TOUCH & CLICK SHIELD: captures all taps safely in our app    */}
        {/* (No center yellow play button overlay so story art stays unobstructed) */}
        {/* =================================================================== */}
        <div
          onClick={togglePlayPause}
          className="absolute inset-0 z-20 cursor-pointer bg-transparent pointer-events-auto"
          aria-label={isPlaying ? "Pause bedtime story" : "Play bedtime story"}
        />

        {/* Loading overlay (fades out quickly) */}
        {!isReady && !hasStarted && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
            <Moon className="h-10 w-10 animate-pulse text-indigo-400" />
            <p className="mt-2 text-base font-bold">Setting up bedtime film…</p>
          </div>
        )}

        {/* =================================================================== */}
        {/* IN-APP "STORY FINISHED / REPLAY" CARD (Zero Promo Animation Seen)   */}
        {/* =================================================================== */}
        {isEndedEarly && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-slate-950 p-6 text-center text-white select-auto pointer-events-auto">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-indigo-400 bg-indigo-500/30 text-amber-300 shadow-lg">
              <Moon className="h-9 w-9 fill-amber-300" />
            </div>

            <h2 className="mt-4 text-2xl font-black text-amber-200 sm:text-3xl">
              Sweet Dreams!
            </h2>
            <p className="mt-1 text-base font-semibold text-indigo-100">
              You finished <span className="text-white">&ldquo;{story.title}&rdquo;</span>
            </p>

            {story.moral && (
              <div className="mt-3 max-w-md rounded-2xl border border-indigo-500/40 bg-indigo-950/70 p-3 text-sm font-medium text-indigo-200">
                <span className="font-bold text-amber-300">Tonight&apos;s Moral: </span>
                {story.moral}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:mt-6 sm:gap-3">
              <MotionPressable
                onClick={handleReplay}
                ariaLabel="Watch story again"
                className="flex items-center gap-1.5 rounded-xl border-b-2 border-amber-600 bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-900 shadow-lg active:translate-y-0.5 sm:gap-2 sm:rounded-2xl sm:border-b-4 sm:px-5 sm:py-3 sm:text-base"
              >
                <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" />
                Watch Again
              </MotionPressable>

              {nextStoryId ? (
                <MotionPressable
                  onClick={() => {
                    triggerHaptic(20);
                    router.push(`/games/stories/bedtime/${nextStoryId}`);
                  }}
                  ariaLabel="Play next bedtime story"
                  className="flex items-center gap-1.5 rounded-xl border-b-2 border-indigo-700 bg-indigo-600 px-3.5 py-2 text-xs font-black text-white shadow-lg active:translate-y-0.5 sm:gap-2 sm:rounded-2xl sm:border-b-4 sm:px-5 sm:py-3 sm:text-base"
                >
                  <span>Next Story</span>
                  <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </MotionPressable>
              ) : (
                <MotionPressable
                  onClick={() => {
                    triggerHaptic(20);
                    router.push("/games/stories/bedtime");
                  }}
                  ariaLabel="All bedtime stories"
                  className="flex items-center gap-1.5 rounded-xl border-b-2 border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-white shadow-lg sm:gap-2 sm:rounded-2xl sm:border-b-4 sm:px-5 sm:py-3 sm:text-base"
                >
                  <BookOpen className="h-4 w-4 sm:h-5 sm:w-5" />
                  All Stories
                </MotionPressable>
              )}
            </div>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* 100% IN-APP CHILD-FRIENDLY CONTROLS (Safe & Simple for Toddlers)     */}
      {/* =================================================================== */}
      <div
        className={
          isFullscreen
            ? "absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-4 pb-2.5 pt-6"
            : "border-t border-indigo-900 bg-slate-900 p-3 sm:px-5"
        }
      >
        {/* Visual Progress Bar */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-bold text-indigo-300">
            {formatTime(currentTime)}
          </span>
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = isRotatedLandscape
                ? Math.max(
                    0,
                    Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)),
                  )
                : Math.max(
                    0,
                    Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)),
                  );
              handleSeek(ratio * effectiveDuration);
            }}
            className="relative h-3 flex-1 cursor-pointer overflow-hidden rounded-full bg-slate-800"
          >
            <div
              style={{ width: `${progressPercent}%` }}
              className="h-full bg-gradient-to-r from-amber-400 to-amber-300 transition-all duration-100"
            />
          </div>
          <span className="text-xs font-mono font-bold text-indigo-300">
            {formatTime(effectiveDuration)}
          </span>
        </div>

        {/* Buttons Row (Clean Play/Pause + -10s / +10s — Calm Pace & Child Lock badges removed) */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 sm:mt-3 sm:gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlayPause}
              className="flex h-9 items-center gap-1.5 rounded-xl border-b-2 border-indigo-700 bg-indigo-600 px-3.5 text-xs font-bold text-white shadow transition hover:bg-indigo-500 active:translate-y-0.5 sm:h-11 sm:gap-2 sm:rounded-2xl sm:px-4 sm:text-sm"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-white" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleRewind10}
              title="Rewind 10 seconds"
              className="flex h-9 items-center gap-1 rounded-xl border-b-2 border-slate-700 bg-slate-800 px-2.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 sm:h-11 sm:gap-1.5 sm:rounded-2xl sm:px-3 sm:text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>-10s</span>
            </button>

            <button
              type="button"
              onClick={handleForward10}
              title="Forward 10 seconds"
              className="flex h-9 items-center gap-1 rounded-xl border-b-2 border-slate-700 bg-slate-800 px-2.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 sm:h-11 sm:gap-1.5 sm:rounded-2xl sm:px-3 sm:text-sm"
            >
              <RotateCw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>+10s</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            className="flex h-9 items-center gap-1.5 rounded-xl border-b-2 border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 sm:h-11 sm:rounded-2xl sm:px-3.5 sm:text-sm"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden />
            )}
            <span>{isFullscreen ? "Exit" : "Full"}</span>
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
