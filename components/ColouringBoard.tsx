"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Download,
  Eraser,
  LayoutGrid,
  Lock,
  PaintBucket,
  Paintbrush,
  RotateCcw,
  Undo2,
  X,
} from "lucide-react";
import ProUpgradeModal from "@/components/ProUpgradeModal";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import {
  FREE_COLORING_DAILY_LIMIT,
  FREE_COLORING_POOL_SIZE,
  useProAccess,
} from "@/hooks/useProAccess";
import { burstConfetti, playDing, starShower } from "@/utils/celebrate";
import {
  isInAdventureModeUrl,
  triggerAdventureStepComplete,
} from "@/utils/dailyAdventure";
import {
  COLORING_COMPLETE_RATIO,
  COLORING_PALETTE,
  COLORING_STARS_AWARD,
} from "@/utils/coloringPalette";
import {
  COLORING_SHEETS,
  type ColoringSheet,
} from "@/utils/coloringSheets";
import { createClient } from "@/utils/supabase/client";
import { handleGuestAward } from "@/utils/awardProgress";
import { logProgress } from "@/utils/logProgress";

const DEFAULT_INK_LUMA = 140;
const GAP_CLOSE_RADIUS_TIGHT = 1;
const COLOR_MATCH_RMS_AUTO = 64;
const COLOR_MATCH_RMS_TIGHT = 38;
const BRUSH_RADIUS_PX = 24;
const MAX_UNDO_STEPS = 12;
const COLORING_DAILY_KEY = "growva_coloring_daily_v1";

type FillPrecision = "auto" | "tight";
type PaintTool = "bucket" | "brush";
type FloodFillOptions = {
  lockedBgState?: number;
  maxArea?: number;
};

type SheetMasks = {
  width: number;
  height: number;
  /** Per-sheet adaptive ink luminance cutoff derived from its grayscale histogram. */
  adaptiveInkLuma: number;
  /** Original line-art ink pixels (immutable per sheet — never confused with dark paint). */
  inkMask: Uint8Array;
  /** Auto precision gap-sealed boundary mask (1px closing). */
  barrierAuto: Uint8Array;
  /** Tight precision boundary mask (2px closing + tighter thin-line wall sensitivity). */
  barrierTight: Uint8Array;
  /** Exterior background pixels reachable from the canvas border (excluded from 100% progress). */
  bgMask: Uint8Array;
  /** Count of interior fillable picture pixels (non-ink, non-background). */
  interiorFillableCount: number;
};

type DailyColoringState = {
  date: string;
  completedIds: string[];
  coloredCountToday: number;
};

function todayDateKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function readDailyColoring(): DailyColoringState {
  const today = todayDateKey();
  if (typeof window === "undefined") {
    return { date: today, completedIds: [], coloredCountToday: 0 };
  }
  try {
    const raw = window.localStorage.getItem(COLORING_DAILY_KEY);
    if (!raw) return { date: today, completedIds: [], coloredCountToday: 0 };
    const parsed = JSON.parse(raw) as Partial<DailyColoringState>;
    if (parsed.date !== today) {
      return { date: today, completedIds: [], coloredCountToday: 0 };
    }
    const ids = Array.isArray(parsed.completedIds) ? parsed.completedIds : [];
    const count =
      typeof parsed.coloredCountToday === "number"
        ? parsed.coloredCountToday
        : ids.length;
    return { date: today, completedIds: ids, coloredCountToday: count };
  } catch {
    return { date: today, completedIds: [], coloredCountToday: 0 };
  }
}

function recordDailyColoringCompletion(sheetId: string): DailyColoringState {
  const cur = readDailyColoring();
  if (cur.completedIds.includes(sheetId)) return cur;
  const next: DailyColoringState = {
    date: cur.date,
    completedIds: [...cur.completedIds, sheetId],
    coloredCountToday: cur.coloredCountToday + 1,
  };
  try {
    window.localStorage.setItem(COLORING_DAILY_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

const FREE_POOL_IDS = new Set(
  COLORING_SHEETS.slice(0, FREE_COLORING_POOL_SIZE).map((s) => s.id),
);

function getTodayFreeSheetIds(): Set<string> {
  const pool = COLORING_SHEETS.slice(0, FREE_COLORING_POOL_SIZE);
  if (pool.length <= FREE_COLORING_DAILY_LIMIT) {
    return new Set(pool.map((s) => s.id));
  }
  const daySeed = Math.floor(Date.now() / 86_400_000);
  const start = (daySeed * FREE_COLORING_DAILY_LIMIT) % pool.length;
  const picked = new Set<string>();
  for (let i = 0; i < FREE_COLORING_DAILY_LIMIT; i += 1) {
    picked.add(pool[(start + i) % pool.length].id);
  }
  return picked;
}

function hexToRgba(hex: string): [number, number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
}

function luma(r: number, g: number, b: number) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Computes an adaptive per-sheet ink luminance cutoff from a 256-bin histogram:
 * - Textured/shaded scenes tighten below 140 so mid-gray shading isn't treated as ink walls.
 * - Fine-line scenes with low dark-core coverage raise slightly so thin anti-aliased strokes seal cleanly.
 */
function computeAdaptiveInkLuma(hist: Uint32Array, total: number): number {
  let darkCore = 0; // bins 0..69 (solid dark outlines)
  let antiAlias = 0; // bins 70..139
  let midGray = 0; // bins 140..199 (light shading / halftone texture)

  for (let b = 0; b < 70; b += 1) darkCore += hist[b];
  for (let b = 70; b < 140; b += 1) antiAlias += hist[b];
  for (let b = 140; b < 200; b += 1) midGray += hist[b];

  const darkRatio = darkCore / Math.max(1, total);
  const aaRatio = antiAlias / Math.max(1, total);
  const midRatio = midGray / Math.max(1, total);

  // Heavy shading / pencil halftone alongside thick ink -> pull threshold down cleanly
  if (darkRatio >= 0.025 && midRatio > darkRatio * 0.65 && aaRatio > darkRatio * 0.85) {
    return 122;
  }

  // Thin/fine line drawing (many tiny details, sparse dark core) -> include slightly lighter line edges
  if (darkRatio < 0.018) {
    return 160;
  }

  // Moderate anti-aliased dense lines -> find local minimum valley between 95 and 165
  let minBin = DEFAULT_INK_LUMA;
  let minCount = Infinity;
  for (let b = 105; b <= 158; b += 1) {
    const smooth = hist[b - 1] + hist[b] + hist[b + 1];
    if (smooth < minCount) {
      minCount = smooth;
      minBin = b;
    }
  }
  return Math.max(120, Math.min(156, minBin));
}

/** Separable 2D morphological dilate (val=1) or erode (val=0) on a binary mask. */
function morphPass(
  src: Uint8Array,
  w: number,
  h: number,
  radius: number,
  targetVal: 0 | 1,
): Uint8Array {
  const tmp = new Uint8Array(w * h);
  const dst = new Uint8Array(w * h);
  const fillVal = targetVal === 1 ? 0 : 1;

  for (let y = 0; y < h; y += 1) {
    const row = y * w;
    for (let x = 0; x < w; x += 1) {
      let found = false;
      const xStart = Math.max(0, x - radius);
      const xEnd = Math.min(w - 1, x + radius);
      for (let kx = xStart; kx <= xEnd; kx += 1) {
        if (src[row + kx] === targetVal) {
          found = true;
          break;
        }
      }
      tmp[row + x] = found ? targetVal : fillVal;
    }
  }

  for (let y = 0; y < h; y += 1) {
    const yStart = Math.max(0, y - radius);
    const yEnd = Math.min(h - 1, y + radius);
    for (let x = 0; x < w; x += 1) {
      let found = false;
      for (let ky = yStart; ky <= yEnd; ky += 1) {
        if (tmp[ky * w + x] === targetVal) {
          found = true;
          break;
        }
      }
      dst[y * w + x] = found ? targetVal : fillVal;
    }
  }

  return dst;
}

/** Seals cropped flat drawing borders in a barrier mask without darkening canvas ink. */
function sealFlatCroppedBorders(
  barrier: Uint8Array,
  inkMask: Uint8Array,
  w: number,
  h: number,
) {
  const total = w * h;
  let minInkX = w;
  let maxInkX = -1;
  let minInkY = h;
  let maxInkY = -1;
  for (let idx = 0; idx < total; idx += 1) {
    if (inkMask[idx]) {
      const x = idx % w;
      const y = (idx - x) / w;
      if (x < minInkX) minInkX = x;
      if (x > maxInkX) maxInkX = x;
      if (y < minInkY) minInkY = y;
      if (y > maxInkY) maxInkY = y;
    }
  }
  if (maxInkX <= minInkX || maxInkY <= minInkY) return;

  const sealHorizEdge = (edgeY: number, bandStart: number, bandEnd: number) => {
    const y0 = Math.max(0, bandStart);
    const y1 = Math.min(h - 1, bandEnd);
    const cols = new Uint8Array(w);
    for (let y = y0; y <= y1; y += 1) {
      const row = y * w;
      for (let x = minInkX; x <= maxInkX; x += 1) {
        if (inkMask[row + x]) cols[x] = 1;
      }
    }
    let segCount = 0;
    let inSeg = false;
    let firstX = -1;
    let lastX = -1;
    for (let x = minInkX; x <= maxInkX; x += 1) {
      if (cols[x]) {
        if (!inSeg) {
          inSeg = true;
          segCount += 1;
          if (firstX < 0) firstX = x;
        }
        lastX = x;
      } else {
        inSeg = false;
      }
    }
    if (segCount >= 3 && lastX - firstX >= 120) {
      const row = edgeY * w;
      for (let x = firstX; x <= lastX; x += 1) {
        barrier[row + x] = 1;
      }
    }
  };

  const sealVertEdge = (edgeX: number, bandStart: number, bandEnd: number) => {
    const x0 = Math.max(0, bandStart);
    const x1 = Math.min(w - 1, bandEnd);
    const rows = new Uint8Array(h);
    for (let y = minInkY; y <= maxInkY; y += 1) {
      const row = y * w;
      for (let x = x0; x <= x1; x += 1) {
        if (inkMask[row + x]) {
          rows[y] = 1;
          break;
        }
      }
    }
    let segCount = 0;
    let inSeg = false;
    let firstY = -1;
    let lastY = -1;
    for (let y = minInkY; y <= maxInkY; y += 1) {
      if (rows[y]) {
        if (!inSeg) {
          inSeg = true;
          segCount += 1;
          if (firstY < 0) firstY = y;
        }
        lastY = y;
      } else {
        inSeg = false;
      }
    }
    if (segCount >= 3 && lastY - firstY >= 120) {
      for (let y = firstY; y <= lastY; y += 1) {
        barrier[y * w + edgeX] = 1;
      }
    }
  };

  sealHorizEdge(maxInkY, maxInkY - 4, maxInkY);
  sealHorizEdge(minInkY, minInkY, minInkY + 4);
  sealVertEdge(minInkX, minInkX, minInkX + 4);
  sealVertEdge(maxInkX, maxInkX - 4, maxInkX);
}

/**
 * Builds immutable per-sheet masks with an adaptive grayscale histogram threshold,
 * Auto (1px) + Tight (2px) gap-closed barrier masks, and exterior background isolation.
 */
function buildSheetMasks(ctx: CanvasRenderingContext2D): SheetMasks {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const total = w * h;
  const data = ctx.getImageData(0, 0, w, h).data;

  const lumaBuf = new Uint8Array(total);
  const hist = new Uint32Array(256);
  for (let idx = 0; idx < total; idx += 1) {
    const i = idx * 4;
    const lv = Math.max(
      0,
      Math.min(255, Math.round(luma(data[i], data[i + 1], data[i + 2]))),
    );
    lumaBuf[idx] = lv;
    hist[lv] += 1;
  }

  const adaptiveInkLuma = computeAdaptiveInkLuma(hist, total);
  const tightInkLuma = Math.min(182, adaptiveInkLuma + 22);

  const inkMask = new Uint8Array(total);
  const tightSeedMask = new Uint8Array(total);
  for (let idx = 0; idx < total; idx += 1) {
    const lv = lumaBuf[idx];
    if (lv < adaptiveInkLuma) inkMask[idx] = 1;
    if (lv < tightInkLuma) tightSeedMask[idx] = 1;
  }

  /** Auto barrier: seals 1px pinholes & stroke breaks without closing 2–4px narrow details. */
  const barrierAuto = new Uint8Array(total);
  for (let y = 0; y < h; y += 1) {
    const row = y * w;
    for (let x = 0; x < w; x += 1) {
      const idx = row + x;
      if (inkMask[idx]) {
        barrierAuto[idx] = 1;
        continue;
      }
      let inkNeighbors = 0;
      const y0 = y > 0 ? y - 1 : 0;
      const y1 = y < h - 1 ? y + 1 : h - 1;
      const x0 = x > 0 ? x - 1 : 0;
      const x1 = x < w - 1 ? x + 1 : w - 1;
      for (let ky = y0; ky <= y1; ky += 1) {
        const kRow = ky * w;
        for (let kx = x0; kx <= x1; kx += 1) {
          if (inkMask[kRow + kx]) inkNeighbors += 1;
        }
      }
      // Seal only tight pinhole breaks (>= 5 ink neighbors in 3x3) so narrow objects stay fillable.
      if (inkNeighbors >= 5) {
        barrierAuto[idx] = 1;
      }
    }
  }
  sealFlatCroppedBorders(barrierAuto, inkMask, w, h);

  const closedTight = morphPass(
    morphPass(tightSeedMask, w, h, GAP_CLOSE_RADIUS_TIGHT, 1),
    w,
    h,
    GAP_CLOSE_RADIUS_TIGHT,
    0,
  );
  const barrierTight = new Uint8Array(total);
  for (let idx = 0; idx < total; idx += 1) {
    if (barrierAuto[idx] || tightSeedMask[idx] || closedTight[idx]) {
      barrierTight[idx] = 1;
    }
  }
  sealFlatCroppedBorders(barrierTight, tightSeedMask, w, h);

  // Exterior background: flood-fill inward from all 4 edges through non-barrier pixels
  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueueBorder = (x: number, y: number) => {
    const idx = y * w + x;
    if (barrierAuto[idx] === 0 && bgMask[idx] === 0) {
      bgMask[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x += 1) {
    enqueueBorder(x, 0);
    enqueueBorder(x, h - 1);
  }
  for (let y = 1; y < h - 1; y += 1) {
    enqueueBorder(0, y);
    enqueueBorder(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x + 1 < w) {
      const n = idx + 1;
      if (barrierAuto[n] === 0 && bgMask[n] === 0) {
        bgMask[n] = 1;
        queue[tail++] = n;
      }
    }
    if (x - 1 >= 0) {
      const n = idx - 1;
      if (barrierAuto[n] === 0 && bgMask[n] === 0) {
        bgMask[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y + 1 < h) {
      const n = idx + w;
      if (barrierAuto[n] === 0 && bgMask[n] === 0) {
        bgMask[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y - 1 >= 0) {
      const n = idx - w;
      if (barrierAuto[n] === 0 && bgMask[n] === 0) {
        bgMask[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  let interiorFillableCount = 0;
  for (let idx = 0; idx < total; idx += 1) {
    if (barrierAuto[idx] === 0 && bgMask[idx] === 0) {
      interiorFillableCount += 1;
    }
  }

  return {
    width: w,
    height: h,
    adaptiveInkLuma,
    inkMask,
    barrierAuto,
    barrierTight,
    bgMask,
    interiorFillableCount,
  };
}

function floodFill(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  fillHex: string,
  masks: SheetMasks | null,
  precision: FillPrecision,
  options?: FloodFillOptions,
) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const total = w * h;
  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  let x0 = Math.max(0, Math.min(w - 1, Math.floor(startX)));
  let y0 = Math.max(0, Math.min(h - 1, Math.floor(startY)));
  let startIdx = y0 * w + x0;

  const useMasks = Boolean(masks && masks.width === w && masks.height === h);
  const activeBarrier = useMasks
    ? precision === "tight"
      ? masks!.barrierTight
      : masks!.barrierAuto
    : null;
  const fallbackInk = useMasks ? masks!.adaptiveInkLuma : DEFAULT_INK_LUMA;

  // Nudge 1–2px to the nearest fillable interior pixel if user tapped slightly on an outline fringe.
  if (useMasks && (masks!.inkMask[startIdx] === 1 || activeBarrier![startIdx] === 1)) {
    let nudged = -1;
    const nudgeOffsets = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [2, 0], [-2, 0], [0, 2], [0, -2],
    ];
    for (const [ox, oy] of nudgeOffsets) {
      const nx = Math.max(0, Math.min(w - 1, x0 + ox));
      const ny = Math.max(0, Math.min(h - 1, y0 + oy));
      const nIdx = ny * w + nx;
      if (masks!.inkMask[nIdx] === 0 && activeBarrier![nIdx] === 0) {
        x0 = nx;
        y0 = ny;
        nudged = nIdx;
        break;
      }
    }
    if (nudged < 0) return 0;
    startIdx = nudged;
  } else if (!useMasks) {
    const iCheck = startIdx * 4;
    if (luma(data[iCheck], data[iCheck + 1], data[iCheck + 2]) < fallbackInk) {
      return 0;
    }
  }

  const i0 = startIdx * 4;
  const sr = data[i0];
  const sg = data[i0 + 1];
  const sb = data[i0 + 2];

  const rmsTol =
    precision === "tight" ? COLOR_MATCH_RMS_TIGHT : COLOR_MATCH_RMS_AUTO;
  const rmsSqThree = rmsTol * rmsTol * 3;

  const [fr, fg, fb] = hexToRgba(fillHex);
  if (sr === fr && sg === fg && sb === fb) return 0;

  const startIsBg = useMasks ? masks!.bgMask[startIdx] : 0;
  if (
    options?.lockedBgState !== undefined &&
    useMasks &&
    startIsBg !== options.lockedBgState
  ) {
    return 0;
  }

  const canFill = (idx: number) => {
    if (activeBarrier) {
      if (activeBarrier[idx] === 1) return false;
      if (masks!.bgMask[idx] !== startIsBg) return false;
    } else {
      const i = idx * 4;
      if (luma(data[i], data[i + 1], data[i + 2]) < fallbackInk) {
        return false;
      }
    }
    const i = idx * 4;
    const dr = data[i] - sr;
    const dg = data[i + 1] - sg;
    const db = data[i + 2] - sb;
    return dr * dr + dg * dg + db * db <= rmsSqThree;
  };

  const queue = new Int32Array(total);
  const seen = new Uint8Array(total);
  const filled = new Uint8Array(total);
  const filledList = new Int32Array(total);
  let head = 0;
  let tail = 0;
  seen[startIdx] = 1;
  queue[tail++] = startIdx;
  let painted = 0;

  while (head < tail) {
    const idx = queue[head++];
    if (!canFill(idx)) continue;

    const i = idx * 4;
    data[i] = fr;
    data[i + 1] = fg;
    data[i + 2] = fb;
    data[i + 3] = 255;
    filled[idx] = 1;
    filledList[painted++] = idx;

    const x = idx % w;
    const y = (idx - x) / w;
    if (x + 1 < w) {
      const n = idx + 1;
      if (!seen[n]) {
        seen[n] = 1;
        queue[tail++] = n;
      }
    }
    if (x - 1 >= 0) {
      const n = idx - 1;
      if (!seen[n]) {
        seen[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y + 1 < h) {
      const n = idx + w;
      if (!seen[n]) {
        seen[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y - 1 >= 0) {
      const n = idx - w;
      if (!seen[n]) {
        seen[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // 1px edge bleed into anti-aliased fringe / 1px gap-closed rim without crossing ink or bgMask
  let edgePainted = 0;
  const bleedPixel = (n: number) => {
    if (filled[n]) return;
    if (useMasks) {
      if (masks!.inkMask[n] === 1) return;
      if (masks!.bgMask[n] !== startIsBg) return;
    } else {
      const ni = n * 4;
      if (luma(data[ni], data[ni + 1], data[ni + 2]) < fallbackInk) return;
    }
    const ni = n * 4;
    data[ni] = fr;
    data[ni + 1] = fg;
    data[ni + 2] = fb;
    data[ni + 3] = 255;
    filled[n] = 1;
    edgePainted += 1;
  };

  for (let k = 0; k < painted; k += 1) {
    const idx = filledList[k];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x + 1 < w) bleedPixel(idx + 1);
    if (x - 1 >= 0) bleedPixel(idx - 1);
    if (y + 1 < h) bleedPixel(idx + w);
    if (y - 1 >= 0) bleedPixel(idx - w);
  }

  const totalPainted = painted + edgePainted;
  if (options?.maxArea && totalPainted > options.maxArea) {
    return 0;
  }

  ctx.putImageData(img, 0, 0);
  return totalPainted;
}

/**
 * Region-Locked Brush stamp: runs a tiny local BFS inside the circular brush footprint
 * seeded from the stroke point, gliding over light texture while strictly stopping at
 * line-art ink walls and never crossing the stroke's starting interior/background lock.
 */
function paintRegionBrushSegment(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  fillHex: string,
  masks: SheetMasks | null,
  precision: FillPrecision,
  lockedBgState: number,
): number {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const r = BRUSH_RADIUS_PX;
  const minX = Math.max(0, Math.floor(Math.min(fromX, toX) - r - 1));
  const maxX = Math.min(w - 1, Math.ceil(Math.max(fromX, toX) + r + 1));
  const minY = Math.max(0, Math.floor(Math.min(fromY, toY) - r - 1));
  const maxY = Math.min(h - 1, Math.ceil(Math.max(fromY, toY) + r + 1));
  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  if (bw <= 0 || bh <= 0) return 0;

  const img = ctx.getImageData(minX, minY, bw, bh);
  const data = img.data;
  const [fr, fg, fb] = hexToRgba(fillHex);

  const useMasks = Boolean(masks && masks.width === w && masks.height === h);
  const barrier = useMasks
    ? precision === "tight"
      ? masks!.barrierTight
      : masks!.inkMask
    : null;

  const distTotal = Math.hypot(toX - fromX, toY - fromY);
  const steps = Math.max(1, Math.ceil(distTotal / 4));
  const boxTotal = bw * bh;
  const visited = new Uint8Array(boxTotal);
  const queue = new Int32Array(boxTotal);
  const rSq = r * r;
  let painted = 0;

  for (let s = 0; s <= steps; s += 1) {
    const t = distTotal === 0 ? 0 : s / steps;
    const cx = Math.round(fromX + (toX - fromX) * t);
    const cy = Math.round(fromY + (toY - fromY) * t);
    if (cx < minX || cx > maxX || cy < minY || cy > maxY) continue;

    const seedGlobal = cy * w + cx;
    if (useMasks) {
      if (barrier![seedGlobal] === 1 || masks!.bgMask[seedGlobal] !== lockedBgState) {
        continue;
      }
    }

    const seedLocal = (cy - minY) * bw + (cx - minX);
    if (visited[seedLocal]) continue;

    let head = 0;
    let tail = 0;
    visited[seedLocal] = 1;
    queue[tail++] = seedLocal;

    while (head < tail) {
      const localIdx = queue[head++];
      const lx = localIdx % bw;
      const ly = (localIdx - lx) / bw;
      const gx = minX + lx;
      const gy = minY + ly;
      const gIdx = gy * w + gx;

      if (useMasks) {
        if (barrier![gIdx] === 1 || masks!.bgMask[gIdx] !== lockedBgState) {
          continue;
        }
      } else {
        const pi = localIdx * 4;
        if (luma(data[pi], data[pi + 1], data[pi + 2]) < DEFAULT_INK_LUMA) {
          continue;
        }
      }

      const pi = localIdx * 4;
      data[pi] = fr;
      data[pi + 1] = fg;
      data[pi + 2] = fb;
      data[pi + 3] = 255;
      painted += 1;

      const tryNeighbor = (nx: number, ny: number) => {
        if (nx < 0 || nx >= bw || ny < 0 || ny >= bh) return;
        const nLocal = ny * bw + nx;
        if (visited[nLocal]) return;
        const dx = minX + nx - cx;
        const dy = minY + ny - cy;
        if (dx * dx + dy * dy > rSq) return;
        visited[nLocal] = 1;
        queue[tail++] = nLocal;
      };

      tryNeighbor(lx + 1, ly);
      tryNeighbor(lx - 1, ly);
      tryNeighbor(lx, ly + 1);
      tryNeighbor(lx, ly - 1);
    }
  }

  if (painted > 0) {
    ctx.putImageData(img, minX, minY);
  }
  return painted;
}

function fillRatioFromCanvas(
  ctx: CanvasRenderingContext2D,
  masks: SheetMasks | null,
) {
  const { width: w, height: h } = ctx.canvas;
  const total = w * h;
  const data = ctx.getImageData(0, 0, w, h).data;
  const hasInterior = Boolean(
    masks &&
      masks.width === w &&
      masks.height === h &&
      masks.interiorFillableCount >= total * 0.03,
  );

  let fillable = 0;
  let filled = 0;
  for (let idx = 0; idx < total; idx += 1) {
    if (hasInterior) {
      // Exclude original ink walls AND exterior background so background-only fills
      // never trigger 100% progress or premature celebration.
      if (masks!.barrierAuto[idx] === 1 || masks!.bgMask[idx] === 1) continue;
    } else if (masks && masks.width === w && masks.height === h) {
      if (masks.barrierAuto[idx] === 1) continue;
    } else {
      const i = idx * 4;
      if (luma(data[i], data[i + 1], data[i + 2]) < DEFAULT_INK_LUMA) continue;
    }

    const i = idx * 4;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const L = luma(r, g, b);
    fillable += 1;
    // colored if not near-white
    if (L < 245 || Math.abs(r - g) > 8 || Math.abs(g - b) > 8) filled += 1;
  }
  return fillable ? filled / fillable : 0;
}

export default function ColouringBoard() {
  const { user } = useAuth();
  const { isPro } = useProAccess();
  const { activeChild, refreshChildren } = useActiveChild();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseRef = useRef<HTMLImageElement | null>(null);
  const masksRef = useRef<SheetMasks | null>(null);
  const brushActiveRef = useRef(false);
  const brushLastRef = useRef<{ x: number; y: number } | null>(null);
  const brushBgLockRef = useRef<number>(0);
  const bucketDragRef = useRef<{
    active: boolean;
    lastX: number;
    lastY: number;
    lockedBg: number;
    anchorArea: number;
  }>({ active: false, lastX: 0, lastY: 0, lockedBg: 0, anchorArea: 0 });
  const undoStackRef = useRef<ImageData[]>([]);
  const [canUndo, setCanUndo] = useState(false);

  const todayFreeIds = useMemo(() => getTodayFreeSheetIds(), []);
  const defaultSheet = useMemo(() => {
    const firstFree = COLORING_SHEETS.find((s) => todayFreeIds.has(s.id));
    return (
      firstFree ??
      COLORING_SHEETS.find((s) => s.id === "03-park-slide") ??
      COLORING_SHEETS[0]
    );
  }, [todayFreeIds]);
  const [sheetId, setSheetId] = useState(defaultSheet?.id ?? "");
  const sheet = useMemo(
    () => COLORING_SHEETS.find((s) => s.id === sheetId) ?? defaultSheet,
    [sheetId, defaultSheet],
  );
  const [selected, setSelected] = useState<string>(COLORING_PALETTE[0].hex);
  const [tool, setTool] = useState<PaintTool>("bucket");
  const [precision, setPrecision] = useState<FillPrecision>("auto");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [ratio, setRatio] = useState(0);
  const [loading, setLoading] = useState(true);
  const [coloredCountToday, setColoredCountToday] = useState(0);
  const [proModal, setProModal] = useState<{
    open: boolean;
    title: string;
    description: string;
  }>({ open: false, title: "", description: "" });
  const awardedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setColoredCountToday(readDailyColoring().coloredCountToday);
  }, []);

  const loadSheet = useCallback(async (next: ColoringSheet) => {
    setLoading(true);
    setMsg(null);
    brushActiveRef.current = false;
    brushLastRef.current = null;
    bucketDragRef.current.active = false;
    undoStackRef.current = [];
    setCanUndo(false);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.src = next.src;
    await img.decode().catch(() => undefined);
    baseRef.current = img;
    const canvas = canvasRef.current;
    if (!canvas) {
      setLoading(false);
      return;
    }
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    canvas.width = 900;
    canvas.height = 1200;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Sheets are normalized to 900×1200; still contain-fit so nothing overflows.
    const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
    const dw = Math.round(img.width * scale);
    const dh = Math.round(img.height * scale);
    const dx = Math.round((canvas.width - dw) / 2);
    const dy = Math.round((canvas.height - dh) / 2);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, dx, dy, dw, dh);
    masksRef.current = buildSheetMasks(ctx);
    setRatio(0);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (sheet) void loadSheet(sheet);
  }, [sheet, loadSheet]);

  const maybeAward = useCallback(
    async (nextRatio: number, id: string) => {
      if (nextRatio < COLORING_COMPLETE_RATIO) return;
      if (awardedRef.current.has(id)) return;
      awardedRef.current.add(id);
      starShower();
      burstConfetti();
      playDing();
      void import("@/utils/stickers").then(
        ({ recordColoringCompletedForSticker }) =>
          recordColoringCompletedForSticker(activeChild?.id),
      );
      setMsg(`Beautiful art! +${COLORING_STARS_AWARD} stars`);
      if (isInAdventureModeUrl()) {
        window.setTimeout(() => {
          triggerAdventureStepComplete();
        }, 1100);
      }

      if (!isPro) {
        const updated = recordDailyColoringCompletion(id);
        setColoredCountToday(updated.coloredCountToday);
        if (updated.coloredCountToday >= FREE_COLORING_DAILY_LIMIT) {
          setProModal({
            open: true,
            title: "Daily Free Limit Reached! 🎨",
            description:
              "You've completed your 3 free coloring sheets for today! 🎨 Come back tomorrow or unlock Unlimited Pro Coloring!",
          });
        }
      }
      if (
        handleGuestAward({
          userId: user?.id,
          childId: activeChild?.id,
          deltaStars: COLORING_STARS_AWARD,
        })
      ) {
        return;
      }
      if (user && activeChild) {
        try {
          await logProgress({
            user_id: user.id,
            child_id: activeChild.id,
            feature_route: "/coloring",
            attempt_type: "tap",
            target_word: `color-${id}`,
            is_correct: true,
          });
          const supabase = createClient();
          await supabase
            .from("children")
            .update({ stars: (activeChild.stars ?? 0) + COLORING_STARS_AWARD })
            .eq("id", activeChild.id);
          await refreshChildren();
        } catch {
          /* offline */
        }
      }
    },
    [activeChild, isPro, refreshChildren, user],
  );

  const checkDailyGate = () => {
    if (
      sheet &&
      !isPro &&
      coloredCountToday >= FREE_COLORING_DAILY_LIMIT &&
      !awardedRef.current.has(sheet.id)
    ) {
      setProModal({
        open: true,
        title: "Daily Free Limit Reached! 🎨",
        description:
          "You've completed your 3 free coloring sheets for today! 🎨 Come back tomorrow or unlock Unlimited Pro Coloring!",
      });
      return false;
    }
    return true;
  };

  const toCanvasCoords = (
    canvas: HTMLCanvasElement,
    clientX: number,
    clientY: number,
  ) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const pushUndoSnapshot = (ctx: CanvasRenderingContext2D) => {
    const snap = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
    undoStackRef.current.push(snap);
    if (undoStackRef.current.length > MAX_UNDO_STEPS) {
      undoStackRef.current.shift();
    }
    setCanUndo(true);
  };

  const popUnusedSnapshot = () => {
    undoStackRef.current.pop();
    setCanUndo(undoStackRef.current.length > 0);
  };

  const onCanvasPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !sheet || loading) return;
    if (!checkDailyGate()) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const { x, y } = toCanvasCoords(canvas, event.clientX, event.clientY);
    const masks = masksRef.current;
    const px = Math.max(0, Math.min(canvas.width - 1, Math.floor(x)));
    const py = Math.max(0, Math.min(canvas.height - 1, Math.floor(y)));
    const startIdx = py * canvas.width + px;

    if (tool === "bucket") {
      pushUndoSnapshot(ctx);
      const count = floodFill(ctx, x, y, selected, masks, precision);
      if (count === 0) {
        popUnusedSnapshot();
      } else {
        const next = fillRatioFromCanvas(ctx, masks);
        setRatio(next);
        void maybeAward(next, sheet.id);
      }

      const validMasks = Boolean(
        masks && masks.width === canvas.width && masks.height === canvas.height,
      );
      let startBg = 0;
      if (validMasks) {
        startBg = masks!.bgMask[startIdx];
        if (masks!.inkMask[startIdx] === 1) {
          const offsets = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ];
          for (const [ox, oy] of offsets) {
            const nx = Math.max(0, Math.min(canvas.width - 1, px + ox));
            const ny = Math.max(0, Math.min(canvas.height - 1, py + oy));
            const nIdx = ny * canvas.width + nx;
            if (masks!.inkMask[nIdx] === 0) {
              startBg = masks!.bgMask[nIdx];
              break;
            }
          }
        }
      }

      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // ignore
      }
      bucketDragRef.current = {
        active: true,
        lastX: x,
        lastY: y,
        lockedBg: startBg,
        anchorArea: count,
      };
      return;
    }

    // Region-Locked Brush start: capture starting zone (interior object vs background)
    let lockedBg = 0;
    if (masks && masks.width === canvas.width && masks.height === canvas.height) {
      const barrier =
        precision === "tight" ? masks.barrierTight : masks.inkMask;
      if (barrier[startIdx] === 1) {
        const offsets = [
          [2, 0],
          [-2, 0],
          [0, 2],
          [0, -2],
        ];
        let found = false;
        for (const [ox, oy] of offsets) {
          const nx = Math.max(0, Math.min(canvas.width - 1, px + ox));
          const ny = Math.max(0, Math.min(canvas.height - 1, py + oy));
          const nIdx = ny * canvas.width + nx;
          if (barrier[nIdx] === 0) {
            lockedBg = masks.bgMask[nIdx];
            found = true;
            break;
          }
        }
        if (!found) return;
      } else {
        lockedBg = masks.bgMask[startIdx];
      }
    }

    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // ignore
    }
    pushUndoSnapshot(ctx);
    brushActiveRef.current = true;
    brushLastRef.current = { x, y };
    brushBgLockRef.current = lockedBg;
    paintRegionBrushSegment(
      ctx,
      x,
      y,
      x,
      y,
      selected,
      masks,
      precision,
      lockedBg,
    );
  };

  const onCanvasPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !sheet || loading) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const { x, y } = toCanvasCoords(canvas, event.clientX, event.clientY);

    if (tool === "bucket" && bucketDragRef.current.active) {
      const drag = bucketDragRef.current;
      const dist = Math.hypot(x - drag.lastX, y - drag.lastY);
      if (dist < 6) return;

      const masks = masksRef.current;
      const validMasks = Boolean(
        masks && masks.width === canvas.width && masks.height === canvas.height,
      );
      const total = canvas.width * canvas.height;
      const [fr, fg, fb] = hexToRgba(selected);
      const maxArea =
        drag.anchorArea > 0 && drag.anchorArea < total * 0.07
          ? Math.max(drag.anchorArea * 6, Math.round(total * 0.09))
          : undefined;

      const steps = Math.max(1, Math.ceil(dist / 10));
      for (let s = 1; s <= steps; s += 1) {
        const t = s / steps;
        const sx = Math.max(
          0,
          Math.min(canvas.width - 1, Math.floor(drag.lastX + (x - drag.lastX) * t)),
        );
        const sy = Math.max(
          0,
          Math.min(canvas.height - 1, Math.floor(drag.lastY + (y - drag.lastY) * t)),
        );
        const sIdx = sy * canvas.width + sx;
        if (validMasks) {
          if (masks!.inkMask[sIdx] === 1) continue;
          if (masks!.bgMask[sIdx] !== drag.lockedBg) continue;
        }
        const px = ctx.getImageData(sx, sy, 1, 1).data;
        if (px[0] === fr && px[1] === fg && px[2] === fb) continue;

        const filledCount = floodFill(ctx, sx, sy, selected, masks, precision, {
          lockedBgState: validMasks ? drag.lockedBg : undefined,
          maxArea,
        });
        if (filledCount > 0 && drag.anchorArea === 0) {
          drag.anchorArea = filledCount;
        }
      }

      drag.lastX = x;
      drag.lastY = y;
      return;
    }

    if (!brushActiveRef.current || tool !== "brush") return;
    const prev = brushLastRef.current ?? { x, y };
    paintRegionBrushSegment(
      ctx,
      prev.x,
      prev.y,
      x,
      y,
      selected,
      masksRef.current,
      precision,
      brushBgLockRef.current,
    );
    brushLastRef.current = { x, y };
  };

  const finishPointerStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const wasActive = brushActiveRef.current || bucketDragRef.current.active;
    brushActiveRef.current = false;
    brushLastRef.current = null;
    bucketDragRef.current.active = false;
    if (!wasActive) return;

    const canvas = canvasRef.current;
    if (canvas) {
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch {
        // ignore
      }
      if (sheet) {
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (ctx) {
          const next = fillRatioFromCanvas(ctx, masksRef.current);
          setRatio(next);
          void maybeAward(next, sheet.id);
        }
      }
    }
  };

  const undoLast = () => {
    const canvas = canvasRef.current;
    if (!canvas || loading || undoStackRef.current.length === 0) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const prev = undoStackRef.current.pop();
    if (!prev) return;
    ctx.putImageData(prev, 0, 0);
    setCanUndo(undoStackRef.current.length > 0);
    const next = fillRatioFromCanvas(ctx, masksRef.current);
    setRatio(next);
  };

  const clearCanvas = () => {
    if (sheet) {
      awardedRef.current.delete(sheet.id);
      void loadSheet(sheet);
    }
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || !sheet) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${sheet.id}-my-art.png`;
    a.click();
    if (isInAdventureModeUrl()) {
      window.setTimeout(() => {
        triggerAdventureStepComplete();
      }, 900);
    }
  };

  const switchSheet = (next: ColoringSheet) => {
    const inFreePool = FREE_POOL_IDS.has(next.id);
    if (!isPro && !inFreePool) {
      setPickerOpen(false);
      setProModal({
        open: true,
        title: "Unlock Pro Coloring Sheet",
        description:
          "This premium coloring sheet is part of the Growva Junior Pro Pool. Upgrade to unlock all coloring sheets with no daily limits!",
      });
      return;
    }
    if (!isPro && coloredCountToday >= FREE_COLORING_DAILY_LIMIT) {
      setPickerOpen(false);
      setProModal({
        open: true,
        title: "Daily Free Limit Reached! 🎨",
        description:
          "You've completed your 3 free coloring sheets for today! 🎨 Come back tomorrow or unlock Unlimited Pro Coloring!",
      });
      return;
    }
    setSheetId(next.id);
    setPickerOpen(false);
  };

  const categories = useMemo(() => {
    const map = new Map<string, ColoringSheet[]>();
    for (const s of COLORING_SHEETS) {
      const list = map.get(s.category) ?? [];
      list.push(s);
      map.set(s.category, list);
    }
    return map;
  }, []);

  if (!sheet) {
    return (
      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
        No colouring sheets found. Run{" "}
        <code>python scripts/coloring/generate_premium_sheets.py --from-refs</code>
      </p>
    );
  }

  return (
    <div className="flex min-h-[70vh] flex-col gap-3">
      <header className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-pink-100 bg-gradient-to-r from-rose-50 via-white to-amber-50 px-3 py-3 shadow-sm">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-rose-500">
            Premium Colouring Board
          </p>
          <h1 className="text-lg font-black text-slate-800 sm:text-xl">
            {sheet.emoji} {sheet.title}
          </h1>
          <p className="text-xs font-semibold text-slate-500">
            Filled {Math.round(ratio * 100)}% ·{" "}
            {tool === "bucket"
              ? "Tap or swipe across steps to fill"
              : "Swipe smoothly inside outlines"}{" "}
            · {COLORING_SHEETS.length} pro sheets
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-slate-700 shadow ring-1 ring-slate-200"
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden />
            Worksheets
          </button>
          <button
            type="button"
            onClick={undoLast}
            disabled={!canUndo}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-slate-700 shadow ring-1 ring-slate-200 disabled:opacity-45"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden />
            Undo
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-slate-700 shadow ring-1 ring-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Clear
          </button>
          <button
            type="button"
            onClick={downloadPng}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3 py-2 text-xs font-extrabold text-white shadow"
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            Download My Art
          </button>
        </div>
      </header>

      {msg ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-800">
          {msg}
        </p>
      ) : null}

      <div className="relative overflow-hidden rounded-3xl border-2 border-slate-200 bg-white shadow-inner">
        {loading ? (
          <p className="p-8 text-center text-sm font-semibold text-slate-500">
            Loading sheet…
          </p>
        ) : null}
        <canvas
          ref={canvasRef}
          onPointerDown={onCanvasPointerDown}
          onPointerMove={onCanvasPointerMove}
          onPointerUp={finishPointerStroke}
          onPointerCancel={finishPointerStroke}
          className="mx-auto block aspect-[3/4] h-auto max-h-[min(68vh,720px)] w-auto max-w-full cursor-crosshair touch-none"
        />
        {ratio >= COLORING_COMPLETE_RATIO ? (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow">
            <Check className="h-3 w-3" aria-hidden />
            Complete
          </span>
        ) : null}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Color palette
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-xl bg-slate-100 p-0.5 text-[11px] font-extrabold">
              <button
                type="button"
                aria-pressed={tool === "bucket"}
                onClick={() => setTool("bucket")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                  tool === "bucket"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <PaintBucket className="h-3 w-3" aria-hidden />
                Fill
              </button>
              <button
                type="button"
                aria-pressed={tool === "brush"}
                onClick={() => setTool("brush")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                  tool === "brush"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <Paintbrush className="h-3 w-3" aria-hidden />
                Brush
              </button>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 p-0.5 text-[11px] font-extrabold">
              <button
                type="button"
                aria-pressed={precision === "auto"}
                onClick={() => setPrecision("auto")}
                className={`rounded-lg px-2.5 py-1 transition ${
                  precision === "auto"
                    ? "bg-white text-emerald-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Auto
              </button>
              <button
                type="button"
                aria-pressed={precision === "tight"}
                onClick={() => setPrecision("tight")}
                className={`rounded-lg px-2.5 py-1 transition ${
                  precision === "tight"
                    ? "bg-white text-violet-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Tight
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {COLORING_PALETTE.map((swatch) => {
            const active = selected === swatch.hex;
            const isEraser = swatch.id === "eraser";
            return (
              <button
                key={swatch.id}
                type="button"
                aria-label={swatch.label}
                aria-pressed={active}
                onClick={() => setSelected(swatch.hex)}
                className={`relative flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-sm transition ${
                  active
                    ? "animate-bounce border-slate-900 ring-4 ring-amber-300/80"
                    : "border-slate-300 hover:scale-105"
                }`}
                style={{ backgroundColor: swatch.hex }}
              >
                {isEraser ? <Eraser className="h-4 w-4 text-slate-500" aria-hidden /> : null}
              </button>
            );
          })}
        </div>
      </div>

      {pickerOpen ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/40 p-3 sm:items-center">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h2 className="text-base font-extrabold text-slate-800">
                Premium worksheets ({COLORING_SHEETS.length})
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setPickerOpen(false)}
                className="rounded-full bg-slate-100 p-2 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-3">
              {[...categories.entries()].map(([cat, list]) => (
                <div key={cat}>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                    {cat}
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {list.map((t) => {
                      const isLockedProSheet = !isPro && !FREE_POOL_IDS.has(t.id);
                      const isTodayPick = !isPro && todayFreeIds.has(t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => switchSheet(t)}
                          className={`relative overflow-hidden rounded-2xl border text-left transition ${
                            t.id === sheet.id
                              ? "border-rose-400 ring-2 ring-rose-200"
                              : isLockedProSheet
                                ? "border-amber-200 bg-amber-50/40 opacity-85 hover:opacity-100"
                                : "border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          {isLockedProSheet ? (
                            <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-amber-950 shadow">
                              <Lock className="h-2.5 w-2.5" aria-hidden />
                              Pro 🔒
                            </span>
                          ) : isTodayPick ? (
                            <span className="absolute right-1.5 top-1.5 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-extrabold text-white shadow">
                              Today&apos;s Free
                            </span>
                          ) : null}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={t.src}
                            crossOrigin="anonymous"
                            alt=""
                            className="aspect-[3/4] w-full bg-white object-contain"
                          />
                          <p className="px-2 py-1.5 text-xs font-bold text-slate-800">
                            {t.emoji} {t.title}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <ProUpgradeModal
        open={proModal.open}
        onClose={() => setProModal((m) => ({ ...m, open: false }))}
        title={proModal.title}
        description={proModal.description}
      />
    </div>
  );
}
