"use client";

import { Clock, Flame, Shuffle, Sparkles } from "lucide-react";
import {
  formatCategoryLabel,
  type ShortAgeGroup,
  type ShortSortMode,
} from "@/utils/shorts";
import { triggerHaptic } from "@/utils/haptics";

type ShortsFiltersProps = {
  categories: string[];
  selectedCategory: string;
  selectedSort: ShortSortMode;
  selectedAge: ShortAgeGroup;
  onCategoryChange: (category: string) => void;
  onSortChange: (sort: ShortSortMode) => void;
  onAgeChange: (age: ShortAgeGroup) => void;
};

const SORT_OPTIONS: { id: ShortSortMode; label: string; icon: typeof Shuffle }[] = [
  { id: "mix", label: "Mix", icon: Shuffle },
  { id: "new", label: "New", icon: Sparkles },
  { id: "old", label: "Old", icon: Clock },
  { id: "popular", label: "Popular", icon: Flame },
];

const AGE_OPTIONS: { id: ShortAgeGroup; label: string }[] = [
  { id: "all", label: "All Ages" },
  { id: "1-3", label: "Ages 1–3" },
  { id: "3-6", label: "Ages 3–6" },
];

export default function ShortsFilters({
  categories,
  selectedCategory,
  selectedSort,
  selectedAge,
  onCategoryChange,
  onSortChange,
  onAgeChange,
}: ShortsFiltersProps) {
  return (
    <div className="space-y-2.5 sm:space-y-3">
      {/* Category chips (dynamically from database) */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2" role="group" aria-label="Filter by category">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            onCategoryChange("all");
          }}
          aria-pressed={selectedCategory === "all"}
          className={`rounded-2xl border-2 px-3 py-1.5 text-xs font-extrabold transition sm:px-4 sm:py-2 sm:text-sm ${
            selectedCategory === "all"
              ? "border-indigo-500 bg-indigo-600 text-white shadow-md"
              : "border-white bg-white/90 text-slate-700 hover:bg-indigo-50"
          }`}
        >
          All
        </button>
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                triggerHaptic(15);
                onCategoryChange(cat);
              }}
              aria-pressed={active}
              className={`rounded-2xl border-2 px-3 py-1.5 text-xs font-extrabold transition sm:px-4 sm:py-2 sm:text-sm ${
                active
                  ? "border-indigo-500 bg-indigo-600 text-white shadow-md"
                  : "border-white bg-white/90 text-slate-700 hover:bg-indigo-50"
              }`}
            >
              {formatCategoryLabel(cat)}
            </button>
          );
        })}
      </div>

      {/* Sort + Optional Age Group bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-2xl border-2 border-white bg-white/90 p-1 shadow-sm"
          role="group"
          aria-label="Sort shorts"
        >
          {SORT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = selectedSort === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  onSortChange(opt.id);
                }}
                aria-pressed={active}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-extrabold transition sm:px-3 sm:py-1.5 sm:text-sm ${
                  active
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden />
                {opt.label}
              </button>
            );
          })}
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-2xl border-2 border-white bg-white/90 p-1 shadow-sm"
          role="group"
          aria-label="Filter by age"
        >
          {AGE_OPTIONS.map((opt) => {
            const active = selectedAge === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  onAgeChange(opt.id);
                }}
                aria-pressed={active}
                className={`rounded-xl px-2.5 py-1 text-xs font-extrabold transition sm:px-3 sm:py-1.5 ${
                  active
                    ? "bg-amber-400 text-amber-950 shadow-sm"
                    : "text-slate-600 hover:bg-amber-50"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
