"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Home, Pause, Play, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import type { OnePageBedtimeStory } from "@/utils/onePageBedtimeStories";
import { stopKidsSpeech } from "@/utils/speech";

type OnePageStoryPlayerProps = {
  story: OnePageBedtimeStory;
  backHref: string;
  backLabel: string;
  nextHref?: string | null;
  nextLabel?: string | null;
  onComplete?: () => void;
};

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const whole = Math.floor(sec);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function OnePageStoryPlayer({
  story,
  backHref,
  backLabel,
  nextHref,
  nextLabel,
  onComplete,
}: OnePageStoryPlayerProps) {
  const isUrdu = story.language === "ur";
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(story.duration_seconds);

  useEffect(() => {
    stopKidsSpeech();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(story.duration_seconds);
    return () => {
      stopKidsSpeech();
    };
  }, [story.story_id, story.duration_seconds]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    stopKidsSpeech();
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const replay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    stopKidsSpeech();
    audio.currentTime = 0;
    setCurrentTime(0);
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="space-y-4">
      <section className="kid-card border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-amber-50 px-4 py-3 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            {isUrdu ? "One-Page Urdu Story · ایک صفحہ کہانی" : "One-Page Bedtime Story"}
          </span>
          <span className="text-xs font-bold text-slate-500">
            {story.theme}
          </span>
        </div>
        <h1
          dir={isUrdu ? "rtl" : "ltr"}
          lang={isUrdu ? "ur" : "en"}
          className={`mt-2 text-xl font-extrabold text-slate-800 sm:text-3xl ${
            isUrdu ? "text-right leading-relaxed" : ""
          }`}
        >
          {story.title}
        </h1>
        {story.subtitle ? (
          <p className="text-xs font-semibold text-slate-500 sm:text-sm">{story.subtitle}</p>
        ) : null}
      </section>

      <div className="kid-card overflow-hidden border-indigo-200 bg-white p-3 shadow-xl sm:p-5">
        <div className="mx-auto max-w-md overflow-hidden rounded-2xl border-2 border-amber-100 bg-amber-50/40 shadow-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={story.image_url}
            alt={story.title}
            className="h-auto w-full object-contain"
          />
        </div>

        <audio
          ref={audioRef}
          src={story.audio_url}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => {
            setIsPlaying(false);
            onComplete?.();
          }}
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
        />

        <div className="mx-auto mt-4 max-w-md space-y-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => void togglePlay()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border-b-4 border-indigo-700 bg-indigo-600 px-4 py-3 text-sm font-extrabold text-white shadow-md transition active:translate-y-0.5 hover:bg-indigo-700"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-5 w-5" aria-hidden />
                  {isUrdu ? "روکیں (Pause)" : "Pause Story"}
                </>
              ) : (
                <>
                  <Play className="h-5 w-5" aria-hidden />
                  {isUrdu ? "کہانی سنیں (Listen)" : "Listen to Story"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void replay()}
              aria-label="Replay story audio"
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-b-4 border-slate-200 bg-white px-3.5 py-3 text-xs font-extrabold text-slate-700 shadow-sm hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              {isUrdu ? "دوبارہ" : "Replay"}
            </button>
          </div>

          <div className="space-y-1">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Volume2 className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
                {formatClock(currentTime)}
              </span>
              <span>{formatClock(duration)}</span>
            </div>
          </div>
        </div>

        <p
          dir={isUrdu ? "rtl" : "ltr"}
          lang={isUrdu ? "ur" : "en"}
          className={`mx-auto mt-3 max-w-md rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm font-bold text-amber-950 ${
            isUrdu ? "text-right leading-loose" : "text-center"
          }`}
        >
          {isUrdu ? `سبق: ${story.moral}` : `Moral: ${story.moral}`}
        </p>
      </div>

      <nav
        aria-label="Story navigation"
        className={`grid gap-2 sm:gap-3 ${nextHref ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2"}`}
      >
        <Link
          href={backHref}
          className="flex items-center justify-center gap-1.5 rounded-2xl border-b-4 border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-md"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          {backLabel}
        </Link>
        {nextHref ? (
          <Link
            href={nextHref}
            className="flex items-center justify-center gap-1.5 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 px-4 py-3 text-sm font-extrabold text-white shadow-md"
          >
            {nextLabel ?? "Next Story"}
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
