"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Film, MoonStar, Sparkles } from "lucide-react";
import {
  CATEGORY_LABELS,
  type IslamicStoryLanguage,
} from "@/lib/islamic-stories/types";
import { appendAdventureQuery } from "@/utils/dailyAdventure";
import IslamicStoriesShell from "./IslamicStoriesShell";
import styles from "./islamicStories.module.css";

type IslamicStoriesHubProps = {
  initialLanguage?: IslamicStoryLanguage;
};

export default function IslamicStoriesHub({
  initialLanguage = "ur",
}: IslamicStoriesHubProps) {
  const router = useRouter();
  const [language, setLanguage] = useState<IslamicStoryLanguage>(initialLanguage);
  const isUrdu = language === "ur";

  const handleAdventureLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    baseHref: string,
  ) => {
    const withAdv = appendAdventureQuery(baseHref);
    if (withAdv !== baseHref) {
      e.preventDefault();
      router.push(withAdv);
    }
  };

  return (
    <IslamicStoriesShell
      activeTab="overview"
      language={language}
      onLanguageChange={setLanguage}
    >
      <div dir={isUrdu ? "rtl" : "ltr"} className="space-y-6">
        {/* Hero */}
        <section
          className={`${styles.heroBanner} rounded-3xl p-6 text-white shadow-lg sm:p-8`}
        >
          <div className="relative z-10 max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wide text-amber-200">
              <MoonStar className="h-4 w-4" aria-hidden />
              {isUrdu ? "گروا جونیئر • اسلامی کہانیاں" : "Growva Junior • Islamic Stories"}
            </span>

            <h1
              className={`text-2xl font-black text-amber-50 sm:text-4xl ${
                isUrdu ? styles.urduCopy : "leading-tight"
              }`}
            >
              {isUrdu
                ? "بچوں کے لیے قرآن، سیرت اور صحابہؓ کی پیاری کہانیاں"
                : "Illuminating Hearts with Quranic & Seerah Stories"}
            </h1>

            <p
              className={`max-w-2xl text-sm text-emerald-100/95 sm:text-base ${
                isUrdu ? styles.urduCopy : "leading-relaxed"
              }`}
            >
              {isUrdu
                ? "اردو اور انگریزی میں خوبصورت تصویری کہانیاں پڑھیں یا دلکش آواز کے ساتھ ویڈیو کہانیاں سنیں۔"
                : "Explore child-friendly illustrated Quranic stories and inspiring moments from Seerah & the noble Companions in both English and Urdu."}
            </p>
          </div>
        </section>

        <div className={styles.goldRule} />

        {/* Experience 1 & Experience 2 */}
        <section aria-label="Choose Islamic Stories experience">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Experience 1: Read */}
            <Link
              href={`/islamic-stories/read?lang=${language}`}
              onClick={(e) =>
                handleAdventureLink(e, `/islamic-stories/read?lang=${language}`)
              }
              className={`${styles.pageCard} group flex flex-col justify-between rounded-3xl p-6 transition hover:-translate-y-1 hover:shadow-xl`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-800 text-amber-100 shadow-md">
                    <BookOpen className="h-7 w-7" aria-hidden />
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                    {isUrdu ? "پڑھنے کا گوشہ" : "Read & Learn"}
                  </span>
                </div>

                <div>
                  <h2
                    className={`text-2xl font-black text-emerald-950 ${
                      isUrdu ? styles.urduCopy : ""
                    }`}
                  >
                    {isUrdu ? "اسلامی کہانیاں (پڑھیں)" : "Islamic Stories"}
                  </h2>
                  <p
                    className={`mt-2 text-sm text-slate-700 ${
                      isUrdu ? styles.urduCopy : "leading-relaxed"
                    }`}
                  >
                    {isUrdu
                      ? "نوٹ بک انداز کے خوبصورت صفحات، واضح اردو یا انگریزی تحریر اور ہر کہانی کا اخلاقی سبق۔"
                      : "Read illustrated notebook-style story pages in sequence with clear text and a thoughtful moral lesson."}
                  </p>
                </div>
              </div>

              <div className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-emerald-800 group-hover:text-emerald-950">
                <span>{isUrdu ? "کہانیاں کھولیں" : "Browse Stories to Read"}</span>
                <ArrowRight
                  className={`h-4 w-4 transition-transform ${
                    isUrdu ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"
                  }`}
                  aria-hidden
                />
              </div>
            </Link>

            {/* Experience 2: Videos */}
            <Link
              href={`/islamic-stories/videos?lang=${language}`}
              onClick={(e) =>
                handleAdventureLink(e, `/islamic-stories/videos?lang=${language}`)
              }
              className={`${styles.pageCard} group flex flex-col justify-between rounded-3xl p-6 transition hover:-translate-y-1 hover:shadow-xl`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-600 text-white shadow-md">
                    <Film className="h-7 w-7" aria-hidden />
                  </div>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                    {isUrdu ? "آواز اور تصاویر" : "Watch & Listen"}
                  </span>
                </div>

                <div>
                  <h2
                    className={`text-2xl font-black text-emerald-950 ${
                      isUrdu ? styles.urduCopy : ""
                    }`}
                  >
                    {isUrdu ? "اسلامی کہانیوں کی ویڈیوز" : "Islamic Stories Videos"}
                  </h2>
                  <p
                    className={`mt-2 text-sm text-slate-700 ${
                      isUrdu ? styles.urduCopy : "leading-relaxed"
                    }`}
                  >
                    {isUrdu
                      ? "پرسکون بصری حرکات اور اردو یا انگریزی وائس اوور کے ساتھ مکمل ہم آہنگ کہانیاں سنیں۔"
                      : "Watch illustrated pages come to life with gentle motion, clear narration, and kid-friendly controls."}
                  </p>
                </div>
              </div>

              <div className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-amber-800 group-hover:text-amber-950">
                <span>{isUrdu ? "ویڈیو کہانیاں دیکھیں" : "Open Story Videos"}</span>
                <ArrowRight
                  className={`h-4 w-4 transition-transform ${
                    isUrdu ? "rotate-180 group-hover:-translate-x-1" : "group-hover:translate-x-1"
                  }`}
                  aria-hidden
                />
              </div>
            </Link>
          </div>
        </section>

        {/* Two Distinct Story Categories */}
        <section aria-label="Story Categories" className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-900">
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden />
            <span>{isUrdu ? "کہانیوں کے دو حصے" : "Explore by Category"}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(["quranic", "seerah_sahaba"] as const).map((catKey) => {
              const label = CATEGORY_LABELS[catKey];
              return (
                <div
                  key={catKey}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-white/95 p-5 shadow-sm"
                >
                  <div>
                    <h3
                      className={`text-lg font-black text-emerald-950 ${
                        isUrdu ? styles.urduCopy : ""
                      }`}
                    >
                      {isUrdu ? label.ur : label.en}
                    </h3>
                    <p
                      className={`mt-1 text-sm text-slate-600 ${
                        isUrdu ? styles.urduCopy : ""
                      }`}
                    >
                      {isUrdu ? label.subtitleUr : label.subtitleEn}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/islamic-stories/read?lang=${language}&category=${catKey}`}
                      className="inline-flex min-h-[40px] items-center rounded-xl bg-emerald-800 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-900"
                    >
                      {isUrdu ? "پڑھیں" : "Read"}
                    </Link>
                    <Link
                      href={`/islamic-stories/videos?lang=${language}&category=${catKey}`}
                      className="inline-flex min-h-[40px] items-center rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
                    >
                      {isUrdu ? "ویڈیو دیکھیں" : "Watch"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </IslamicStoriesShell>
  );
}
