"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Volume2 } from "lucide-react";
import type { McqQuestion } from "@/utils/practiceSheetsData";
import { speakPracticeText } from "@/utils/speech";
import { triggerHaptic } from "@/utils/haptics";

const URDU_FONT_STYLE = {
  fontFamily:
    '"Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Urdu Typesetting", serif, sans-serif',
} as const;

interface MultipleChoiceSheetProps {
  questions: McqQuestion[];
  wordBank?: string[];
  passage?: { title: string; text: string; emoji: string };
  isUrdu?: boolean;
  resetSignal: number;
  onAllCompleted: () => void;
}

export default function MultipleChoiceSheet({
  questions,
  wordBank,
  passage,
  isUrdu = false,
  resetSignal,
  onAllCompleted,
}: MultipleChoiceSheetProps) {
  const [solvedMap, setSolvedMap] = useState<Record<string, string>>({});
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);

  useEffect(() => {
    setSolvedMap({});
    setWrongChoice(null);
  }, [questions, resetSignal]);

  const handleSelect = (q: McqQuestion, opt: string) => {
    if (solvedMap[q.id]) return;

    if (opt.trim() === q.answer.trim()) {
      triggerHaptic(30);
      setSolvedMap((prev) => {
        const next = { ...prev, [q.id]: opt };
        if (Object.keys(next).length === questions.length) {
          window.setTimeout(() => onAllCompleted(), 260);
        }
        return next;
      });
    } else {
      triggerHaptic(35);
      const key = `${q.id}:${opt}`;
      setWrongChoice(key);
      window.setTimeout(() => {
        setWrongChoice((curr) => (curr === key ? null : curr));
      }, 450);
    }
  };

  return (
    <div className="space-y-5">
      {/* Optional Worksheet Word Bank Box (matches reference image Section 1) */}
      {wordBank && wordBank.length > 0 && (
        <div
          dir={isUrdu ? "rtl" : undefined}
          className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-slate-700 bg-amber-50/70 px-5 py-3 shadow-sm"
        >
          {wordBank.map((w, i) => (
            <button
              key={i}
              type="button"
              dir={isUrdu ? "rtl" : undefined}
              lang={isUrdu ? "ur" : undefined}
              style={isUrdu ? URDU_FONT_STYLE : undefined}
              onClick={() => {
                triggerHaptic(15);
                speakPracticeText(w, isUrdu);
              }}
              className={`rounded-xl border border-amber-300 bg-white px-3.5 py-1 text-base font-extrabold text-slate-800 shadow-xs hover:bg-amber-100 sm:text-lg ${
                isUrdu ? "leading-loose" : ""
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      )}

      {/* Optional Short Reading Passage Box (matches reference image Section 10) */}
      {passage && (
        <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50/90 to-yellow-50/70 p-4 shadow-md sm:p-6">
          <div
            className={`mb-2.5 flex flex-wrap items-center justify-between gap-2 ${
              isUrdu ? "flex-row-reverse" : ""
            }`}
          >
            <div
              className={`flex items-center gap-2 ${
                isUrdu ? "flex-row-reverse" : ""
              }`}
            >
              <span className="text-2xl" aria-hidden>
                {passage.emoji}
              </span>
              <h3
                dir={isUrdu ? "rtl" : undefined}
                lang={isUrdu ? "ur" : undefined}
                style={isUrdu ? URDU_FONT_STYLE : undefined}
                className={`text-lg font-extrabold text-slate-800 sm:text-xl ${
                  isUrdu ? "leading-loose" : ""
                }`}
              >
                {passage.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(20);
                speakPracticeText(`${passage.title}. ${passage.text}`, isUrdu);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-extrabold text-white shadow hover:bg-sky-600 sm:text-sm"
            >
              <Volume2 className="h-4 w-4" aria-hidden />
              <span>Hear Passage</span>
            </button>
          </div>
          <p
            dir={isUrdu ? "rtl" : undefined}
            lang={isUrdu ? "ur" : undefined}
            style={isUrdu ? URDU_FONT_STYLE : undefined}
            className={`text-base font-semibold text-slate-800 sm:text-lg ${
              isUrdu
                ? "text-right leading-loose"
                : "leading-relaxed tracking-wide"
            }`}
          >
            {passage.text}
          </p>
        </div>
      )}

      {/* Worksheet Questions List */}
      <div className="space-y-4">
        {questions.map((q) => {
          const solvedVal = solvedMap[q.id];
          const isSolved = Boolean(solvedVal);
          const renderedPrompt = isSolved
            ? q.prompt.replace(/_{2,}/, `[ ${solvedVal} ]`)
            : q.prompt;

          return (
            <div
              key={q.id}
              className={`rounded-3xl border-2 p-4 transition sm:p-5 ${
                isSolved
                  ? "border-emerald-400 bg-emerald-50/60 shadow-sm"
                  : "border-slate-200 bg-white/95 shadow-xs"
              }`}
            >
              <div
                className={`flex items-start justify-between gap-3 ${
                  isUrdu ? "flex-row-reverse" : ""
                }`}
              >
                <div className={`space-y-2 ${isUrdu ? "flex-1 text-right" : ""}`}>
                  {q.visual && (
                    <div className="inline-block rounded-2xl bg-slate-50 px-4 py-2 text-2xl tracking-widest sm:text-3xl">
                      {q.visual}
                    </div>
                  )}
                  <p
                    dir={isUrdu ? "rtl" : undefined}
                    lang={isUrdu ? "ur" : undefined}
                    style={isUrdu ? URDU_FONT_STYLE : undefined}
                    className={`text-lg font-extrabold text-slate-800 sm:text-xl ${
                      isUrdu ? "text-right leading-loose" : "leading-snug"
                    }`}
                  >
                    {renderedPrompt}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {isSolved && (
                    <CheckCircle2
                      className="h-6 w-6 text-emerald-500"
                      aria-label="Correct"
                    />
                  )}
                  <button
                    type="button"
                    aria-label="Hear line"
                    onClick={() => {
                      triggerHaptic(15);
                      speakPracticeText(q.audioText, isUrdu);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-2xl border border-sky-200 bg-sky-50 text-sky-600 shadow-xs hover:bg-sky-100"
                  >
                    <Volume2 className="h-5 w-5" aria-hidden />
                  </button>
                </div>
              </div>

              <div
                dir={isUrdu ? "rtl" : undefined}
                className="mt-3.5 flex flex-wrap gap-2.5"
              >
                {q.options.map((opt) => {
                  const isPickedRight = solvedVal === opt;
                  const isWrong = wrongChoice === `${q.id}:${opt}`;

                  return (
                    <motion.button
                      key={opt}
                      type="button"
                      dir={isUrdu ? "rtl" : undefined}
                      lang={isUrdu ? "ur" : undefined}
                      style={isUrdu ? URDU_FONT_STYLE : undefined}
                      disabled={isSolved}
                      animate={
                        isPickedRight
                          ? { scale: [1, 1.08, 1] }
                          : isWrong
                            ? { x: [0, -6, 6, -4, 4, 0] }
                            : { scale: 1, x: 0 }
                      }
                      transition={{ duration: 0.28 }}
                      whileHover={!isSolved ? { scale: 1.03 } : undefined}
                      whileTap={!isSolved ? { scale: 0.95 } : undefined}
                      onClick={() => handleSelect(q, opt)}
                      className={`min-h-[3.1rem] rounded-2xl border-2 px-5 py-2.5 text-base font-extrabold shadow-xs transition sm:text-lg ${
                        isUrdu ? "leading-loose" : ""
                      } ${
                        isPickedRight
                          ? "border-emerald-600 bg-emerald-500 text-white shadow-md"
                          : isWrong
                            ? "border-amber-400 bg-amber-50 text-amber-900"
                            : isSolved
                              ? "border-slate-200 bg-slate-100 text-slate-400"
                              : "border-slate-300 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50"
                      }`}
                    >
                      {opt}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
