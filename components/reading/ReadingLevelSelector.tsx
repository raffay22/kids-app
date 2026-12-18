"use client";

import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Star } from "lucide-react";
import {
  READING_LEVELS,
  TOTAL_READING_TOPICS_COUNT,
  type ReadingLevel,
} from "@/utils/readingTopics";
import { triggerHaptic } from "@/utils/haptics";

interface ReadingLevelSelectorProps {
  completedIds: Set<string>;
  onSelectLevel: (level: ReadingLevel) => void;
}

const springTransition = { type: "spring" as const, stiffness: 380, damping: 24 };

export default function ReadingLevelSelector({
  completedIds,
  onSelectLevel,
}: ReadingLevelSelectorProps) {
  const totalCompleted = completedIds.size;

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-between gap-3 rounded-3xl border-4 border-white/90 bg-gradient-to-r from-sky-50 via-emerald-50 to-amber-50 p-5 text-center shadow-lg sm:flex-row sm:p-6 sm:text-left">
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg">
            <BookOpen className="h-9 w-9" aria-hidden />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
              Picture Reading Hub 📖
            </h1>
            <p className="mt-1 text-base text-slate-600">
              Pick a level and explore fun picture stories!
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-amber-200 bg-white/90 px-4 py-2.5 shadow-sm">
          <Star className="h-6 w-6 fill-amber-400 text-amber-500" aria-hidden />
          <span className="text-base font-extrabold text-slate-800">
            {totalCompleted} / {TOTAL_READING_TOPICS_COUNT}
          </span>
          <span className="text-sm font-medium text-slate-500">Read</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {READING_LEVELS.map((meta, idx) => {
          const prefix = `l${meta.level}-`;
          let doneCount = 0;
          completedIds.forEach((id) => {
            if (id.startsWith(prefix)) doneCount += 1;
          });
          const pct = Math.round((doneCount / meta.topicCount) * 100);

          return (
            <motion.button
              key={meta.level}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...springTransition, delay: idx * 0.06 }}
              whileHover={{ scale: 1.03, y: -3 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                triggerHaptic(30);
                onSelectLevel(meta.level);
              }}
              aria-label={`Open ${meta.badge}: ${meta.title}`}
              className={`group flex min-h-[16.5rem] flex-col justify-between rounded-3xl border-4 bg-gradient-to-br p-6 text-left shadow-xl transition-colors ${meta.gradient} ${meta.borderClass}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-extrabold shadow-sm ${meta.badgeBg}`}
                  >
                    <span aria-hidden>{meta.emoji}</span>
                    {meta.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-slate-700 shadow-sm">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden />
                    {doneCount}/{meta.topicCount}
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl font-extrabold text-slate-800">
                    {meta.title}
                  </h2>
                  <p className={`mt-1 text-base font-bold ${meta.accentText}`}>
                    {meta.subtitle}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {meta.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/80">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${meta.badgeBg}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div
                  className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-base font-extrabold shadow-md ${meta.buttonBg}`}
                >
                  <span>Start Reading</span>
                  <ArrowRight
                    className="h-5 w-5 transition-transform group-hover:translate-x-1"
                    aria-hidden
                  />
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
