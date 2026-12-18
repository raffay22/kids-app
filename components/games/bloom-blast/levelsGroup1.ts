import {
  tile,
  writeRotationIndex,
  type BloomChallenge,
  type BloomLevelConfig,
  type BloomShapeKind,
  type BloomTileKind,
} from "@/components/games/bloom-blast/levelsConfig";

/** Level 1 — Primary Shapes (game.md: Circle, Square, Triangle + Green Star) */
export const LEVEL1_TILES: BloomTileKind[] = [
  tile({
    id: "red-circle",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Circle",
    shape: "circle",
    fill: "#ef4444",
    glow: "#fb7185",
    speakLabel: "Red Circle",
  }),
  tile({
    id: "blue-square",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Square",
    shape: "square",
    fill: "#3b82f6",
    glow: "#60a5fa",
    speakLabel: "Blue Square",
  }),
  tile({
    id: "yellow-triangle",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Triangle",
    shape: "triangle",
    fill: "#eab308",
    glow: "#fde047",
    speakLabel: "Yellow Triangle",
  }),
  tile({
    id: "green-star",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Star",
    shape: "star",
    fill: "#22c55e",
    glow: "#4ade80",
    speakLabel: "Green Star",
  }),
];

/** Level 2 — Extended Shapes */
export const LEVEL2_TILES: BloomTileKind[] = [
  tile({
    id: "yellow-star",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Star",
    shape: "star",
    fill: "#facc15",
    glow: "#fde047",
    speakLabel: "Yellow Star",
  }),
  tile({
    id: "pink-heart",
    colorName: "Pink",
    colorKey: "pink",
    shapeName: "Heart",
    shape: "heart",
    fill: "#ec4899",
    glow: "#f9a8d4",
    speakLabel: "Pink Heart",
  }),
  tile({
    id: "purple-oval",
    colorName: "Purple",
    colorKey: "purple",
    shapeName: "Oval",
    shape: "oval",
    fill: "#a855f7",
    glow: "#d8b4fe",
    speakLabel: "Purple Oval",
  }),
  tile({
    id: "cyan-diamond",
    colorName: "Cyan",
    colorKey: "cyan",
    shapeName: "Diamond",
    shape: "diamond",
    fill: "#06b6d4",
    glow: "#67e8f9",
    speakLabel: "Cyan Diamond",
  }),
  tile({
    id: "indigo-crescent",
    colorName: "Indigo",
    colorKey: "indigo",
    shapeName: "Crescent",
    shape: "moon",
    fill: "#6366f1",
    glow: "#a5b4fc",
    speakLabel: "Indigo Crescent",
    emoji: "🌙",
  }),
  tile({
    id: "orange-hexagon",
    colorName: "Orange",
    colorKey: "orange",
    shapeName: "Hexagon",
    shape: "square",
    fill: "#f97316",
    glow: "#fdba74",
    speakLabel: "Orange Hexagon",
    emoji: "🛑",
  }),
  tile({
    id: "amber-crown",
    colorName: "Gold",
    colorKey: "gold",
    shapeName: "Crown",
    shape: "star",
    fill: "#eab308",
    glow: "#fde047",
    speakLabel: "Gold Crown",
    emoji: "👑",
  }),
  tile({
    id: "green-clover",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Clover",
    shape: "flower",
    fill: "#16a34a",
    glow: "#86efac",
    speakLabel: "Green Clover",
    emoji: "🍀",
  }),
];

/** Level 3 — colour mix (each rotate-colour has several shapes so kids can always make a line) */
export const LEVEL3_TILES: BloomTileKind[] = [
  // Blue
  tile({
    id: "blue-circle",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Circle",
    shape: "circle",
    fill: "#2563eb",
    glow: "#93c5fd",
    speakLabel: "Blue Circle",
  }),
  tile({
    id: "blue-square",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Square",
    shape: "square",
    fill: "#3b82f6",
    glow: "#60a5fa",
    speakLabel: "Blue Square",
  }),
  tile({
    id: "blue-triangle",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Triangle",
    shape: "triangle",
    fill: "#3b82f6",
    glow: "#93c5fd",
    speakLabel: "Blue Triangle",
  }),
  tile({
    id: "blue-star",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Star",
    shape: "star",
    fill: "#2563eb",
    glow: "#93c5fd",
    speakLabel: "Blue Star",
  }),
  tile({
    id: "blue-diamond",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Diamond",
    shape: "diamond",
    fill: "#0284c7",
    glow: "#7dd3fc",
    speakLabel: "Blue Diamond",
    emoji: "💎",
  }),
  tile({
    id: "blue-heart",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Heart",
    shape: "heart",
    fill: "#3b82f6",
    glow: "#93c5fd",
    speakLabel: "Blue Heart",
    emoji: "💙",
  }),
  // Yellow
  tile({
    id: "yellow-circle",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Circle",
    shape: "circle",
    fill: "#eab308",
    glow: "#fde047",
    speakLabel: "Yellow Circle",
  }),
  tile({
    id: "yellow-triangle",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Triangle",
    shape: "triangle",
    fill: "#ca8a04",
    glow: "#fde047",
    speakLabel: "Yellow Triangle",
  }),
  tile({
    id: "yellow-star",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Star",
    shape: "star",
    fill: "#facc15",
    glow: "#fde047",
    speakLabel: "Yellow Star",
  }),
  tile({
    id: "yellow-moon",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Moon",
    shape: "moon",
    fill: "#eab308",
    glow: "#fef08a",
    speakLabel: "Yellow Moon",
    emoji: "🌙",
  }),
  tile({
    id: "yellow-crown",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Crown",
    shape: "star",
    fill: "#f59e0b",
    glow: "#fde047",
    speakLabel: "Yellow Crown",
    emoji: "👑",
  }),
  tile({
    id: "yellow-heart",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Heart",
    shape: "heart",
    fill: "#eab308",
    glow: "#fef08a",
    speakLabel: "Yellow Heart",
    emoji: "💛",
  }),
  // Red
  tile({
    id: "red-circle",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Circle",
    shape: "circle",
    fill: "#ef4444",
    glow: "#fb7185",
    speakLabel: "Red Circle",
  }),
  tile({
    id: "red-square",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Square",
    shape: "square",
    fill: "#dc2626",
    glow: "#fb7185",
    speakLabel: "Red Square",
  }),
  tile({
    id: "red-triangle",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Triangle",
    shape: "triangle",
    fill: "#f87171",
    glow: "#fecaca",
    speakLabel: "Red Triangle",
  }),
  tile({
    id: "red-heart",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Heart",
    shape: "heart",
    fill: "#ef4444",
    glow: "#fda4af",
    speakLabel: "Red Heart",
    emoji: "❤️",
  }),
  tile({
    id: "red-strawberry",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Berry",
    shape: "strawberry",
    fill: "#dc2626",
    glow: "#fb7185",
    speakLabel: "Red Berry",
    emoji: "🍓",
  }),
  tile({
    id: "red-ladybug",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Ladybug",
    shape: "bug",
    fill: "#ef4444",
    glow: "#fca5a5",
    speakLabel: "Red Ladybug",
    emoji: "🐞",
  }),
  // Green
  tile({
    id: "green-circle",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Circle",
    shape: "circle",
    fill: "#22c55e",
    glow: "#86efac",
    speakLabel: "Green Circle",
  }),
  tile({
    id: "green-square",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Square",
    shape: "square",
    fill: "#16a34a",
    glow: "#4ade80",
    speakLabel: "Green Square",
  }),
  tile({
    id: "green-star",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Star",
    shape: "star",
    fill: "#22c55e",
    glow: "#4ade80",
    speakLabel: "Green Star",
  }),
  tile({
    id: "green-leaf",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Leaf",
    shape: "leaf",
    fill: "#16a34a",
    glow: "#86efac",
    speakLabel: "Green Leaf",
    emoji: "🌿",
  }),
  tile({
    id: "green-clover",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Clover",
    shape: "flower",
    fill: "#22c55e",
    glow: "#86efac",
    speakLabel: "Green Clover",
    emoji: "🍀",
  }),
  tile({
    id: "green-frog",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Frog",
    shape: "circle",
    fill: "#15803d",
    glow: "#86efac",
    speakLabel: "Green Frog",
    emoji: "🐸",
  }),
];

/** Level 4 helper — big + small pair for one icon */
function sizePair(opts: {
  shape: BloomShapeKind;
  shapeName: string;
  colorName: string;
  colorKey: string;
  fill: string;
  glow: string;
  bigWord?: string;
  smallWord?: string;
  emoji?: string;
  idKey?: string;
}): BloomTileKind[] {
  const {
    shape,
    shapeName,
    colorName,
    colorKey,
    fill,
    glow,
    bigWord = "Big",
    smallWord = "Small",
    emoji,
    idKey,
  } = opts;
  const slug = idKey ?? shape;
  return [
    tile({
      id: `${colorKey}-${slug}-big`,
      colorName,
      colorKey,
      shapeName,
      shape,
      size: "big",
      fill,
      glow,
      speakLabel: `${bigWord} ${shapeName}`,
      emoji,
    }),
    tile({
      id: `${colorKey}-${slug}-small`,
      colorName,
      colorKey,
      shapeName,
      shape,
      size: "small",
      fill,
      glow,
      speakLabel: `${smallWord} ${shapeName}`,
      emoji,
    }),
  ];
}

/** BIG / SMALL — geometric shapes (clear size difference) */
export const LEVEL4_SHAPE_TILES: BloomTileKind[] = [
  ...sizePair({
    shape: "circle",
    shapeName: "Circle",
    colorName: "Red",
    colorKey: "red",
    fill: "#ef4444",
    glow: "#fb7185",
  }),
  ...sizePair({
    shape: "square",
    shapeName: "Square",
    colorName: "Blue",
    colorKey: "blue",
    fill: "#3b82f6",
    glow: "#60a5fa",
  }),
  ...sizePair({
    shape: "triangle",
    shapeName: "Triangle",
    colorName: "Yellow",
    colorKey: "yellow",
    fill: "#eab308",
    glow: "#fde047",
  }),
  ...sizePair({
    shape: "star",
    shapeName: "Star",
    colorName: "Green",
    colorKey: "green",
    fill: "#22c55e",
    glow: "#4ade80",
  }),
  ...sizePair({
    shape: "heart",
    shapeName: "Heart",
    colorName: "Pink",
    colorKey: "pink",
    fill: "#ec4899",
    glow: "#f9a8d4",
  }),
  ...sizePair({
    shape: "oval",
    shapeName: "Oval",
    colorName: "Purple",
    colorKey: "purple",
    fill: "#a855f7",
    glow: "#d8b4fe",
  }),
];

/** TALL / SHORT — icons that fit height (boy, girl, house, building, chair) */
export const LEVEL4_HEIGHT_TILES: BloomTileKind[] = [
  ...sizePair({
    shape: "boy",
    shapeName: "Boy",
    colorName: "Blue",
    colorKey: "boy",
    fill: "#3b82f6",
    glow: "#93c5fd",
    bigWord: "Tall",
    smallWord: "Short",
  }),
  ...sizePair({
    shape: "girl",
    shapeName: "Girl",
    colorName: "Pink",
    colorKey: "girl",
    fill: "#ec4899",
    glow: "#f9a8d4",
    bigWord: "Tall",
    smallWord: "Short",
  }),
  ...sizePair({
    shape: "building",
    shapeName: "Building",
    colorName: "Slate",
    colorKey: "building",
    fill: "#64748b",
    glow: "#cbd5e1",
    bigWord: "Tall",
    smallWord: "Short",
  }),
  ...sizePair({
    shape: "house",
    shapeName: "House",
    colorName: "Orange",
    colorKey: "house",
    fill: "#f97316",
    glow: "#fdba74",
    bigWord: "Tall",
    smallWord: "Short",
  }),
  ...sizePair({
    shape: "chair",
    shapeName: "Chair",
    colorName: "Brown",
    colorKey: "chair",
    fill: "#a16207",
    glow: "#fde047",
    bigWord: "Tall",
    smallWord: "Short",
  }),
];

/**
 * TINY — tall/thin nature & buildings (bamboo, tree, building, house).
 * Heart/star felt “small shapes”, not teeny versions of real tall things.
 */
export const LEVEL4_TINY_TILES: BloomTileKind[] = [
  ...sizePair({
    shape: "bamboo",
    shapeName: "Bamboo",
    colorName: "Green",
    colorKey: "bamboo",
    fill: "#65a30d",
    glow: "#bef264",
    bigWord: "Big",
    smallWord: "Tiny",
  }),
  ...sizePair({
    shape: "tree",
    shapeName: "Tree",
    colorName: "Green",
    colorKey: "tinytree",
    fill: "#16a34a",
    glow: "#86efac",
    bigWord: "Big",
    smallWord: "Tiny",
  }),
  ...sizePair({
    shape: "building",
    shapeName: "Building",
    colorName: "Slate",
    colorKey: "tinybuilding",
    fill: "#64748b",
    glow: "#cbd5e1",
    bigWord: "Big",
    smallWord: "Tiny",
  }),
  ...sizePair({
    shape: "house",
    shapeName: "House",
    colorName: "Orange",
    colorKey: "tinyhouse",
    fill: "#f97316",
    glow: "#fdba74",
    bigWord: "Big",
    smallWord: "Tiny",
  }),
  ...sizePair({
    shape: "chair",
    shapeName: "Chair",
    colorName: "Brown",
    colorKey: "tinychair",
    fill: "#a16207",
    glow: "#fde047",
    bigWord: "Big",
    smallWord: "Tiny",
  }),
];

/** Default Level 4 pack (BIG/SMALL). Session swaps packs for TALL/SHORT/TINY. */
export const LEVEL4_TILES: BloomTileKind[] = LEVEL4_SHAPE_TILES;

/** Pick Level 4 icon pack that fits the adjective (visual teaching, not word tags). */
export function level4TilesForLabel(sizeLabel: string): BloomTileKind[] {
  const label = sizeLabel.toUpperCase();
  if (label === "TALL" || label === "SHORT") return LEVEL4_HEIGHT_TILES;
  if (label === "TINY") return LEVEL4_TINY_TILES;
  // BIG / SMALL / FAT / THIN — shapes with strong size/width contrast
  return LEVEL4_SHAPE_TILES;
}

/** Level 5 — full nature pool (session picks a rotating mix so each play feels new) */
export const LEVEL5_ALL_NATURE: BloomTileKind[] = [
  tile({
    id: "sunny-sun",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Sun",
    shape: "sun",
    fill: "#f59e0b",
    glow: "#fde68a",
    speakLabel: "Sun",
  }),
  tile({
    id: "silver-moon",
    colorName: "Silver",
    colorKey: "silver",
    shapeName: "Moon",
    shape: "moon",
    fill: "#94a3b8",
    glow: "#e2e8f0",
    speakLabel: "Moon",
  }),
  tile({
    id: "pink-flower",
    colorName: "Pink",
    colorKey: "pink",
    shapeName: "Flower",
    shape: "flower",
    fill: "#ec4899",
    glow: "#f9a8d4",
    speakLabel: "Flower",
  }),
  tile({
    id: "green-tree",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Tree",
    shape: "tree",
    fill: "#16a34a",
    glow: "#86efac",
    speakLabel: "Tree",
  }),
  tile({
    id: "lime-leaf",
    colorName: "Lime",
    colorKey: "lime",
    shapeName: "Leaf",
    shape: "leaf",
    fill: "#65a30d",
    glow: "#bef264",
    speakLabel: "Leaf",
  }),
  tile({
    id: "rocky-mountain",
    colorName: "Brown",
    colorKey: "brown",
    shapeName: "Mountain",
    shape: "mountain",
    fill: "#78716c",
    glow: "#a8a29e",
    speakLabel: "Mountain",
  }),
  tile({
    id: "sky-cloud",
    colorName: "White",
    colorKey: "white",
    shapeName: "Cloud",
    shape: "cloud",
    fill: "#e2e8f0",
    glow: "#f8fafc",
    speakLabel: "Cloud",
  }),
  tile({
    id: "bright-rainbow",
    colorName: "Rainbow",
    colorKey: "rainbow",
    shapeName: "Rainbow",
    shape: "rainbow",
    fill: "#a855f7",
    glow: "#f472b6",
    speakLabel: "Rainbow",
  }),
  tile({
    id: "blue-bird",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Bird",
    shape: "bird",
    fill: "#0ea5e9",
    glow: "#7dd3fc",
    speakLabel: "Bird",
  }),
  tile({
    id: "nature-butterfly",
    colorName: "Purple",
    colorKey: "purple",
    shapeName: "Butterfly",
    shape: "flower",
    fill: "#a855f7",
    glow: "#d8b4fe",
    speakLabel: "Butterfly",
    emoji: "🦋",
  }),
  tile({
    id: "nature-frog",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Frog",
    shape: "circle",
    fill: "#22c55e",
    glow: "#86efac",
    speakLabel: "Frog",
    emoji: "🐸",
  }),
  tile({
    id: "nature-wave",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Wave",
    shape: "circle",
    fill: "#0284c7",
    glow: "#7dd3fc",
    speakLabel: "Ocean wave",
    emoji: "🌊",
  }),
  tile({
    id: "nature-mushroom",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Mushroom",
    shape: "flower",
    fill: "#ef4444",
    glow: "#fda4af",
    speakLabel: "Mushroom",
    emoji: "🍄",
  }),
  tile({
    id: "nature-ladybug",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Ladybug",
    shape: "bug",
    fill: "#dc2626",
    glow: "#fca5a5",
    speakLabel: "Ladybug",
    emoji: "🐞",
  }),
  tile({
    id: "nature-bee",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Bee",
    shape: "bug",
    fill: "#eab308",
    glow: "#fde047",
    speakLabel: "Honeybee",
    emoji: "🐝",
  }),
  tile({
    id: "nature-tulip",
    colorName: "Pink",
    colorKey: "pink",
    shapeName: "Tulip",
    shape: "flower",
    fill: "#ec4899",
    glow: "#f9a8d4",
    speakLabel: "Tulip",
    emoji: "🌷",
  }),
];

/** Default export for level config — full pool; play session rotates a mix. */
export const LEVEL5_TILES: BloomTileKind[] = LEVEL5_ALL_NATURE;

/** Each Level 5 play uses 6 nature things, rotating through the bigger pool. */
export function level5TilesForPlay(playIndex: number): BloomTileKind[] {
  const pool = LEVEL5_ALL_NATURE;
  const take = 6;
  const start = (playIndex * 3) % pool.length;
  const out: BloomTileKind[] = [];
  for (let i = 0; i < take; i++) {
    out.push(pool[(start + i) % pool.length]!);
  }
  return out;
}

/* ——— Group 2 Curious Minds (Ages 4–6) ——— */


const COLOR_ROTATION: Extract<BloomChallenge, { type: "color" }>[] = [
  { type: "color", colorKey: "blue", banner: "Blast only BLUE! 💙" },
  { type: "color", colorKey: "yellow", banner: "Blast only YELLOW! 💛" },
  { type: "color", colorKey: "red", banner: "Blast only RED! ❤️" },
  { type: "color", colorKey: "green", banner: "Blast only GREEN! 💚" },
];

const SIZE_ROTATION: Extract<BloomChallenge, { type: "size" }>[] = [
  {
    type: "size",
    size: "big",
    sizeLabel: "BIG",
    banner: "Find the BIG ones! (look — much bigger)",
  },
  {
    type: "size",
    size: "big",
    sizeLabel: "TALL",
    banner: "Find the TALL ones! (look — much taller)",
  },
  {
    type: "size",
    size: "small",
    sizeLabel: "SHORT",
    banner: "Find the SHORT ones! (look — much shorter)",
  },
  {
    type: "size",
    size: "small",
    sizeLabel: "SMALL",
    banner: "Find the SMALL ones! (look — much smaller)",
  },
  {
    type: "size",
    size: "small",
    sizeLabel: "TINY",
    banner: "Find the TINY ones! (look — teeny tiny)",
  },
  {
    type: "size",
    size: "big",
    sizeLabel: "FAT",
    banner: "Find the FAT ones! (look — much wider)",
  },
  {
    type: "size",
    size: "small",
    sizeLabel: "THIN",
    banner: "Find the THIN ones! (look — much skinnier)",
  },
];

/** Level 1: unlock more shapes each replay (shape names only for TTS). */
function level1TilesForPlay(playIndex: number): BloomTileKind[] {
  const circle = LEVEL1_TILES[0]!;
  const square = LEVEL1_TILES[1]!;
  const triangle = LEVEL1_TILES[2]!;
  const star = LEVEL1_TILES[3]!;
  const heart = LEVEL2_TILES[1]!;
  const oval = LEVEL2_TILES[2]!;
  const diamond = LEVEL2_TILES[3]!;
  const stages: BloomTileKind[][] = [
    [circle, square, triangle],
    [circle, square, triangle, star],
    [circle, square, triangle, star, heart],
    [circle, square, triangle, star, heart, oval],
    [circle, square, triangle, star, heart, oval, diamond],
  ];
  const stage = stages[Math.min(playIndex, stages.length - 1)]!;
  // Voice / UI label = shape only (Circle… BOOM!) — no color adjective
  return stage.map((t) => ({ ...t, speakLabel: t.shapeName }));
}

export const GROUP1_LEVELS: BloomLevelConfig[] = [
  {
    id: 1,
    group: 1,
    groupLevel: 1,
    title: "Primary Shapes",
    blurb: "Move boxes to make 3 matching shapes — Red Circle!",
    enabled: true,
    gridSize: 5,
    targetMatches: 10,
    tiles: LEVEL1_TILES,
    challenge: { type: "none" },
  },
  {
    id: 2,
    group: 1,
    groupLevel: 2,
    title: "Extended Shapes",
    blurb: "Stars, hearts, ovals, crowns & more — match 3!",
    enabled: true,
    gridSize: 5,
    targetMatches: 10,
    tiles: LEVEL2_TILES,
    challenge: { type: "none" },
  },
  {
    id: 3,
    group: 1,
    groupLevel: 3,
    title: "Blue Only!",
    blurb: "Tap and match only BLUE shapes — ignore the other colors!",
    enabled: true,
    gridSize: 5,
    targetMatches: 8,
    tiles: LEVEL3_TILES,
    challenge: {
      type: "color",
      colorKey: "blue",
      banner: "Target: BLUE! 💙",
    },
  },
  {
    id: 4,
    group: 1,
    groupLevel: 4,
    title: "Big vs Small",
    blurb:
      "Line up any 3 BIG / TALL (or SHORT / SMALL / TINY) shapes — many shapes each play!",
    enabled: true,
    gridSize: 5,
    targetMatches: 6,
    tiles: LEVEL4_TILES,
    challenge: {
      type: "size",
      size: "big",
      sizeLabel: "BIG",
      banner: "Target: BIG shapes! 🔲",
    },
  },
  {
    id: 5,
    group: 1,
    groupLevel: 5,
    title: "Nature Mix",
    blurb:
      "Nature friends — Sun, Moon, Flower, Tree, Butterfly, Frog, Rainbow & more! Match 12 to win!",
    enabled: true,
    gridSize: 5,
    targetMatches: 12,
    tiles: LEVEL5_TILES,
    challenge: { type: "none" },
  },
];

const COLOR_BG_THEMES: Record<string, string> = {
  blue: "from-sky-100 via-blue-50 to-indigo-100",
  yellow: "from-amber-100 via-yellow-50 to-orange-100",
  red: "from-rose-100 via-pink-50 to-orange-100",
  green: "from-emerald-100 via-lime-50 to-teal-100",
};

const LEVEL1_SCENARIOS = [
  { label: "Sunny Shapes", bgTheme: "from-amber-100 via-lime-50 to-sky-100" },
  { label: "Ocean Shapes", bgTheme: "from-sky-100 via-cyan-50 to-indigo-100" },
  { label: "Berry Shapes", bgTheme: "from-rose-100 via-pink-50 to-amber-50" },
  { label: "Rainbow Shapes", bgTheme: "from-violet-100 via-emerald-50 to-amber-100" },
] as const;

const LEVEL2_SCENARIOS = [
  { label: "Starry Shapes", startOffset: 0, bgTheme: "from-indigo-100 via-sky-50 to-amber-50" },
  { label: "Royal Shapes", startOffset: 2, bgTheme: "from-amber-100 via-rose-50 to-purple-100" },
  { label: "Clover Shapes", startOffset: 4, bgTheme: "from-emerald-100 via-teal-50 to-lime-100" },
  { label: "Midnight Gem Shapes", startOffset: 6, bgTheme: "from-violet-100 via-cyan-50 to-pink-100" },
] as const;

const LEVEL4_BG_THEMES: Record<string, string> = {
  BIG: "from-sky-100 via-cyan-50 to-indigo-100",
  TALL: "from-emerald-100 via-lime-50 to-sky-100",
  SHORT: "from-amber-100 via-yellow-50 to-rose-100",
  SMALL: "from-pink-100 via-rose-50 to-violet-100",
  TINY: "from-purple-100 via-fuchsia-50 to-cyan-100",
  FAT: "from-orange-100 via-amber-50 to-yellow-100",
  THIN: "from-teal-100 via-emerald-50 to-sky-100",
};

const LEVEL5_SCENARIOS = [
  { label: "Sky & Clouds", startOffset: 0, bgTheme: "from-sky-100 via-blue-50 to-amber-100" },
  { label: "Garden Friends", startOffset: 4, bgTheme: "from-emerald-100 via-pink-50 to-lime-100" },
  { label: "Forest & River", startOffset: 8, bgTheme: "from-teal-100 via-emerald-50 to-sky-100" },
  { label: "Rainbow Meadow", startOffset: 12, bgTheme: "from-violet-100 via-rose-50 to-amber-100" },
] as const;

export function beginGroup1Session(
  levelId: number,
  playIndex: number,
): BloomLevelConfig {
  const base = GROUP1_LEVELS.find((l) => l.id === levelId) ?? GROUP1_LEVELS[0]!;

  if (base.id === 1) {
    const tiles = level1TilesForPlay(playIndex);
    const scenario = LEVEL1_SCENARIOS[playIndex % LEVEL1_SCENARIOS.length]!;
    writeRotationIndex(levelId, playIndex + 1);
    const names = tiles.map((t) => t.shapeName).join(", ");
    return {
      ...base,
      tiles,
      bgTheme: scenario.bgTheme,
      scenarioLabel: scenario.label,
      blurb: `${scenario.label}: match 3 — ${names}!`,
    };
  }

  if (base.id === 2) {
    const pool = LEVEL2_TILES;
    const take = 5;
    const scenario = LEVEL2_SCENARIOS[playIndex % LEVEL2_SCENARIOS.length]!;
    const tiles: BloomTileKind[] = [];
    for (let i = 0; i < take; i++) {
      tiles.push(pool[(scenario.startOffset + i) % pool.length]!);
    }
    writeRotationIndex(levelId, playIndex + 1);
    const names = tiles.map((t) => t.shapeName).join(", ");
    return {
      ...base,
      tiles,
      bgTheme: scenario.bgTheme,
      scenarioLabel: scenario.label,
      blurb: `${scenario.label}: match 3 — ${names}!`,
    };
  }

  if (base.id === 5) {
    const scenario = LEVEL5_SCENARIOS[playIndex % LEVEL5_SCENARIOS.length]!;
    const pool = LEVEL5_ALL_NATURE;
    const take = 6;
    const tiles: BloomTileKind[] = [];
    for (let i = 0; i < take; i++) {
      tiles.push(pool[(scenario.startOffset + i) % pool.length]!);
    }
    writeRotationIndex(levelId, playIndex + 1);
    const names = tiles.map((t) => t.shapeName).join(", ");
    return {
      ...base,
      tiles,
      bgTheme: scenario.bgTheme,
      scenarioLabel: scenario.label,
      blurb: `${scenario.label}: ${names} — match 3!`,
    };
  }

  if (base.challenge.type === "color") {
    const available = new Set(base.tiles.map((t) => t.colorKey));
    const options = COLOR_ROTATION.filter((c) => available.has(c.colorKey));
    const pool = options.length ? options : [base.challenge];
    const challenge = pool[playIndex % pool.length]!;
    writeRotationIndex(levelId, playIndex + 1);
    const colorWord =
      challenge.colorKey.charAt(0).toUpperCase() + challenge.colorKey.slice(1);
    const tiles = base.tiles.map((t) => ({
      ...t,
      speakLabel: t.colorName,
    }));
    return {
      ...base,
      tiles,
      challenge: {
        ...challenge,
        banner: `Target: ${colorWord.toUpperCase()}!`,
      },
      bgTheme: COLOR_BG_THEMES[challenge.colorKey] ?? "from-sky-100 via-blue-50 to-indigo-100",
      scenarioLabel: `Target: ${colorWord}`,
      blurb: `Match only ${colorWord} shapes!`,
      title: `${colorWord} Only!`,
    };
  }

  if (base.challenge.type === "size") {
    const challenge = SIZE_ROTATION[playIndex % SIZE_ROTATION.length]!;
    writeRotationIndex(levelId, playIndex + 1);
    const label =
      challenge.sizeLabel ?? (challenge.size === "big" ? "BIG" : "SMALL");
    const nice = label.charAt(0) + label.slice(1).toLowerCase();
    const pack = level4TilesForLabel(label);
    const tiles = pack.map((t) => ({
      ...t,
      speakLabel: `${nice} ${t.shapeName}`,
    }));
    const title =
      label === "TALL" || label === "SHORT"
        ? "Tall vs Short"
        : label === "FAT" || label === "THIN"
          ? "Fat vs Thin"
          : label === "TINY"
            ? "Tiny Things"
            : "Big vs Small";
    return {
      ...base,
      tiles,
      challenge,
      bgTheme: LEVEL4_BG_THEMES[label] ?? "from-sky-100 via-cyan-50 to-indigo-100",
      scenarioLabel: `Target: ${nice}`,
      title,
      blurb: `Look at the picture — match the ${nice} ones you can SEE!`,
    };
  }

  writeRotationIndex(levelId, playIndex + 1);
  return base;
}
