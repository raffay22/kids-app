"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, HelpCircle, PenTool, Trash2, Volume2 } from "lucide-react";
import type { DirectWriteQuestion } from "@/utils/practiceSheetsData";
import { speakPracticeText } from "@/utils/speech";
import { triggerHaptic } from "@/utils/haptics";

const URDU_FONT_STYLE = {
  fontFamily:
    '"Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Urdu Typesetting", serif, sans-serif',
} as const;

interface DirectWriteSheetProps {
  questions: DirectWriteQuestion[];
  passage?: { title: string; text: string; emoji: string };
  isUrdu?: boolean;
  resetSignal: number;
  onAllCompleted: () => void;
}

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[.,!?"۔؟،؛]/g, "")
    .replace(/\s+/g, " ");
}

function MiniHandwritingPad({
  onHasInkChange,
  resetSignal,
}: {
  onHasInkChange: (hasInk: boolean) => void;
  resetSignal: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    ctx?.clearRect(0, 0, c.width, c.height);
    onHasInkChange(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  const toCoords = (clientX: number, clientY: number) => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * c.width,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * c.height,
    };
  };

  const start = (clientX: number, clientY: number) => {
    drawingRef.current = true;
    lastRef.current = toCoords(clientX, clientY);
    onHasInkChange(true);
  };

  const move = (clientX: number, clientY: number) => {
    if (!drawingRef.current || !lastRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    const pt = toCoords(clientX, clientY);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lastRef.current.x, lastRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastRef.current = pt;
  };

  const end = () => {
    drawingRef.current = false;
    lastRef.current = null;
  };

  const clearPad = () => {
    const c = canvasRef.current;
    if (!c) return;
    c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    onHasInkChange(false);
  };

  return (
    <div className="space-y-1.5">
      <div
        className="relative overflow-hidden rounded-2xl border-2 border-indigo-200 bg-[#FFFDF7]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, rgba(147,197,253,0.45) 31px, rgba(147,197,253,0.45) 32px)",
        }}
      >
        <canvas
          ref={canvasRef}
          width={640}
          height={120}
          onMouseDown={(e) => start(e.clientX, e.clientY)}
          onMouseMove={(e) => move(e.clientX, e.clientY)}
          onMouseUp={end}
          onMouseLeave={end}
          onTouchStart={(e) => {
            e.preventDefault();
            const t = e.touches[0];
            if (t) start(t.clientX, t.clientY);
          }}
          onTouchMove={(e) => {
            e.preventDefault();
            const t = e.touches[0];
            if (t) move(t.clientX, t.clientY);
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            end();
          }}
          className="h-28 w-full cursor-crosshair touch-none"
        />
        <button
          type="button"
          onClick={clearPad}
          className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-bold text-rose-600 shadow-xs hover:bg-rose-50"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          <span>Clear</span>
        </button>
      </div>
      <p className="text-xs font-medium text-slate-500">
        Write your answer above with finger, stylus, or mouse!
      </p>
    </div>
  );
}

export default function DirectWriteSheet({
  questions,
  passage,
  isUrdu = false,
  resetSignal,
  onAllCompleted,
}: DirectWriteSheetProps) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [penModeIds, setPenModeIds] = useState<Record<string, boolean>>({});
  const [hasInkMap, setHasInkMap] = useState<Record<string, boolean>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setInputs({});
    setSolvedIds([]);
    setFeedbackMap({});
    setHasInkMap({});
    setShownHints({});
  }, [questions, resetSignal]);

  const markQuestionSolved = (qid: string) => {
    setSolvedIds((prev) => {
      if (prev.includes(qid)) return prev;
      const next = [...prev, qid];
      if (next.length === questions.length) {
        window.setTimeout(() => onAllCompleted(), 260);
      }
      return next;
    });
  };

  const checkTypedAnswer = (q: DirectWriteQuestion) => {
    triggerHaptic(25);
    const raw = inputs[q.id] ?? "";
    if (!raw.trim()) return;

    const normUser = normalizeAnswer(raw);
    const exactPunctuationRequired = q.acceptedAnswers.some((a) =>
      /[?!]/.test(a)
    );

    const isMatch = q.acceptedAnswers.some((acc) => {
      if (exactPunctuationRequired) {
        return raw.trim().toLowerCase() === acc.trim().toLowerCase();
      }
      return normalizeAnswer(acc) === normUser;
    });

    if (isMatch) {
      setFeedbackMap((prev) => ({
        ...prev,
        [q.id]: isUrdu
          ? "شاباش! بالکل درست جواب!"
          : "Great job! Exact answer!",
      }));
      markQuestionSolved(q.id);
    } else {
      setFeedbackMap((prev) => ({
        ...prev,
        [q.id]: exactPunctuationRequired
          ? "Check your capital letter and end mark (. ? !), then try again!"
          : isUrdu
            ? "تقریباً درست! املا چیک کریں اور دوبارہ کوشش کریں۔"
            : "Almost! Check your spelling or tap Hint and try again.",
      }));
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border-2 border-purple-200 bg-purple-50/70 px-4 py-2.5 text-xs font-extrabold text-purple-800 sm:text-sm">
        🟣 Pro Level Mastery: No multiple-choice options! Type your answer on the line OR switch to the Handwriting Pen Pad.
      </div>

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

      <div className="space-y-4">
        {questions.map((q) => {
          const isSolved = solvedIds.includes(q.id);
          const usePenPad = Boolean(penModeIds[q.id]);
          const feedback = feedbackMap[q.id];

          return (
            <div
              key={q.id}
              className={`rounded-3xl border-2 p-4 transition sm:p-5 ${
                isSolved
                  ? "border-emerald-400 bg-emerald-50/60"
                  : "border-slate-200 bg-white/95"
              }`}
            >
              <div
                className={`flex items-start justify-between gap-3 ${
                  isUrdu ? "flex-row-reverse" : ""
                }`}
              >
                <p
                  dir={isUrdu ? "rtl" : undefined}
                  lang={isUrdu ? "ur" : undefined}
                  style={isUrdu ? URDU_FONT_STYLE : undefined}
                  className={`text-lg font-extrabold text-slate-800 sm:text-xl ${
                    isUrdu ? "flex-1 text-right leading-loose" : "leading-snug"
                  }`}
                >
                  {q.prompt}
                </p>

                <div className="flex shrink-0 items-center gap-1.5">
                  {isSolved && (
                    <CheckCircle2
                      className="h-6 w-6 text-emerald-500"
                      aria-label="Completed"
                    />
                  )}
                  <button
                    type="button"
                    aria-label="Toggle handwriting pad"
                    onClick={() => {
                      triggerHaptic(15);
                      setPenModeIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
                    }}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-2xl border px-3 text-xs font-extrabold transition ${
                      usePenPad
                        ? "border-indigo-500 bg-indigo-600 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <PenTool className="h-4 w-4" aria-hidden />
                    <span>{usePenPad ? "Type Mode" : "Write w/ Pen"}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Hear question"
                    onClick={() => {
                      triggerHaptic(15);
                      speakPracticeText(q.audioText, isUrdu);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-2xl border border-sky-200 bg-sky-50 text-sky-600 hover:bg-sky-100"
                  >
                    <Volume2 className="h-5 w-5" aria-hidden />
                  </button>
                </div>
              </div>

              <div className="mt-3.5 space-y-2.5">
                {usePenPad ? (
                  <div className="space-y-2.5">
                    <MiniHandwritingPad
                      resetSignal={resetSignal}
                      onHasInkChange={(ink) =>
                        setHasInkMap((prev) => ({ ...prev, [q.id]: ink }))
                      }
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {isSolved ? (
                        <span
                          dir={isUrdu ? "rtl" : undefined}
                          lang={isUrdu ? "ur" : undefined}
                          style={isUrdu ? URDU_FONT_STYLE : undefined}
                          className={`text-sm font-extrabold text-emerald-700 ${
                            isUrdu ? "leading-loose" : ""
                          }`}
                        >
                          ✓ Model Answer: {q.sampleAnswer}
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!hasInkMap[q.id]}
                          onClick={() => {
                            triggerHaptic(25);
                            markQuestionSolved(q.id);
                          }}
                          className="rounded-2xl bg-emerald-500 px-5 py-2.5 text-sm font-extrabold text-white shadow hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          Check My Handwriting ✓
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`flex flex-wrap items-center gap-2.5 ${
                      isUrdu ? "flex-row-reverse" : ""
                    }`}
                  >
                    <input
                      type="text"
                      dir={isUrdu ? "rtl" : undefined}
                      lang={isUrdu ? "ur" : undefined}
                      style={isUrdu ? URDU_FONT_STYLE : undefined}
                      disabled={isSolved}
                      value={inputs[q.id] ?? ""}
                      onChange={(e) =>
                        setInputs((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !isSolved) {
                          checkTypedAnswer(q);
                        }
                      }}
                      placeholder={
                        isUrdu
                          ? "اپنا جواب یہاں لکھیں..."
                          : "Write your answer here..."
                      }
                      className={`min-h-[3.1rem] flex-1 rounded-2xl border-2 border-slate-300 bg-[#FFFDF7] px-4 py-2 text-base font-bold text-slate-800 placeholder:text-slate-400 focus:border-purple-500 focus:outline-none disabled:bg-emerald-50 sm:text-lg ${
                        isUrdu ? "text-right leading-loose" : ""
                      }`}
                    />
                    {!isSolved && (
                      <button
                        type="button"
                        onClick={() => checkTypedAnswer(q)}
                        className="min-h-[3.1rem] rounded-2xl bg-purple-600 px-5 py-2.5 text-base font-extrabold text-white shadow hover:bg-purple-700"
                      >
                        Check ✓
                      </button>
                    )}
                    {q.hint && !isSolved && (
                      <button
                        type="button"
                        onClick={() =>
                          setShownHints((prev) => ({ ...prev, [q.id]: true }))
                        }
                        className="inline-flex min-h-[3.1rem] items-center gap-1 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-800 hover:bg-amber-100"
                      >
                        <HelpCircle className="h-4 w-4" aria-hidden />
                        <span>Hint</span>
                      </button>
                    )}
                  </div>
                )}

                {shownHints[q.id] && q.hint && !isSolved && (
                  <p
                    dir={isUrdu ? "rtl" : undefined}
                    lang={isUrdu ? "ur" : undefined}
                    style={isUrdu ? URDU_FONT_STYLE : undefined}
                    className={`text-xs font-bold text-amber-700 ${
                      isUrdu ? "text-right leading-loose" : ""
                    }`}
                  >
                    💡 {q.hint}
                  </p>
                )}

                {feedback && (
                  <p
                    dir={isUrdu ? "rtl" : undefined}
                    lang={isUrdu ? "ur" : undefined}
                    style={isUrdu ? URDU_FONT_STYLE : undefined}
                    className={`text-sm font-extrabold ${
                      isUrdu ? "text-right leading-loose" : ""
                    } ${isSolved ? "text-emerald-700" : "text-amber-700"}`}
                  >
                    {feedback}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
