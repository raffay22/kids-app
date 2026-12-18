"use client";

import { useEffect, useState } from "react";
import MathFruitTile from "@/components/math/MathFruitTile";
import MathGoldCoin from "@/components/math/MathGoldCoin";
import NumberCard from "@/components/math/NumberCard";
import { MATH_FRUITS, type ProPuzzle } from "@/utils/mathLab";

type ProMathChallengeProps = {
  puzzle: ProPuzzle;
  locked: boolean;
  onSolve: (choice: number | string) => void;
  onMiss: (coach?: string) => void;
};

function OpBadge({ children }: { children: string }) {
  return (
    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-white bg-violet-100 text-2xl font-black text-violet-700 shadow-md">
      {children}
    </span>
  );
}

function BigNumber({
  value,
  label,
}: {
  value: number | string | null;
  label?: string;
}) {
  return (
    <div className="flex min-w-[4.5rem] flex-col items-center justify-center rounded-[1.35rem] border-4 border-white bg-gradient-to-b from-violet-50 to-indigo-100 px-4 py-3 shadow-lg">
      {label && (
        <p className="text-[10px] font-extrabold uppercase tracking-wide text-violet-600">
          {label}
        </p>
      )}
      <p className="text-3xl font-black text-violet-900 sm:text-4xl">
        {value == null ? "?" : value}
      </p>
    </div>
  );
}

export default function ProMathChallenge({
  puzzle,
  locked,
  onSolve,
  onMiss,
}: ProMathChallengeProps) {
  const [celebrateChoice, setCelebrateChoice] = useState<number | string | null>(
    null,
  );
  const [wiggleChoice, setWiggleChoice] = useState<number | string | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setCelebrateChoice(null);
    setWiggleChoice(null);
    setShowHint(false);
  }, [puzzle.id]);

  const onPick = (value: number | string) => {
    if (locked) return;
    if (String(value) === String(puzzle.answer)) {
      setCelebrateChoice(value);
      onSolve(value);
      return;
    }
    setWiggleChoice(value);
    setShowHint(true);
    window.setTimeout(() => setWiggleChoice(null), 400);
    onMiss(puzzle.hintText ?? "Look closely at the numbers and try again!");
  };

  const fruit = MATH_FRUITS[puzzle.fruit];
  const showArray =
    puzzle.kind === "multiply" && puzzle.left * puzzle.right <= 36;

  return (
    <div className="space-y-5">
      <div className="rounded-[1.75rem] border-4 border-white bg-white/90 p-4 shadow-[0_15px_30px_rgba(0,0,0,0.1)] backdrop-blur-xl sm:p-6">
        <p className="mb-1 text-center text-sm font-extrabold uppercase tracking-wide text-violet-700">
          Pro challenge · 7–8 · {puzzle.categoryLabel}
        </p>
        <p className="mb-4 text-center text-lg font-extrabold text-slate-800 sm:text-xl">
          {puzzle.prompt}
        </p>

        {(puzzle.kind === "hardAdd" || puzzle.kind === "hardSub") && (
          <div className="mb-4 flex flex-wrap items-center justify-center gap-3">
            <BigNumber value={puzzle.left} label="start" />
            <OpBadge>{puzzle.kind === "hardAdd" ? "+" : "−"}</OpBadge>
            <BigNumber
              value={puzzle.right}
              label={puzzle.kind === "hardAdd" ? "add" : "take away"}
            />
            <OpBadge>=</OpBadge>
            <BigNumber value={celebrateChoice} label="?" />
          </div>
        )}

        {puzzle.kind === "divide" && (
          <div className="mb-4 flex flex-wrap items-center justify-center gap-3">
            <BigNumber value={puzzle.left} label="total" />
            <OpBadge>÷</OpBadge>
            <BigNumber value={puzzle.right} label="groups" />
            <OpBadge>=</OpBadge>
            <BigNumber value={celebrateChoice} label="each" />
          </div>
        )}

        {puzzle.kind === "missingFactor" && (
          <div className="mb-4 flex flex-wrap items-center justify-center gap-3">
            <BigNumber value={celebrateChoice} label="?" />
            <OpBadge>×</OpBadge>
            <BigNumber value={puzzle.left} />
            <OpBadge>=</OpBadge>
            <BigNumber value={puzzle.right} label="total" />
          </div>
        )}

        {puzzle.kind === "multiply" && (
          <div className="mb-4 flex flex-wrap items-center justify-center gap-3">
            <BigNumber value={puzzle.left} label="rows" />
            <OpBadge>×</OpBadge>
            <BigNumber value={puzzle.right} label="in each" />
            <OpBadge>=</OpBadge>
            <BigNumber value={celebrateChoice} label="?" />
          </div>
        )}

        {(puzzle.kind === "missingEquation" ||
          puzzle.kind === "rounding" ||
          puzzle.kind === "timeMoney") &&
          puzzle.displayEquation && (
            <div className="mx-auto mb-3 max-w-md rounded-2xl border-2 border-violet-200 bg-violet-50/90 px-4 py-3 text-center">
              <p className="text-2xl font-black tracking-wide text-violet-900 sm:text-3xl">
                {celebrateChoice != null && puzzle.kind === "missingEquation"
                  ? puzzle.displayEquation.replace("__", String(celebrateChoice))
                  : puzzle.displayEquation}
              </p>
            </div>
          )}

        {puzzle.kind === "factFamily" && puzzle.triangle && (
          <div className="mx-auto mb-3 flex max-w-xs flex-col items-center gap-2 rounded-2xl border-2 border-violet-200 bg-gradient-to-b from-violet-50 to-indigo-50 p-4">
            <BigNumber
              value={
                puzzle.triangle.missing === "top"
                  ? celebrateChoice
                  : puzzle.triangle.top
              }
              label="product"
            />
            <p className="text-xs font-extrabold uppercase tracking-wider text-violet-600">
              × and ÷ Family
            </p>
            <div className="flex items-center gap-6">
              <BigNumber value={puzzle.triangle.left} label="factor" />
              <BigNumber
                value={
                  puzzle.triangle.missing === "right"
                    ? celebrateChoice
                    : puzzle.triangle.right
                }
                label="factor"
              />
            </div>
          </div>
        )}

        {puzzle.kind === "fraction" && puzzle.fractionVisual && (
          <div className="mx-auto mb-3 max-w-sm space-y-2 rounded-2xl border-2 border-violet-200 bg-violet-50/80 p-4">
            <div className="flex gap-1.5">
              {Array.from({ length: puzzle.fractionVisual.denominator }, (_, idx) => {
                const filled = idx < puzzle.fractionVisual!.numerator;
                return (
                  <div
                    key={idx}
                    className={`h-12 flex-1 rounded-xl border-2 transition-colors ${
                      filled
                        ? "border-violet-600 bg-gradient-to-b from-violet-400 to-indigo-500 shadow-inner"
                        : "border-violet-200 bg-white"
                    }`}
                  />
                );
              })}
            </div>
            <p className="text-center text-xs font-bold text-violet-700">
              {puzzle.fractionVisual.numerator} shaded out of{" "}
              {puzzle.fractionVisual.denominator} equal slices
            </p>
          </div>
        )}

        {puzzle.kind === "placeValue" && puzzle.placeHighlight && (
          <div className="mb-3 flex items-center justify-center gap-3">
            {puzzle.placeHighlight.numberStr.split("").map((ch, idx) => {
              const active = idx === puzzle.placeHighlight!.digitIndex;
              return (
                <div
                  key={`${ch}-${idx}`}
                  className={`flex h-16 w-14 items-center justify-center rounded-2xl border-4 text-3xl font-black shadow-md ${
                    active
                      ? "border-amber-400 bg-gradient-to-b from-amber-200 to-yellow-300 text-amber-950 scale-110"
                      : "border-white bg-slate-100 text-slate-500"
                  }`}
                >
                  {ch}
                </div>
              );
            })}
          </div>
        )}

        {puzzle.kind === "wordProblem" && (
          <div className="mx-auto mb-2 flex max-w-sm items-center justify-center gap-2 rounded-2xl bg-amber-50/80 px-4 py-2 text-sm font-bold text-amber-900">
            <span className="text-2xl" aria-hidden>
              {fruit.emoji}
            </span>
            <span>Read carefully, pick the matching card!</span>
          </div>
        )}

        {/* Visual array for multiply */}
        {showArray && (
          <div className="mx-auto max-w-lg space-y-2 rounded-[1.5rem] border-4 border-violet-100 bg-gradient-to-b from-violet-50 to-indigo-50 p-3 shadow-inner">
            <p className="text-center text-[10px] font-extrabold uppercase tracking-wide text-violet-600">
              {puzzle.left} rows of {puzzle.right} {fruit.label.toLowerCase()}
            </p>
            <div className="space-y-1.5">
              {Array.from({ length: puzzle.left }, (_, r) => (
                <div key={`row-${r}`} className="flex flex-wrap justify-center gap-1.5">
                  {Array.from({ length: puzzle.right }, (_, c) => (
                    <MathFruitTile
                      key={`${r}-${c}`}
                      fruit={puzzle.fruit}
                      size="sm"
                      ariaLabel={`${fruit.singular} ${r + 1}-${c + 1}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {puzzle.kind === "missingFactor" && (
          <p className="mt-2 text-center text-sm font-bold text-slate-500">
            Hint: {puzzle.left} groups make {puzzle.right} {fruit.label.toLowerCase()} altogether.
          </p>
        )}

        {/* Compact coin hint for harder add/sub when numbers aren't huge */}
        {(puzzle.kind === "hardAdd" || puzzle.kind === "hardSub") &&
          puzzle.left + puzzle.right <= 28 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <div className="flex max-w-[11rem] flex-wrap justify-center gap-1 rounded-2xl bg-amber-50 p-2">
                {Array.from({ length: Math.min(puzzle.left, 12) }, (_, i) => (
                  <MathGoldCoin key={`L-${i}`} id={`L-${i}`} size="sm" />
                ))}
                {puzzle.left > 12 && (
                  <span className="text-xs font-bold text-amber-800">+{puzzle.left - 12}</span>
                )}
              </div>
              <span className="text-lg font-black text-violet-600">
                {puzzle.kind === "hardAdd" ? "+" : "−"}
              </span>
              <div className="flex max-w-[11rem] flex-wrap justify-center gap-1 rounded-2xl bg-rose-50 p-2">
                {Array.from({ length: Math.min(puzzle.right, 12) }, (_, i) => (
                  <MathGoldCoin key={`R-${i}`} id={`R-${i}`} size="sm" />
                ))}
                {puzzle.right > 12 && (
                  <span className="text-xs font-bold text-rose-800">+{puzzle.right - 12}</span>
                )}
              </div>
            </div>
          )}

        {showHint && puzzle.hintText && (
          <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-center text-xs font-bold text-amber-900">
            💡 Tip: {puzzle.hintText}
          </p>
        )}
      </div>

      <div>
        <p className="mb-3 text-center text-base font-bold text-slate-700">
          Pick the answer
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
