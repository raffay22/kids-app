"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Headphones, Play } from "lucide-react";
import {
  CATEGORY_LABELS,
  type IslamicStorySummary,
} from "@/lib/islamic-stories/types";
import { appendAdventureQuery } from "@/utils/dailyAdventure";
import styles from "./islamicStories.module.css";

type IslamicStoryCardProps = {
  story: IslamicStorySummary;
  mode: "read" | "video";
};

export default function IslamicStoryCard({
  story,
  mode,
}: IslamicStoryCardProps) {
  const router = useRouter();
  const isUrdu = story.language === "ur";
  const catInfo = CATEGORY_LABELS[story.category];
  const categoryLabel = isUrdu ? catInfo.ur : catInfo.en;
  const href =
    mode === "video"
      ? `/islamic-stories/videos/${story.slug}?lang=${story.language}`
      : `/islamic-stories/read/${story.slug}?lang=${story.language}`;

  const pageBadge = isUrdu
    ? story.page_count <= 1
      ? "۱ صفحہ"
      : `${story.page_count} صفحات`
    : story.page_count <= 1
      ? "1 Page"
      : `${story.page_count} Pages`;

  return (
    <Link
      href={href}
      onClick={(e) => {
        const nextHref = appendAdventureQuery(href);
        if (nextHref !== href) {
          e.preventDefault();
          router.push(nextHref);
        }
      }}
      dir={isUrdu ? "rtl" : "ltr"}
      className={`${styles.pageCard} group flex flex-col overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-1 hover:shadow-xl`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-amber-700">
        {story.cover_image_url ? (
          <img
            src={story.cover_image_url}
            alt={story.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-amber-100">
            <BookOpen className="h-10 w-10 opacity-80" aria-hidden />
            <span className="text-xs font-bold tracking-wide opacity-90">
              {categoryLabel}
            </span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950/65 via-transparent to-transparent" />

        <span
          className={`absolute top-3 ${
            isUrdu ? "right-3" : "left-3"
          } rounded-full border border-amber-200/70 bg-emerald-900/90 px-3 py-1 text-xs font-bold text-amber-100 shadow-sm backdrop-blur-sm`}
        >
          {categoryLabel}
        </span>

        <span
          className={`absolute top-3 ${
            isUrdu ? "left-3" : "right-3"
          } rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-emerald-900 shadow-sm`}
        >
          {pageBadge}
        </span>

        {mode === "video" && (
          <span
            className={`absolute bottom-3 ${
              isUrdu ? "left-3" : "right-3"
            } inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-extrabold text-emerald-950 shadow-md`}
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
            <span>{isUrdu ? "دیکھیں اور سنیں" : "Watch & Listen"}</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
        <div>
          <h3
            className={`text-lg font-extrabold text-emerald-950 sm:text-xl ${
              isUrdu ? styles.urduCopy : "leading-snug"
            }`}
          >
            {story.title}
          </h3>
          {story.moral && (
            <p
              className={`mt-2 line-clamp-2 text-sm text-slate-700 ${
                isUrdu ? styles.urduCopy : "leading-relaxed"
              }`}
            >
              {story.moral}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-amber-200/70 pt-3 text-xs font-bold text-emerald-800">
          <span className="inline-flex items-center gap-1.5">
            {mode === "video" ? (
              <>
                <Headphones className="h-4 w-4 text-amber-600" aria-hidden />
                {story.has_voiceover
                  ? isUrdu
                    ? "آواز کے ساتھ"
                    : "Narrated Story"
                  : isUrdu
                    ? "بصری کہانی"
                    : "Visual Story"}
              </>
            ) : (
              <>
                <BookOpen className="h-4 w-4 text-emerald-700" aria-hidden />
                {isUrdu ? "مکمل کہانی پڑھیں" : "Read Story"}
              </>
            )}
          </span>

          <span className="rounded-full bg-amber-100/90 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
            {story.language === "ur" ? "اردو" : "English"}
          </span>
        </div>
      </div>
    </Link>
  );
}
