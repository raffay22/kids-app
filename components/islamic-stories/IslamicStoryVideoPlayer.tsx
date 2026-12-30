"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Film,
  Languages,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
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

type IslamicStoryVideoPlayerProps = {
  story: IslamicStoryDetail;
};

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function IslamicStoryVideoPlayer({
  story,
}: IslamicStoryVideoPlayerProps) {
  const isUrdu = story.language === "ur";
  const catLabel = isUrdu
    ? CATEGORY_LABELS[story.category].ur
    : CATEGORY_LABELS[story.category].en;

  const altLanguage = isUrdu ? "en" : "ur";
  const hasAltLanguage = story.published_languages.includes(altLanguage);

  const orderedPages = useMemo(
    () => [...story.pages].sort((a, b) => a.page_number - b.page_number),
    [story.pages],
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [activePageIndex, setActivePageIndex] = useState(0);

  // Proportional cumulative start timestamps across all ordered pages based on text length
  const pageStartTimes = useMemo(() => {
    if (orderedPages.length <= 1 || duration <= 0) {
      return orderedPages.map(() => 0);
    }
    const weights = orderedPages.map((p) =>
      Math.max(20, p.exact_page_text.trim().length),
    );
    const totalWeight = weights.reduce((acc, w) => acc + w, 0) || 1;
    const starts: number[] = [];
    let accumulated = 0;
    for (const weight of weights) {
      starts.push((accumulated / totalWeight) * duration);
      accumulated += weight;
    }
    return starts;
  }, [orderedPages, duration]);

  // Synchronize visual page directly from narration playback position
  useEffect(() => {
    if (orderedPages.length <= 1 || duration <= 0) {
      setActivePageIndex(0);
      return;
    }
    let nextIdx = 0;
    for (let i = 1; i < pageStartTimes.length; i++) {
      if (currentTime >= pageStartTimes[i]) {
        nextIdx = i;
      }
    }
    setActivePageIndex(nextIdx);
  }, [currentTime, duration, orderedPages.length, pageStartTimes]);

  // Reset state if story or language changes
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setIsAudioLoading(false);
    setAudioError(null);
    setCurrentTime(0);
    setDuration(0);
    setActivePageIndex(0);
  }, [story.id, story.language]);

  const handlePlayPause = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !story.voiceover_url) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    setAudioError(null);
    setIsAudioLoading(true);
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setAudioError(
        isUrdu
          ? "آڈیو چلانے میں دشواری پیش آئی۔ براہ کرم دوبارہ ٹیپ کریں۔"
          : "Playback could not start. Please tap Play again.",
      );
      setIsPlaying(false);
    } finally {
      setIsAudioLoading(false);
    }
  }, [isPlaying, isUrdu, story.voiceover_url]);

  const handleReplay = useCallback(async () => {
    const audio = audioRef.current;
    setActivePageIndex(0);
    setCurrentTime(0);
    if (!audio || !story.voiceover_url) return;

    setAudioError(null);
    setIsAudioLoading(true);
    try {
      audio.currentTime = 0;
      await audio.play();
      setIsPlaying(true);
    } catch {
      setAudioError(
        isUrdu
          ? "آڈیو دوبارہ شروع نہیں ہو سکا۔"
          : "Could not replay audio. Please tap Play.",
      );
      setIsPlaying(false);
    } finally {
      setIsAudioLoading(false);
    }
  }, [isUrdu, story.voiceover_url]);

  const handleSeek = (nextTime: number) => {
    const audio = audioRef.current;
    setCurrentTime(nextTime);
    if (audio && Number.isFinite(nextTime)) {
      audio.currentTime = nextTime;
    }
  };

  const selectPageSync = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(orderedPages.length - 1, idx));
    setActivePageIndex(safeIdx);
    const audio = audioRef.current;
    if (audio && duration > 0 && orderedPages.length >= 2) {
      const startTime = pageStartTimes[safeIdx] ?? 0;
      const targetTime = safeIdx === 0 ? 0 : Math.min(duration - 0.5, startTime);
      audio.currentTime = Math.max(0, targetTime);
      setCurrentTime(Math.max(0, targetTime));
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <IslamicStoriesShell
      activeTab="videos"
      language={story.language}
      languageHrefBuilder={(targetLang) =>
        `/islamic-stories/videos/${story.slug}?lang=${targetLang}`
      }
    >
      <div dir={isUrdu ? "rtl" : "ltr"} className="space-y-5">
        {/* Navigation & Switch Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/islamic-stories/videos?lang=${story.language}&category=${story.category}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-200 bg-white px-4 py-2 text-sm font-bold text-emerald-900 shadow-sm transition hover:bg-amber-50"
          >
            <ArrowLeft
              className={`h-4 w-4 ${isUrdu ? "rotate-180" : ""}`}
              aria-hidden
            />
            <span>{isUrdu ? "تمام ویڈیو کہانیاں" : "All Story Videos"}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {hasAltLanguage && (
              <Link
                href={`/islamic-stories/videos/${story.slug}?lang=${altLanguage}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-900 transition hover:bg-emerald-100"
              >
                <Languages className="h-4 w-4" aria-hidden />
                <span>
                  {altLanguage === "ur" ? "اردو ویڈیو" : "English Video"}
                </span>
              </Link>
            )}

            <Link
              href={`/islamic-stories/read/${story.slug}?lang=${story.language}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-50"
            >
              <BookOpen className="h-4 w-4" aria-hidden />
              <span>{isUrdu ? "کتاب کی طرح پڑھیں" : "Open Book Reader"}</span>
            </Link>
          </div>
        </div>

        {/* Video Stage Card */}
        <section className={`${styles.pageCard} overflow-hidden rounded-2xl p-2 sm:rounded-3xl sm:p-6`}>
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1 sm:mb-4 sm:px-0">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                <Film className="h-3.5 w-3.5" aria-hidden />
                {catLabel}
              </span>
              <h1
                className={`mt-2 text-xl font-black text-emerald-950 sm:text-3xl ${
                  isUrdu ? styles.urduCopy : ""
                }`}
              >
                {story.title}
              </h1>
            </div>

            {orderedPages.length > 0 && (
              <div className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/70 p-1">
                {orderedPages.map((pg, idx) => {
                  const active = idx === activePageIndex;
                  return (
                    <button
                      key={pg.id}
                      type="button"
                      onClick={() => selectPageSync(idx)}
                      className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-extrabold transition ${
                        active
                          ? "bg-emerald-800 text-white shadow-sm"
                          : "text-emerald-900 hover:bg-white"
                      }`}
                    >
                      {isUrdu ? `صفحہ ${pg.page_number}` : `Page ${pg.page_number}`}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Large Full-Width Visual Story Stage (readable directly on mobile & desktop) */}
          <div className="relative w-full overflow-hidden rounded-xl border-2 border-amber-300/70 bg-amber-50/95 shadow-inner sm:rounded-2xl">
            {orderedPages.map((page, idx) => {
              const visible = idx === activePageIndex;
              return (
                <div
                  key={page.id}
                  aria-hidden={!visible}
                  className={`transition-opacity duration-500 ${
                    visible
                      ? "relative z-10 flex w-full justify-center opacity-100"
                      : "pointer-events-none absolute inset-0 z-0 flex w-full justify-center opacity-0"
                  }`}
                >
                  {page.image_url ? (
                    <img
                      src={page.image_url}
                      alt={`${story.title} — Page ${page.page_number}`}
                      loading={idx === 0 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-auto w-full object-contain sm:max-h-[78vh] sm:w-auto"
                    />
                  ) : (
                    <div className="flex min-h-[320px] w-full items-center justify-center text-sm font-bold text-emerald-900">
                      {isUrdu ? "تصویر دستیاب نہیں" : "Page illustration unavailable"}
                    </div>
                  )}
                </div>
              );
            })}

            {!isPlaying && story.voiceover_url && (
              <button
                type="button"
                onClick={() => void handlePlayPause()}
                aria-label={isUrdu ? "کہانی سنیں" : "Play narrated story"}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-emerald-950/15 text-white transition hover:bg-emerald-950/25"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-amber-200 bg-emerald-800/95 text-amber-100 shadow-2xl">
                  <Play className="ml-0.5 h-8 w-8 fill-current" aria-hidden />
                </span>
                <span className="rounded-full bg-emerald-950/85 px-4 py-1 text-xs font-extrabold tracking-wide text-amber-100">
                  {isUrdu ? "سننے کے لیے دبائیں" : "Tap to Play Story"}
                </span>
              </button>
            )}
          </div>

          {/* Accessible Playback Controls */}
          <div className="mt-3 rounded-2xl border border-emerald-200/80 bg-white p-3.5 shadow-sm sm:mt-5 sm:p-4">
            {story.voiceover_url ? (
              <>
                <audio
                  ref={audioRef}
                  src={story.voiceover_url}
                  preload="none"
                  playsInline
                  onLoadedMetadata={(e) => {
                    setDuration(e.currentTarget.duration || 0);
                  }}
                  onTimeUpdate={(e) => {
                    setCurrentTime(e.currentTarget.currentTime || 0);
                  }}
                  onEnded={() => {
                    setIsPlaying(false);
                    if (isInAdventureModeUrl()) {
                      window.setTimeout(() => {
                        triggerAdventureStepComplete();
                      }, 1100);
                    }
                  }}
                  onError={() => {
                    setIsPlaying(false);
                    setIsAudioLoading(false);
                    setAudioError(
                      isUrdu
                        ? "وائس اوور فائل لوڈ نہیں ہو سکی۔"
                        : "Unable to load the voiceover audio file.",
                    );
                  }}
                />

                {audioError && (
                  <div
                    role="alert"
                    className="mb-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-800"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
                    <span>{audioError}</span>
                  </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => void handlePlayPause()}
                      disabled={isAudioLoading}
                      aria-label={
                        isPlaying
                          ? isUrdu
                            ? "روکیں"
                            : "Pause narration"
                          : isUrdu
                            ? "چلائیں"
                            : "Play narration"
                      }
                      className="inline-flex min-h-[46px] min-w-[120px] items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-900 disabled:opacity-60"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-4 w-4" aria-hidden />
                          <span>{isUrdu ? "روکیں" : "Pause"}</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 fill-current" aria-hidden />
                          <span>
                            {isAudioLoading
                              ? isUrdu
                                ? "لوڈ ہو رہا ہے"
                                : "Loading…"
                              : isUrdu
                                ? "چلائیں"
                                : "Play"}
                          </span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleReplay()}
                      aria-label={isUrdu ? "دوبارہ سنیں" : "Replay story"}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900 transition hover:bg-amber-100"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden />
                      <span>{isUrdu ? "دوبارہ" : "Replay"}</span>
                    </button>
                  </div>

                  <div className="flex flex-1 items-center gap-3">
                    <Volume2
                      className="h-4 w-4 shrink-0 text-emerald-700"
                      aria-hidden
                    />
                    <input
                      type="range"
                      min={0}
                      max={duration > 0 ? duration : 100}
                      step={0.1}
                      value={duration > 0 ? currentTime : 0}
                      disabled={duration <= 0}
                      onChange={(e) => handleSeek(Number(e.target.value))}
                      aria-label={isUrdu ? "کہانی کا وقت" : "Narration progress"}
                      className="h-2.5 w-full cursor-pointer accent-emerald-700 disabled:cursor-not-allowed"
                    />
                    <span className="shrink-0 font-mono text-xs font-bold text-slate-600">
                      {formatClock(currentTime)} / {formatClock(duration)}
                    </span>
                  </div>
                </div>

                {/* Gentle visual progress bar note */}
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-amber-100">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-600 to-amber-500 transition-[width] duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2.5 text-sm font-bold text-amber-900">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden />
                <span>
                  {isUrdu
                    ? "اس کہانی کی آواز ابھی تیار ہو رہی ہے — آپ صفحات پڑھ سکتے ہیں۔"
                    : "Voiceover audio for this language is not uploaded yet."}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Moral Strip */}
        <section className="rounded-2xl border border-emerald-200 bg-white/95 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-emerald-800">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden />
            <span>{isUrdu ? "اخلاقی سبق" : "Moral Lesson"}</span>
          </div>
          <p
            className={`mt-2 text-base font-bold text-emerald-950 ${
              isUrdu ? `${styles.urduCopy} text-xl` : ""
            }`}
          >
            {story.moral}
          </p>
        </section>
      </div>
    </IslamicStoriesShell>
  );
}
