"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpenText,
  Brain,
  LayoutGrid,
  Moon,
  Paintbrush,
  Sparkles,
  Volume2,
} from "lucide-react";
import DailyAdventureCard from "@/components/DailyAdventureCard";
import DailyReminderBanner from "@/components/DailyReminderBanner";
import DailyStickerNotificationPopup from "@/components/DailyStickerNotificationPopup";
import HomeDashboard from "@/components/HomeDashboard";
import PWAInstallBanner from "@/components/PWAInstallBanner";
import { useSensoryPrefs } from "@/hooks/useSensoryPrefs";
import { triggerHaptic } from "@/utils/haptics";
import { useParentAudioPrefs } from "@/utils/parentAudioPrefs";

const PREVIEW_PILLS = [
  { label: "Phonics", icon: Volume2, color: "bg-purple-100 text-purple-700" },
  { label: "Flashcards", icon: Sparkles, color: "bg-sky-100 text-sky-700" },
  { label: "Reading", icon: BookOpenText, color: "bg-emerald-100 text-emerald-700" },
  { label: "Brain Games", icon: Brain, color: "bg-teal-100 text-teal-700" },
  { label: "Stories", icon: Moon, color: "bg-indigo-100 text-indigo-700" },
  { label: "Colouring", icon: Paintbrush, color: "bg-rose-100 text-rose-700" },
];

const MINI_TILES = [
  { emoji: "🔤", bg: "bg-purple-100 text-purple-700" },
  { emoji: "📖", bg: "bg-emerald-100 text-emerald-700" },
  { emoji: "🎨", bg: "bg-rose-100 text-rose-700" },
  { emoji: "🕌", bg: "bg-amber-100 text-amber-800" },
];

export default function HomeLanding() {
  const { prefs } = useSensoryPrefs();
  const reducedMotion = prefs.reducedMotion;
  const { language: parentLang } = useParentAudioPrefs();
  const isUrduMode = parentLang === "ur";

  // Preserve distraction-free ASD-only PECS mode directly on /
  if (prefs.onlyAsdPecsMode) {
    return <HomeDashboard />;
  }

  return (
    <div className="space-y-6">
      {/* Balanced 2-Card Hero Layout (stacked cleanly on mobile, side-by-side on desktop) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-stretch">
        {/* Option 1: Start / Resume Today's Adventure (Age-Wise 6-Step Pattern) */}
        <DailyAdventureCard />

        {/* Option 2: Explore All Activities -> Full Dashboard (/dashboard) */}
        <motion.div
          whileHover={reducedMotion ? undefined : { scale: 1.01, y: -2 }}
          whileTap={reducedMotion ? undefined : { scale: 0.985 }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
          className="flex h-full"
        >
          <Link
            href="/dashboard"
            onClick={() => triggerHaptic(25)}
            className="group flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border-4 border-white/95 bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-5 shadow-2xl ring-2 ring-emerald-200/80 transition hover:ring-emerald-300 sm:p-6"
          >
            <div>
              {/* Top Pill Row */}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden />
                  Free Play · Full Hub
                </span>
                <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-extrabold text-sky-800">
                  14+ Activities
                </span>
              </div>

              {/* Matching Colorful Visual Preview Banner */}
              <div
                aria-hidden
                className="relative mt-3.5 overflow-hidden rounded-2xl border-2 border-emerald-200/70 bg-gradient-to-br from-emerald-400 via-teal-400 to-sky-400 px-4 py-5 shadow-inner"
              >
                <div className="relative z-10 flex items-center justify-center gap-3">
                  {MINI_TILES.map((tile, idx) => (
                    <motion.div
                      key={tile.emoji}
                      animate={
                        reducedMotion
                          ? undefined
                          : { y: [0, idx % 2 === 0 ? -5 : 4, 0] }
                      }
                      transition={{
                        duration: 2.6 + idx * 0.25,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-white text-2xl shadow-lg sm:h-16 sm:w-16 sm:text-3xl ${tile.bg}`}
                    >
                      {tile.emoji}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Title & Description */}
              <div className="mt-4 space-y-2">
                <h2 className="text-xl font-black text-slate-900 sm:text-2xl">
                  Explore All Activities
                </h2>
                <p className="text-sm font-medium leading-relaxed text-slate-600">
                  Jump directly into Phonics, Flashcards, Reading Hub, Practice
                  Sheets, Stories, Islamic Stories, Shorts, Brain Games, or
                  Colouring anytime.
                </p>

                {isUrduMode && (
                  <p
                    dir="rtl"
                    lang="ur"
                    className="text-sm font-bold text-emerald-700"
                  >
                    تمام سرگرمیاں دیکھیں — کہانیاں، فونکس، گیمز اور کلرنگ
                  </p>
                )}

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {PREVIEW_PILLS.map((pill) => {
                    const Icon = pill.icon;
                    return (
                      <span
                        key={pill.label}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${pill.color}`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden />
                        {pill.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Anchor CTA (mirrors Play Step button height & alignment) */}
            <div className="mt-5">
              <span className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-600 px-6 py-3 text-base font-black text-white shadow-lg transition group-hover:bg-emerald-700 sm:text-lg">
                Open Dashboard
                <ArrowRight
                  className="h-5 w-5 transition-transform group-hover:translate-x-1"
                  aria-hidden
                />
              </span>
            </div>
          </Link>
        </motion.div>
      </div>

      <PWAInstallBanner />
      <DailyReminderBanner />
      <DailyStickerNotificationPopup />
    </div>
  );
}
