"use client";

import { useState } from "react";
import { LayoutGrid, Star } from "lucide-react";
import CategoryTabs from "@/components/CategoryTabs";
import QuizEngine from "@/components/QuizEngine";
import type { FlashcardCategory } from "@/utils/flashcards";

export default function FlashcardHub() {
  const [category, setCategory] = useState<FlashcardCategory>("nouns");

  return (
    <div className="space-y-3 sm:space-y-6">
      <section className="kid-card border-amber-200 bg-gradient-to-r from-amber-50 via-white to-sky-50 p-3.5 sm:p-7">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-indigo-500 sm:text-base">
          <LayoutGrid className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
          Flashcard Hub
        </p>
        <h2 className="mt-0.5 text-lg font-bold text-slate-800 sm:mt-1 sm:text-3xl">
          Tap to learn — speak when ready!
        </h2>
        <p className="mt-1 hidden text-base text-slate-600 sm:block">
          Nouns, objects, action verbs, leveled pronouns, leveled adjectives, vowels &amp; consonants, and ABC — tap a category to practice. Earn{" "}
          <span className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-amber-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden />
            2 stars
          </span>{" "}
          per correct card.
        </p>
        <div className="mt-2.5 sm:mt-4">
          <CategoryTabs active={category} onChange={setCategory} />
        </div>
      </section>

      <QuizEngine category={category} />
    </div>
  );
}
