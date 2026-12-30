"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  LayoutGrid,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  getLevelMeta,
  type ReadingLevel,
  type ReadingTopic,
} from "@/utils/readingTopics";
import { speakEnglish, stopKidsSpeech } from "@/utils/speech";
import { burstConfetti, playDing, starShower } from "@/utils/celebrate";
import {
  isInAdventureModeUrl,
  reportAdventureStepProgress,
  triggerAdventureStepComplete,
} from "@/utils/dailyAdventure";
import { triggerHaptic } from "@/utils/haptics";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import { handleGuestAward } from "@/utils/awardProgress";
import { createClient } from "@/utils/supabase/client";

const READING_LEVEL_STARS_AWARD = 5;

interface PictureReaderProps {
  level: ReadingLevel;
  topics: ReadingTopic[];
  currentIndex: number;
  completedIds: Set<string>;
  onChangeIndex: (nextIndex: number) => void;
  onMarkCompleted: (topicId: string) => void;
  onBackToGrid: () => void;
  onBackToLevels: () => void;
}

export default function PictureReader({
  level,
  topics,
  currentIndex,
  completedIds,
  onChangeIndex,
  onMarkCompleted,
  onBackToGrid,
  onBackToLevels,
}: PictureReaderProps) {
  const topic = topics[currentIndex];
  const meta = getLevelMeta(level);
  const { user, refreshProfile } = useAuth();
  const { activeChild, refreshChildren } = useActiveChild();

  const [imgSrc, setImgSrc] = useState(topic.image_url);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeLineIndex, setActiveLineIndex] = useState<number | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);

  // Reset image URL and stop speech whenever topic changes
  useEffect(() => {
    setImgSrc(topic.image_url);
    stopKidsSpeech();
    setIsSpeaking(false);
    setActiveLineIndex(null);
    onMarkCompleted(topic.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.id]);

  // Stop speech cleanly on unmount
  useEffect(() => {
    return () => {
      stopKidsSpeech();
    };
  }, []);

  // Keyboard navigation (Left/Right arrows)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showCelebration) return;
      if (e.key === "ArrowLeft" && currentIndex > 0) {
        onChangeIndex(currentIndex - 1);
      } else if (e.key === "ArrowRight") {
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, showCelebration, topics.length]);

  const handleToggleSpeak = () => {
    triggerHaptic(25);
    setActiveLineIndex(null);
    if (isSpeaking) {
      stopKidsSpeech();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakEnglish(topic.audio_text);
    // Estimate completion fallback so button resets cleanly
    const words = topic.audio_text.split(/\s+/).length;
    const estMs = Math.max(3000, words * 650);
    window.setTimeout(() => {
      setIsSpeaking(false);
    }, estMs);
  };

  const handleSpeakLine = (line: string, index: number) => {
    triggerHaptic(20);
    stopKidsSpeech();
    setIsSpeaking(false);
    setActiveLineIndex(index);
    const cleanLine = line.replace(/^\d+\.\s*/, "");
    speakEnglish(cleanLine);
    const words = cleanLine.split(/\s+/).length;
    window.setTimeout(() => {
      setActiveLineIndex((curr) => (curr === index ? null : curr));
    }, Math.max(1800, words * 650));
  };

  const handlePrev = () => {
    if (currentIndex <= 0) return;
    triggerHaptic(25);
    stopKidsSpeech();
    setIsSpeaking(false);
    onChangeIndex(currentIndex - 1);
  };

  const adventureReadCountRef = useRef(0);

  const handleNext = () => {
    triggerHaptic(30);
    stopKidsSpeech();
    setIsSpeaking(false);
    onMarkCompleted(topic.id);
    void import("@/utils/stickers").then(
      ({ recordReadingCardCompletedForSticker }) =>
        recordReadingCardCompletedForSticker(activeChild?.id),
    );

    if (isInAdventureModeUrl()) {
      const nextRead = adventureReadCountRef.current + 1;
      adventureReadCountRef.current = nextRead;
      reportAdventureStepProgress(nextRead, 5, "cards");
      if (nextRead >= 5) {
        playDing();
        burstConfetti();
        window.setTimeout(() => {
          triggerAdventureStepComplete();
        }, 700);
        return;
      }
    }

    if (currentIndex < topics.length - 1) {
      onChangeIndex(currentIndex + 1);
    } else {
      setShowCelebration(true);
      playDing();
      burstConfetti();
      starShower();
      if (level === 1) {
        void import("@/utils/certificateMilestones").then(
          ({ unlockCertificateMilestone }) =>
            unlockCertificateMilestone("reading-level-1", {
              childId: activeChild?.id,
              childName: activeChild?.nickname,
            }),
        );
      }
      speakEnglish(
        `Hooray! Amazing reading! You finished all ${topics.length} stories in ${meta.title} and earned ${READING_LEVEL_STARS_AWARD} stars!`
      );

      if (
        !handleGuestAward({
          userId: user?.id,
          childId: activeChild?.id,
          deltaStars: READING_LEVEL_STARS_AWARD,
        }) &&
        user &&
        activeChild
      ) {
        void (async () => {
          try {
            const supabase = createClient();
            const newStars = (activeChild.stars ?? 0) + READING_LEVEL_STARS_AWARD;
            await supabase
              .from("children")
              .update({ stars: newStars })
              .eq("id", activeChild.id);
            await refreshChildren();
            await refreshProfile();
          } catch {
            // offline — stars sync on refresh
          }
        })();
      }
    }
  };

  const rawLines = topic.caption.split("\n").map((l) => l.trim()).filter(Boolean);
  // For multi-sentence story paragraphs (Level 3), split into clean tappable sentences
  const captionLines =
    rawLines.length === 1
      ? rawLines[0]
          .split(/(?<=[.!?])\s+/)
          .map((s) => s.trim())
          .filter(Boolean)
      : rawLines;
  const isLast = currentIndex === topics.length - 1;
  const ribbonLabel =
    level === 1
      ? "Reading – Basic"
      : level === 2
        ? "Reading – Explorer"
        : "Reading – Master";

  if (showCelebration) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-2xl rounded-[2rem] border-4 border-amber-300 bg-gradient-to-br from-amber-50 via-yellow-50 to-emerald-50 p-8 text-center shadow-2xl"
      >
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-amber-400 text-white shadow-xl">
          <Sparkles className="h-12 w-12" aria-hidden />
        </div>
        <h2 className="mt-5 text-3xl font-extrabold text-slate-800 sm:text-4xl">
          Super Reader! 🌟
        </h2>
        <p className="mt-2 text-lg font-medium text-slate-600">
          You completed all {topics.length} picture stories in{" "}
          <span className="font-extrabold text-slate-800">{meta.title}</span>!
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(30);
              stopKidsSpeech();
              setShowCelebration(false);
              onChangeIndex(0);
            }}
            className="inline-flex min-h-[3.5rem] items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3 text-lg font-extrabold text-white shadow-lg hover:bg-emerald-600"
          >
            <RotateCcw className="h-5 w-5" aria-hidden />
            <span>Read Again</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(30);
              stopKidsSpeech();
              onBackToLevels();
            }}
            className="inline-flex min-h-[3.5rem] items-center gap-2 rounded-2xl bg-purple-500 px-6 py-3 text-lg font-extrabold text-white shadow-lg hover:bg-purple-600"
          >
            <Star className="h-5 w-5" aria-hidden />
            <span>Choose Another Level</span>
          </button>

          <Link
            href="/"
            onClick={() => stopKidsSpeech()}
            className="inline-flex min-h-[3.5rem] items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-6 py-3 text-lg font-extrabold text-slate-700 shadow hover:bg-slate-50"
          >
            <Home className="h-5 w-5" aria-hidden />
            <span>Home</span>
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-3xl border-4 border-white/90 bg-white/90 p-3 shadow-md sm:p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(25);
              stopKidsSpeech();
              onBackToGrid();
            }}
            className="inline-flex min-h-[3rem] items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2 text-sm font-extrabold text-slate-800 hover:bg-slate-200 sm:text-base"
          >
            <LayoutGrid className="h-5 w-5" aria-hidden />
            <span>Topics</span>
          </button>

          <Link
            href="/"
            onClick={() => stopKidsSpeech()}
            className="inline-flex min-h-[3rem] items-center gap-2 rounded-2xl bg-sky-50 px-4 py-2 text-sm font-extrabold text-sky-700 hover:bg-sky-100 sm:text-base"
          >
            <Home className="h-5 w-5" aria-hidden />
            <span className="hidden sm:inline">Home</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold sm:text-sm ${meta.badgeBg}`}
          >
            {meta.emoji} {meta.badge}
          </span>
          <span className="rounded-full bg-amber-100 px-3.5 py-1 text-sm font-extrabold text-amber-800">
            {currentIndex + 1} / {topics.length}
          </span>
          {completedIds.has(topic.id) && (
            <CheckCircle2
              className="h-6 w-6 text-emerald-500"
              aria-label="Completed"
            />
          )}
        </div>
      </div>

      {/* Main Interactive Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={topic.id}
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -18 }}
          transition={{ duration: 0.22 }}
          className="overflow-hidden rounded-[2rem] border-4 border-white bg-white shadow-2xl"
        >
          {/* Title & Read Aloud Header */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r px-5 py-4 sm:px-7 ${meta.gradient}`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl sm:text-4xl" aria-hidden>
                {topic.emoji}
              </span>
              <h1 className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
                {topic.title}
              </h1>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              onClick={handleToggleSpeak}
              aria-label={isSpeaking ? "Stop reading aloud" : "Listen to story"}
              className={`inline-flex min-h-[3.5rem] items-center gap-2.5 rounded-2xl px-5 py-3 text-base font-extrabold shadow-lg transition-colors sm:text-lg ${
                isSpeaking
                  ? "bg-rose-500 text-white hover:bg-rose-600"
                  : "bg-sky-500 text-white hover:bg-sky-600"
              }`}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="h-6 w-6" aria-hidden />
                  <span>Stop Voice</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-6 w-6" aria-hidden />
                  <span>Read Aloud</span>
                </>
              )}
            </motion.button>
          </div>

          {/* Unified Lightweight Picture-Only + Live Interactive Notebook Text Card */}
          <div
            className="relative px-4 py-6 sm:px-8 sm:py-8"
            style={{
              backgroundColor: "#FFFDF7",
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, rgba(147, 197, 253, 0.35) 35px, rgba(147, 197, 253, 0.35) 36px)",
            }}
          >
            {/* Soft notebook left margin rule */}
            <div
              aria-hidden
              className="pointer-events-none absolute bottom-0 left-5 top-0 w-[2px] bg-rose-200/70 sm:left-10"
            />

            <div className="relative mx-auto max-w-xl space-y-5">
              {/* Rainbow Level Ribbon + Sunny Cloud Title */}
              <div className="flex flex-col items-center gap-3 text-center">
                <span className="inline-block rounded-full bg-gradient-to-r from-rose-400 via-amber-400 via-emerald-400 to-purple-500 px-5 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm sm:text-sm">
                  {ribbonLabel}
                </span>
                <div className="inline-flex items-center gap-2.5 rounded-full border-4 border-amber-300 bg-amber-100/95 px-8 py-2 shadow-md">
                  <span className="text-2xl sm:text-3xl" aria-hidden>
                    {topic.emoji}
                  </span>
                  <span className="text-2xl font-extrabold tracking-wide text-slate-800 sm:text-3xl">
                    {topic.title}
                  </span>
                </div>
              </div>

              {/* Lightweight Topic Illustration (Picture Only) */}
              <div className="mx-auto w-full max-w-[440px] overflow-hidden rounded-3xl border-4 border-white bg-white p-2 shadow-lg ring-2 ring-emerald-100">
                <img
                  src={imgSrc}
                  alt={`${topic.title} illustration`}
                  onError={() => {
                    if (imgSrc !== topic.local_path) {
                      setImgSrc(topic.local_path);
                    }
                  }}
                  className="mx-auto aspect-[4/3] w-full rounded-2xl object-contain"
                />
              </div>

              {/* Live Interactive Reading Sentences Inside the Card */}
              <div className="space-y-2.5 pt-1">
                {captionLines.map((line, i) => {
                  const isLineActive = activeLineIndex === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleSpeakLine(line, i)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold leading-snug tracking-wide transition-all sm:px-5 sm:py-3.5 ${
                        level === 1
                          ? "text-xl sm:text-2xl"
                          : "text-lg sm:text-xl"
                      } ${
                        isLineActive
                          ? "border-sky-400 bg-sky-50/95 text-sky-900 shadow-md"
                          : "border-transparent bg-white/80 text-slate-800 hover:border-emerald-200 hover:bg-white"
                      }`}
                    >
                      <span>{line}</span>
                      <Volume2
                        className={`h-5 w-5 shrink-0 ${
                          isLineActive ? "text-sky-600" : "text-slate-400"
                        }`}
                        aria-hidden
                      />
                    </button>
                  );
                })}
              </div>

              {/* Subtle Growva Junior Brand Stamp */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-semibold text-slate-500">
                  Tap any line to hear it aloud!
                </span>
                <img
                  src="/brand/growvajuniorstudio-logo-transparent.png"
                  alt="Growva Junior Studio"
                  className="h-11 w-auto opacity-90 sm:h-12"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Giant Toddler-Friendly Navigation Buttons */}
      <div className="grid grid-cols-2 gap-4 pt-1">
        <motion.button
          type="button"
          whileHover={currentIndex > 0 ? { scale: 1.02 } : undefined}
          whileTap={currentIndex > 0 ? { scale: 0.96 } : undefined}
          disabled={currentIndex === 0}
          onClick={handlePrev}
          className="inline-flex min-h-[4.25rem] items-center justify-center gap-3 rounded-3xl border-4 border-white bg-white px-5 py-4 text-lg font-extrabold text-slate-800 shadow-xl transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 sm:text-xl"
        >
          <ArrowLeft className="h-6 w-6" aria-hidden />
          <span>Previous</span>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleNext}
          className={`inline-flex min-h-[4.25rem] items-center justify-center gap-3 rounded-3xl border-4 border-white px-5 py-4 text-lg font-extrabold text-white shadow-xl transition sm:text-xl ${
            isLast
              ? "bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600"
              : "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
          }`}
        >
          <span>{isLast ? "Finish! 🎉" : "Next"}</span>
          <ArrowRight className="h-6 w-6" aria-hidden />
        </motion.button>
      </div>
    </div>
  );
}
