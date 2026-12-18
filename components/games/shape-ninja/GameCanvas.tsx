"use client";

import { useEffect, useRef } from "react";
import {
  SHAPE_COLOR_PALETTE,
  type BloomColorName,
  type BloomLevelConfig,
  type BloomShapeKind,
  type BloomSpawnItem,
  type ShapeNinjaPrompt,
} from "@/components/games/shape-ninja/levelsConfig";
import {
  playBloomBoom,
  playBloomMiss,
} from "@/components/games/shape-ninja/audio";
import { stopKidsSpeech } from "@/utils/speech";
import {
  speakBloomLine,
  speakNinjaHit,
} from "@/components/games/shape-ninja/speech";

type GameCanvasProps = {
  level: BloomLevelConfig;
  running: boolean;
  onScore: () => void;
  onMiss: () => void;
  onTargetChange?: (target: BloomSpawnItem | null) => void;
  onPromptChange?: (prompt: ShapeNinjaPrompt | null) => void;
};

type Vec = { x: number; y: number };

type RoundMode =
  | "single_target"
  | "dual_combo"
  | "size_color"
  | "math_pair_target"
  | "math_even"
  | "math_sum"
  | "geometry_sides"
  | "bodmas_prime"
  | "algebra_percent";

type FloatingShape = {
  id: number;
  item: BloomSpawnItem;
  isTarget: boolean;
  sizeCategory?: "big" | "small";
  numericValue?: number;
  displayText?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  alive: boolean;
  scale: number;
  wobbleUntil: number;
};

type Shard = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  life: number;
  color: string;
  size: number;
};

type SlashPoint = { x: number; y: number; t: number };

type Twinkle = { x: number; y: number; r: number; phase: number; speed: number };

const SLASH_MS = 180;
const ROUND_TRANSITION_MS = 650;

const SIZE_COLOR_KEYS: Array<keyof typeof SHAPE_COLOR_PALETTE> = [
  "red",
  "blue",
  "yellow",
  "green",
  "purple",
  "orange",
];

/** Roomy shapes used whenever numeric/equation labels render inside crystals. */
const LABEL_FRIENDLY_SHAPES: Set<BloomShapeKind> = new Set([
  "circle",
  "square",
  "hexagon",
  "octagon",
  "oval",
]);

const MATH_SUM_SETS: Array<{
  target: number;
  good: string[];
  bad: string[];
}> = [
  { target: 10, good: ["5+5", "7+3", "6+4", "8+2"], bad: ["4+3", "6+2", "5+4", "7+2"] },
  { target: 8, good: ["4+4", "5+3", "6+2", "7+1"], bad: ["3+3", "5+2", "6+3", "4+5"] },
  { target: 9, good: ["5+4", "6+3", "7+2", "8+1"], bad: ["4+4", "5+3", "6+4", "7+3"] },
  { target: 7, good: ["4+3", "5+2", "6+1"], bad: ["3+3", "5+3", "4+4", "6+2"] },
];

type GeometryChallengeSpec = {
  key: string;
  banner: string;
  highlight: string;
  speech: string;
  goodShapes: BloomShapeKind[];
  decoyShapes: BloomShapeKind[];
};

const GEOMETRY_RULES: GeometryChallengeSpec[] = [
  {
    key: "hex",
    banner: "Slice 6-Sided Hexagons!",
    highlight: "6-Sided Hexagons",
    speech: "Slice only 6-sided hexagons!",
    goodShapes: ["hexagon"],
    decoyShapes: ["pentagon", "octagon", "square", "diamond"],
  },
  {
    key: "pent",
    banner: "Slice 5-Sided Pentagons!",
    highlight: "5-Sided Pentagons",
    speech: "Slice only 5-sided pentagons!",
    goodShapes: ["pentagon"],
    decoyShapes: ["hexagon", "triangle", "square", "kite"],
  },
  {
    key: "oct",
    banner: "Slice 8-Sided Octagons!",
    highlight: "8-Sided Octagons",
    speech: "Slice only 8-sided octagons!",
    goodShapes: ["octagon"],
    decoyShapes: ["hexagon", "pentagon", "circle", "square"],
  },
  {
    key: "quad",
    banner: "Slice Quadrilaterals (4 Sides)!",
    highlight: "4-Sided Quadrilaterals",
    speech: "Slice only 4-sided quadrilaterals!",
    goodShapes: ["square", "rectangle", "diamond", "trapezoid", "kite"],
    decoyShapes: ["triangle", "pentagon", "hexagon", "octagon", "circle"],
  },
  {
    key: "gt4",
    banner: "Slice Polygons with > 4 Sides!",
    highlight: "More than 4 Sides",
    speech: "Slice polygons with more than 4 sides!",
    goodShapes: ["pentagon", "hexagon", "octagon"],
    decoyShapes: ["triangle", "square", "trapezoid", "diamond", "kite"],
  },
  {
    key: "curved",
    banner: "Slice Curved Shapes (0 Corners)!",
    highlight: "Curved Shapes",
    speech: "Slice curved shapes with zero straight edges!",
    goodShapes: ["circle", "oval"],
    decoyShapes: ["triangle", "square", "pentagon", "hexagon", "trapezoid"],
  },
];

const BODMAS_CHALLENGES: Array<{
  target: number;
  good: string[];
  bad: string[];
}> = [
  { target: 14, good: ["2+3×4", "(9-2)×2"], bad: ["(2+3)×4", "4×4-1", "3+4×3"] },
  { target: 15, good: ["3+6×2", "5×(7-4)"], bad: ["(3+6)×2", "4×4-2", "2+5×3"] },
  { target: 16, good: ["4+3×4", "2×(5+3)"], bad: ["(4+3)×4", "5×4-2", "3+4×3"] },
  { target: 18, good: ["6+4×3", "2×(5+4)"], bad: ["(6+4)×3", "5×4-1", "10+2×3"] },
  { target: 20, good: ["8+3×4", "4×(2+3)"], bad: ["(8+3)×4", "3×6+1", "12+2×5"] },
  { target: 22, good: ["4+6×3", "2×(8+3)"], bad: ["(4+6)×3", "5×4+3", "3+6×3"] },
  { target: 24, good: ["4+5×4", "3×(6+2)"], bad: ["(4+5)×4", "6×3+4", "2+7×3"] },
  { target: 28, good: ["8+4×5", "4×(9-2)"], bad: ["(8+4)×5", "5×5+2", "6+4×5"] },
];

const EQUIV_SETS: Array<{
  label: string;
  good: string[];
  bad: string[];
}> = [
  { label: "3/4", good: ["75%", "0.75"], bad: ["34%", "0.4", "60%", "4/3"] },
  { label: "2/5", good: ["40%", "0.4"], bad: ["25%", "0.5", "60%", "20%"] },
  { label: "1/4", good: ["25%", "0.25"], bad: ["14%", "0.4", "20%", "50%"] },
  { label: "3/5", good: ["60%", "0.6"], bad: ["35%", "0.5", "75%", "40%"] },
  { label: "4/5", good: ["80%", "0.8"], bad: ["45%", "0.4", "75%", "65%"] },
  { label: "1/8", good: ["12.5%", "0.125"], bad: ["18%", "0.25", "20%", "8%"] },
];

function rand(a: number, b: number) {
  return a + Math.random() * (b - a);
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function dist(a: Vec, b: Vec) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function segmentHitsCircle(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  r: number,
) {
  const abx = bx - ax;
  const aby = by - ay;
  const acx = cx - ax;
  const acy = cy - ay;
  const abLen2 = abx * abx + aby * aby || 1;
  let t = (acx * abx + acy * aby) / abLen2;
  t = Math.max(0, Math.min(1, t));
  const px = ax + abx * t;
  const py = ay + aby * t;
  return Math.hypot(px - cx, py - cy) <= r;
}

function traceRegularPolygon(
  ctx: CanvasRenderingContext2D,
  sides: number,
  radius: number,
  startAngle: number,
) {
  for (let i = 0; i < sides; i += 1) {
    const ang = startAngle + (Math.PI * 2 * i) / sides;
    const px = Math.cos(ang) * radius;
    const py = Math.sin(ang) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function traceShapePath(
  ctx: CanvasRenderingContext2D,
  shape: BloomShapeKind,
  size: number,
) {
  ctx.beginPath();
  if (shape === "circle") {
    ctx.arc(0, 0, size, 0, Math.PI * 2);
  } else if (shape === "oval") {
    ctx.ellipse(0, 0, size * 1.18, size * 0.76, 0, 0, Math.PI * 2);
  } else if (shape === "diamond") {
    const w = size * 0.88;
    const h = size * 1.12;
    ctx.moveTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, h);
    ctx.lineTo(-w, 0);
    ctx.closePath();
  } else if (shape === "kite") {
    ctx.moveTo(0, -size * 1.06);
    ctx.lineTo(size * 0.86, -size * 0.22);
    ctx.lineTo(0, size * 1.12);
    ctx.lineTo(-size * 0.86, -size * 0.22);
    ctx.closePath();
  } else if (shape === "trapezoid") {
    const topW = size * 0.62;
    const botW = size * 1.14;
    const halfH = size * 0.76;
    ctx.moveTo(-topW, -halfH);
    ctx.lineTo(topW, -halfH);
    ctx.lineTo(botW, halfH);
    ctx.lineTo(-botW, halfH);
    ctx.closePath();
  } else if (shape === "pentagon") {
    traceRegularPolygon(ctx, 5, size * 1.05, -Math.PI / 2);
  } else if (shape === "hexagon") {
    traceRegularPolygon(ctx, 6, size * 1.04, 0);
  } else if (shape === "octagon") {
    traceRegularPolygon(ctx, 8, size * 1.05, Math.PI / 8);
  } else if (shape === "crescent") {
    const r = size * 1.04;
    ctx.arc(0, 0, r, -Math.PI * 0.42, Math.PI * 0.42, true);
    ctx.quadraticCurveTo(-size * 0.1, 0, Math.cos(-Math.PI * 0.42) * r, Math.sin(-Math.PI * 0.42) * r);
    ctx.closePath();
  } else if (shape === "arrow") {
    const s = size * 0.96;
    ctx.moveTo(-s, -s * 0.38);
    ctx.lineTo(s * 0.12, -s * 0.38);
    ctx.lineTo(s * 0.12, -s * 0.82);
    ctx.lineTo(s * 1.08, 0);
    ctx.lineTo(s * 0.12, s * 0.82);
    ctx.lineTo(s * 0.12, s * 0.38);
    ctx.lineTo(-s, s * 0.38);
    ctx.closePath();
  } else if (shape === "cross") {
    const a = size * 0.36;
    const o = size * 0.98;
    ctx.moveTo(-a, -o);
    ctx.lineTo(a, -o);
    ctx.lineTo(a, -a);
    ctx.lineTo(o, -a);
    ctx.lineTo(o, a);
    ctx.lineTo(a, a);
    ctx.lineTo(a, o);
    ctx.lineTo(-a, o);
    ctx.lineTo(-a, a);
    ctx.lineTo(-o, a);
    ctx.lineTo(-o, -a);
    ctx.lineTo(-a, -a);
    ctx.closePath();
  } else if (shape === "heart") {
    const s = size * 0.92;
    ctx.moveTo(0, s * 0.86);
    ctx.bezierCurveTo(-s * 1.28, s * 0.12, -s * 0.98, -s * 1.05, 0, -s * 0.36);
    ctx.bezierCurveTo(s * 0.98, -s * 1.05, s * 1.28, s * 0.12, 0, s * 0.86);
    ctx.closePath();
  } else if (shape === "square") {
    const s = size * 0.88;
    const rad = s * 0.22;
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(-s, -s, s * 2, s * 2, rad);
    } else {
      ctx.rect(-s, -s, s * 2, s * 2);
    }
  } else if (shape === "rectangle") {
    const rw = size * 1.16;
    const rh = size * 0.68;
    const rad = rh * 0.24;
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(-rw, -rh, rw * 2, rh * 2, rad);
    } else {
      ctx.rect(-rw, -rh, rw * 2, rh * 2);
    }
  } else if (shape === "star") {
    const spikes = 5;
    const outerR = size * 1.08;
    const innerR = size * 0.48;
    let angle = -Math.PI / 2;
    const step = Math.PI / spikes;
    ctx.moveTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
    for (let i = 0; i < spikes; i++) {
      angle += step;
      ctx.lineTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
      angle += step;
      ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
    }
    ctx.closePath();
  } else {
    // triangle (default fallback)
    const s = size * 1.04;
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.96, s * 0.82);
    ctx.lineTo(-s * 0.96, s * 0.82);
    ctx.closePath();
  }
}

function drawCrystalShape(
  ctx: CanvasRenderingContext2D,
  shape: BloomShapeKind,
  x: number,
  y: number,
  size: number,
  rot: number,
  fill: string,
  glow: string,
  scale = 1,
  displayText?: string,
  selectedRing = false,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (selectedRing) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.24, 0, Math.PI * 2);
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 4;
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 16;
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.rotate(rot);

  ctx.shadowColor = glow;
  ctx.shadowBlur = 22;

  const g = ctx.createLinearGradient(-size, -size, size, size);
  g.addColorStop(0, "#ffffffcc");
  g.addColorStop(0.35, fill);
  g.addColorStop(1, "#0f172acc");

  traceShapePath(ctx, shape, size);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = glow;
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.ellipse(-size * 0.25, -size * 0.3, size * 0.32, size * 0.16, -0.5, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fill();

  traceShapePath(ctx, shape, size * 0.6);
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  if (displayText) {
    const fontPx = Math.round(
      displayText.length >= 6
        ? size * 0.36
        : displayText.length >= 4
          ? size * 0.46
          : displayText.length >= 3
            ? size * 0.56
            : size * 0.78,
    );
    ctx.font = `900 ${fontPx}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(15, 23, 42, 0.92)";
    ctx.strokeText(displayText, 0, 2);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(displayText, 0, 2);
  }

  ctx.restore();
}

function spawnShards(x: number, y: number, color: string): Shard[] {
  const out: Shard[] = [];
  const n = 14 + Math.floor(Math.random() * 5);
  for (let i = 0; i < n; i++) {
    const ang = (Math.PI * 2 * i) / n + rand(-0.2, 0.2);
    const speed = rand(2.5, 7.5);
    out.push({
      x,
      y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed - rand(1, 3),
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.25, 0.25),
      life: 1,
      color,
      size: rand(4, 11),
    });
  }
  return out;
}

function buildRoundOptions(
  pool: BloomSpawnItem[],
  desiredCount: number,
  lastTargetLabel: string | null,
): { target: BloomSpawnItem; options: BloomSpawnItem[] } | null {
  if (!pool.length) return null;

  const shuffled = shuffle(pool);
  const target =
    shuffled.find((item) => item.label !== lastTargetLabel) ?? shuffled[0]!;

  const chosen: BloomSpawnItem[] = [target];
  const usedShapes = new Set<string>([target.shape]);
  const usedColors = new Set<string>([target.color]);
  const usedLabels = new Set<string>([target.label]);

  for (const item of shuffled) {
    if (chosen.length >= desiredCount) break;
    if (
      !usedLabels.has(item.label) &&
      !usedShapes.has(item.shape) &&
      !usedColors.has(item.color)
    ) {
      chosen.push(item);
      usedShapes.add(item.shape);
      usedColors.add(item.color);
      usedLabels.add(item.label);
    }
  }

  for (const item of shuffled) {
    if (chosen.length >= desiredCount) break;
    if (!usedLabels.has(item.label) && !usedShapes.has(item.shape)) {
      chosen.push(item);
      usedShapes.add(item.shape);
      usedLabels.add(item.label);
    }
  }

  for (const item of shuffled) {
    if (chosen.length >= desiredCount) break;
    if (!usedLabels.has(item.label)) {
      chosen.push(item);
      usedLabels.add(item.label);
    }
  }

  return { target, options: shuffle(chosen) };
}

function buildDualRoundOptions(
  pool: BloomSpawnItem[],
  desiredCount: number,
  lastTargetLabel: string | null,
): { targets: [BloomSpawnItem, BloomSpawnItem]; options: BloomSpawnItem[] } | null {
  if (pool.length < 2) return null;

  const shuffled = shuffle(pool);
  const first =
    shuffled.find((item) => item.label !== lastTargetLabel) ?? shuffled[0]!;
  const second =
    shuffled.find(
      (item) =>
        item.label !== first.label &&
        item.shape !== first.shape &&
        item.color !== first.color,
    ) ??
    shuffled.find((item) => item.label !== first.label) ??
    shuffled[1]!;

  const chosen: BloomSpawnItem[] = [first, second];
  const usedLabels = new Set<string>([first.label, second.label]);

  for (const item of shuffled) {
    if (chosen.length >= desiredCount) break;
    if (
      !usedLabels.has(item.label) &&
      item.shape !== first.shape &&
      item.shape !== second.shape
    ) {
      chosen.push(item);
      usedLabels.add(item.label);
    }
  }
  for (const item of shuffled) {
    if (chosen.length >= desiredCount) break;
    if (!usedLabels.has(item.label)) {
      chosen.push(item);
      usedLabels.add(item.label);
    }
  }

  return { targets: [first, second], options: shuffle(chosen) };
}

function tintItem(
  base: BloomSpawnItem,
  colorKey: keyof typeof SHAPE_COLOR_PALETTE,
): BloomSpawnItem {
  const pal = SHAPE_COLOR_PALETTE[colorKey];
  const shapeWord = base.shape.charAt(0).toUpperCase() + base.shape.slice(1);
  return {
    shape: base.shape,
    color: colorKey,
    fill: pal.fill,
    glow: pal.glow,
    label: `${pal.name} ${shapeWord}`,
  };
}

function computeNonOverlappingPositions(
  count: number,
  w: number,
  h: number,
  size: number,
): Vec[] {
  const padX = Math.min(w * 0.22, size * 1.35 + 16);
  const padY = Math.min(h * 0.22, size * 1.35 + 20);
  const minX = padX;
  const maxX = Math.max(minX + 10, w - padX);
  const minY = padY;
  const maxY = Math.max(minY + 10, h - padY);

  const usableW = maxX - minX;
  const usableH = maxY - minY;
  const minSeparation = Math.min(size * 2.55, Math.max(size * 1.9, usableW / Math.max(2, count)));

  const laneOrder = shuffle(Array.from({ length: count }, (_, idx) => idx));
  const laneWidth = usableW / Math.max(1, count);
  const placed: Vec[] = [];

  for (let i = 0; i < count; i++) {
    const lane = laneOrder[i]!;
    const laneMinX = minX + lane * laneWidth;
    const laneMaxX = Math.min(maxX, laneMinX + laneWidth);

    let chosen: Vec | null = null;
    for (let attempt = 0; attempt < 40; attempt++) {
      const candidate: Vec =
        attempt < 24
          ? {
              x: rand(
                Math.min(laneMinX + size * 0.15, laneMaxX),
                Math.max(laneMinX, laneMaxX - size * 0.15),
              ),
              y: rand(minY, maxY),
            }
          : {
              x: rand(minX, maxX),
              y: rand(minY, maxY),
            };

      if (placed.every((p) => dist(p, candidate) >= minSeparation)) {
        chosen = candidate;
        break;
      }
    }

    if (!chosen) {
      const cols = count <= 3 ? count : count === 4 ? 2 : 3;
      const rows = Math.ceil(count / cols);
      const col = i % cols;
      const row = Math.floor(i / cols);
      chosen = {
        x: minX + ((col + 0.5) / cols) * usableW,
        y: minY + ((row + 0.5) / rows) * usableH,
      };
    }

    placed.push(chosen);
  }

  return placed;
}

function getGrandMasterStage(hits: number): number {
  if (hits < 5) return 0;
  if (hits < 10) return 1;
  if (hits < 14) return 2;
  return 3;
}

/**
 * Responsive multi-target canvas loop + touch/pointer slash & tap for Shape Ninja (Levels 1–8).
 */
export default function GameCanvas({
  level,
  running,
  onScore,
  onMiss,
  onTargetChange,
  onPromptChange,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shapesRef = useRef<FloatingShape[]>([]);
  const shardsRef = useRef<Shard[]>([]);
  const slashRef = useRef<SlashPoint[]>([]);
  const twinklesRef = useRef<Twinkle[]>([]);
  const idRef = useRef(1);
  const roundIndexRef = useRef(0);
  const hitsInLevelRef = useRef(0);
  const lastChampionStageRef = useRef(-1);
  const lastTargetLabelRef = useRef<string | null>(null);
  const lastSizeRuleKeyRef = useRef<string | null>(null);
  const lastGeoKeyRef = useRef<string | null>(null);
  const activeTargetRef = useRef<BloomSpawnItem | null>(null);
  const activeRuleSpeechRef = useRef<string>("");
  const roundModeRef = useRef<RoundMode>("single_target");
  const sizeTargetRuleRef = useRef<{
    size: "big" | "small";
    color: BloomColorName;
    label: string;
  } | null>(null);
  const pickedPairIdRef = useRef<number | null>(null);
  const mathTargetSumRef = useRef<number>(10);
  const nextRoundTimerRef = useRef<number | null>(null);
  const pointerDownRef = useRef(false);
  const lastPtrRef = useRef<Vec | null>(null);
  const rafRef = useRef<number | null>(null);
  const runningRef = useRef(running);
  const callbacksRef = useRef({
    onScore,
    onMiss,
    onTargetChange,
    onPromptChange,
    level,
  });
  const sizeRef = useRef<{ w: number; h: number }>({ w: 640, h: 440 });

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    callbacksRef.current = {
      onScore,
      onMiss,
      onTargetChange,
      onPromptChange,
      level,
    };
  }, [onScore, onMiss, onTargetChange, onPromptChange, level]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const clearRoundTimer = () => {
      if (nextRoundTimerRef.current != null) {
        window.clearTimeout(nextRoundTimerRef.current);
        nextRoundTimerRef.current = null;
      }
    };

    const getShapeRadius = (w: number, h: number) =>
      Math.max(32, Math.min(50, Math.min(w, h) * 0.115));

    const clampShapesToBounds = (w: number, h: number) => {
      for (const s of shapesRef.current) {
        const padX = Math.min(w * 0.22, s.size * 1.25 + 12);
        const padY = Math.min(h * 0.22, s.size * 1.25 + 14);
        s.x = Math.max(padX, Math.min(Math.max(padX, w - padX), s.x));
        s.y = Math.max(padY, Math.min(Math.max(padY, h - padY), s.y));
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const viewportW = typeof window !== "undefined" ? window.innerWidth : 640;
      const viewportH = typeof window !== "undefined" ? window.innerHeight : 720;
      const w = Math.max(280, Math.min(parent?.clientWidth || viewportW, viewportW));
      const h = Math.max(360, Math.min(viewportH * 0.58, 560));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h };
      clampShapesToBounds(w, h);
    };

    resize();
    window.addEventListener("resize", resize);

    twinklesRef.current = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: rand(0.6, 2.2),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.8, 2.2),
    }));

    const emitPrompt = (
      target: BloomSpawnItem | null,
      prompt: ShapeNinjaPrompt,
    ) => {
      activeTargetRef.current = target;
      activeRuleSpeechRef.current = prompt.speechText;
      callbacksRef.current.onTargetChange?.(target);
      callbacksRef.current.onPromptChange?.(prompt);
    };

    const spawnRound = () => {
      clearRoundTimer();
      if (!runningRef.current) return;

      const curLevel = callbacksRef.current.level;
      const pool = curLevel.spawnPool;
      if (!pool.length) return;

      const { w, h } = sizeRef.current;
      const baseRadius = getShapeRadius(w, h);
      const speedMult = curLevel.speedMultiplier ?? 1;
      const isFirstRound = roundIndexRef.current === 0;
      pickedPairIdRef.current = null;
      sizeTargetRuleRef.current = null;

      type EffectiveMode =
        | "single_target"
        | "dual_combo"
        | "size_color"
        | "math_challenge"
        | "geometry_sides"
        | "bodmas_math"
        | "algebra_percent"
        | "pair_25";

      let effectiveMode: EffectiveMode;
      const gmStage =
        curLevel.mode === "grand_master"
          ? getGrandMasterStage(hitsInLevelRef.current)
          : 0;

      if (curLevel.mode === "grand_master") {
        effectiveMode =
          gmStage === 0
            ? "geometry_sides"
            : gmStage === 1
              ? "bodmas_math"
              : gmStage === 2
                ? "algebra_percent"
                : "pair_25";
      } else {
        effectiveMode = curLevel.mode;
      }

      const stageJustSwitched =
        curLevel.mode === "grand_master" &&
        !isFirstRound &&
        gmStage !== lastChampionStageRef.current;
      lastChampionStageRef.current = gmStage;

      const labelCrystals = shuffle(
        pool.filter((p) => LABEL_FRIENDLY_SHAPES.has(p.shape)),
      );
      const fallbackCrystalPool =
        labelCrystals.length >= 5 ? labelCrystals : shuffle(pool);

      const speakWithIntro = (speechText: string, switchPrefix = "Next stage!") => {
        if (isFirstRound && curLevel.introSpeech) {
          speakBloomLine(`${curLevel.introSpeech} ${speechText}`);
        } else if (stageJustSwitched) {
          speakBloomLine(`${switchPrefix} ${speechText}`);
        } else {
          speakBloomLine(speechText);
        }
      };

      // — Level 1: Single Target —
      if (effectiveMode === "single_target") {
        roundModeRef.current = "single_target";
        const desiredCount = w < 440 ? 3 : roundIndexRef.current % 2 === 0 ? 3 : 4;
        const built = buildRoundOptions(
          pool,
          Math.min(desiredCount, pool.length),
          lastTargetLabelRef.current,
        );
        if (!built) return;

        roundIndexRef.current += 1;
        lastTargetLabelRef.current = built.target.label;

        const positions = computeNonOverlappingPositions(
          built.options.length,
          w,
          h,
          baseRadius,
        );

        shapesRef.current = built.options.map((item, idx) => {
          const pos = positions[idx]!;
          const speed = rand(0.35, 0.85) * speedMult;
          const angle = rand(0, Math.PI * 2);
          return {
            id: idRef.current++,
            item,
            isTarget: item.label === built.target.label,
            x: pos.x,
            y: pos.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rot: rand(-0.25, 0.25),
            vr: rand(-0.008, 0.008),
            size: baseRadius,
            alive: true,
            scale: 0.25,
            wobbleUntil: 0,
          };
        });

        const speechText = `Slice the ${built.target.label}!`;
        emitPrompt(built.target, {
          text: speechText,
          highlight: built.target.label,
          swatches: [{ fill: built.target.fill, glow: built.target.glow }],
          speechText,
        });
        speakWithIntro(speechText);
        return;
      }

      // — Level 2: Dual-Target Combo —
      if (effectiveMode === "dual_combo") {
        roundModeRef.current = "dual_combo";
        const desiredCount = Math.min(4, pool.length);
        const built = buildDualRoundOptions(
          pool,
          desiredCount,
          lastTargetLabelRef.current,
        );
        if (!built) return;

        roundIndexRef.current += 1;
        const [tA, tB] = built.targets;
        lastTargetLabelRef.current = tA.label;

        const radius = Math.max(29, baseRadius * 0.94);
        const positions = computeNonOverlappingPositions(
          built.options.length,
          w,
          h,
          radius,
        );

        shapesRef.current = built.options.map((item, idx) => {
          const pos = positions[idx]!;
          const speed = rand(0.45, 0.92) * speedMult;
          const angle = rand(0, Math.PI * 2);
          return {
            id: idRef.current++,
            item,
            isTarget: item.label === tA.label || item.label === tB.label,
            x: pos.x,
            y: pos.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rot: rand(-0.25, 0.25),
            vr: rand(-0.01, 0.01),
            size: radius,
            alive: true,
            scale: 0.25,
            wobbleUntil: 0,
          };
        });

        const pairLabel = `${tA.label} & ${tB.label}`;
        const speechText = `Slice ${tA.label} and ${tB.label}!`;
        emitPrompt(tA, {
          text: `Slice ${pairLabel}!`,
          highlight: pairLabel,
          swatches: [
            { fill: tA.fill, glow: tA.glow },
            { fill: tB.fill, glow: tB.glow },
          ],
          speechText,
        });
        speakWithIntro(speechText);
        return;
      }

      // — Level 3: Size + Color —
      if (effectiveMode === "size_color") {
        roundModeRef.current = "size_color";
        roundIndexRef.current += 1;

        const targetSize: "big" | "small" =
          roundIndexRef.current % 2 === 1 ? "big" : "small";
        const candidateColors = shuffle(SIZE_COLOR_KEYS);
        const targetColor =
          candidateColors.find(
            (c) => `${targetSize}:${c}` !== lastSizeRuleKeyRef.current,
          ) ?? candidateColors[0]!;
        lastSizeRuleKeyRef.current = `${targetSize}:${targetColor}`;

        const palette = SHAPE_COLOR_PALETTE[targetColor];
        const sizeWord = targetSize === "big" ? "BIG" : "SMALL";
        const ruleLabel = `${sizeWord} ${palette.name}`;
        sizeTargetRuleRef.current = {
          size: targetSize,
          color: targetColor,
          label: ruleLabel,
        };

        const shapesShuffled = shuffle(pool);
        const targetItem1 = tintItem(shapesShuffled[0]!, targetColor);
        const sameColorDecoy = tintItem(
          shapesShuffled.find((s) => s.shape !== targetItem1.shape) ?? shapesShuffled[1]!,
          targetColor,
        );
        const otherColors = candidateColors.filter((c) => c !== targetColor);
        const thirdCandidate =
          roundIndexRef.current % 2 === 0
            ? {
                item: tintItem(
                  shapesShuffled.find(
                    (s) =>
                      s.shape !== targetItem1.shape &&
                      s.shape !== sameColorDecoy.shape,
                  ) ?? shapesShuffled[2]!,
                  targetColor,
                ),
                sizeCat: targetSize,
                isTarget: true,
              }
            : {
                item: tintItem(shapesShuffled[2]!, otherColors[0]!),
                sizeCat: targetSize,
                isTarget: false,
              };
        const fourthDecoy = {
          item: tintItem(shapesShuffled[3]!, otherColors[1] ?? otherColors[0]!),
          sizeCat: (targetSize === "big" ? "small" : "big") as "big" | "small",
          isTarget: false,
        };

        const specs = shuffle([
          { item: targetItem1, sizeCat: targetSize, isTarget: true },
          {
            item: sameColorDecoy,
            sizeCat: (targetSize === "big" ? "small" : "big") as "big" | "small",
            isTarget: false,
          },
          thirdCandidate,
          fourthDecoy,
        ]);

        const bigRadius = Math.min(54, baseRadius * 1.24);
        const smallRadius = Math.max(24, baseRadius * 0.66);
        const positions = computeNonOverlappingPositions(
          specs.length,
          w,
          h,
          bigRadius * 0.96,
        );

        shapesRef.current = specs.map((spec, idx) => {
          const pos = positions[idx]!;
          const speed = rand(0.4, 0.85) * speedMult;
          const angle = rand(0, Math.PI * 2);
          return {
            id: idRef.current++,
            item: spec.item,
            isTarget: spec.isTarget,
            sizeCategory: spec.sizeCat,
            x: pos.x,
            y: pos.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rot: rand(-0.22, 0.22),
            vr: rand(-0.009, 0.009),
            size: spec.sizeCat === "big" ? bigRadius : smallRadius,
            alive: true,
            scale: 0.25,
            wobbleUntil: 0,
          };
        });

        const speechText = `Slice only ${targetSize} ${palette.name} shapes!`;
        emitPrompt(targetItem1, {
          text: `Slice ONLY ${ruleLabel} shapes!`,
          highlight: ruleLabel,
          swatches: [{ fill: palette.fill, glow: palette.glow }],
          speechText,
        });
        speakWithIntro(speechText);
        return;
      }

      // — Level 4: Math & Number Ninja —
      if (effectiveMode === "math_challenge") {
        roundIndexRef.current += 1;
        const palettePick = fallbackCrystalPool;
        const mathSubIndex = roundIndexRef.current % 3;
        const mathRadius = Math.max(30, baseRadius * 0.98);
        const positions = computeNonOverlappingPositions(4, w, h, mathRadius);

        if (mathSubIndex === 1) {
          roundModeRef.current = "math_pair_target";
          mathTargetSumRef.current = 10;
          const pairs: Array<[number, number, number, number]> = [
            [3, 7, 4, 8],
            [4, 6, 2, 7],
            [2, 8, 5, 9],
            [1, 9, 4, 7],
            [5, 5, 3, 6],
          ];
          const [a, b, d1, d2] = pairs[roundIndexRef.current % pairs.length]!;
          const nums = shuffle([a, b, d1, d2]);

          shapesRef.current = nums.map((num, idx) => {
            const item = palettePick[idx % palettePick.length]!;
            const pos = positions[idx]!;
            const speed = rand(0.38, 0.8) * speedMult;
            const angle = rand(0, Math.PI * 2);
            return {
              id: idRef.current++,
              item: { ...item, label: String(num) },
              isTarget: true,
              numericValue: num,
              displayText: String(num),
              x: pos.x,
              y: pos.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              rot: rand(-0.18, 0.18),
              vr: rand(-0.006, 0.006),
              size: mathRadius,
              alive: true,
              scale: 0.25,
              wobbleUntil: 0,
            };
          });

          const speechText = "Slice two numbers that add to 10!";
          emitPrompt(palettePick[0]!, {
            text: speechText,
            highlight: "Add to 10",
            swatches: [],
            speechText,
          });
          speakWithIntro(speechText);
          return;
        }

        if (mathSubIndex === 2) {
          roundModeRef.current = "math_even";
          const evens = shuffle([2, 4, 6, 8, 10, 12]);
          const odds = shuffle([1, 3, 5, 7, 9, 11]);
          const specs = shuffle([
            { n: evens[0]!, even: true },
            { n: evens[1]!, even: true },
            { n: odds[0]!, even: false },
            { n: odds[1]!, even: false },
          ]);

          shapesRef.current = specs.map((spec, idx) => {
            const item = palettePick[idx % palettePick.length]!;
            const pos = positions[idx]!;
            const speed = rand(0.38, 0.8) * speedMult;
            const angle = rand(0, Math.PI * 2);
            return {
              id: idRef.current++,
              item: { ...item, label: String(spec.n) },
              isTarget: spec.even,
              numericValue: spec.n,
              displayText: String(spec.n),
              x: pos.x,
              y: pos.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              rot: rand(-0.18, 0.18),
              vr: rand(-0.006, 0.006),
              size: mathRadius,
              alive: true,
              scale: 0.25,
              wobbleUntil: 0,
            };
          });

          const speechText = "Slice only even numbers!";
          emitPrompt(palettePick[0]!, {
            text: "Slice ONLY Even Numbers!",
            highlight: "Even Numbers",
            swatches: [],
            speechText,
          });
          speakWithIntro(speechText);
          return;
        }

        roundModeRef.current = "math_sum";
        const eqSet = MATH_SUM_SETS[roundIndexRef.current % MATH_SUM_SETS.length]!;
        const goodEqs = shuffle(eqSet.good);
        const badEqs = shuffle(eqSet.bad);
        const eqSpecs = shuffle([
          { text: goodEqs[0]!, isGood: true },
          { text: goodEqs[1]!, isGood: true },
          { text: badEqs[0]!, isGood: false },
          { text: badEqs[1]!, isGood: false },
        ]);

        shapesRef.current = eqSpecs.map((spec, idx) => {
          const item = palettePick[idx % palettePick.length]!;
          const pos = positions[idx]!;
          const speed = rand(0.38, 0.8) * speedMult;
          const angle = rand(0, Math.PI * 2);
          return {
            id: idRef.current++,
            item: { ...item, label: spec.text },
            isTarget: spec.isGood,
            displayText: spec.text,
            x: pos.x,
            y: pos.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rot: rand(-0.14, 0.14),
            vr: rand(-0.005, 0.005),
            size: mathRadius,
            alive: true,
            scale: 0.25,
            wobbleUntil: 0,
          };
        });

        const eqSpeech = `Slice sums equal to ${eqSet.target}!`;
        emitPrompt(palettePick[0]!, {
          text: eqSpeech,
          highlight: `Equal to ${eqSet.target}`,
          swatches: [],
          speechText: eqSpeech,
        });
        speakWithIntro(eqSpeech);
        return;
      }

      // — Level 5 & Level 8 Stage 0 (Ages 10–12): Geometry & Polygon Sides —
      if (effectiveMode === "geometry_sides") {
        roundModeRef.current = "geometry_sides";
        roundIndexRef.current += 1;

        const candidates = shuffle(GEOMETRY_RULES);
        const rule =
          candidates.find((r) => r.key !== lastGeoKeyRef.current) ?? candidates[0]!;
        lastGeoKeyRef.current = rule.key;

        const desiredCount = w >= 460 ? 5 : 4;
        const goodPool = shuffle(
          pool.filter((p) => rule.goodShapes.includes(p.shape)),
        );
        const decoyPool = shuffle(
          pool.filter((p) => rule.decoyShapes.includes(p.shape)),
        );

        const pickedGood: BloomSpawnItem[] = [];
        const pickedDecoy: BloomSpawnItem[] = [];
        const usedLabels = new Set<string>();

        for (const item of goodPool) {
          if (pickedGood.length >= 2) break;
          if (!usedLabels.has(item.label)) {
            pickedGood.push(item);
            usedLabels.add(item.label);
          }
        }
        for (const item of decoyPool) {
          if (pickedGood.length + pickedDecoy.length >= desiredCount) break;
          if (!usedLabels.has(item.label)) {
            pickedDecoy.push(item);
            usedLabels.add(item.label);
          }
        }

        const roundSpecs = shuffle([
          ...pickedGood.map((item) => ({ item, isTarget: true })),
          ...pickedDecoy.map((item) => ({ item, isTarget: false })),
        ]);

        const radius = Math.max(29, baseRadius * 0.94);
        const positions = computeNonOverlappingPositions(
          roundSpecs.length,
          w,
          h,
          radius,
        );

        shapesRef.current = roundSpecs.map((spec, idx) => {
          const pos = positions[idx]!;
          const speed = rand(0.45, 0.95) * speedMult;
          const angle = rand(0, Math.PI * 2);
          return {
            id: idRef.current++,
            item: spec.item,
            isTarget: spec.isTarget,
            x: pos.x,
            y: pos.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rot: rand(-0.25, 0.25),
            vr: rand(-0.011, 0.011),
            size: radius,
            alive: true,
            scale: 0.25,
            wobbleUntil: 0,
          };
        });

        const firstGood = pickedGood[0] ?? pool[0]!;
        emitPrompt(firstGood, {
          text: rule.banner,
          highlight: rule.highlight,
          swatches: [],
          speechText: rule.speech,
        });
        speakWithIntro(rule.speech, "Geometry stage!");
        return;
      }

      // — Level 6 & Level 8 Stage 1 (Ages 10–12): BODMAS, Primes & Multiples —
      if (effectiveMode === "bodmas_math") {
        roundModeRef.current = "bodmas_prime";
        roundIndexRef.current += 1;
        const subType = roundIndexRef.current % 3;
        const desiredCount = w >= 460 ? 5 : 4;
        const radius = Math.max(31, baseRadius * 0.98);
        const positions = computeNonOverlappingPositions(
          desiredCount,
          w,
          h,
          radius,
        );
        const palettePick = fallbackCrystalPool;

        if (subType === 0) {
          // BODMAS expressions matching target
          const challenge =
            BODMAS_CHALLENGES[roundIndexRef.current % BODMAS_CHALLENGES.length]!;
          const goods = shuffle(challenge.good).slice(0, 2);
          const bads = shuffle(challenge.bad).slice(0, desiredCount - 2);
          const specs = shuffle([
            ...goods.map((t) => ({ text: t, isTarget: true })),
            ...bads.map((t) => ({ text: t, isTarget: false })),
          ]);

          shapesRef.current = specs.map((spec, idx) => {
            const item = palettePick[idx % palettePick.length]!;
            const pos = positions[idx]!;
            const speed = rand(0.45, 0.92) * speedMult;
            const angle = rand(0, Math.PI * 2);
            return {
              id: idRef.current++,
              item: { ...item, label: spec.text },
              isTarget: spec.isTarget,
              displayText: spec.text,
              x: pos.x,
              y: pos.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              rot: rand(-0.14, 0.14),
              vr: rand(-0.006, 0.006),
              size: radius,
              alive: true,
              scale: 0.25,
              wobbleUntil: 0,
            };
          });

          const speechText = `BODMAS! Slice equal to ${challenge.target}!`;
          emitPrompt(palettePick[0]!, {
            text: `BODMAS: Slice expressions = ${challenge.target}!`,
            highlight: `= ${challenge.target}`,
            swatches: [],
            speechText,
          });
          speakWithIntro(speechText, "BODMAS stage!");
          return;
        }

        if (subType === 1) {
          // Prime numbers only (exclude 1 to avoid prime ambiguity for ages 10-12)
          const primes = shuffle([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]);
          const composites = shuffle([4, 6, 9, 12, 14, 15, 21, 25, 27, 33, 35]);
          const specs = shuffle([
            ...primes.slice(0, 2).map((n) => ({ n, isTarget: true })),
            ...composites
              .slice(0, desiredCount - 2)
              .map((n) => ({ n, isTarget: false })),
          ]);

          shapesRef.current = specs.map((spec, idx) => {
            const item = palettePick[idx % palettePick.length]!;
            const pos = positions[idx]!;
            const speed = rand(0.45, 0.92) * speedMult;
            const angle = rand(0, Math.PI * 2);
            return {
              id: idRef.current++,
              item: { ...item, label: String(spec.n) },
              isTarget: spec.isTarget,
              numericValue: spec.n,
              displayText: String(spec.n),
              x: pos.x,
              y: pos.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              rot: rand(-0.18, 0.18),
              vr: rand(-0.008, 0.008),
              size: radius,
              alive: true,
              scale: 0.25,
              wobbleUntil: 0,
            };
          });

          const speechText = "Slice only prime numbers!";
          emitPrompt(palettePick[0]!, {
            text: "Slice ONLY Prime Numbers!",
            highlight: "Prime Numbers",
            swatches: [],
            speechText,
          });
          speakWithIntro(speechText, "Prime blitz!");
          return;
        }

        // Multiples of base (6, 7, 8, 9, 12)
        const base = [6, 7, 8, 9, 12][roundIndexRef.current % 5]!;
        const goodMults = shuffle([2, 3, 4, 5, 6, 7, 8].map((k) => base * k));
        const badPool = new Set<number>();
        for (const m of goodMults) {
          for (const delta of [-2, -1, 1, 2]) {
            const candidate = m + delta;
            if (candidate > 5 && candidate % base !== 0) badPool.add(candidate);
          }
        }
        const badNums = shuffle([...badPool]).slice(0, desiredCount - 2);
        const specs = shuffle([
          ...goodMults.slice(0, 2).map((n) => ({ n, isTarget: true })),
          ...badNums.map((n) => ({ n, isTarget: false })),
        ]);

        shapesRef.current = specs.map((spec, idx) => {
          const item = palettePick[idx % palettePick.length]!;
          const pos = positions[idx]!;
          const speed = rand(0.45, 0.92) * speedMult;
          const angle = rand(0, Math.PI * 2);
          return {
            id: idRef.current++,
            item: { ...item, label: String(spec.n) },
            isTarget: spec.isTarget,
            numericValue: spec.n,
            displayText: String(spec.n),
            x: pos.x,
            y: pos.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rot: rand(-0.18, 0.18),
            vr: rand(-0.008, 0.008),
            size: radius,
            alive: true,
            scale: 0.25,
            wobbleUntil: 0,
          };
        });

        const speechText = `Slice only multiples of ${base}!`;
        emitPrompt(palettePick[0]!, {
          text: `Slice ONLY Multiples of ${base}!`,
          highlight: `Multiples of ${base}`,
          swatches: [],
          speechText,
        });
        speakWithIntro(speechText, "Multiples check!");
        return;
      }

      // — Level 7 & Level 8 Stage 2 (Ages 10–12): Solve for x, Percentages, Equivalent Fractions —
      if (effectiveMode === "algebra_percent") {
        roundModeRef.current = "algebra_percent";
        roundIndexRef.current += 1;
        const subType = roundIndexRef.current % 3;
        const subRound = Math.floor(roundIndexRef.current / 3);
        const desiredCount = w >= 460 ? 5 : 4;
        const radius = Math.max(31, baseRadius * 0.98);
        const positions = computeNonOverlappingPositions(
          desiredCount,
          w,
          h,
          radius,
        );
        const palettePick = fallbackCrystalPool;

        if (subType === 0) {
          // Solve for x: ax + b = c OR ax - b = c
          const a = randInt(2, 7);
          const xAns = randInt(3, 14);
          const isAdd = Math.random() < 0.6;
          const b = isAdd ? randInt(3, 18) : randInt(2, a * xAns - 3);
          const c = isAdd ? a * xAns + b : a * xAns - b;
          const eqLabel = isAdd ? `${a}x + ${b} = ${c}` : `${a}x − ${b} = ${c}`;

          const decoySet = new Set<number>();
          for (const d of [xAns + 1, xAns - 1, xAns + 2, xAns - 2, xAns + 3]) {
            if (d > 0 && d !== xAns) decoySet.add(d);
          }
          const decoys = shuffle([...decoySet]).slice(0, desiredCount - 1);
          const specs = shuffle([
            { text: String(xAns), isTarget: true },
            ...decoys.map((d) => ({ text: String(d), isTarget: false })),
          ]);

          shapesRef.current = specs.map((spec, idx) => {
            const item = palettePick[idx % palettePick.length]!;
            const pos = positions[idx]!;
            const speed = rand(0.45, 0.94) * speedMult;
            const angle = rand(0, Math.PI * 2);
            return {
              id: idRef.current++,
              item: { ...item, label: spec.text },
              isTarget: spec.isTarget,
              displayText: spec.text,
              x: pos.x,
              y: pos.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              rot: rand(-0.16, 0.16),
              vr: rand(-0.007, 0.007),
              size: radius,
              alive: true,
              scale: 0.25,
              wobbleUntil: 0,
            };
          });

          const speechText = `Solve for x! ${a} x ${isAdd ? "plus" : "minus"} ${b} equals ${c}!`;
          emitPrompt(palettePick[0]!, {
            text: `Solve for x: ${eqLabel}`,
            highlight: eqLabel,
            swatches: [],
            speechText,
          });
          speakWithIntro(speechText, "Algebra stage!");
          return;
        }

        if (subType === 1) {
          // Exact Percentage of a Number (use subRound so all 6 base values & 7 pcts cycle)
          const pctList = [10, 15, 20, 25, 30, 40, 75];
          const baseList = [60, 80, 120, 160, 200, 240];
          const pct = pctList[subRound % pctList.length]!;
          const baseVal = baseList[subRound % baseList.length]!;
          const ans = Math.round((baseVal * pct) / 100);

          const decoySet = new Set<number>();
          for (const d of [
            ans + 10,
            Math.max(4, ans - 10),
            ans + 5,
            Math.max(2, ans - 5),
            ans + 2,
            Math.max(3, ans - 2),
            pct,
          ]) {
            if (d !== ans) decoySet.add(d);
          }
          const decoys = shuffle([...decoySet]).slice(0, desiredCount - 1);
          const specs = shuffle([
            { text: String(ans), isTarget: true },
            ...decoys.map((d) => ({ text: String(d), isTarget: false })),
          ]);

          shapesRef.current = specs.map((spec, idx) => {
            const item = palettePick[idx % palettePick.length]!;
            const pos = positions[idx]!;
            const speed = rand(0.45, 0.94) * speedMult;
            const angle = rand(0, Math.PI * 2);
            return {
              id: idRef.current++,
              item: { ...item, label: spec.text },
              isTarget: spec.isTarget,
              displayText: spec.text,
              x: pos.x,
              y: pos.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              rot: rand(-0.16, 0.16),
              vr: rand(-0.007, 0.007),
              size: radius,
              alive: true,
              scale: 0.25,
              wobbleUntil: 0,
            };
          });

          const speechText = `Slice ${pct} percent of ${baseVal}!`;
          emitPrompt(palettePick[0]!, {
            text: `Find ${pct}% of ${baseVal}!`,
            highlight: `${pct}% of ${baseVal}`,
            swatches: [],
            speechText,
          });
          speakWithIntro(speechText, "Percent challenge!");
          return;
        }

        // Equivalent fractions -> decimals / percentages (use subRound so all 6 sets cycle)
        const eq = EQUIV_SETS[subRound % EQUIV_SETS.length]!;
        const specs = shuffle([
          ...eq.good.map((t) => ({ text: t, isTarget: true })),
          ...shuffle(eq.bad)
            .slice(0, desiredCount - eq.good.length)
            .map((t) => ({ text: t, isTarget: false })),
        ]);

        shapesRef.current = specs.map((spec, idx) => {
          const item = palettePick[idx % palettePick.length]!;
          const pos = positions[idx]!;
          const speed = rand(0.45, 0.94) * speedMult;
          const angle = rand(0, Math.PI * 2);
          return {
            id: idRef.current++,
            item: { ...item, label: spec.text },
            isTarget: spec.isTarget,
            displayText: spec.text,
            x: pos.x,
            y: pos.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rot: rand(-0.14, 0.14),
            vr: rand(-0.006, 0.006),
            size: radius,
            alive: true,
            scale: 0.25,
            wobbleUntil: 0,
          };
        });

        const speechText = `Slice values equal to ${eq.label.replace("/", " over ")}!`;
        emitPrompt(palettePick[0]!, {
          text: `Slice values equal to ${eq.label}!`,
          highlight: eq.label,
          swatches: [],
          speechText,
        });
        speakWithIntro(speechText, "Equivalents!");
        return;
      }

      // — Level 8 Stage 3 (Final Stretch Ages 10–12): Pair to 25 Speed Blitz —
      roundModeRef.current = "math_pair_target";
      roundIndexRef.current += 1;
      mathTargetSumRef.current = 25;
      const palettePick = fallbackCrystalPool;
      const mathRadius = Math.max(30, baseRadius * 0.96);
      const desiredCount = w >= 460 ? 5 : 4;
      const positions = computeNonOverlappingPositions(
        desiredCount,
        w,
        h,
        mathRadius,
      );
      const pairs25: Array<[number, number, number, number, number]> = [
        [9, 16, 7, 13, 21],
        [11, 14, 6, 12, 18],
        [8, 17, 5, 13, 19],
        [12, 13, 9, 15, 22],
        [7, 18, 4, 11, 20],
        [6, 19, 8, 14, 21],
      ];
      const tuple = pairs25[roundIndexRef.current % pairs25.length]!;
      const nums = shuffle(tuple.slice(0, desiredCount));

      shapesRef.current = nums.map((num, idx) => {
        const item = palettePick[idx % palettePick.length]!;
        const pos = positions[idx]!;
        const speed = rand(0.5, 0.98) * speedMult;
        const angle = rand(0, Math.PI * 2);
        return {
          id: idRef.current++,
          item: { ...item, label: String(num) },
          isTarget: true,
          numericValue: num,
          displayText: String(num),
          x: pos.x,
          y: pos.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          rot: rand(-0.18, 0.18),
          vr: rand(-0.008, 0.008),
          size: mathRadius,
          alive: true,
          scale: 0.25,
          wobbleUntil: 0,
        };
      });

      const speechText = "Final sprint! Slice two numbers summing to 25!";
      emitPrompt(palettePick[0]!, {
        text: "Final Blitz: Slice 2 numbers adding to 25!",
        highlight: "Add to 25",
        swatches: [],
        speechText,
      });
      speakWithIntro(speechText, "Final sprint!");
    };

    const scheduleNextRound = () => {
      const delay = callbacksRef.current.level.transitionMs ?? ROUND_TRANSITION_MS;
      clearRoundTimer();
      nextRoundTimerRef.current = window.setTimeout(() => {
        if (runningRef.current) {
          spawnRound();
        }
      }, delay);
    };

    const recordScoreAndAdvanceCheck = (roundFinished: boolean) => {
      const curLevel = callbacksRef.current.level;
      const prevHits = hitsInLevelRef.current;
      hitsInLevelRef.current = prevHits + 1;

      const switchedGrandMaster =
        curLevel.mode === "grand_master" &&
        hitsInLevelRef.current < curLevel.targetScore &&
        getGrandMasterStage(hitsInLevelRef.current) !==
          getGrandMasterStage(prevHits);

      callbacksRef.current.onScore();

      if (hitsInLevelRef.current >= curLevel.targetScore) {
        for (const other of shapesRef.current) {
          other.alive = false;
        }
        return;
      }

      if (roundFinished || switchedGrandMaster) {
        for (const other of shapesRef.current) {
          other.alive = false;
        }
        scheduleNextRound();
      }
    };

    const triggerMissFeedback = (
      shape: FloatingShape,
      now: number,
      hintLine: string,
    ) => {
      shape.wobbleUntil = now + 450;
      shape.vx = -shape.vx * 1.2;
      shape.vy = -shape.vy * 1.2;
      playBloomMiss();
      speakBloomLine(hintLine);
      callbacksRef.current.onMiss();
    };

    const handleShapeHit = (shape: FloatingShape, now: number) => {
      if (!shape.alive || !runningRef.current) return;

      const mode = roundModeRef.current;

      if (mode === "math_pair_target" && shape.numericValue != null) {
        const pickedId = pickedPairIdRef.current;
        const targetSum = mathTargetSumRef.current;
        if (pickedId === shape.id) return;

        if (pickedId == null) {
          const hasPartner = shapesRef.current.some(
            (other) =>
              other.alive &&
              other.id !== shape.id &&
              (other.numericValue ?? 0) + shape.numericValue! === targetSum,
          );
          if (!hasPartner) {
            triggerMissFeedback(
              shape,
              now,
              `${shape.numericValue} has no pair for ${targetSum}!`,
            );
            return;
          }
          pickedPairIdRef.current = shape.id;
          playBloomBoom();
          const needed = targetSum - shape.numericValue;
          emitPrompt(shape.item, {
            text:
              targetSum <= 10
                ? `${shape.numericValue} + ? = ${targetSum} — Tap ${needed}!`
                : `${shape.numericValue} + ? = ${targetSum} — Slice its match!`,
            highlight: `${shape.numericValue} + ? = ${targetSum}`,
            swatches: [],
            speechText: `${shape.numericValue} plus what makes ${targetSum}?`,
          });
          speakBloomLine(`${shape.numericValue}!`);
          return;
        }

        const firstShape = shapesRef.current.find(
          (other) => other.id === pickedId && other.alive,
        );
        if (!firstShape || firstShape.numericValue == null) {
          pickedPairIdRef.current = null;
          return;
        }

        const sum = firstShape.numericValue + shape.numericValue;
        if (sum === targetSum) {
          firstShape.alive = false;
          shape.alive = false;
          pickedPairIdRef.current = null;
          shardsRef.current.push(
            ...spawnShards(firstShape.x, firstShape.y, firstShape.item.fill),
            ...spawnShards(shape.x, shape.y, shape.item.fill),
          );
          playBloomBoom();
          speakNinjaHit(
            `${firstShape.numericValue} plus ${shape.numericValue} is ${targetSum}`,
          );
          recordScoreAndAdvanceCheck(true);
        } else {
          triggerMissFeedback(
            shape,
            now,
            `${firstShape.numericValue} plus ${shape.numericValue} is ${sum}! Find ${targetSum}!`,
          );
        }
        return;
      }

      if (shape.isTarget) {
        shape.alive = false;
        shardsRef.current.push(...spawnShards(shape.x, shape.y, shape.item.fill));
        playBloomBoom();

        if (mode === "math_sum" || mode === "bodmas_prime" || mode === "algebra_percent") {
          const spoken = (shape.displayText ?? shape.item.label)
            .replaceAll("×", " times ")
            .replaceAll("+", " plus ")
            .replaceAll("-", " minus ")
            .replaceAll("−", " minus ")
            .replaceAll("/", " over ");
          speakNinjaHit(spoken);
        } else {
          speakNinjaHit(shape.item.label);
        }

        const remainingTargets = shapesRef.current.filter(
          (other) => other.alive && other.isTarget,
        );

        if (remainingTargets.length > 0 && mode === "dual_combo") {
          const nextT = remainingTargets[0]!;
          emitPrompt(nextT.item, {
            text: `1 left! Slice ${nextT.item.label}!`,
            highlight: nextT.item.label,
            swatches: [{ fill: nextT.item.fill, glow: nextT.item.glow }],
            speechText: `Slice ${nextT.item.label}!`,
          });
        }

        recordScoreAndAdvanceCheck(remainingTargets.length === 0);
      } else {
        if (mode === "size_color" && sizeTargetRuleRef.current) {
          const rule = sizeTargetRuleRef.current;
          const sizeWord = shape.sizeCategory === "big" ? "big" : "small";
          triggerMissFeedback(
            shape,
            now,
            `Oops! That is a ${sizeWord} ${shape.item.color} shape. Find ${rule.label}!`,
          );
        } else if (mode === "math_even" && shape.numericValue != null) {
          triggerMissFeedback(
            shape,
            now,
            `Oops! ${shape.numericValue} is odd. Slice only even numbers!`,
          );
        } else if (
          mode === "geometry_sides" ||
          mode === "bodmas_prime" ||
          mode === "algebra_percent" ||
          mode === "math_sum"
        ) {
          triggerMissFeedback(
            shape,
            now,
            `Not quite! ${activeRuleSpeechRef.current}`,
          );
        } else {
          const fallbackLabel = activeTargetRef.current?.label;
          triggerMissFeedback(
            shape,
            now,
            fallbackLabel
              ? `Oops! That's the ${shape.item.label}. Find the ${fallbackLabel}!`
              : "Oops! Try another crystal!",
          );
        }
      }
    };

    const toLocal = (e: PointerEvent): Vec => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onDown = (e: PointerEvent) => {
      if (!runningRef.current) return;
      canvas.setPointerCapture(e.pointerId);
      pointerDownRef.current = true;
      const p = toLocal(e);
      const now = performance.now();
      lastPtrRef.current = p;
      slashRef.current.push({ ...p, t: now });

      for (const shape of shapesRef.current) {
        if (!shape.alive || now < shape.wobbleUntil) continue;
        if (dist(p, shape) <= shape.size * 1.18) {
          handleShapeHit(shape, now);
          break;
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!pointerDownRef.current || !runningRef.current) return;
      const p = toLocal(e);
      const prev = lastPtrRef.current;
      lastPtrRef.current = p;
      const now = performance.now();
      slashRef.current.push({ ...p, t: now });
      slashRef.current = slashRef.current.filter((s) => now - s.t < SLASH_MS);

      if (!prev || dist(prev, p) < 4) return;

      for (const shape of shapesRef.current) {
        if (!shape.alive || now < shape.wobbleUntil) continue;
        if (
          segmentHitsCircle(prev.x, prev.y, p.x, p.y, shape.x, shape.y, shape.size * 1.15)
        ) {
          handleShapeHit(shape, now);
          break;
        }
      }
    };

    const onUp = (e: PointerEvent) => {
      pointerDownRef.current = false;
      lastPtrRef.current = null;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    shapesRef.current = [];
    shardsRef.current = [];
    slashRef.current = [];
    roundIndexRef.current = 0;
    hitsInLevelRef.current = 0;
    lastChampionStageRef.current = -1;
    pickedPairIdRef.current = null;

    if (runningRef.current) {
      spawnRound();
    }

    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(32, now - last);
      last = now;
      const { w, h } = sizeRef.current;
      const speedMult = callbacksRef.current.level.speedMultiplier ?? 1;

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#0f172a");
      bg.addColorStop(0.55, "#1e1b4b");
      bg.addColorStop(1, "#312e81");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      for (const t of twinklesRef.current) {
        const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(now * 0.002 * t.speed + t.phase));
        ctx.beginPath();
        ctx.arc(t.x * w, t.y * h, t.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.fill();
      }

      const step = dt / 16;
      const aliveShapes = shapesRef.current.filter((s) => s.alive);

      if (runningRef.current) {
        for (let i = 0; i < aliveShapes.length; i++) {
          for (let j = i + 1; j < aliveShapes.length; j++) {
            const a = aliveShapes[i]!;
            const b = aliveShapes[j]!;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy) || 0.01;
            const minGap = (a.size + b.size) * 1.18;
            if (d < minGap) {
              const push = (minGap - d) * 0.04;
              const nx = dx / d;
              const ny = dy / d;
              a.vx -= nx * push;
              a.vy -= ny * push;
              b.vx += nx * push;
              b.vy += ny * push;
            }
          }
        }

        for (const s of aliveShapes) {
          if (s.scale < 1) {
            s.scale = Math.min(1, s.scale + 0.08 * step);
          }

          const maxSpd = 1.15 * speedMult;
          const spd = Math.hypot(s.vx, s.vy);
          if (spd > maxSpd) {
            s.vx = (s.vx / spd) * maxSpd;
            s.vy = (s.vy / spd) * maxSpd;
          }

          s.x += s.vx * step;
          s.y += s.vy * step;
          s.rot += s.vr * step;

          const padX = Math.min(w * 0.22, s.size * 1.25 + 12);
          const padY = Math.min(h * 0.22, s.size * 1.25 + 14);
          if (s.x < padX) {
            s.x = padX;
            s.vx = Math.abs(s.vx);
          } else if (s.x > w - padX) {
            s.x = w - padX;
            s.vx = -Math.abs(s.vx);
          }
          if (s.y < padY) {
            s.y = padY;
            s.vy = Math.abs(s.vy);
          } else if (s.y > h - padY) {
            s.y = h - padY;
            s.vy = -Math.abs(s.vy);
          }
        }
      }

      for (const s of aliveShapes) {
        const wobbleX =
          now < s.wobbleUntil ? Math.sin(now * 0.055) * 7 : 0;
        drawCrystalShape(
          ctx,
          s.item.shape,
          s.x + wobbleX,
          s.y,
          s.size,
          s.rot,
          s.item.fill,
          s.item.glow,
          s.scale,
          s.displayText,
          pickedPairIdRef.current === s.id,
        );
      }

      const nextShards: Shard[] = [];
      for (const sh of shardsRef.current) {
        sh.vy += 0.18 * step;
        sh.x += sh.vx * step;
        sh.y += sh.vy * step;
        sh.rot += sh.vr;
        sh.life -= 0.018 * step;
        if (sh.life <= 0) continue;
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.globalAlpha = Math.max(0, sh.life);
        ctx.fillStyle = sh.color;
        ctx.fillRect(-sh.size / 2, -sh.size / 2, sh.size, sh.size * 0.6);
        ctx.restore();
        nextShards.push(sh);
      }
      shardsRef.current = nextShards;

      const slash = slashRef.current.filter((p) => now - p.t < SLASH_MS);
      slashRef.current = slash;
      if (slash.length >= 2) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < slash.length; i++) {
          const a = slash[i - 1]!;
          const b = slash[i]!;
          const age = (now - b.t) / SLASH_MS;
          const alpha = 1 - age;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(34,211,238,${alpha * 0.95})`;
          ctx.shadowColor = "#22d3ee";
          ctx.shadowBlur = 16;
          ctx.lineWidth = 6 * (1 - age * 0.5);
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.85})`;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      clearRoundTimer();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      stopKidsSpeech();
      shapesRef.current = [];
      shardsRef.current = [];
    };
  }, [level.id]);

  return (
    <canvas
      ref={canvasRef}
      className="touch-none block h-full w-full cursor-crosshair rounded-[1.5rem]"
      aria-label="Shape Ninja play area — swipe or tap the matching crystal shape"
    />
  );
}
