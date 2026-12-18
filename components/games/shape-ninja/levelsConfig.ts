/** Shape Ninja — Levels 1–4 (Ages 2–9) + Levels 5–8 (Ages 10–12 Master Tiers). */

export type BloomAgeGroup = 1 | 2 | 3;

export type BloomShapeKind =
  | "circle"
  | "square"
  | "triangle"
  | "star"
  | "rectangle"
  | "heart"
  | "oval"
  | "diamond"
  | "hexagon"
  | "pentagon"
  | "octagon"
  | "crescent"
  | "trapezoid"
  | "arrow"
  | "cross"
  | "kite";

export type BloomColorName =
  | "red"
  | "blue"
  | "yellow"
  | "green"
  | "purple"
  | "orange"
  | "pink"
  | "white";

export type BloomLevelMode =
  | "single_target"
  | "dual_combo"
  | "size_color"
  | "math_challenge"
  | "geometry_sides"
  | "bodmas_math"
  | "algebra_percent"
  | "grand_master";

export type BloomSpawnItem = {
  shape: BloomShapeKind;
  color: BloomColorName;
  /** Hex fill for crystal glass body */
  fill: string;
  /** Brighter rim / glow */
  glow: string;
  label: string;
};

export type ShapeNinjaPrompt = {
  text: string;
  highlight?: string;
  swatches: Array<{ fill: string; glow: string }>;
  speechText: string;
};

export type BloomLevelRule =
  | { type: "any" } // single-target per-round matching (Level 1)
  | { type: "dual" } // two target shapes per round (Level 2)
  | { type: "color"; color: BloomColorName }
  | { type: "size"; size: "big" | "small" }
  | { type: "math" } // pairs to 10 & even numbers (Level 4)
  | { type: "geometry" } // polygon properties (Level 5)
  | { type: "bodmas" } // primes, multiples, BODMAS (Level 6)
  | { type: "algebra" } // solve for x, percentages, fractions (Level 7)
  | { type: "champion" } // grand master rotating gauntlet (Level 8)
  | { type: "shape"; shapes: BloomShapeKind[] };

export type BloomLevelConfig = {
  id: number; // 1–8
  group: BloomAgeGroup;
  groupLabel: string;
  title: string;
  blurb: string;
  introSpeech: string;
  mode: BloomLevelMode;
  targetScore: number;
  maxMisses: number;
  /** Speed multiplier relative to Level 1 drift (1 = Level 1 pace) */
  speedMultiplier?: number;
  /** Round transition delay in ms */
  transitionMs?: number;
  /** Items that can spawn this level */
  spawnPool: BloomSpawnItem[];
  rule: BloomLevelRule;
  /** Ready for play in this build */
  enabled: boolean;
};

export const BLOOM_UNLOCK_KEY = "bloom_blast_unlocked_level";
export const MAX_SHAPE_NINJA_LEVEL = 8;

export const SHAPE_COLOR_PALETTE: Record<
  Exclude<BloomColorName, "pink" | "white">,
  { name: string; fill: string; glow: string }
> = {
  red: { name: "Red", fill: "#ef4444", glow: "#fca5a5" },
  blue: { name: "Blue", fill: "#3b82f6", glow: "#93c5fd" },
  yellow: { name: "Yellow", fill: "#eab308", glow: "#fde047" },
  green: { name: "Green", fill: "#22c55e", glow: "#86efac" },
  purple: { name: "Purple", fill: "#a855f7", glow: "#d8b4fe" },
  orange: { name: "Orange", fill: "#f97316", glow: "#fdba74" },
};

function makeItem(
  shape: BloomShapeKind,
  shapeTitle: string,
  color: keyof typeof SHAPE_COLOR_PALETTE,
): BloomSpawnItem {
  const palette = SHAPE_COLOR_PALETTE[color];
  return {
    shape,
    color,
    fill: palette.fill,
    glow: palette.glow,
    label: `${palette.name} ${shapeTitle}`,
  };
}

/** Richer Level 1 pool so kids discover fresh shapes every replay while keeping Level 1 mechanics intact. */
export const PRIMARY_SHAPES: BloomSpawnItem[] = [
  makeItem("circle", "Circle", "red"),
  makeItem("square", "Square", "blue"),
  makeItem("triangle", "Triangle", "yellow"),
  makeItem("star", "Star", "green"),
  makeItem("rectangle", "Rectangle", "purple"),
  makeItem("circle", "Circle", "orange"),
  makeItem("square", "Square", "green"),
  makeItem("triangle", "Triangle", "purple"),
  makeItem("star", "Star", "yellow"),
  makeItem("rectangle", "Rectangle", "blue"),
  makeItem("star", "Star", "red"),
  makeItem("rectangle", "Rectangle", "orange"),
  makeItem("heart", "Heart", "red"),
  makeItem("heart", "Heart", "purple"),
  makeItem("oval", "Oval", "blue"),
  makeItem("oval", "Oval", "green"),
  makeItem("diamond", "Diamond", "yellow"),
  makeItem("diamond", "Diamond", "orange"),
  makeItem("crescent", "Moon", "yellow"),
  makeItem("crescent", "Moon", "blue"),
  makeItem("hexagon", "Hexagon", "green"),
  makeItem("arrow", "Arrow", "orange"),
  makeItem("cross", "Plus", "purple"),
  makeItem("kite", "Kite", "red"),
];

/** Full 16-shape crystal pool used across Levels 2–8 for endless variety. */
export const EXTENDED_SHAPES: BloomSpawnItem[] = [
  ...PRIMARY_SHAPES,
  makeItem("hexagon", "Hexagon", "purple"),
  makeItem("hexagon", "Hexagon", "blue"),
  makeItem("pentagon", "Pentagon", "red"),
  makeItem("pentagon", "Pentagon", "orange"),
  makeItem("pentagon", "Pentagon", "yellow"),
  makeItem("octagon", "Octagon", "blue"),
  makeItem("octagon", "Octagon", "green"),
  makeItem("octagon", "Octagon", "purple"),
  makeItem("trapezoid", "Trapezoid", "orange"),
  makeItem("trapezoid", "Trapezoid", "green"),
  makeItem("trapezoid", "Trapezoid", "red"),
  makeItem("arrow", "Arrow", "blue"),
  makeItem("cross", "Plus", "green"),
  makeItem("kite", "Kite", "purple"),
];

export const BLOOM_LEVELS: BloomLevelConfig[] = [
  {
    id: 1,
    group: 1,
    groupLabel: "Tiny Explorers (Ages 2–4)",
    title: "Primary Shapes",
    blurb: "Listen & slice the matching crystal shape!",
    introSpeech: "",
    mode: "single_target",
    targetScore: 10,
    maxMisses: 3,
    speedMultiplier: 1,
    transitionMs: 650,
    spawnPool: PRIMARY_SHAPES,
    rule: { type: "any" },
    enabled: true,
  },
  {
    id: 2,
    group: 1,
    groupLabel: "Tiny Explorers (Ages 2–4)",
    title: "Dual-Target Combo",
    blurb: "Slice BOTH target crystal shapes each round!",
    introSpeech: "Level 2! Slice both target shapes!",
    mode: "dual_combo",
    targetScore: 12,
    maxMisses: 3,
    speedMultiplier: 1.25,
    transitionMs: 520,
    spawnPool: EXTENDED_SHAPES,
    rule: { type: "dual" },
    enabled: true,
  },
  {
    id: 3,
    group: 2,
    groupLabel: "Little Builders (Ages 4–6)",
    title: "Big & Small Color Ninja",
    blurb: "Slice ONLY the right size AND color — watch out for decoys!",
    introSpeech: "Level 3! Match both the right size and color!",
    mode: "size_color",
    targetScore: 10,
    maxMisses: 3,
    speedMultiplier: 1.18,
    transitionMs: 560,
    spawnPool: EXTENDED_SHAPES,
    rule: { type: "size", size: "big" },
    enabled: true,
  },
  {
    id: 4,
    group: 2,
    groupLabel: "Little Builders (Ages 4–6)",
    title: "Math & Number Ninja",
    blurb: "Slice pairs that add up to 10 or slice even numbers!",
    introSpeech: "Level 4! Math Ninja — find pairs to 10 and even numbers!",
    mode: "math_challenge",
    targetScore: 10,
    maxMisses: 3,
    speedMultiplier: 1.12,
    transitionMs: 560,
    spawnPool: EXTENDED_SHAPES,
    rule: { type: "math" },
    enabled: true,
  },
  {
    id: 5,
    group: 3,
    groupLabel: "Masters (Ages 10–12)",
    title: "Geometry & Polygon Ninja",
    blurb: "Match polygons by exact sides, corners, and geometry rules!",
    introSpeech: "Level 5! Geometry Ninja — slice matching polygons!",
    mode: "geometry_sides",
    targetScore: 12,
    maxMisses: 3,
    speedMultiplier: 1.38,
    transitionMs: 460,
    spawnPool: EXTENDED_SHAPES,
    rule: { type: "geometry" },
    enabled: true,
  },
  {
    id: 6,
    group: 3,
    groupLabel: "Masters (Ages 10–12)",
    title: "BODMAS & Prime Ninja",
    blurb: "Solve order of operations, prime numbers, and multiples fast!",
    introSpeech: "Level 6! Solve BODMAS, primes, and multiples!",
    mode: "bodmas_math",
    targetScore: 14,
    maxMisses: 3,
    speedMultiplier: 1.44,
    transitionMs: 450,
    spawnPool: EXTENDED_SHAPES,
    rule: { type: "bodmas" },
    enabled: true,
  },
  {
    id: 7,
    group: 3,
    groupLabel: "Masters (Ages 10–12)",
    title: "Algebra & Percent Blitz",
    blurb: "Solve for x, percentages, and equivalent decimals/fractions!",
    introSpeech: "Level 7! Solve for x, percentages, and fractions!",
    mode: "algebra_percent",
    targetScore: 14,
    maxMisses: 3,
    speedMultiplier: 1.5,
    transitionMs: 430,
    spawnPool: EXTENDED_SHAPES,
    rule: { type: "algebra" },
    enabled: true,
  },
  {
    id: 8,
    group: 3,
    groupLabel: "Masters (Ages 10–12)",
    title: "Grand Master Gauntlet",
    blurb: "Speed mix rotating Polygons → BODMAS → Algebra → Target Sums!",
    introSpeech: "Level 8 Grand Master! Fast mix of geometry and math!",
    mode: "grand_master",
    targetScore: 18,
    maxMisses: 3,
    speedMultiplier: 1.62,
    transitionMs: 390,
    spawnPool: EXTENDED_SHAPES,
    rule: { type: "champion" },
    enabled: true,
  },
];

export function getBloomLevel(id: number): BloomLevelConfig | undefined {
  return BLOOM_LEVELS.find((l) => l.id === id);
}

export function readUnlockedLevel(): number {
  if (typeof window === "undefined") return 1;
  try {
    const raw = window.localStorage.getItem(BLOOM_UNLOCK_KEY);
    const n = Number(raw || "1");
    return Number.isFinite(n) && n >= 1
      ? Math.min(MAX_SHAPE_NINJA_LEVEL, Math.floor(n))
      : 1;
  } catch {
    return 1;
  }
}

export function writeUnlockedLevel(level: number) {
  if (typeof window === "undefined") return;
  try {
    const cur = readUnlockedLevel();
    const next = Math.max(
      cur,
      Math.min(MAX_SHAPE_NINJA_LEVEL, Math.floor(level)),
    );
    window.localStorage.setItem(BLOOM_UNLOCK_KEY, String(next));
  } catch {
    // ignore
  }
}

export function isCorrectHit(
  level: BloomLevelConfig,
  item: BloomSpawnItem,
  size?: "big" | "small",
): boolean {
  const rule = level.rule;
  if (rule.type === "any") return true;
  if (rule.type === "color") return item.color === rule.color;
  if (rule.type === "shape") return rule.shapes.includes(item.shape);
  if (rule.type === "size") return size === rule.size;
  return true;
}
