"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import type { MatchPair } from "@/utils/practiceSheetsData";
import { speakPracticeText } from "@/utils/speech";
import { triggerHaptic } from "@/utils/haptics";

const URDU_FONT_STYLE = {
  fontFamily:
    '"Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Urdu Typesetting", serif, sans-serif',
} as const;

interface FingerLineMatcherProps {
  pairs: MatchPair[];
  isUrdu?: boolean;
  resetSignal: number;
  onAllCompleted: () => void;
}

type Point = { x: number; y: number };

const LINE_COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899"];

function deterministicShuffle<T extends { id: string }>(items: T[]): T[] {
  const arr = [...items];
  // Deterministic non-identity shuffle based on id chars so SSR & client match cleanly
  for (let i = arr.length - 1; i > 0; i--) {
    const seed = arr[i].id
      .split("")
      .reduce((acc, ch, idx) => acc + ch.charCodeAt(0) * (idx + 3), 7);
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure at least one item moved if > 1
  if (arr.length > 1 && arr.every((item, idx) => item.id === items[idx].id)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export default function FingerLineMatcher({
  pairs,
  isUrdu = false,
  resetSignal,
  onAllCompleted,
}: FingerLineMatcherProps) {
  const rightItems = useMemo(() => deterministicShuffle(pairs), [pairs]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftDotRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const rightDotRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  // Map of pairId -> matched (since pairId uniquely links left & right)
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [hoverRightId, setHoverRightId] = useState<string | null>(null);
  const [wrongFlashId, setWrongFlashId] = useState<string | null>(null);
  const [dragEnd, setDragEnd] = useState<Point | null>(null);
  const [dotCoords, setDotCoords] = useState<{
    left: Record<string, Point>;
    right: Record<string, Point>;
  }>({ left: {}, right: {} });

  const recomputeDots = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const left: Record<string, Point> = {};
    const right: Record<string, Point> = {};

    for (const p of pairs) {
      const lEl = leftDotRefs.current[p.id];
      if (lEl) {
        const r = lEl.getBoundingClientRect();
        left[p.id] = {
          x: r.left - cRect.left + r.width / 2,
          y: r.top - cRect.top + r.height / 2,
        };
      }
      const rEl = rightDotRefs.current[p.id];
      if (rEl) {
        const r = rEl.getBoundingClientRect();
        right[p.id] = {
          x: r.left - cRect.left + r.width / 2,
          y: r.top - cRect.top + r.height / 2,
        };
      }
    }
    setDotCoords({ left, right });
  }, [pairs]);

  useEffect(() => {
    setMatchedIds([]);
    setActiveLeftId(null);
    setHoverRightId(null);
    setDragEnd(null);
    window.requestAnimationFrame(recomputeDots);
  }, [pairs, resetSignal, recomputeDots]);

  useEffect(() => {
    recomputeDots();
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(recomputeDots);
    ro.observe(container);
    window.addEventListener("resize", recomputeDots);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", recomputeDots);
    };
  }, [recomputeDots]);

  const toLocalPoint = (clientX: number, clientY: number): Point => {
    const cRect = containerRef.current?.getBoundingClientRect();
    if (!cRect) return { x: 0, y: 0 };
    return { x: clientX - cRect.left, y: clientY - cRect.top };
  };

  const detectRightTargetAt = (clientX: number, clientY: number): string | null => {
    const el = document.elementFromPoint(clientX, clientY);
    const target = el?.closest("[data-right-id]") as HTMLElement | null;
    return target?.getAttribute("data-right-id") ?? null;
  };

  const startFromLeft = (pairId: string, clientX: number, clientY: number) => {
    if (matchedIds.includes(pairId)) return;
    triggerHaptic(20);
    recomputeDots();
    setActiveLeftId(pairId);
    setHoverRightId(null);
    setDragEnd(toLocalPoint(clientX, clientY));
  };

  const moveFinger = (clientX: number, clientY: number) => {
    if (!activeLeftId) return;
    setDragEnd(toLocalPoint(clientX, clientY));
    const rid = detectRightTargetAt(clientX, clientY);
    setHoverRightId(rid);
  };

  const finishAt = (clientX: number, clientY: number) => {
    if (!activeLeftId) return;
    const rid = detectRightTargetAt(clientX, clientY) ?? hoverRightId;
    const startId = activeLeftId;
    setActiveLeftId(null);
    setHoverRightId(null);
    setDragEnd(null);

    if (!rid) return;

    if (rid === startId) {
      triggerHaptic(35);
      setMatchedIds((prev) => {
        if (prev.includes(startId)) return prev;
        const next = [...prev, startId];
        if (next.length === pairs.length) {
          window.setTimeout(() => onAllCompleted(), 250);
        }
        return next;
      });
    } else {
      triggerHaptic(40);
      setWrongFlashId(rid);
      window.setTimeout(() => setWrongFlashId(null), 500);
    }
  };

  // Also support tap-left then tap-right as an accessible fallback alongside continuous finger line draw
  const handleRightTap = (rightPairId: string) => {
    if (!activeLeftId) return;
    if (rightPairId === activeLeftId) {
      triggerHaptic(35);
      const solved = activeLeftId;
      setActiveLeftId(null);
      setDragEnd(null);
      setMatchedIds((prev) => {
        if (prev.includes(solved)) return prev;
        const next = [...prev, solved];
        if (next.length === pairs.length) {
          window.setTimeout(() => onAllCompleted(), 250);
        }
        return next;
      });
    } else {
      triggerHaptic(40);
      setWrongFlashId(rightPairId);
      setActiveLeftId(null);
      setDragEnd(null);
      window.setTimeout(() => setWrongFlashId(null), 500);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-center text-xs font-bold uppercase tracking-wider text-emerald-700 sm:text-sm">
        Touch a left dot and slide your finger across to draw a line to its match!
      </p>

      <div
        ref={containerRef}
        onMouseMove={(e) => {
          if (activeLeftId) moveFinger(e.clientX, e.clientY);
        }}
        onMouseUp={(e) => {
          if (activeLeftId) finishAt(e.clientX, e.clientY);
        }}
        onTouchMove={(e) => {
          if (!activeLeftId) return;
          e.preventDefault();
          const t = e.touches[0];
          if (t) moveFinger(t.clientX, t.clientY);
        }}
        onTouchEnd={(e) => {
          if (!activeLeftId) return;
          e.preventDefault();
          const t = e.changedTouches[0];
          if (t) finishAt(t.clientX, t.clientY);
        }}
        className={`relative select-none overflow-hidden rounded-3xl border-2 border-slate-200 bg-white/95 p-2 sm:p-6 ${
          activeLeftId ? "touch-none" : ""
        }`}
      >
        {/* SVG Layer for Matched Lines + Live Finger Line */}
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          {matchedIds.map((id, idx) => {
            const p1 = dotCoords.left[id];
            const p2 = dotCoords.right[id];
            if (!p1 || !p2) return null;
            const stroke = LINE_COLORS[idx % LINE_COLORS.length];
            return (
              <g key={id}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={stroke}
                  strokeWidth={5}
                  strokeLinecap="round"
                />
                <circle cx={p1.x} cy={p1.y} r={7} fill={stroke} />
                <circle cx={p2.x} cy={p2.y} r={7} fill={stroke} />
              </g>
            );
          })}

          {activeLeftId && dotCoords.left[activeLeftId] && dragEnd && (
            <line
              x1={dotCoords.left[activeLeftId].x}
              y1={dotCoords.left[activeLeftId].y}
              x2={dragEnd.x}
              y2={dragEnd.y}
              stroke="#0ea5e9"
              strokeWidth={5}
              strokeDasharray="8 6"
              strokeLinecap="round"
            />
          )}
        </svg>

        <div
          dir="ltr"
          className="relative z-20 grid w-full grid-cols-[minmax(0,1fr)_1.5rem_minmax(0,1fr)] items-center gap-y-3 sm:grid-cols-[minmax(0,1fr)_6rem_minmax(0,1fr)] sm:gap-y-4"
        >
          {pairs.map((leftItem, idx) => {
            const rightItem = rightItems[idx];
            const leftDone = matchedIds.includes(leftItem.id);
            const rightDone = matchedIds.includes(rightItem.id);
            const isLeftSelected = activeLeftId === leftItem.id;
            const isRightHover = hoverRightId === rightItem.id && !rightDone;
            const isRightWrong = wrongFlashId === rightItem.id;
            const letter = String.fromCharCode(97 + idx);

            return (
              <div key={leftItem.id} className="contents">
                {/* LEFT COLUMN ITEM */}
                <div
                  onMouseDown={(e) =>
                    startFromLeft(leftItem.id, e.clientX, e.clientY)
                  }
                  onTouchStart={(e) => {
                    const t = e.touches[0];
                    if (t) startFromLeft(leftItem.id, t.clientX, t.clientY);
                  }}
                  className={`flex min-h-[3.5rem] min-w-0 cursor-pointer items-center justify-between gap-1.5 rounded-2xl border-2 px-2 py-2 transition sm:min-h-[3.75rem] sm:gap-2 sm:px-4 sm:py-2.5 ${
                    leftDone
                      ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                      : isLeftSelected
                        ? "border-sky-500 bg-sky-50 ring-2 ring-sky-200"
                        : "border-slate-200 bg-slate-50/80 hover:border-sky-300 hover:bg-white"
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      aria-label={`Hear ${leftItem.leftLabel}`}
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerHaptic(15);
                        speakPracticeText(leftItem.leftAudio, isUrdu);
                      }}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-sky-600 shadow-sm hover:bg-sky-50 sm:h-8 sm:w-8"
                    >
                      <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
                    </button>
                    <span className="hidden text-xs font-extrabold text-slate-400 sm:inline sm:text-sm">
                      {letter})
                    </span>
                    {leftItem.leftVisual && (
                      <span className="shrink-0 text-base sm:text-2xl" aria-hidden>
                        {leftItem.leftVisual}
                      </span>
                    )}
                    <span
                      dir={isUrdu ? "rtl" : undefined}
                      lang={isUrdu ? "ur" : undefined}
                      style={isUrdu ? URDU_FONT_STYLE : undefined}
                      className={`min-w-0 break-words text-xs font-extrabold text-slate-800 sm:text-lg ${
                        isUrdu ? "leading-loose" : "leading-tight"
                      }`}
                    >
                      {leftItem.leftLabel}
                    </span>
                  </div>

                  <span
                    ref={(el) => {
                      leftDotRefs.current[leftItem.id] = el;
                    }}
                    className={`h-4 w-4 shrink-0 rounded-full border-[3px] transition sm:h-5 sm:w-5 sm:border-4 ${
                      leftDone
                        ? "border-emerald-200 bg-emerald-500"
                        : isLeftSelected
                          ? "scale-125 border-sky-200 bg-sky-500"
                          : "border-slate-300 bg-slate-700"
                    }`}
                  />
                </div>

                {/* CENTER LANE FOR FINGER LINES */}
                <div aria-hidden className="h-full w-full" />

                {/* RIGHT COLUMN ITEM */}
                <div
                  data-right-id={rightItem.id}
                  onClick={() => handleRightTap(rightItem.id)}
                  className={`flex min-h-[3.5rem] min-w-0 cursor-pointer items-center justify-between gap-1.5 rounded-2xl border-2 px-2 py-2 transition sm:min-h-[3.75rem] sm:gap-2 sm:px-4 sm:py-2.5 ${
                    rightDone
                      ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                      : isRightWrong
                        ? "border-rose-400 bg-rose-50"
                        : isRightHover
                          ? "scale-[1.02] border-sky-500 bg-sky-50 ring-2 ring-sky-200"
                          : "border-slate-200 bg-slate-50/80 hover:border-sky-300 hover:bg-white"
                  }`}
                >
                  <span
                    ref={(el) => {
                      rightDotRefs.current[rightItem.id] = el;
                    }}
                    className={`h-4 w-4 shrink-0 rounded-full border-[3px] transition sm:h-5 sm:w-5 sm:border-4 ${
                      rightDone
                        ? "border-emerald-200 bg-emerald-500"
                        : isRightHover
                          ? "scale-125 border-sky-200 bg-sky-500"
                          : "border-slate-300 bg-slate-700"
                    }`}
                  />

                  <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 text-right sm:gap-2">
                    <span
                      dir={isUrdu ? "rtl" : undefined}
                      lang={isUrdu ? "ur" : undefined}
                      style={isUrdu ? URDU_FONT_STYLE : undefined}
                      className={`min-w-0 break-words text-xs font-extrabold text-slate-800 sm:text-lg ${
                        isUrdu ? "leading-loose" : "leading-tight"
                      }`}
                    >
                      {rightItem.rightLabel}
                    </span>
                    {rightItem.rightVisual && (
                      <span className="shrink-0 text-base sm:text-2xl" aria-hidden>
                        {rightItem.rightVisual}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Hear ${rightItem.rightLabel}`}
                      onMouseDown={(e) => e.stopPropagation()}
                      onTouchStart={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerHaptic(15);
                        speakPracticeText(rightItem.rightAudio, isUrdu);
                      }}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-sky-600 shadow-sm hover:bg-sky-50 sm:h-8 sm:w-8"
                    >
                      <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
