"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Star } from "lucide-react";
import {
  getLevelMeta,
  type ReadingLevel,
  type ReadingTopic,
} from "@/utils/readingTopics";
import { triggerHaptic } from "@/utils/haptics";

interface ReadingTopicGridProps {
  level: ReadingLevel;
  topics: ReadingTopic[];
  completedIds: Set<string>;
  onBack: () => void;
  onSelectTopic: (index: number) => void;
}

function TopicThumb({ topic }: { topic: ReadingTopic }) {
  const [src, setSrc] = useState(topic.image_url);

  return (
    <img
      src={src}
      alt={topic.title}
      loading="lazy"
      onError={() => {
        if (src !== topic.local_path) {
          setSrc(topic.local_path);
        }
      }}
      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
    />
  );
}

export default function ReadingTopicGrid({
  level,
  topics,
  completedIds,
  onBack,
  onSelectTopic,
}: ReadingTopicGridProps) {
  const meta = getLevelMeta(level);
  const doneCount = topics.filter((t) => completedIds.has(t.id)).length;

  return (
    <div className="space-y-5">
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-3xl border-4 border-white/90 bg-gradient-to-r p-4 shadow-lg sm:p-5 ${meta.gradient}`}
      >
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              triggerHaptic(25);
              onBack();
            }}
            className="inline-flex min-h-[3.25rem] items-center gap-2 rounded-2xl border-2 border-white bg-white px-4 py-2.5 text-base font-extrabold text-slate-800 shadow-md hover:bg-slate-50"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden />
            <span>Back to Levels</span>
          </motion.button>

          <div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-extrabold ${meta.badgeBg}`}
              >
                {meta.emoji} {meta.badge}
              </span>
              <h1 className="text-xl font-extrabold text-slate-800 sm:text-2xl">
                {meta.title}
              </h1>
            </div>
            <p className="text-sm font-medium text-slate-600">{meta.subtitle}</p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-amber-200 bg-white/90 px-4 py-2 shadow-sm">
          <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden />
          <span className="text-base font-extrabold text-slate-800">
            {doneCount} / {topics.length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {topics.map((topic, index) => {
          const isCompleted = completedIds.has(topic.id);

          return (
            <motion.button
              key={topic.id}
              type="button"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.3) }}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                triggerHaptic(25);
                onSelectTopic(index);
              }}
              aria-label={`Read ${topic.title}`}
              className={`group relative flex flex-col overflow-hidden rounded-3xl border-4 bg-white text-left shadow-lg transition-all ${
                isCompleted
                  ? "border-amber-300 ring-2 ring-amber-200/70"
                  : "border-white/90 hover:border-sky-300"
              }`}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-slate-100">
                <TopicThumb topic={topic} />

                <span className="absolute left-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-sm font-extrabold text-slate-700 shadow">
                  {index + 1}
                </span>

                <span
                  className={`absolute right-2.5 top-2.5 inline-flex h-9 w-9 items-center justify-center rounded-full shadow ${
                    isCompleted
                      ? "bg-amber-400 text-white"
                      : "bg-white/90 text-slate-300"
                  }`}
                  aria-label={isCompleted ? "Completed" : "Not read yet"}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5" aria-hidden />
                  ) : (
                    <Star className="h-5 w-5" aria-hidden />
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2 p-3 sm:p-3.5">
                <span className="text-xl" aria-hidden>
                  {topic.emoji}
                </span>
                <span className="line-clamp-1 text-base font-extrabold text-slate-800 sm:text-lg">
                  {topic.title}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
