"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, Pencil, Trash2 } from "lucide-react";
import { triggerHaptic } from "@/utils/haptics";

const PEN_COLORS = [
  { name: "Navy", hex: "#1d4ed8" },
  { name: "Emerald", hex: "#059669" },
  { name: "Rose", hex: "#e11d48" },
  { name: "Purple", hex: "#7c3aed" },
];

interface CanvasPenToolProps {
  active: boolean;
  onToggleActive: () => void;
  resetSignal: number;
}

export function PenToolbar({
  active,
  onToggleActive,
  color,
  onSelectColor,
  isEraser,
  onToggleEraser,
  onClearInk,
}: {
  active: boolean;
  onToggleActive: () => void;
  color: string;
  onSelectColor: (hex: string) => void;
  isEraser: boolean;
  onToggleEraser: () => void;
  onClearInk: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-indigo-100 bg-indigo-50/70 px-3 py-2">
      <button
        type="button"
        onClick={() => {
          triggerHaptic(20);
          onToggleActive();
        }}
        className={`inline-flex min-h-[2.6rem] items-center gap-2 rounded-xl px-3.5 py-1.5 text-sm font-extrabold shadow-sm transition ${
          active
            ? "bg-indigo-600 text-white ring-2 ring-indigo-300"
            : "bg-white text-slate-700 hover:bg-indigo-100/60"
        }`}
      >
        <Pencil className="h-4 w-4" aria-hidden />
        <span>{active ? "Pen Mode: ON (Tap to Answer)" : "Use Pen on Sheet"}</span>
      </button>

      {active && (
        <>
          <div className="flex items-center gap-1.5 pl-1">
            {PEN_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                aria-label={`${c.name} pen`}
                onClick={() => {
                  triggerHaptic(15);
                  onSelectColor(c.hex);
                }}
                className={`h-7 w-7 rounded-full border-2 transition-transform ${
                  !isEraser && color === c.hex
                    ? "scale-115 border-slate-900 ring-2 ring-white"
                    : "border-white opacity-80 hover:opacity-100"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onToggleEraser();
            }}
            className={`inline-flex min-h-[2.4rem] items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-extrabold transition ${
              isEraser
                ? "bg-amber-500 text-white shadow"
                : "bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Eraser className="h-4 w-4" aria-hidden />
            <span>Eraser</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(20);
              onClearInk();
            }}
            className="inline-flex min-h-[2.4rem] items-center gap-1.5 rounded-xl bg-white px-3 py-1 text-xs font-extrabold text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            <span>Clear Ink</span>
          </button>
        </>
      )}
    </div>
  );
}

export default function CanvasPenTool({
  active,
  resetSignal,
  color,
  isEraser,
  clearSignal,
}: Omit<CanvasPenToolProps, "onToggleActive"> & {
  color: string;
  isEraser: boolean;
  clearSignal: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  // Resize canvas to match parent container without losing aspect clarity
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const syncSize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        const snapshot = document.createElement("canvas");
        snapshot.width = canvas.width;
        snapshot.height = canvas.height;
        const snapCtx = snapshot.getContext("2d");
        if (snapCtx && canvas.width > 0 && canvas.height > 0) {
          snapCtx.drawImage(canvas, 0, 0);
        }
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (ctx && snapshot.width > 0 && snapshot.height > 0) {
          ctx.drawImage(snapshot, 0, 0, targetW, targetH);
        }
      }
    };

    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  // Clear ink when sheet resets or Clear Ink pressed
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, [resetSignal, clearSignal]);

  const getLocalCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const beginStroke = (clientX: number, clientY: number) => {
    if (!active) return;
    drawingRef.current = true;
    lastPtRef.current = getLocalCoords(clientX, clientY);
  };

  const moveStroke = (clientX: number, clientY: number) => {
    if (!active || !drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !lastPtRef.current) return;

    const nextPt = getLocalCoords(clientX, clientY);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (isEraser) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 24 * dpr;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = color;
      ctx.lineWidth = 4 * dpr;
    }
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(nextPt.x, nextPt.y);
    ctx.stroke();
    ctx.restore();

    lastPtRef.current = nextPt;
  };

  const endStroke = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseDown={(e) => beginStroke(e.clientX, e.clientY)}
      onMouseMove={(e) => moveStroke(e.clientX, e.clientY)}
      onMouseUp={endStroke}
      onMouseLeave={endStroke}
      onTouchStart={(e) => {
        if (!active) return;
        e.preventDefault();
        const t = e.touches[0];
        if (t) beginStroke(t.clientX, t.clientY);
      }}
      onTouchMove={(e) => {
        if (!active) return;
        e.preventDefault();
        const t = e.touches[0];
        if (t) moveStroke(t.clientX, t.clientY);
      }}
      onTouchEnd={(e) => {
        if (!active) return;
        e.preventDefault();
        endStroke();
      }}
      className={`absolute inset-0 z-20 h-full w-full ${
        active
          ? "cursor-crosshair touch-none pointer-events-auto"
          : "pointer-events-none"
      }`}
    />
  );
}

export function usePenState() {
  const [penActive, setPenActive] = useState(false);
  const [penColor, setPenColor] = useState(PEN_COLORS[0].hex);
  const [isEraser, setIsEraser] = useState(false);
  const [clearSignal, setClearSignal] = useState(0);

  return {
    penActive,
    setPenActive,
    penColor,
    selectColor: (hex: string) => {
      setPenColor(hex);
      setIsEraser(false);
    },
    isEraser,
    toggleEraser: () => setIsEraser((v) => !v),
    clearSignal,
    clearInk: () => setClearSignal((n) => n + 1),
  };
}
