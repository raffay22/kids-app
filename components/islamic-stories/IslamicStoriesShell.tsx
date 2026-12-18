"use client";

import Link from "next/link";
import { BookOpen, Film, Sparkles } from "lucide-react";
import type { IslamicStoryLanguage } from "@/lib/islamic-stories/types";
import styles from "./islamicStories.module.css";

type ActiveTab = "overview" | "read" | "videos";

type IslamicStoriesShellProps = {
  activeTab: ActiveTab;
  language: IslamicStoryLanguage;
  onLanguageChange?: (lang: IslamicStoryLanguage) => void;
  languageHrefBuilder?: (lang: IslamicStoryLanguage) => string;
  children: React.ReactNode;
};

export default function IslamicStoriesShell({
  activeTab,
  language,
  onLanguageChange,
  languageHrefBuilder,
  children,
}: IslamicStoriesShellProps) {
  const isUrdu = language === "ur";

  const tabs: Array<{
    key: ActiveTab;
    href: string;
    labelEn: string;
    labelUr: string;
    Icon: typeof Sparkles;
  }> = [
    {
      key: "overview",
      href: `/islamic-stories?lang=${language}`,
      labelEn: "Home",
      labelUr: "مرکز",
      Icon: Sparkles,
    },
    {
      key: "read",
      href: `/islamic-stories/read?lang=${language}`,
      labelEn: "Islamic Stories",
      labelUr: "اسلامی کہانیاں",
      Icon: BookOpen,
    },
    {
      key: "videos",
      href: `/islamic-stories/videos?lang=${language}`,
      labelEn: "Story Videos",
      labelUr: "ویڈیو کہانیاں",
      Icon: Film,
    },
  ];

  return (
    <div
      className={`${styles.backdrop} mx-auto max-w-6xl border border-amber-200/70 p-3.5 shadow-sm sm:p-6`}
    >
      <header className="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-200/80 bg-white/90 px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <nav
          aria-label="Islamic Stories sections"
          className="flex flex-wrap items-center gap-2"
        >
          {tabs.map(({ key, href, labelEn, labelUr, Icon }) => {
            const active = activeTab === key;
            return (
              <Link
                key={key}
                href={href}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                  active
                    ? "bg-emerald-800 text-amber-50 shadow-sm"
                    : "bg-amber-50/80 text-emerald-900 hover:bg-amber-100/90"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                <span className={isUrdu ? styles.urduCopy : undefined}>
                  {isUrdu ? labelUr : labelEn}
                </span>
              </Link>
            );
          })}
        </nav>

        <div
          role="group"
          aria-label="Story language selector"
          className="inline-flex self-start rounded-xl border border-emerald-200 bg-emerald-50/70 p-1 sm:self-auto"
        >
          {(["en", "ur"] as const).map((langOption) => {
            const selected = language === langOption;
            const label = langOption === "ur" ? "اردو" : "English";
            const commonClass = `min-h-[38px] rounded-lg px-3.5 py-1.5 text-sm font-bold transition ${
              selected
                ? "bg-emerald-800 text-white shadow-sm"
                : "text-emerald-900 hover:bg-white/70"
            }`;

            if (onLanguageChange) {
              return (
                <button
                  key={langOption}
                  type="button"
                  onClick={() => onLanguageChange(langOption)}
                  aria-pressed={selected}
                  className={commonClass}
                >
                  {label}
                </button>
              );
            }

            const targetHref = languageHrefBuilder
              ? languageHrefBuilder(langOption)
              : `?lang=${langOption}`;

            return (
              <Link
                key={langOption}
                href={targetHref}
                aria-current={selected ? "true" : undefined}
                className={`${commonClass} inline-flex items-center`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </header>

      {children}
    </div>
  );
}
