"use client";

import { useEffect, useState } from "react";
import NumberCard from "@/components/math/NumberCard";
import type { MasterPuzzle } from "@/utils/mathLab";

type MasterMathChallengeProps = {
  puzzle: MasterPuzzle;
  locked: boolean;
  onSolve: (choice: string) => void;
  onMiss: (coach?: string) => void;
};

export default function MasterMathChallenge({
  puzzle,
  locked,
  onSolve,
  onMiss,
}: MasterMathChallengeProps) {
  const [celebrateChoice, setCelebrateChoice] = useState<string | null>(null);
  const [wiggleChoice, setWiggleChoice] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setCelebrateChoice(null);
    setWiggleChoice(null);
    setShowHint(false);
  }, [puzzle.id]);

  const onPick = (value: string) => {
    if (locked) return;
    if (value === puzzle.answer) {
      setCelebrateChoice(value);
      onSolve(value);
      return;
    }
    setWiggleChoice(value);
    setShowHint(true);
    window.setTimeout(() => setWiggleChoice(null), 400);
    onMiss(puzzle.hint);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-[1.75rem] border-4 border-white bg-white/90 p-4 shadow-[0_15px_30px_rgba(0,0,0,0.1)] backdrop-blur-xl sm:p-6">
        <p className="mb-1 text-center text-sm font-extrabold uppercase tracking-wide text-emerald-700">
          Master · Grades 5–6 · {puzzle.categoryLabel}
        </p>
        <p className="mb-4 text-center text-lg font-extrabold text-slate-800 sm:text-xl">
          {puzzle.prompt}
        </p>

        {puzzle.expression && (
          <div className="mx-auto mb-3 max-w-lg rounded-[1.35rem] border-4 border-emerald-100 bg-gradient-to-b from-emerald-50 to-teal-50 px-5 py-4 text-center shadow-inner">
            <p className="text-2xl font-black tracking-wide text-emerald-950 sm:text-3xl">
              {puzzle.expression}
            </p>
          </div>
        )}

        {showHint && (
          <p className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-sm font-bold text-amber-900">
            💡 Step Hint: {puzzle.hint}
          </p>
        )}
      </div>

      <div>
        <p className="mb-3 text-center text-base font-bold text-slate-700">
          Pick the exact answer
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {puzzle.choices.map((val) => (
            <NumberCard
              key={`${puzzle.id}-${val}`}
              value={val}
              locked={locked}
              celebrate={celebrateChoice === val}
              wiggle={wiggleChoice === val}
              wrongFlash={wiggleChoice === val}
              onPick={() => onPick(val)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
