/** Bloom Blast — Groups 1–3 (Tiny Explorers, Curious Minds, Master Champions). */

export type BloomCategory = "fruit" | "vegetable" | "vehicle";
export type BloomPlantPart = "leaf" | "root" | "petal" | "seed" | "stem";
export type BloomMatterState = "solid" | "liquid" | "gas";
export type BloomSpeechPart = "adjective" | "verb" | "noun";

export type BloomShapeKind =
  | "circle"
  | "square"
  | "triangle"
  | "star"
  | "heart"
  | "oval"
  | "diamond"
  | "sun"
  | "moon"
  | "flower"
  | "tree"
  | "leaf"
  | "mountain"
  | "cloud"
  | "rainbow"
  | "bird"
  | "bamboo"
  /** Level 4 height / tiny icons (not used for plain BIG/SMALL shapes) */
  | "boy"
  | "girl"
  | "house"
  | "building"
  | "chair"
  | "bug"
  | "seed"
  | "button"
  /** Group 2 — fruits */
  | "apple"
  | "banana"
  | "strawberry"
  | "orange_fruit"
  | "grapes"
  | "watermelon"
  | "mango"
  | "pear"
  | "cherry"
  | "pineapple"
  | "kiwi"
  | "peach"
  | "lemon"
  | "blueberry"
  /** Group 2 — vegetables */
  | "carrot"
  | "broccoli"
  | "tomato"
  | "corn"
  | "peas"
  | "pumpkin"
  | "cucumber"
  | "potato"
  | "onion"
  | "cabbage"
  | "spinach"
  | "pepper"
  | "radish"
  | "eggplant"
  /** Group 2 — vehicles */
  | "car"
  | "airplane"
  | "rocket"
  | "train"
  | "boat"
  | "bicycle"
  | "bus"
  | "truck"
  | "helicopter"
  | "scooter"
  | "submarine"
  | "taxi"
  /** Group 3 — space / science / matter / grammar */
  | "earth_planet"
  | "saturn"
  | "shooting_star"
  | "rain_cloud"
  | "roots"
  | "petal"
  | "stem_plant"
  | "human"
  | "fish"
  | "rock"
  | "book"
  | "ice_cube"
  | "wood_block"
  | "water_splash"
  | "juice_bottle"
  | "milk_bottle"
  | "steam"
  | "helium_balloon"
  | "smoke"
  | "word_gem"
  | "math_bubble";

export type BloomTileSize = "big" | "small";

export type BloomChallenge =
  | { type: "none" }
  | { type: "color"; colorKey: string; banner: string }
  | {
      type: "size";
      size: BloomTileSize;
      /** Kid-facing word on the chip (BIG / TALL / SHORT / TINY…) */
      sizeLabel?: string;
      banner: string;
    }
  | {
      type: "category";
      categoryKey: BloomCategory;
      banner: string;
    }
  | {
      type: "colorCategory";
      colorKey: string;
      categoryKey: BloomCategory;
      banner: string;
    }
  | {
      type: "plantPart";
      partKey: BloomPlantPart;
      banner: string;
    }
  | {
      type: "living";
      living: boolean;
      banner: string;
    }
  | {
      type: "matter";
      state: BloomMatterState;
      banner: string;
    }
  | {
      type: "speechPart";
      part: BloomSpeechPart;
      banner: string;
    }
  | {
      type: "mathTarget";
      target: number;
      banner: string;
    };

export type BloomTileKind = {
  id: string;
  colorName: string;
  /** lowercase key for color challenges, e.g. "blue" */
  colorKey: string;
  shapeName: string;
  shape: BloomShapeKind;
  size: BloomTileSize;
  fill: string;
  glow: string;
  speakLabel: string;
  /** Optional crisp layered Unicode emblem for expanded item variety */
  emoji?: string;
  /** Group 2 food / transport category */
  category?: BloomCategory;
  /** Group 3 science tags */
  living?: boolean;
  matterState?: BloomMatterState;
  speechPart?: BloomSpeechPart;
  plantPart?: BloomPlantPart;
  /** Level 15 crystal word gem text / Level 16 equation text */
  displayWord?: string;
  /** Level 16 equation result */
  mathValue?: number;
};

export type BloomLevelConfig = {
  id: number;
  group: 1 | 2 | 3;
  groupLevel: number;
  title: string;
  blurb: string;
  enabled: boolean;
  gridSize: number;
  targetMatches: number;
  tiles: BloomTileKind[];
  challenge: BloomChallenge;
  /** Optional Tailwind gradient classes for fresh scenario background per replay */
  bgTheme?: string;
  /** Short active scenario label for mobile rule strip & TTS */
  scenarioLabel?: string;
};

export type BloomAgeGroup = {
  id: 1 | 2 | 3;
  title: string;
  ages: string;
  blurb: string;
  enabled: boolean;
  levelIds: number[];
};

export function tile(
  partial: Omit<BloomTileKind, "size" | "colorKey"> & {
    colorKey: string;
    size?: BloomTileSize;
    category?: BloomCategory;
    living?: boolean;
    matterState?: BloomMatterState;
    speechPart?: BloomSpeechPart;
    plantPart?: BloomPlantPart;
    displayWord?: string;
    mathValue?: number;
    emoji?: string;
  },
): BloomTileKind {
  return { size: partial.size ?? "big", ...partial };
}

export const BLOOM_AGE_GROUPS: BloomAgeGroup[] = [
  {
    id: 1,
    title: "Tiny Explorers",
    ages: "Ages 2 to 4",
    blurb: "Primary shapes, colors, and big vs small — 5 fun levels!",
    enabled: true,
    levelIds: [1, 2, 3, 4, 5],
  },
  {
    id: 2,
    title: "Curious Minds",
    ages: "Ages 4 to 6",
    blurb: "Fruits, veggies, vehicles & category blasts — swipe to swap!",
    enabled: true,
    levelIds: [6, 7, 8, 9, 10],
  },
  {
    id: 3,
    title: "Master Champions",
    ages: "Ages 6 to 9",
    blurb: "Space, plants, matter, grammar & math — swipe to swap!",
    enabled: true,
    levelIds: [11, 12, 13, 14, 15, 16],
  },
];

export function getBloomAgeGroup(id: number): BloomAgeGroup | undefined {
  return BLOOM_AGE_GROUPS.find((g) => g.id === id);
}

const UNLOCK_KEY = "bloom-blast-unlocked-level";

export function readUnlockedLevel(): number {
  if (typeof window === "undefined") return 1;
  try {
    const n = Number(localStorage.getItem(UNLOCK_KEY) || "1");
    return Number.isFinite(n) && n >= 1 ? Math.min(16, Math.floor(n)) : 1;
  } catch {
    return 1;
  }
}

export function writeUnlockedLevel(levelId: number) {
  if (typeof window === "undefined") return;
  try {
    const prev = readUnlockedLevel();
    const next = Math.max(prev, Math.min(16, Math.floor(levelId)));
    localStorage.setItem(UNLOCK_KEY, String(next));
  } catch {
    // ignore
  }
}

/** Rotate learning focus each time the kid starts the same level (all groups). */
const PLAY_ROTATION_KEY = "bloom-blast-play-rotation";


export function readRotationIndex(levelId: number): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = localStorage.getItem(PLAY_ROTATION_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    const n = Number(map[String(levelId)] ?? 0);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

export function writeRotationIndex(levelId: number, index: number) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(PLAY_ROTATION_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    map[String(levelId)] = index;
    localStorage.setItem(PLAY_ROTATION_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

/**
 * Short, crisp TTS object/focus label for correct matches (no long descriptions or "boom").
 */
export function boomVoiceLabel(
  level: BloomLevelConfig,
  kind: BloomTileKind,
): string {
  if (level.id === 1) return kind.shapeName;
  if (level.challenge.type === "color") {
    const key = level.challenge.colorKey;
    return key.charAt(0).toUpperCase() + key.slice(1);
  }
  if (level.challenge.type === "size") {
    const label =
      level.challenge.sizeLabel ??
      (level.challenge.size === "big" ? "Big" : "Small");
    return label.charAt(0) + label.slice(1).toLowerCase();
  }
  if (level.challenge.type === "category") {
    if (level.challenge.categoryKey === "fruit") return "Fruits";
    if (level.challenge.categoryKey === "vegetable") return "Vegetables";
    return "Vehicles";
  }
  if (level.challenge.type === "colorCategory") {
    const color =
      level.challenge.colorKey.charAt(0).toUpperCase() +
      level.challenge.colorKey.slice(1);
    const cat =
      level.challenge.categoryKey === "fruit"
        ? "fruits"
        : level.challenge.categoryKey === "vegetable"
          ? "vegetables"
          : "vehicles";
    return `${color} ${cat}`;
  }
  if (level.id === 11) {
    // Master Champions Space & Sky: short object name only (avoid "hot star" / filler)
    if (kind.shape === "sun" || /^sun$/i.test(kind.shapeName.trim())) {
      return "Bright sun";
    }
    return kind.shapeName;
  }
  if (
    level.challenge.type === "living" ||
    level.challenge.type === "plantPart" ||
    level.challenge.type === "matter"
  ) {
    return kind.shapeName;
  }
  if (level.challenge.type === "speechPart") {
    return kind.shapeName;
  }
  if (level.challenge.type === "mathTarget") {
    return kind.speakLabel;
  }
  // TTS misreads bare "Sun" as "Sunday" — keep sun phrasing clear & short
  if (kind.shape === "sun" && /^sun$/i.test(kind.speakLabel.trim())) {
    return "Bright sun";
  }
  return kind.shapeName || kind.speakLabel;
}

const groupLevelsCache = new Map<number, BloomLevelConfig[]>();

function groupIdForLevel(levelId: number): 1 | 2 | 3 {
  if (levelId >= 11) return 3;
  if (levelId >= 6) return 2;
  return 1;
}

export async function loadLevelsForGroup(
  groupId: number,
): Promise<BloomLevelConfig[]> {
  const cached = groupLevelsCache.get(groupId);
  if (cached) return cached;

  let levels: BloomLevelConfig[];
  if (groupId === 3) {
    const mod = await import("@/components/games/bloom-blast/levelsGroup3");
    levels = mod.GROUP3_LEVELS;
  } else if (groupId === 2) {
    const mod = await import("@/components/games/bloom-blast/levelsGroup2");
    levels = mod.GROUP2_LEVELS;
  } else {
    const mod = await import("@/components/games/bloom-blast/levelsGroup1");
    levels = mod.GROUP1_LEVELS;
  }

  groupLevelsCache.set(groupId, levels);
  return levels;
}

export function getCachedLevelsForGroup(groupId: number): BloomLevelConfig[] {
  return groupLevelsCache.get(groupId) ?? [];
}

export async function loadBeginPlaySession(
  levelId: number,
): Promise<BloomLevelConfig> {
  const playIndex = readRotationIndex(levelId);
  const groupId = groupIdForLevel(levelId);
  if (groupId === 3) {
    const mod = await import("@/components/games/bloom-blast/levelsGroup3");
    groupLevelsCache.set(3, mod.GROUP3_LEVELS);
    return mod.beginGroup3Session(levelId, playIndex);
  }
  if (groupId === 2) {
    const mod = await import("@/components/games/bloom-blast/levelsGroup2");
    groupLevelsCache.set(2, mod.GROUP2_LEVELS);
    return mod.beginGroup2Session(levelId, playIndex);
  }
  const mod = await import("@/components/games/bloom-blast/levelsGroup1");
  groupLevelsCache.set(1, mod.GROUP1_LEVELS);
  return mod.beginGroup1Session(levelId, playIndex);
}

export function randomTile(tiles: BloomTileKind[]): BloomTileKind {
  return tiles[Math.floor(Math.random() * tiles.length)]!;
}

export function tilePassesChallenge(
  tile: BloomTileKind,
  challenge: BloomChallenge,
): boolean {
  if (challenge.type === "none") return true;
  if (challenge.type === "color") return tile.colorKey === challenge.colorKey;
  if (challenge.type === "size") return tile.size === challenge.size;
  if (challenge.type === "category")
    return tile.category === challenge.categoryKey;
  if (challenge.type === "colorCategory")
    return (
      tile.colorKey === challenge.colorKey &&
      tile.category === challenge.categoryKey
    );
  if (challenge.type === "plantPart")
    return tile.plantPart === challenge.partKey;
  if (challenge.type === "living") return tile.living === challenge.living;
  if (challenge.type === "matter") return tile.matterState === challenge.state;
  if (challenge.type === "speechPart")
    return tile.speechPart === challenge.part;
  if (challenge.type === "mathTarget")
    return tile.mathValue === challenge.target;
  return true;
}

/** 8-way adjacency (game.md: horizontal, vertical, or diagonal). */
export function isAdjacent8(a: { r: number; c: number }, b: { r: number; c: number }) {
  return Math.max(Math.abs(a.r - b.r), Math.abs(a.c - b.c)) === 1;
}

/**
 * What makes tiles “the same” for a level:
 * - Level 1–2 / 6–8 (none): same tile id
 * - Level 3 (color): same colorKey
 * - Level 4 (size): same size
 * - Level 9 (category): same food category
 * - Level 10 (colorCategory): same color + category
 */
export function matchKey(
  tile: BloomTileKind,
  challenge: BloomChallenge = { type: "none" },
): string {
  if (challenge.type === "color") return `color:${tile.colorKey}`;
  if (challenge.type === "size") return `size:${tile.size}`;
  if (challenge.type === "category")
    return `category:${tile.category ?? "none"}`;
  if (challenge.type === "colorCategory")
    return `cc:${tile.colorKey}:${tile.category ?? "none"}`;
  if (challenge.type === "plantPart")
    return `plant:${tile.plantPart ?? "none"}`;
  if (challenge.type === "living")
    return `living:${tile.living === true ? "yes" : "no"}`;
  if (challenge.type === "matter")
    return `matter:${tile.matterState ?? "none"}`;
  if (challenge.type === "speechPart")
    return `speech:${tile.speechPart ?? "none"}`;
  if (challenge.type === "mathTarget")
    return `math:${tile.mathValue ?? "none"}`;
  return `id:${tile.id}`;
}

/**
 * Match rule for swap play: straight lines only (row or column), length >= 3.
 */
function orthoLineLen(
  grid: (BloomTileKind | null)[][],
  r: number,
  c: number,
  key: string,
  challenge: BloomChallenge,
  dr: number,
  dc: number,
): number {
  const size = grid.length;
  let n = 0;
  let rr = r;
  let cc = c;
  while (rr >= 0 && cc >= 0 && rr < size && cc < size) {
    const t = grid[rr]![cc];
    if (!t || matchKey(t, challenge) !== key) break;
    n++;
    rr += dr;
    cc += dc;
  }
  return n;
}

/** Longest orthogonal run through (r,c) using the level's match key. */
function maxOrthoRunAt(
  grid: (BloomTileKind | null)[][],
  r: number,
  c: number,
  challenge: BloomChallenge = { type: "none" },
): number {
  const t = grid[r]![c];
  if (!t) return 0;
  const key = matchKey(t, challenge);
  const horiz =
    orthoLineLen(grid, r, c, key, challenge, 0, -1) +
    orthoLineLen(grid, r, c, key, challenge, 0, 1) -
    1;
  const vert =
    orthoLineLen(grid, r, c, key, challenge, -1, 0) +
    orthoLineLen(grid, r, c, key, challenge, 1, 0) -
    1;
  return Math.max(horiz, vert);
}

/** True if a free blastable 3+ already sits on the board (kid must not get free BOOMs). */
function boardHasMatch3(
  grid: (BloomTileKind | null)[][],
  challenge: BloomChallenge = { type: "none" },
): boolean {
  const size = grid.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const t = grid[r]![c];
      if (!t) continue;
      if (!tilePassesChallenge(t, challenge)) continue;
      if (maxOrthoRunAt(grid, r, c, challenge) >= 3) return true;
    }
  }
  return false;
}

/** Used by pickSafeTile / sanitize — blastable run length at a cell. */
function connectedSameCount(
  grid: (BloomTileKind | null)[][],
  r: number,
  c: number,
  challenge: BloomChallenge = { type: "none" },
): number {
  const t = grid[r]![c];
  if (!t) return 0;
  if (!tilePassesChallenge(t, challenge)) return 0;
  return maxOrthoRunAt(grid, r, c, challenge);
}

function cloneKinds(grid: BloomTileKind[][]): BloomTileKind[][] {
  return grid.map((row) => row.slice());
}

function swapKinds(
  grid: BloomTileKind[][],
  a: { r: number; c: number },
  b: { r: number; c: number },
): BloomTileKind[][] {
  const next = cloneKinds(grid);
  const tmp = next[a.r]![a.c]!;
  next[a.r]![a.c] = next[b.r]![b.c]!;
  next[b.r]![b.c] = tmp;
  return next;
}

/** True if swapping a↔b would create a blastable 3+ match touching a or b. */
function swapCreatesMatch(
  grid: BloomTileKind[][],
  a: { r: number; c: number },
  b: { r: number; c: number },
  challenge: BloomChallenge,
): boolean {
  const swapped = swapKinds(grid, a, b);
  for (const cell of [a, b]) {
    if (connectedSameCount(swapped, cell.r, cell.c, challenge) >= 3) return true;
  }
  return false;
}

/**
 * Board must always have at least one neighbor-swap that makes a 3-match.
 * (No free 3-match sitting already — kid must drag to create it.)
 */
export function hasPlayableSwap(
  grid: BloomTileKind[][],
  challenge: BloomChallenge = { type: "none" },
): boolean {
  const size = grid.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      for (const n of [
        { r, c: c + 1 },
        { r: r + 1, c },
      ]) {
        if (n.r >= size || n.c >= size) continue;
        if (swapCreatesMatch(grid, { r, c }, n, challenge)) return true;
      }
    }
  }
  return false;
}

/**
 * Guaranteed one-swap setup (no free match yet):
 *   A A B
 *   X Y A   → swap B↔A (below) makes A A A on the top row.
 * For color/size levels, A tiles share the challenge key; B/X/Y must NOT.
 */
function plantNearMatch(
  grid: BloomTileKind[][],
  r: number,
  c: number,
  a: BloomTileKind,
  a2: BloomTileKind,
  a3: BloomTileKind,
  filler: BloomTileKind,
  other: BloomTileKind,
  challenge: BloomChallenge,
) {
  const size = grid.length;
  if (r + 1 >= size || c + 2 >= size) return false;
  const aKey = matchKey(a, challenge);
  if (matchKey(filler, challenge) === aKey) return false;
  if (matchKey(other, challenge) === aKey) return false;
  if (matchKey(a2, challenge) !== aKey || matchKey(a3, challenge) !== aKey)
    return false;
  grid[r]![c] = a;
  grid[r]![c + 1] = a2;
  grid[r]![c + 2] = filler;
  grid[r + 1]![c] = other;
  grid[r + 1]![c + 1] = other;
  grid[r + 1]![c + 2] = a3;
  return true;
}

/** Same idea, vertical: A/A/B in a column, A beside the B. */
function plantNearMatchVertical(
  grid: BloomTileKind[][],
  r: number,
  c: number,
  a: BloomTileKind,
  a2: BloomTileKind,
  a3: BloomTileKind,
  filler: BloomTileKind,
  other: BloomTileKind,
  challenge: BloomChallenge,
) {
  const size = grid.length;
  if (r + 2 >= size || c + 1 >= size) return false;
  const aKey = matchKey(a, challenge);
  if (matchKey(filler, challenge) === aKey) return false;
  if (matchKey(other, challenge) === aKey) return false;
  if (matchKey(a2, challenge) !== aKey || matchKey(a3, challenge) !== aKey)
    return false;
  grid[r]![c] = a;
  grid[r + 1]![c] = a2;
  grid[r + 2]![c] = filler;
  grid[r]![c + 1] = other;
  grid[r + 1]![c + 1] = other;
  grid[r + 2]![c + 1] = a3;
  return true;
}

/**
 * Pick match tiles (pass challenge) + two blockers (fail challenge / different key).
 * Color level: match = blues (can be different shapes); blockers = non-blue.
 */
function distinctPlantTiles(
  tiles: BloomTileKind[],
  challenge: BloomChallenge,
): {
  a: BloomTileKind;
  a2: BloomTileKind;
  a3: BloomTileKind;
  filler: BloomTileKind;
  other: BloomTileKind;
} {
  const pool = tiles.filter((t) => tilePassesChallenge(t, challenge));
  const blockers = tiles.filter((t) => !tilePassesChallenge(t, challenge));
  const a = pool[0] ?? tiles[0]!;
  // Color/size: different shapes/tiles OK if they share the challenge key.
  // Level 1–2 (none): all three must be the same tile id.
  const a2 =
    challenge.type === "none"
      ? a
      : (pool.find((t) => matchKey(t, challenge) === matchKey(a, challenge) && t.id !== a.id) ??
        a);
  const a3 =
    challenge.type === "none"
      ? a
      : (pool.find(
          (t) =>
            matchKey(t, challenge) === matchKey(a, challenge) &&
            t.id !== a.id &&
            t.id !== a2.id,
        ) ?? a);

  let filler: BloomTileKind;
  let other: BloomTileKind;
  if (blockers.length >= 2) {
    filler = blockers[0]!;
    other = blockers[1]!;
  } else if (blockers.length === 1) {
    filler = blockers[0]!;
    other =
      tiles.find(
        (t) =>
          matchKey(t, challenge) !== matchKey(a, challenge) &&
          t.id !== filler.id,
      ) ?? filler;
  } else {
    // No blockers (challenge none): use different ids from `a`
    const rest = tiles.filter((t) => t.id !== a.id);
    filler = rest[0] ?? a;
    other = rest[1] ?? rest[0] ?? a;
  }

  return { a, a2, a3, filler, other };
}

function shuffleTiles<T>(arr: T[]): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

function countChallengeTiles(
  grid: BloomTileKind[][],
  challenge: BloomChallenge,
): number {
  let n = 0;
  for (const row of grid) {
    for (const t of row) {
      if (tilePassesChallenge(t, challenge)) n++;
    }
  }
  return n;
}

/**
 * Colour (L3) + size (L4) — pack MOSTLY target tiles (~60%+),
 * one clear swap, randomized each build (never sparse target / never identical loop).
 * Do NOT use the old “blocker checker” fill — that made boards unplayable.
 */
function buildGuaranteedChallengeBoard(
  size: number,
  tiles: BloomTileKind[],
  challenge: BloomChallenge,
): BloomTileKind[][] {
  const { a, a2, a3, filler, other } = distinctPlantTiles(
    shuffleTiles(tiles),
    challenge,
  );
  const targets = shuffleTiles(
    tiles.filter((t) => tilePassesChallenge(t, challenge)),
  );
  const blockers = shuffleTiles(
    tiles.filter((t) => !tilePassesChallenge(t, challenge)),
  );
  const targetPool = targets.length ? targets : [a, a2, a3];
  const blockerPool = blockers.length ? blockers : [filler, other];
  const pickTarget = () =>
    targetPool[Math.floor(Math.random() * targetPool.length)]!;
  const pickBlocker = () =>
    blockerPool[Math.floor(Math.random() * blockerPool.length)]!;

  // 1) Start ALL targets (blue / big / …) so kids can see sequences
  const grid: BloomTileKind[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => pickTarget()),
  );

  // 2) Break free 3-target lines with the fewest blockers
  let guard = 0;
  while (boardHasMatch3(grid, challenge) && guard < 60) {
    guard++;
    let fixed = false;
    for (let r = 0; r < size && !fixed; r++) {
      for (let c = 0; c < size && !fixed; c++) {
        if (connectedSameCount(grid, r, c, challenge) < 3) continue;
        grid[r]![c] = pickBlocker();
        fixed = true;
      }
    }
    if (!fixed) break;
  }

  // 3) Plant one obvious one-swap: T T B / b b T
  const spots: { r: number; c: number }[] = [];
  for (let r = 0; r + 1 < size; r++) {
    for (let c = 0; c + 2 < size; c++) spots.push({ r, c });
  }
  let plantAt: { r: number; c: number } | null = null;
  for (const spot of shuffleTiles(spots)) {
    const { a: aa, a2: bb, a3: cc, filler: ff, other: oo } = distinctPlantTiles(
      shuffleTiles(tiles),
      challenge,
    );
    if (plantNearMatch(grid, spot.r, spot.c, aa, bb, cc, ff, oo, challenge)) {
      plantAt = spot;
      break;
    }
  }
  if (!plantAt) {
    plantNearMatch(grid, 0, 0, a, a2, a3, filler, other, challenge);
    plantAt = { r: 0, c: 0 };
  }

  const blockerLock = new Set([
    `${plantAt.r},${plantAt.c + 2}`,
    `${plantAt.r + 1},${plantAt.c}`,
    `${plantAt.r + 1},${plantAt.c + 1}`,
  ]);

  // 4) Densify: upgrade blockers → targets where safe
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (blockerLock.has(`${r},${c}`)) continue;
      if (tilePassesChallenge(grid[r]![c]!, challenge)) continue;
      let placed = false;
      for (const candidate of shuffleTiles(targetPool)) {
        grid[r]![c] = candidate;
        if (maxOrthoRunAt(grid, r, c, challenge) < 3) {
          placed = true;
          break;
        }
      }
      if (!placed) grid[r]![c] = pickBlocker();
    }
  }

  {
    const { a: aa, a2: bb, a3: cc, filler: ff, other: oo } = distinctPlantTiles(
      shuffleTiles(tiles),
      challenge,
    );
    plantNearMatch(grid, plantAt.r, plantAt.c, aa, bb, cc, ff, oo, challenge);
  }

  guard = 0;
  while (boardHasMatch3(grid, challenge) && guard < 30) {
    guard++;
    let fixed = false;
    for (let r = 0; r < size && !fixed; r++) {
      for (let c = 0; c < size && !fixed; c++) {
        if (blockerLock.has(`${r},${c}`)) continue;
        if (r === plantAt.r && c >= plantAt.c && c <= plantAt.c + 1) continue;
        if (r === plantAt.r + 1 && c === plantAt.c + 2) continue;
        if (connectedSameCount(grid, r, c, challenge) < 3) continue;
        grid[r]![c] = pickBlocker();
        fixed = true;
      }
    }
    if (!fixed) break;
  }

  if (!hasPlayableSwap(grid, challenge)) {
    plantNearMatch(grid, 0, 0, a, a2, a3, filler, other, challenge);
  }

  return grid;
}

/** @deprecated name — size boards use buildGuaranteedChallengeBoard */
function buildGuaranteedSizeBoard(
  size: number,
  tiles: BloomTileKind[],
  challenge: BloomChallenge,
): BloomTileKind[][] {
  return buildGuaranteedChallengeBoard(size, tiles, challenge);
}

/**
 * Always returns a board with:
 * - ZERO ready blastable ortho 3-matches
 * - ≥1 neighbor swap that creates a challenge-valid 3-match
 */
function isDensifiedChallenge(challenge: BloomChallenge): boolean {
  return (
    challenge.type === "size" ||
    challenge.type === "color" ||
    challenge.type === "category" ||
    challenge.type === "colorCategory" ||
    challenge.type === "plantPart" ||
    challenge.type === "living" ||
    challenge.type === "matter" ||
    challenge.type === "speechPart" ||
    challenge.type === "mathTarget"
  );
}

function buildGuaranteedPlayable(
  size: number,
  tiles: BloomTileKind[],
  challenge: BloomChallenge,
): BloomTileKind[][] {
  // Colour / size / category / colorCategory: mostly-target densify
  if (isDensifiedChallenge(challenge)) {
    return buildGuaranteedChallengeBoard(size, tiles, challenge);
  }

  const { a, a2, a3, filler, other } = distinctPlantTiles(tiles, challenge);

  // none: checker fill + planted one-swap
  const grid: BloomTileKind[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, col) =>
      (r + col) % 2 === 0 ? filler : other,
    ),
  );

  const planted: boolean[] = [];
  planted.push(
    plantNearMatch(grid, 0, 0, a, a2, a3, filler, other, challenge),
  );
  if (size >= 5) {
    planted.push(
      plantNearMatch(grid, 2, 2, a2, a3, a, other, filler, challenge),
    );
    planted.push(
      plantNearMatchVertical(grid, 2, 0, a3, a, a2, filler, other, challenge),
    );
  }

  const forceCorner = () => {
    grid[0]![0] = a;
    grid[0]![1] = a2;
    grid[0]![2] = filler;
    grid[1]![0] = other;
    grid[1]![1] = other;
    grid[1]![2] = a3;
    if (size > 3) {
      grid[0]![3] = other;
      grid[1]![3] = filler;
      grid[2]![0] = filler;
      grid[2]![1] = other;
      grid[2]![2] = filler;
    }
  };

  if (!planted.some(Boolean) || !hasPlayableSwap(grid, challenge)) {
    forceCorner();
  }

  if (boardHasMatch3(grid, challenge)) {
    const protect = new Set(["0,0", "0,1", "0,2", "1,2"]);
    for (let r = 0; r < size; r++) {
      for (let col = 0; col < size; col++) {
        if (protect.has(`${r},${col}`)) continue;
        const t = grid[r]![col]!;
        if (!tilePassesChallenge(t, challenge)) continue;
        if (maxOrthoRunAt(grid, r, col, challenge) < 3) continue;
        grid[r]![col] = filler;
      }
    }
  }

  if (boardHasMatch3(grid, challenge) || !hasPlayableSwap(grid, challenge)) {
    for (let r = 0; r < size; r++) {
      for (let col = 0; col < size; col++) {
        grid[r]![col] = (r + col) % 2 === 0 ? filler : other;
      }
    }
    forceCorner();
  }

  return grid;
}

/**
 * No free blastable 3-matches, but always ≥1 swap that can make a blast.
 */
export function ensurePlayableBoard(
  grid: BloomTileKind[][],
  tiles: BloomTileKind[],
  challenge: BloomChallenge = { type: "none" },
): BloomTileKind[][] {
  const ok = (g: BloomTileKind[][]) =>
    !boardHasMatch3(g, challenge) && hasPlayableSwap(g, challenge);

  // L3 colour + L4 size + L9/L10 category — mostly TARGET tiles + a playable swap.
  // Never refill with mostly blockers (that was the dead-board loop).
  if (isDensifiedChallenge(challenge)) {
    let best: BloomTileKind[][] | null = null;
    let bestTargets = -1;
    for (let i = 0; i < 16; i++) {
      const nextBoard = buildGuaranteedChallengeBoard(
        grid.length,
        tiles,
        challenge,
      );
      if (!ok(nextBoard)) continue;
      const targets = countChallengeTiles(nextBoard, challenge);
      if (targets > bestTargets) {
        best = nextBoard;
        bestTargets = targets;
      }
      // Size levels need even more target tiles so SHORT/TINY/BIG always feel playable
      const need = challenge.type === "size" ? 17 : 16;
      if (targets >= need) return nextBoard;
    }
    return (
      best ?? buildGuaranteedChallengeBoard(grid.length, tiles, challenge)
    );
  }

  let next = sanitizeBoardNoMatches(grid, tiles, challenge);
  if (ok(next)) return next;

  // Level 1–3: random tries, then planted fallback
  const attempts = challenge.type === "none" ? 80 : 24;
  for (let i = 0; i < attempts; i++) {
    next = sanitizeBoardNoMatches(
      createBoardRaw(grid.length, tiles, challenge),
      tiles,
      challenge,
    );
    if (ok(next)) return next;
  }

  next = buildGuaranteedPlayable(grid.length, tiles, challenge);
  if (!ok(next)) {
    const { a, a2, a3, filler, other } = distinctPlantTiles(tiles, challenge);
    next = Array.from({ length: grid.length }, (_, r) =>
      Array.from({ length: grid.length }, (_, col) =>
        (r + col) % 2 === 0 ? filler : other,
      ),
    );
    next[0]![0] = a;
    next[0]![1] = a2;
    next[0]![2] = filler;
    next[1]![0] = other;
    next[1]![1] = other;
    next[1]![2] = a3;
  }
  return next;
}

/** Raw fill without playable guarantee (used by ensurePlayableBoard). */
function createBoardRaw(
  size: number,
  tiles: BloomTileKind[],
  challenge: BloomChallenge = { type: "none" },
): BloomTileKind[][] {
  const grid: (BloomTileKind | null)[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => null),
  );
  const pool = tiles.filter((t) => tilePassesChallenge(t, challenge));
  const blockers = tiles.filter((t) => !tilePassesChallenge(t, challenge));
  // Bias challenge tiles onto the board so colour/size levels stay playable
  // Size (L4): heavier BIG bias. Color (L3): mild bias. L1–2: even mix.
  const bag =
    challenge.type === "none" || pool.length === 0 || blockers.length === 0
      ? tiles
      : challenge.type === "size" ||
          challenge.type === "category" ||
          challenge.type === "colorCategory" ||
          challenge.type === "plantPart" ||
          challenge.type === "living" ||
          challenge.type === "matter" ||
          challenge.type === "speechPart" ||
          challenge.type === "mathTarget"
        ? [...pool, ...pool, ...pool, ...pool, ...blockers]
        : [...pool, ...pool, ...blockers];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const shuffled = [...bag].sort(() => Math.random() - 0.5);
      let placed: BloomTileKind | null = null;
      let best: BloomTileKind | null = null;
      let bestCount = Infinity;
      for (const candidate of shuffled) {
        grid[r]![c] = candidate;
        const count = connectedSameCount(grid, r, c, challenge);
        if (count < 3) {
          placed = candidate;
          break;
        }
        if (count < bestCount) {
          bestCount = count;
          best = candidate;
        }
        grid[r]![c] = null;
      }
      grid[r]![c] = placed ?? best ?? shuffled[0] ?? tiles[0]!;
    }
  }

  return grid as BloomTileKind[][];
}

/**
 * Build a board with NO ready-made 3+ matches, but WITH possible swap moves.
 */
export function createBoard(
  size: number,
  tiles: BloomTileKind[],
  challenge: BloomChallenge = { type: "none" },
): BloomTileKind[][] {
  return ensurePlayableBoard(
    createBoardRaw(size, tiles, challenge),
    tiles,
    challenge,
  );
}

/** Pick a refill tile that won't create a blastable 3+ group at (r,c). */
export function pickSafeTile(
  grid: (BloomTileKind | null)[][],
  r: number,
  c: number,
  tiles: BloomTileKind[],
  challenge: BloomChallenge = { type: "none" },
): BloomTileKind {
  const pool = tiles.filter((t) => tilePassesChallenge(t, challenge));
  const blockers = tiles.filter((t) => !tilePassesChallenge(t, challenge));
  const bag =
    challenge.type === "none" || pool.length === 0 || blockers.length === 0
      ? tiles
      : challenge.type === "size" ||
          challenge.type === "category" ||
          challenge.type === "colorCategory" ||
          challenge.type === "plantPart" ||
          challenge.type === "living" ||
          challenge.type === "matter" ||
          challenge.type === "speechPart" ||
          challenge.type === "mathTarget"
        ? [...pool, ...pool, ...pool, ...pool, ...blockers]
        : [...pool, ...pool, ...blockers];
  const shuffled = [...bag].sort(() => Math.random() - 0.5);

  for (const candidate of shuffled) {
    grid[r]![c] = candidate;
    if (connectedSameCount(grid, r, c, challenge) < 3) {
      return candidate;
    }
    grid[r]![c] = null;
  }

  // Prefer a blocker so we don't force a free blast
  if (blockers.length) {
    const b = blockers[Math.floor(Math.random() * blockers.length)]!;
    grid[r]![c] = b;
    return b;
  }

  const neighborKeys = new Set<string>();
  const size = grid.length;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
      const t = grid[nr]![nc];
      if (t) neighborKeys.add(matchKey(t, challenge));
    }
  }
  const different = shuffled.find(
    (t) => !neighborKeys.has(matchKey(t, challenge)),
  );
  return different ?? shuffled[0] ?? tiles[0]!;
}

/**
 * Break any accidental blastable 3+ groups WITHOUT scoring.
 */
export function sanitizeBoardNoMatches(
  grid: BloomTileKind[][],
  tiles: BloomTileKind[],
  challenge: BloomChallenge = { type: "none" },
): BloomTileKind[][] {
  const size = grid.length;
  const next = grid.map((row) => row.slice());
  let guard = 0;

  while (boardHasMatch3(next, challenge) && guard < 80) {
    guard++;
    let fixed = false;
    for (let r = 0; r < size && !fixed; r++) {
      for (let c = 0; c < size && !fixed; c++) {
        if (connectedSameCount(next, r, c, challenge) < 3) continue;
        const scratch: (BloomTileKind | null)[][] = next.map((row) =>
          row.map((t) => t),
        );
        scratch[r]![c] = null;
        next[r]![c] = pickSafeTile(scratch, r, c, tiles, challenge);
        fixed = true;
      }
    }
    if (!fixed) break;
  }

  return next;
}

