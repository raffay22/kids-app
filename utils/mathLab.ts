/** Early 3D Math Lab — Toddler, Explorer, expanded Pro (7–8), and Master (Grades 5–6). */

import { phonicsPublicUrl } from "@/utils/supabaseMedia";

export const FREE_MATH_ROUNDS_PER_SESSION = 3;
export const STARS_PER_MATH_SOLVE = 5;

export type MathAgeMode = "toddler" | "explorer" | "pro" | "master";
export type ExplorerKind = "addition" | "subtraction" | "groups";

export type ProKind =
  | "multiply"
  | "divide"
  | "hardAdd"
  | "hardSub"
  | "missingFactor"
  | "missingEquation"
  | "wordProblem"
  | "factFamily"
  | "fraction"
  | "placeValue"
  | "rounding"
  | "timeMoney";

export type MasterKind =
  | "longDivMul"
  | "fractionsPercent"
  | "orderOfOps"
  | "preAlgebra"
  | "ratioWord";

/** Countable phonics friends reused from alphabet_phonics_3d_schema / public/phonics. */
export type MathFruitId =
  | "strawberry"
  | "apple"
  | "banana"
  | "grapes"
  | "orange"
  | "lemon"
  | "mango"
  | "ball"
  | "fish"
  | "flower"
  | "duck"
  | "cat"
  | "dog"
  | "bear"
  | "butterfly"
  | "car"
  | "bus"
  | "kite"
  | "lion"
  | "monkey"
  | "mouse"
  | "owl"
  | "panda"
  | "penguin"
  | "frog"
  | "gift"
  | "hat"
  | "icecream"
  | "cupcake"
  | "lollipop"
  | "egg"
  | "leaf";

export type MathFruitVisual = {
  id: MathFruitId;
  label: string;
  singular: string;
  emoji: string;
  /** Re-used phonics 3D loop from alphabet_phonics_3d_schema. */
  videoSrc: string;
  face: string;
  rim: string;
};

export const MATH_FRUITS: Record<MathFruitId, MathFruitVisual> = {
  strawberry: {
    id: "strawberry",
    label: "Strawberries",
    singular: "Strawberry",
    emoji: "🍓",
    videoSrc: "/phonics/S/s5_strawberry.mp4",
    face: "from-rose-300 via-red-300 to-pink-400",
    rim: "border-rose-200",
  },
  apple: {
    id: "apple",
    label: "Apples",
    singular: "Apple",
    emoji: "🍎",
    videoSrc: "/phonics/A/a1_apple.mp4",
    face: "from-rose-300 via-red-300 to-orange-300",
    rim: "border-rose-200",
  },
  banana: {
    id: "banana",
    label: "Bananas",
    singular: "Banana",
    emoji: "🍌",
    videoSrc: "/phonics/B/b5_banana.mp4",
    face: "from-yellow-200 via-amber-300 to-lime-300",
    rim: "border-amber-200",
  },
  grapes: {
    id: "grapes",
    label: "Grapes",
    singular: "Grape bunch",
    emoji: "🍇",
    videoSrc: "/phonics/G/g3_grapes.mp4",
    face: "from-violet-300 via-purple-300 to-fuchsia-400",
    rim: "border-violet-200",
  },
  orange: {
    id: "orange",
    label: "Oranges",
    singular: "Orange",
    emoji: "🍊",
    videoSrc: "/phonics/O/o2_orange.mp4",
    face: "from-orange-300 via-amber-300 to-yellow-400",
    rim: "border-orange-200",
  },
  lemon: {
    id: "lemon",
    label: "Lemons",
    singular: "Lemon",
    emoji: "🍋",
    videoSrc: "/phonics/L/l3_lemon.mp4",
    face: "from-yellow-200 via-amber-200 to-lime-300",
    rim: "border-yellow-200",
  },
  mango: {
    id: "mango",
    label: "Mangos",
    singular: "Mango",
    emoji: "🥭",
    videoSrc: "/phonics/M/m3_mango.mp4",
    face: "from-orange-300 via-amber-300 to-yellow-400",
    rim: "border-orange-200",
  },
  ball: {
    id: "ball",
    label: "Balls",
    singular: "Ball",
    emoji: "⚽",
    videoSrc: "/phonics/B/b1_ball.mp4",
    face: "from-slate-200 via-white to-emerald-300",
    rim: "border-slate-200",
  },
  fish: {
    id: "fish",
    label: "Fish",
    singular: "Fish",
    emoji: "🐟",
    videoSrc: "/phonics/F/f1_fish.mp4",
    face: "from-cyan-300 via-sky-300 to-teal-400",
    rim: "border-cyan-200",
  },
  flower: {
    id: "flower",
    label: "Flowers",
    singular: "Flower",
    emoji: "🌸",
    videoSrc: "/phonics/F/f3_flower.mp4",
    face: "from-pink-200 via-rose-300 to-fuchsia-300",
    rim: "border-pink-200",
  },
  duck: {
    id: "duck",
    label: "Ducks",
    singular: "Duck",
    emoji: "🦆",
    videoSrc: "/phonics/D/d2_duck.mp4",
    face: "from-yellow-200 via-amber-300 to-lime-300",
    rim: "border-amber-200",
  },
  cat: {
    id: "cat",
    label: "Cats",
    singular: "Cat",
    emoji: "🐱",
    videoSrc: "/phonics/C/c1_cat.mp4",
    face: "from-orange-200 via-amber-100 to-rose-200",
    rim: "border-orange-200",
  },
  dog: {
    id: "dog",
    label: "Dogs",
    singular: "Dog",
    emoji: "🐶",
    videoSrc: "/phonics/D/d1_dog.mp4",
    face: "from-amber-200 via-orange-200 to-rose-200",
    rim: "border-amber-200",
  },
  bear: {
    id: "bear",
    label: "Bears",
    singular: "Bear",
    emoji: "🐻",
    videoSrc: "/phonics/B/b3_bear.mp4",
    face: "from-amber-200 via-orange-200 to-rose-300",
    rim: "border-amber-200",
  },
  butterfly: {
    id: "butterfly",
    label: "Butterflies",
    singular: "Butterfly",
    emoji: "🦋",
    videoSrc: "/phonics/B/b4_butterfly.mp4",
    face: "from-sky-200 via-violet-300 to-fuchsia-300",
    rim: "border-violet-200",
  },
  car: {
    id: "car",
    label: "Cars",
    singular: "Car",
    emoji: "🚗",
    videoSrc: "/phonics/C/c2_car.mp4",
    face: "from-sky-300 via-blue-300 to-indigo-400",
    rim: "border-sky-200",
  },
  bus: {
    id: "bus",
    label: "Buses",
    singular: "Bus",
    emoji: "🚌",
    videoSrc: "/phonics/B/b2_bus.mp4",
    face: "from-amber-300 via-yellow-300 to-orange-400",
    rim: "border-amber-200",
  },
  kite: {
    id: "kite",
    label: "Kites",
    singular: "Kite",
    emoji: "🪁",
    videoSrc: "/phonics/K/k1_kite.mp4",
    face: "from-sky-200 via-violet-300 to-rose-300",
    rim: "border-sky-200",
  },
  lion: {
    id: "lion",
    label: "Lions",
    singular: "Lion",
    emoji: "🦁",
    videoSrc: "/phonics/L/l1_lion.mp4",
    face: "from-amber-300 via-orange-300 to-yellow-400",
    rim: "border-amber-200",
  },
  monkey: {
    id: "monkey",
    label: "Monkeys",
    singular: "Monkey",
    emoji: "🐵",
    videoSrc: "/phonics/M/m1_monkey.mp4",
    face: "from-amber-200 via-orange-200 to-rose-200",
    rim: "border-amber-200",
  },
  mouse: {
    id: "mouse",
    label: "Mice",
    singular: "Mouse",
    emoji: "🐭",
    videoSrc: "/phonics/M/m5_mouse.mp4",
    face: "from-slate-100 via-rose-100 to-amber-100",
    rim: "border-slate-200",
  },
  owl: {
    id: "owl",
    label: "Owls",
    singular: "Owl",
    emoji: "🦉",
    videoSrc: "/phonics/O/o1_owl.mp4",
    face: "from-amber-200 via-stone-200 to-indigo-200",
    rim: "border-amber-200",
  },
  panda: {
    id: "panda",
    label: "Pandas",
    singular: "Panda",
    emoji: "🐼",
    videoSrc: "/phonics/P/p1_panda.mp4",
    face: "from-white via-slate-100 to-slate-300",
    rim: "border-slate-300",
  },
  penguin: {
    id: "penguin",
    label: "Penguins",
    singular: "Penguin",
    emoji: "🐧",
    videoSrc: "/phonics/P/p2_penguin.mp4",
    face: "from-slate-200 via-white to-sky-200",
    rim: "border-slate-300",
  },
  frog: {
    id: "frog",
    label: "Frogs",
    singular: "Frog",
    emoji: "🐸",
    videoSrc: "/phonics/F/f2_frog.mp4",
    face: "from-lime-300 via-emerald-300 to-teal-400",
    rim: "border-lime-200",
  },
  gift: {
    id: "gift",
    label: "Gifts",
    singular: "Gift",
    emoji: "🎁",
    videoSrc: "/phonics/G/g4_gift.mp4",
    face: "from-rose-300 via-pink-300 to-amber-300",
    rim: "border-rose-200",
  },
  hat: {
    id: "hat",
    label: "Hats",
    singular: "Hat",
    emoji: "🎩",
    videoSrc: "/phonics/H/h2_hat.mp4",
    face: "from-slate-300 via-indigo-200 to-violet-300",
    rim: "border-slate-300",
  },
  icecream: {
    id: "icecream",
    label: "Ice Creams",
    singular: "Ice Cream",
    emoji: "🍦",
    videoSrc: "/phonics/I/i1_icecream.mp4",
    face: "from-pink-100 via-rose-200 to-amber-100",
    rim: "border-pink-200",
  },
  cupcake: {
    id: "cupcake",
    label: "Cupcakes",
    singular: "Cupcake",
    emoji: "🧁",
    videoSrc: "/phonics/C/c3_cupcake.mp4",
    face: "from-pink-200 via-rose-300 to-amber-200",
    rim: "border-pink-200",
  },
  lollipop: {
    id: "lollipop",
    label: "Lollipops",
    singular: "Lollipop",
    emoji: "🍭",
    videoSrc: "/phonics/L/l5_lollipop.mp4",
    face: "from-pink-200 via-violet-200 to-sky-200",
    rim: "border-pink-200",
  },
  egg: {
    id: "egg",
    label: "Eggs",
    singular: "Egg",
    emoji: "🥚",
    videoSrc: "/phonics/E/e2_egg.mp4",
    face: "from-amber-50 via-white to-yellow-100",
    rim: "border-amber-100",
  },
  leaf: {
    id: "leaf",
    label: "Leaves",
    singular: "Leaf",
    emoji: "🍃",
    videoSrc: "/phonics/L/l4_leaf.mp4",
    face: "from-lime-200 via-green-300 to-emerald-400",
    rim: "border-lime-200",
  },
};

for (const fruit of Object.values(MATH_FRUITS)) {
  fruit.videoSrc = phonicsPublicUrl(fruit.videoSrc);
}

const MATH_ITEM_IDS = Object.keys(MATH_FRUITS) as MathFruitId[];

export type ToddlerPuzzle = {
  id: string;
  fruit: MathFruitId;
  left: number;
  right: number;
  answer: number;
  choices: number[];
  prompt: string;
};

export type ExplorerAdditionPuzzle = {
  id: string;
  kind: "addition";
  left: number;
  right: number;
  answer: number;
  choices: number[];
  prompt: string;
};

export type ExplorerSubtractionPuzzle = {
  id: string;
  kind: "subtraction";
  start: number;
  takeAway: number;
  answer: number;
  choices: number[];
  prompt: string;
};

export type ExplorerGroupsPuzzle = {
  id: string;
  kind: "groups";
  fruit: MathFruitId;
  groups: number;
  perGroup: number;
  answer: number;
  choices: number[];
  prompt: string;
};

export type ExplorerPuzzle =
  | ExplorerAdditionPuzzle
  | ExplorerSubtractionPuzzle
  | ExplorerGroupsPuzzle;

export type ProPuzzle = {
  id: string;
  kind: ProKind;
  categoryLabel: string;
  /** First operand (or known factor / dividend / number). */
  left: number;
  /** Second operand (or product for missingFactor / divisor). */
  right: number;
  answer: number | string;
  choices: Array<number | string>;
  prompt: string;
  fruit: MathFruitId;
  displayEquation?: string;
  hintText?: string;
  solveSpeech: string;
  triangle?: {
    top: number;
    left: number;
    right: number;
    missing: "left" | "right" | "top";
  };
  placeHighlight?: {
    numberStr: string;
    digitIndex: number;
    placeName: string;
  };
  fractionVisual?: {
    numerator: number;
    denominator: number;
  };
};

export type MasterPuzzle = {
  id: string;
  kind: MasterKind;
  categoryLabel: string;
  prompt: string;
  expression?: string;
  answer: string;
  choices: string[];
  hint: string;
  solveSpeech: string;
};

function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickOne<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

/** Build number options around the correct answer (allows 0 for leftovers). */
function choiceSet(answer: number, max = 10, count = 5, min = 0): number[] {
  const pool = new Set<number>([answer]);
  let guard = 0;
  while (pool.size < count && guard < 60) {
    guard += 1;
    const delta = Math.floor(Math.random() * 5) + 1;
    const candidate =
      Math.random() > 0.5
        ? Math.min(max, answer + delta)
        : Math.max(min, answer - delta);
    if (candidate !== answer) pool.add(candidate);
  }
  let n = min;
  while (pool.size < count && n <= max) {
    if (n !== answer) pool.add(n);
    n += 1;
  }
  return shuffle([...pool]).slice(0, count);
}

/** Build 4 plausible integer distractors prioritizing common mental-math slips. */
function buildSmartNumericChoices(
  answer: number,
  candidates: number[],
  min = 0,
  max = 99999,
  count = 4,
): number[] {
  const pool = new Set<number>([answer]);
  for (const c of candidates) {
    if (pool.size >= count) break;
    if (Number.isInteger(c) && c >= min && c <= max && c !== answer) {
      pool.add(c);
    }
  }
  const offsets = shuffle([1, -1, 2, -2, 10, -10, 3, -3, 4, -4, 5, -5]);
  for (const off of offsets) {
    if (pool.size >= count) break;
    const c = answer + off;
    if (c >= min && c <= max && c !== answer) pool.add(c);
  }
  let step = 1;
  while (pool.size < count) {
    const c = answer + step;
    if (c >= min && c <= max) pool.add(c);
    step += 1;
  }
  return shuffle([...pool]).slice(0, count);
}

/** Build 4 unique string choices with close, believable distractors first. */
function buildSmartStringChoices(
  answer: string,
  candidates: string[],
  fallbacks: string[] = [],
  count = 4,
): string[] {
  const pool = new Set<string>([answer]);
  for (const c of candidates) {
    if (pool.size >= count) break;
    const clean = c.trim();
    if (clean && clean !== answer) pool.add(clean);
  }
  for (const f of shuffle(fallbacks)) {
    if (pool.size >= count) break;
    const clean = f.trim();
    if (clean && clean !== answer) pool.add(clean);
  }
  let suffix = 1;
  while (pool.size < count) {
    const numeric = Number(answer.replace(/[^0-9.-]/g, ""));
    if (Number.isFinite(numeric) && /^[$\d.-]+$/.test(answer)) {
      const prefix = answer.startsWith("$") ? "$" : "";
      const next = `${prefix}${Math.max(0, numeric + suffix)}`;
      if (next !== answer) pool.add(next);
    } else {
      pool.add(`${answer} (${suffix})`);
    }
    suffix += 1;
  }
  return shuffle([...pool]).slice(0, count);
}

const recentMathItems: MathFruitId[] = [];
const RECENT_MATH_ITEM_LIMIT = 10;

function pickFreshItem(): MathFruitId {
  const fresh = MATH_ITEM_IDS.filter((id) => !recentMathItems.includes(id));
  const source = fresh.length > 0 ? fresh : MATH_ITEM_IDS;
  const id = source[Math.floor(Math.random() * source.length)];
  recentMathItems.push(id);
  if (recentMathItems.length > RECENT_MATH_ITEM_LIMIT) recentMathItems.shift();
  return id;
}

const recentProSignatures: string[] = [];
const recentMasterSignatures: string[] = [];
const RECENT_SIGNATURE_LIMIT = 24;

function rememberSignature(history: string[], signature: string): boolean {
  if (history.includes(signature)) return false;
  history.push(signature);
  if (history.length > RECENT_SIGNATURE_LIMIT) history.shift();
  return true;
}

const TODDLER_PAIRINGS: Array<{ left: number; right: number }> = [
  { left: 1, right: 1 },
  { left: 1, right: 2 },
  { left: 2, right: 1 },
  { left: 2, right: 2 },
  { left: 1, right: 3 },
  { left: 3, right: 1 },
  { left: 2, right: 3 },
  { left: 3, right: 2 },
  { left: 1, right: 4 },
  { left: 4, right: 1 },
  { left: 3, right: 3 },
  { left: 2, right: 4 },
];

const ADDITION_POOL: Array<Omit<ExplorerAdditionPuzzle, "kind" | "choices" | "prompt">> = [
  { id: "e-add-2-4", left: 2, right: 4, answer: 6 },
  { id: "e-add-1-3", left: 1, right: 3, answer: 4 },
  { id: "e-add-3-3", left: 3, right: 3, answer: 6 },
  { id: "e-add-2-3", left: 2, right: 3, answer: 5 },
  { id: "e-add-1-4", left: 1, right: 4, answer: 5 },
  { id: "e-add-4-2", left: 4, right: 2, answer: 6 },
  { id: "e-add-3-4", left: 3, right: 4, answer: 7 },
  { id: "e-add-5-2", left: 5, right: 2, answer: 7 },
  { id: "e-add-4-4", left: 4, right: 4, answer: 8 },
  { id: "e-add-1-5", left: 1, right: 5, answer: 6 },
];

const SUBTRACTION_POOL: Array<
  Omit<ExplorerSubtractionPuzzle, "kind" | "choices" | "prompt">
> = [
  { id: "e-sub-2-1", start: 2, takeAway: 1, answer: 1 },
  { id: "e-sub-3-1", start: 3, takeAway: 1, answer: 2 },
  { id: "e-sub-4-2", start: 4, takeAway: 2, answer: 2 },
  { id: "e-sub-5-2", start: 5, takeAway: 2, answer: 3 },
  { id: "e-sub-3-2", start: 3, takeAway: 2, answer: 1 },
  { id: "e-sub-6-2", start: 6, takeAway: 2, answer: 4 },
  { id: "e-sub-5-3", start: 5, takeAway: 3, answer: 2 },
  { id: "e-sub-6-3", start: 6, takeAway: 3, answer: 3 },
  { id: "e-sub-4-1", start: 4, takeAway: 1, answer: 3 },
  { id: "e-sub-7-3", start: 7, takeAway: 3, answer: 4 },
];

const GROUP_PAIRINGS: Array<{ groups: number; perGroup: number }> = [
  { groups: 2, perGroup: 2 },
  { groups: 2, perGroup: 3 },
  { groups: 3, perGroup: 2 },
  { groups: 3, perGroup: 1 },
  { groups: 2, perGroup: 4 },
  { groups: 4, perGroup: 2 },
  { groups: 3, perGroup: 3 },
];

export function pickToddlerPuzzle(): ToddlerPuzzle {
  const classic: MathFruitId[] = ["strawberry", "apple", "banana"];
  const preferClassic = Math.random() < 0.45;
  const fruitId = preferClassic
    ? classic[Math.floor(Math.random() * classic.length)]
    : pickFreshItem();
  if (preferClassic) {
    recentMathItems.push(fruitId);
    if (recentMathItems.length > RECENT_MATH_ITEM_LIMIT) recentMathItems.shift();
  }
  const fruit = MATH_FRUITS[fruitId];
  const pairing =
    Math.random() < 0.35
      ? { left: 2, right: 2 }
      : TODDLER_PAIRINGS[Math.floor(Math.random() * TODDLER_PAIRINGS.length)];
  const answer = pairing.left + pairing.right;
  return {
    id: `t-${fruitId}-${pairing.left}-${pairing.right}-${Date.now().toString(36)}`,
    fruit: fruitId,
    left: pairing.left,
    right: pairing.right,
    answer,
    choices: choiceSet(answer, 6, 3),
    prompt: `Count the ${fruit.label.toLowerCase()}. How many altogether?`,
  };
}

export function speakToddlerSolve(puzzle: ToddlerPuzzle): string {
  const fruit = MATH_FRUITS[puzzle.fruit];
  const leftWord = puzzle.left === 1 ? fruit.singular : fruit.label;
  const rightWord = puzzle.right === 1 ? fruit.singular : fruit.label;
  const totalWord = puzzle.answer === 1 ? fruit.singular : fruit.label;
  return `${puzzle.left} ${leftWord} plus ${puzzle.right} ${rightWord} equals ${puzzle.answer} ${totalWord}!`;
}

let explorerKindCursor = 0;
const EXPLORER_KIND_ORDER: ExplorerKind[] = ["addition", "subtraction", "groups"];

export function pickExplorerPuzzle(): ExplorerPuzzle {
  const kind = EXPLORER_KIND_ORDER[explorerKindCursor % EXPLORER_KIND_ORDER.length];
  explorerKindCursor += 1;

  if (kind === "addition") {
    const base =
      Math.random() < 0.35
        ? ADDITION_POOL.find((p) => p.left === 2 && p.right === 4) ??
          ADDITION_POOL[0]
        : ADDITION_POOL[Math.floor(Math.random() * ADDITION_POOL.length)];
    return {
      ...base,
      kind: "addition",
      choices: choiceSet(base.answer, 9, 3),
      prompt: `How many gold coins altogether? ${base.left} plus ${base.right}.`,
    };
  }

  if (kind === "subtraction") {
    const base =
      SUBTRACTION_POOL[Math.floor(Math.random() * SUBTRACTION_POOL.length)];
    return {
      ...base,
      kind: "subtraction",
      choices: choiceSet(base.answer, 7, 3),
      prompt: `You have ${base.start} coins! Drag ${base.takeAway} ${
        base.takeAway === 1 ? "coin" : "coins"
      } into the Saving Box. How many are left?`,
    };
  }

  const useAppleClassic = Math.random() < 0.4;
  const fruitId = useAppleClassic ? "apple" : pickFreshItem();
  if (useAppleClassic) {
    recentMathItems.push(fruitId);
    if (recentMathItems.length > RECENT_MATH_ITEM_LIMIT) recentMathItems.shift();
  }
  const fruit = MATH_FRUITS[fruitId];
  const pairing = useAppleClassic
    ? { groups: 2, perGroup: 2 }
    : GROUP_PAIRINGS[Math.floor(Math.random() * GROUP_PAIRINGS.length)];
  const answer = pairing.groups * pairing.perGroup;
  return {
    id: `e-grp-${fruitId}-${pairing.groups}x${pairing.perGroup}-${Date.now().toString(36)}`,
    kind: "groups",
    fruit: fruitId,
    groups: pairing.groups,
    perGroup: pairing.perGroup,
    answer,
    choices: choiceSet(answer, 10, 3),
    prompt: `${pairing.groups} groups of ${pairing.perGroup} ${fruit.label.toLowerCase()}. How many altogether?`,
  };
}

export function speakExplorerSolve(puzzle: ExplorerPuzzle): string {
  if (puzzle.kind === "addition") {
    return `${puzzle.left} gold coins plus ${puzzle.right} gold coins equals ${puzzle.answer} gold coins!`;
  }
  if (puzzle.kind === "subtraction") {
    return `${puzzle.start} coins take away ${puzzle.takeAway} leaves ${puzzle.answer}!`;
  }
  const fruit = MATH_FRUITS[puzzle.fruit];
  return `${puzzle.groups} groups of ${puzzle.perGroup} ${fruit.label.toLowerCase()} make ${puzzle.answer} ${fruit.label.toLowerCase()}!`;
}

// ————— Ages 7–8 (Pro Challenge Math) Programmatic Generators —————

let proKindCursor = 0;
const PRO_KIND_BAG: ProKind[] = [
  "divide",
  "multiply",
  "hardAdd",
  "hardSub",
  "missingEquation",
  "factFamily",
  "missingFactor",
  "wordProblem",
  "fraction",
  "placeValue",
  "rounding",
  "timeMoney",
];
let shuffledProBag: ProKind[] = shuffle(PRO_KIND_BAG);

function nextProKind(): ProKind {
  if (proKindCursor >= shuffledProBag.length) {
    shuffledProBag = shuffle(PRO_KIND_BAG);
    proKindCursor = 0;
  }
  const kind = shuffledProBag[proKindCursor]!;
  proKindCursor += 1;
  return kind;
}

const PRO_FRACTION_CASES: Array<{
  num: number;
  den: number;
  label: string;
  spoken: string;
}> = [
  { num: 1, den: 2, label: "½", spoken: "one half" },
  { num: 1, den: 4, label: "¼", spoken: "one quarter" },
  { num: 3, den: 4, label: "¾", spoken: "three quarters" },
  { num: 1, den: 3, label: "⅓", spoken: "one third" },
  { num: 2, den: 3, label: "⅔", spoken: "two thirds" },
];

function generateProPuzzleOnce(kind: ProKind, fruitId: MathFruitId): {
  sig: string;
  puzzle: ProPuzzle;
} {
  const fruit = MATH_FRUITS[fruitId];
  const uid = `${Date.now().toString(36)}-${randInt(100, 999)}`;

  if (kind === "divide") {
    const divisor = randInt(2, 12);
    const quotient = randInt(2, 12);
    const dividend = divisor * quotient;
    return {
      sig: `div:${dividend}:${divisor}`,
      puzzle: {
        id: `p-div-${dividend}-${divisor}-${uid}`,
        kind: "divide",
        categoryLabel: "Division",
        left: dividend,
        right: divisor,
        answer: quotient,
        choices: buildSmartNumericChoices(
          quotient,
          [quotient + 1, quotient - 1, quotient + 2, divisor],
          1,
          12,
        ),
        prompt: `What is ${dividend} ÷ ${divisor}? Share equally!`,
        hintText: `Think: ${divisor} × ? = ${dividend}.`,
        solveSpeech: `${dividend} divided by ${divisor} equals ${quotient}!`,
        fruit: fruitId,
      },
    };
  }

  if (kind === "multiply") {
    const a = randInt(2, 12);
    const b = randInt(2, 12);
    const answer = a * b;
    return {
      sig: `mul:${a}:${b}`,
      puzzle: {
        id: `p-mul-${a}x${b}-${uid}`,
        kind: "multiply",
        categoryLabel: "Times Tables",
        left: a,
        right: b,
        answer,
        choices: buildSmartNumericChoices(
          answer,
          [(a - 1) * b, (a + 1) * b, a * (b + 1), answer + 2],
          2,
          144,
        ),
        prompt: `What is ${a} × ${b}?`,
        hintText:
          a * b <= 36
            ? "Count each row in the array!"
            : `Add ${b} together ${a} times!`,
        solveSpeech: `${a} times ${b} equals ${answer}! That is ${answer} ${fruit.label.toLowerCase()}!`,
        fruit: fruitId,
      },
    };
  }

  if (kind === "hardAdd") {
    const useThreeDigit = Math.random() < 0.4;
    let left: number;
    let right: number;
    if (useThreeDigit) {
      left = randInt(125, 485);
      right = randInt(115, 345);
    } else {
      const onesA = randInt(5, 9);
      const onesB = randInt(11 - onesA, 9);
      left = randInt(2, 7) * 10 + onesA;
      right = randInt(1, 5) * 10 + onesB;
    }
    const answer = left + right;
    return {
      sig: `add:${left}:${right}`,
      puzzle: {
        id: `p-add-${left}+${right}-${uid}`,
        kind: "hardAdd",
        categoryLabel: "Mental Addition",
        left,
        right,
        answer,
        choices: buildSmartNumericChoices(
          answer,
          [answer - 10, answer + 10, answer + 1, answer - 2],
          10,
          999,
        ),
        prompt: `Add carefully: ${left} + ${right}`,
        hintText: "Add the ones first (carry the 10 if needed), then add the tens!",
        solveSpeech: `${left} plus ${right} equals ${answer}!`,
        fruit: fruitId,
      },
    };
  }

  if (kind === "hardSub") {
    const useThreeDigit = Math.random() < 0.35;
    let left: number;
    let right: number;
    if (useThreeDigit) {
      left = randInt(260, 680);
      right = randInt(115, left - 45);
    } else {
      const onesA = randInt(1, 5);
      const onesB = randInt(onesA + 2, 9);
      left = randInt(4, 9) * 10 + onesA;
      right = randInt(1, Math.floor(left / 10) - 2) * 10 + onesB;
    }
    const answer = left - right;
    return {
      sig: `sub:${left}:${right}`,
      puzzle: {
        id: `p-sub-${left}-${right}-${uid}`,
        kind: "hardSub",
        categoryLabel: "Mental Subtraction",
        left,
        right,
        answer,
        choices: buildSmartNumericChoices(
          answer,
          [answer + 10, answer - 10, answer + 2, answer - 1],
          1,
          999,
        ),
        prompt: `Subtract carefully: ${left} − ${right}`,
        hintText: "Borrow 10 from the tens place when the top ones digit is smaller!",
        solveSpeech: `${left} minus ${right} equals ${answer}!`,
        fruit: fruitId,
      },
    };
  }

  if (kind === "missingEquation") {
    const isAdd = Math.random() < 0.55;
    if (isAdd) {
      const missing = randInt(14, 58);
      const addend = randInt(12, 39);
      const total = missing + addend;
      return {
        sig: `meq:add:${missing}:${addend}`,
        puzzle: {
          id: `p-meq-a-${missing}-${total}-${uid}`,
          kind: "missingEquation",
          categoryLabel: "Missing Number",
          left: addend,
          right: total,
          answer: missing,
          displayEquation: `__ + ${addend} = ${total}`,
          choices: buildSmartNumericChoices(
            missing,
            [missing + 10, missing - 10, total + addend, missing + 2],
            2,
            150,
          ),
          prompt: `Find the missing number: __ + ${addend} = ${total}`,
          hintText: `Subtract ${addend} from ${total}!`,
          solveSpeech: `${missing} plus ${addend} equals ${total}!`,
          fruit: fruitId,
        },
      };
    }
    const start = randInt(48, 95);
    const missing = randInt(14, start - 14);
    const rem = start - missing;
    return {
      sig: `meq:sub:${start}:${missing}`,
      puzzle: {
        id: `p-meq-s-${start}-${rem}-${uid}`,
        kind: "missingEquation",
        categoryLabel: "Missing Number",
        left: start,
        right: rem,
        answer: missing,
        displayEquation: `${start} − __ = ${rem}`,
        choices: buildSmartNumericChoices(
          missing,
          [missing + 10, missing - 10, start + rem, missing + 1],
          2,
          95,
        ),
        prompt: `Find the missing number: ${start} − __ = ${rem}`,
        hintText: `Take ${rem} away from ${start}!`,
        solveSpeech: `${start} minus ${missing} equals ${rem}!`,
        fruit: fruitId,
      },
    };
  }

  if (kind === "factFamily") {
    const a = randInt(3, 12);
    const b = randInt(2, 12);
    const prod = a * b;
    const askTop = Math.random() < 0.3;
    const answer = askTop ? prod : b;
    return {
      sig: `fam:${a}:${b}:${askTop ? "t" : "r"}`,
      puzzle: {
        id: `p-fam-${a}-${b}-${uid}`,
        kind: "factFamily",
        categoryLabel: "Fact-Family Triangle",
        left: a,
        right: prod,
        answer,
        triangle: {
          top: prod,
          left: a,
          right: b,
          missing: askTop ? "top" : "right",
        },
        choices: buildSmartNumericChoices(
          answer,
          askTop
            ? [(a + 1) * b, (a - 1) * b, prod + 2, prod - 3]
            : [b + 1, b - 1, b + 2, a],
          2,
          144,
        ),
        prompt: askTop
          ? `Complete the fact family: ${a} × ${b} = ?`
          : `Fact family: ${a} × ? = ${prod} and ${prod} ÷ ${a} = ?`,
        hintText: "All three numbers in the triangle belong together!",
        solveSpeech: `${a} times ${b} is ${prod}, and ${prod} divided by ${a} is ${b}!`,
        fruit: fruitId,
      },
    };
  }

  if (kind === "missingFactor") {
    const a = randInt(2, 12);
    const b = randInt(2, 12);
    const product = a * b;
    return {
      sig: `mfac:${a}:${b}`,
      puzzle: {
        id: `p-miss-${a}x-${product}-${uid}`,
        kind: "missingFactor",
        categoryLabel: "Missing Factor",
        left: a,
        right: product,
        answer: b,
        displayEquation: `__ × ${a} = ${product}`,
        choices: buildSmartNumericChoices(b, [b + 1, b - 1, b + 2, a], 2, 12),
        prompt: `What number times ${a} makes ${product}?`,
        hintText: `Same as ${product} ÷ ${a}!`,
        solveSpeech: `${b} times ${a} equals ${product}!`,
        fruit: fruitId,
      },
    };
  }

  if (kind === "wordProblem") {
    const variant = randInt(0, 2);
    if (variant === 0) {
      // Equal sharing
      const friends = randInt(3, 8);
      const each = randInt(3, 9);
      const total = friends * each;
      return {
        sig: `wp:share:${total}:${friends}`,
        puzzle: {
          id: `p-wp-s-${total}-${friends}-${uid}`,
          kind: "wordProblem",
          categoryLabel: "Word Problem",
          left: total,
          right: friends,
          answer: each,
          choices: buildSmartNumericChoices(
            each,
            [each + 1, each - 1, each + 2, friends],
            1,
            20,
          ),
          prompt: `${total} ${fruit.label.toLowerCase()} are shared equally among ${friends} friends. How many does each friend get?`,
          hintText: `Divide ${total} by ${friends}!`,
          solveSpeech: `${total} shared among ${friends} friends gives ${each} each!`,
          fruit: fruitId,
        },
      };
    }
    if (variant === 1) {
      // Multi-pack multiplication + extra
      const packs = randInt(3, 6);
      const perPack = randInt(4, 8);
      const extra = randInt(2, 7);
      const ans = packs * perPack + extra;
      return {
        sig: `wp:pack:${packs}:${perPack}:${extra}`,
        puzzle: {
          id: `p-wp-p-${packs}-${perPack}-${uid}`,
          kind: "wordProblem",
          categoryLabel: "Word Problem",
          left: packs,
          right: perPack,
          answer: ans,
          choices: buildSmartNumericChoices(
            ans,
            [packs * perPack, ans - 2, ans + 4, packs + perPack + extra],
            5,
            99,
          ),
          prompt: `Maya has ${packs} boxes with ${perPack} ${fruit.label.toLowerCase()} each, plus ${extra} extra. How many total?`,
          hintText: `Multiply ${packs} × ${perPack} first, then add ${extra}!`,
          solveSpeech: `${packs} times ${perPack} plus ${extra} equals ${ans}!`,
          fruit: fruitId,
        },
      };
    }
    // Two-step leftover
    const start = randInt(45, 86);
    const gave1 = randInt(12, 24);
    const gave2 = randInt(8, 16);
    const ans = start - gave1 - gave2;
    return {
      sig: `wp:left:${start}:${gave1}:${gave2}`,
      puzzle: {
        id: `p-wp-l-${start}-${uid}`,
        kind: "wordProblem",
        categoryLabel: "Word Problem",
        left: start,
        right: gave1 + gave2,
        answer: ans,
        choices: buildSmartNumericChoices(
          ans,
          [start - gave1, ans + 10, ans - 2, ans + 3],
          1,
          99,
        ),
        prompt: `A shop had ${start} ${fruit.label.toLowerCase()}. It sold ${gave1} in the morning and ${gave2} at lunch. How many left?`,
        hintText: `Add ${gave1} + ${gave2} sold, then subtract from ${start}!`,
        solveSpeech: `${start} minus ${gave1 + gave2} leaves ${ans}!`,
        fruit: fruitId,
      },
    };
  }

  if (kind === "fraction") {
    const f = pickOne(PRO_FRACTION_CASES);
    return {
      sig: `frac:${f.num}:${f.den}`,
      puzzle: {
        id: `p-frac-${f.num}-${f.den}-${uid}`,
        kind: "fraction",
        categoryLabel: "Simple Fractions",
        left: f.num,
        right: f.den,
        answer: f.label,
        fractionVisual: { numerator: f.num, denominator: f.den },
        choices: buildSmartStringChoices(
          f.label,
          PRO_FRACTION_CASES.filter((c) => c.label !== f.label).map((c) => c.label),
          ["⅕", "⅖"],
        ),
        prompt: `What fraction of the bar is shaded? (${f.num} out of ${f.den} equal parts)`,
        hintText: "Top number = shaded parts, bottom number = total parts!",
        solveSpeech: `${f.num} out of ${f.den} equal parts is ${f.spoken}!`,
        fruit: fruitId,
      },
    };
  }

  if (kind === "placeValue") {
    const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
    const numStr = `${digits[0]}${digits[1]}${digits[2]}`;
    const idx = randInt(0, 2);
    const digit = digits[idx]!;
    const placeNames = ["hundreds", "tens", "ones"] as const;
    const multipliers = [100, 10, 1] as const;
    const answer = digit * multipliers[idx]!;
    return {
      sig: `pv:${numStr}:${idx}`,
      puzzle: {
        id: `p-pv-${numStr}-${idx}-${uid}`,
        kind: "placeValue",
        categoryLabel: "Place Value",
        left: Number(numStr),
        right: digit,
        answer,
        placeHighlight: {
          numberStr: numStr,
          digitIndex: idx,
          placeName: placeNames[idx]!,
        },
        choices: buildSmartNumericChoices(
          answer,
          [digit, digit * 10, digit * 100, answer + 10],
          1,
          999,
        ),
        prompt: `In ${numStr}, what is the value of the highlighted digit ${digit}?`,
        hintText: `Check if ${digit} sits in the hundreds, tens, or ones spot!`,
        solveSpeech: `In ${numStr}, the ${digit} is in the ${placeNames[idx]} place, worth ${answer}!`,
        fruit: fruitId,
      },
    };
  }

  if (kind === "rounding") {
    const toHundred = Math.random() < 0.45;
    if (toHundred) {
      let n = randInt(114, 886);
      if (n % 100 === 0 || n % 100 === 50) n += 7;
      const answer = Math.round(n / 100) * 100;
      const low = Math.floor(n / 100) * 100;
      const high = low + 100;
      const alt = answer === low ? high : low;
      return {
        sig: `rnd100:${n}`,
        puzzle: {
          id: `p-r100-${n}-${uid}`,
          kind: "rounding",
          categoryLabel: "Rounding",
          left: n,
          right: 100,
          answer,
          displayEquation: `${n} → nearest 100`,
          choices: buildSmartNumericChoices(
            answer,
            [alt, low + 50, answer + 100, Math.max(100, answer - 100)],
            100,
            1000,
          ),
          prompt: `Round ${n} to the nearest 100!`,
          hintText: "Look at the tens digit: 50 or more rounds UP, under 50 rounds DOWN.",
          solveSpeech: `${n} rounded to the nearest hundred is ${answer}!`,
          fruit: fruitId,
        },
      };
    }
    let n = randInt(13, 97);
    if (n % 10 === 0) n += 3;
    const answer = Math.round(n / 10) * 10;
    const low = Math.floor(n / 10) * 10;
    const high = low + 10;
    const alt = answer === low ? high : low;
    return {
      sig: `rnd10:${n}`,
      puzzle: {
        id: `p-r10-${n}-${uid}`,
        kind: "rounding",
        categoryLabel: "Rounding",
        left: n,
        right: 10,
        answer,
        displayEquation: `${n} → nearest 10`,
        choices: buildSmartNumericChoices(
          answer,
          [alt, low + 5, answer + 10, Math.max(10, answer - 10)],
          10,
          110,
        ),
        prompt: `Round ${n} to the nearest 10!`,
        hintText: "Ones digit 5 or more rounds UP; 4 or less rounds DOWN!",
        solveSpeech: `${n} rounded to the nearest ten is ${answer}!`,
        fruit: fruitId,
      },
    };
  }

  // timeMoney
  if (Math.random() < 0.5) {
    const quarters = randInt(1, 3);
    const dimes = randInt(1, 3);
    const nickels = randInt(1, 2);
    const totalCents = quarters * 25 + dimes * 10 + nickels * 5;
    const answer = `${totalCents}¢`;
    return {
      sig: `tm:money:${quarters}:${dimes}:${nickels}`,
      puzzle: {
        id: `p-money-${totalCents}-${uid}`,
        kind: "timeMoney",
        categoryLabel: "Quick Money",
        left: quarters,
        right: dimes,
        answer,
        displayEquation: `${quarters}Q + ${dimes}D + ${nickels}N`,
        choices: buildSmartStringChoices(answer, [
          `${totalCents + 10}¢`,
          `${Math.max(10, totalCents - 10)}¢`,
          `${totalCents + 5}¢`,
        ]),
        prompt: `${quarters} ${quarters === 1 ? "quarter" : "quarters"} (25¢), ${dimes} ${dimes === 1 ? "dime" : "dimes"} (10¢), and ${nickels} ${nickels === 1 ? "nickel" : "nickels"} (5¢). Total?`,
        hintText: "Quarter = 25¢, Dime = 10¢, Nickel = 5¢!",
        solveSpeech: `Altogether that makes ${totalCents} cents!`,
        fruit: fruitId,
      },
    };
  }

  const startHour = randInt(1, 10);
  const startMin = pickOne([0, 15, 20, 30, 45]);
  const addMins = pickOne([15, 20, 30, 45]);
  const endTotal = startHour * 60 + startMin + addMins;
  const endH = Math.floor(endTotal / 60);
  const endM = endTotal % 60;
  const fmt = (h: number, m: number) => `${h}:${String(m).padStart(2, "0")}`;
  const startStr = fmt(startHour, startMin);
  const answer = fmt(endH, endM);
  const alt1 = fmt(endH, (endM + 15) % 60);
  const alt2 = fmt(startHour + (endH === startHour ? 1 : 0), startMin);
  const alt3 = fmt(endH, (endM + 30) % 60);
  return {
    sig: `tm:time:${startStr}+${addMins}`,
    puzzle: {
      id: `p-time-${startHour}-${startMin}-${uid}`,
      kind: "timeMoney",
      categoryLabel: "Elapsed Time",
      left: startHour,
      right: addMins,
      answer,
      displayEquation: `${startStr} + ${addMins} min`,
      choices: buildSmartStringChoices(answer, [alt1, alt2, alt3], [fmt(endH + 1, endM)]),
      prompt: `The clock shows ${startStr}. What time is it ${addMins} minutes later?`,
      hintText: "Every 60 minutes moves the clock to the next hour!",
      solveSpeech: `${addMins} minutes after ${startStr} is ${answer}!`,
      fruit: fruitId,
    },
  };
}

export function pickProPuzzle(): ProPuzzle {
  const kind = nextProKind();
  const fruitId = pickFreshItem();

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = generateProPuzzleOnce(kind, fruitId);
    if (rememberSignature(recentProSignatures, candidate.sig) || attempt === 7) {
      return candidate.puzzle;
    }
  }
  return generateProPuzzleOnce(kind, fruitId).puzzle;
}

export function speakProSolve(puzzle: ProPuzzle): string {
  return puzzle.solveSpeech;
}

// ————— Grades 5–6 / Ages 10–12 (Master Math) Programmatic Generators —————

let masterKindCursor = 0;
const MASTER_KIND_BAG: MasterKind[] = [
  "longDivMul",
  "fractionsPercent",
  "orderOfOps",
  "preAlgebra",
  "ratioWord",
];
let shuffledMasterBag: MasterKind[] = shuffle(MASTER_KIND_BAG);

function nextMasterKind(): MasterKind {
  if (masterKindCursor >= shuffledMasterBag.length) {
    shuffledMasterBag = shuffle(MASTER_KIND_BAG);
    masterKindCursor = 0;
  }
  const kind = shuffledMasterBag[masterKindCursor]!;
  masterKindCursor += 1;
  return kind;
}

function generateMasterPuzzleOnce(kind: MasterKind): {
  sig: string;
  puzzle: MasterPuzzle;
} {
  const uid = `${Date.now().toString(36)}-${randInt(100, 999)}`;

  if (kind === "longDivMul") {
    const sub = randInt(0, 2);
    if (sub === 0) {
      // Multi-digit multiplication
      const a = randInt(14, 48);
      const b = randInt(12, 34);
      const ans = a * b;
      return {
        sig: `m-mul:${a}x${b}`,
        puzzle: {
          id: `m-mul-${a}x${b}-${uid}`,
          kind,
          categoryLabel: "Multi-Digit Multiplication",
          prompt: "Multiply carefully:",
          expression: `${a} × ${b}`,
          answer: String(ans),
          choices: buildSmartStringChoices(String(ans), [
            String(ans + a),
            String(ans - b),
            String(ans + 10),
            String(ans - 10),
          ]),
          hint: `Split ${b} into tens and ones: (${a} × ${Math.floor(b / 10) * 10}) + (${a} × ${b % 10}).`,
          solveSpeech: `${a} times ${b} equals ${ans}!`,
        },
      };
    }
    if (sub === 1) {
      // Clean long division
      const divisor = randInt(11, 18);
      const quotient = randInt(12, 36);
      const dividend = divisor * quotient;
      return {
        sig: `m-div:${dividend}/${divisor}`,
        puzzle: {
          id: `m-div-${dividend}-${divisor}-${uid}`,
          kind,
          categoryLabel: "Long Division",
          prompt: "Divide cleanly:",
          expression: `${dividend} ÷ ${divisor}`,
          answer: String(quotient),
          choices: buildSmartStringChoices(String(quotient), [
            String(quotient + 1),
            String(quotient - 1),
            String(quotient + 2),
            String(quotient + 10),
          ]),
          hint: `Estimate ${divisor} × ${Math.floor(quotient / 10) * 10}, subtract, then bring down the ones digit.`,
          solveSpeech: `${dividend} divided by ${divisor} equals ${quotient}!`,
        },
      };
    }
    // Division with labeled remainder
    const divisor = randInt(6, 13);
    const quotient = randInt(12, 32);
    const rem = randInt(1, divisor - 1);
    const dividend = divisor * quotient + rem;
    const answer = `${quotient} R ${rem}`;
    const altRem1 = rem > 1 ? rem - 1 : rem + 1;
    const altRem2 = rem + 2 < divisor ? rem + 2 : Math.max(1, rem - 2);
    return {
      sig: `m-rem:${dividend}/${divisor}`,
      puzzle: {
        id: `m-rem-${dividend}-${divisor}-${uid}`,
        kind,
        categoryLabel: "Division with Remainder",
        prompt: "Divide and choose the exact quotient and remainder (R):",
        expression: `${dividend} ÷ ${divisor}`,
        answer,
        choices: buildSmartStringChoices(answer, [
          `${quotient} R ${altRem1}`,
          `${quotient + 1} R ${rem}`,
          `${quotient - 1} R ${altRem2}`,
          `${quotient} R ${altRem2}`,
        ]),
        hint: `Find the largest multiple of ${divisor} below ${dividend}, then check what's left over!`,
        solveSpeech: `${dividend} divided by ${divisor} is ${quotient} with remainder ${rem}!`,
      },
    };
  }

  if (kind === "fractionsPercent") {
    const sub = randInt(0, 3);
    if (sub === 0) {
      // Add/subtract unlike denominators
      const denChoices = [2, 3, 4, 5, 6, 8, 10, 12];
      const d1 = pickOne(denChoices);
      const d2 = pickOne(denChoices.filter((d) => d !== d1));
      const n1 = randInt(1, d1 - 1);
      const n2 = randInt(1, d2 - 1);
      const v1 = n1 / d1;
      const v2 = n2 / d2;
      const isAdd = v1 + v2 <= 1.25;
      const lcm = (d1 * d2) / gcd(d1, d2);
      const rawNum = isAdd
        ? n1 * (lcm / d1) + n2 * (lcm / d2)
        : Math.abs(n1 * (lcm / d1) - n2 * (lcm / d2));
      if (rawNum > 0) {
        const g = gcd(rawNum, lcm);
        const sNum = rawNum / g;
        const sDen = lcm / g;
        const answer = sDen === 1 ? String(sNum) : `${sNum}/${sDen}`;
        const firstLarger = n1 / d1 >= n2 / d2;
        const expr = isAdd
          ? `${n1}/${d1} + ${n2}/${d2}`
          : firstLarger
            ? `${n1}/${d1} − ${n2}/${d2}`
            : `${n2}/${d2} − ${n1}/${d1}`;
        const naiveNum = isAdd ? n1 + n2 : Math.abs(n1 - n2);
        const naiveDen = isAdd ? d1 + d2 : Math.max(2, Math.abs(d1 - d2));
        return {
          sig: `m-uf:${expr}`,
          puzzle: {
            id: `m-uf-${uid}`,
            kind,
            categoryLabel: "Unlike Fractions",
            prompt: "Compute and simplify completely:",
            expression: expr,
            answer,
            choices: buildSmartStringChoices(
              answer,
              [
                `${naiveNum}/${naiveDen}`,
                `${sNum + 1}/${sDen}`,
                `${Math.max(1, sNum - 1)}/${sDen}`,
                `${sNum}/${sDen * 2}`,
              ],
              ["1/2", "3/4", "5/6", "7/12"],
            ),
            hint: `Convert both fractions to common denominator ${lcm} before combining.`,
            solveSpeech: `${expr.replace("/", " over ")} simplifies to ${answer}!`,
          },
        };
      }
    }

    if (sub === 1) {
      // Simplify fraction
      const basePairs: Array<[number, number]> = [
        [1, 2],
        [2, 3],
        [3, 4],
        [2, 5],
        [3, 5],
        [4, 5],
        [5, 6],
        [3, 8],
        [5, 8],
      ];
      const [bn, bd] = pickOne(basePairs);
      const mult = randInt(3, 7);
      const top = bn * mult;
      const bot = bd * mult;
      const answer = `${bn}/${bd}`;
      return {
        sig: `m-simp:${top}/${bot}`,
        puzzle: {
          id: `m-simp-${top}-${bot}-${uid}`,
          kind,
          categoryLabel: "Simplify Fractions",
          prompt: "Reduce to simplest form:",
          expression: `${top}/${bot}`,
          answer,
          choices: buildSmartStringChoices(
            answer,
            [
              `${bn * 2}/${bd * 2}`,
              `${bn + 1}/${bd + 1}`,
              `${bd}/${bn}`,
              `${bn}/${bd + 2}`,
            ],
            ["1/2", "2/3", "3/4", "3/5"],
          ),
          hint: `Divide both ${top} and ${bot} by their greatest common factor (${mult}).`,
          solveSpeech: `${top} over ${bot} simplifies to ${bn} over ${bd}!`,
        },
      };
    }

    if (sub === 2) {
      // Convert fraction <-> decimal <-> percent
      const conversions: Array<{
        ask: string;
        expr: string;
        ans: string;
        bad: string[];
        hint: string;
      }> = [
        {
          ask: "Convert this fraction to a percentage:",
          expr: "3/5",
          ans: "60%",
          bad: ["35%", "50%", "75%"],
          hint: "Scale 3/5 up to denominator 100 by multiplying top and bottom by 20.",
        },
        {
          ask: "Convert this fraction to a percentage:",
          expr: "7/20",
          ans: "35%",
          bad: ["27%", "70%", "40%"],
          hint: "Multiply top and bottom by 5 so the denominator becomes 100!",
        },
        {
          ask: "Convert this fraction to a decimal:",
          expr: "3/8",
          ans: "0.375",
          bad: ["0.38", "0.25", "0.625"],
          hint: "Since 1/8 = 0.125, multiply 0.125 × 3!",
        },
        {
          ask: "Write this percentage as a simplified fraction:",
          expr: "75%",
          ans: "3/4",
          bad: ["7/10", "3/5", "4/5"],
          hint: "Write 75/100 and divide top and bottom by 25.",
        },
        {
          ask: "Write this decimal as a simplified fraction:",
          expr: "0.45",
          ans: "9/20",
          bad: ["4/5", "9/25", "45/50"],
          hint: "Start with 45/100, then divide both by 5!",
        },
      ];
      const c = pickOne(conversions);
      return {
        sig: `m-conv:${c.expr}`,
        puzzle: {
          id: `m-conv-${uid}`,
          kind,
          categoryLabel: "Fractions · Decimals · %",
          prompt: c.ask,
          expression: c.expr,
          answer: c.ans,
          choices: buildSmartStringChoices(c.ans, c.bad),
          hint: c.hint,
          solveSpeech: `${c.expr} equals ${c.ans}!`,
        },
      };
    }

    // Percentage of number or discount
    const isDiscount = Math.random() < 0.5;
    if (isDiscount) {
      const price = pickOne([40, 50, 60, 80, 120, 150, 200]);
      const pct = pickOne([10, 15, 20, 25, 30]);
      const discount = Math.round((price * pct) / 100);
      const sale = price - discount;
      return {
        sig: `m-disc:${price}:${pct}`,
        puzzle: {
          id: `m-disc-${price}-${pct}-${uid}`,
          kind,
          categoryLabel: "Percentage Discount",
          prompt: `A $${price} item is ${pct}% off. What is the final sale price?`,
          expression: `$${price} − ${pct}%`,
          answer: `$${sale}`,
          choices: buildSmartStringChoices(`$${sale}`, [
            `$${discount}`,
            `$${price - pct}`,
            `$${sale + 5}`,
            `$${Math.max(5, sale - 5)}`,
          ]),
          hint: `First find ${pct}% of $${price} ($${discount}), then subtract that from $${price}.`,
          solveSpeech: `${pct} percent off ${price} dollars gives a sale price of ${sale} dollars!`,
        },
      };
    }

    const base = pickOne([80, 120, 140, 160, 200, 240, 320]);
    const pct = pickOne([15, 20, 25, 35, 40, 75]);
    const val = Math.round((base * pct) / 100);
    return {
      sig: `m-pct:${pct}:${base}`,
      puzzle: {
        id: `m-pct-${pct}-${base}-${uid}`,
        kind,
        categoryLabel: "Percentages",
        prompt: "Calculate the exact percentage:",
        expression: `${pct}% of ${base}`,
        answer: String(val),
        choices: buildSmartStringChoices(String(val), [
          String(val + 10),
          String(Math.max(5, val - 10)),
          String(base - val),
          String(val + 5),
        ]),
        hint: `Find 10% (${base / 10}) or 25% (${base / 4}) first and scale up!`,
        solveSpeech: `${pct} percent of ${base} is ${val}!`,
      },
    };
  }

  if (kind === "orderOfOps") {
    const form = randInt(0, 2);
    if (form === 0) {
      const a = randInt(3, 14);
      const b = randInt(2, 8);
      const d = randInt(2, 7);
      const c = d + randInt(2, 6);
      const ans = a + b * (c - d);
      const leftToRightTrap = (a + b) * (c - d);
      const forgotBracketsTrap = a + b * c - d;
      return {
        sig: `m-ops0:${a}:${b}:${c}:${d}`,
        puzzle: {
          id: `m-ops0-${uid}`,
          kind,
          categoryLabel: "Order of Operations (BODMAS)",
          prompt: "Evaluate using BODMAS / PEMDAS:",
          expression: `${a} + ${b} × (${c} − ${d})`,
          answer: String(ans),
          choices: buildSmartStringChoices(String(ans), [
            String(leftToRightTrap),
            String(forgotBracketsTrap),
            String(ans + b),
            String(Math.max(1, ans - 4)),
          ]),
          hint: `Subtract inside brackets first (${c} − ${d} = ${c - d}), multiply by ${b}, then add ${a}.`,
          solveSpeech: `Using order of operations, the answer is ${ans}!`,
        },
      };
    }

    if (form === 1) {
      const d = randInt(3, 8);
      const q = randInt(3, 9);
      const a = randInt(2, 6);
      const b = randInt(2, 6);
      const prod = a * b;
      const totalNumerator = d * q;
      const c = totalNumerator - prod;
      if (c > 0) {
        const tail = randInt(3, 12);
        const ans = q + tail;
        return {
          sig: `m-ops1:${a}:${b}:${c}:${d}:${tail}`,
          puzzle: {
            id: `m-ops1-${uid}`,
            kind,
            categoryLabel: "Order of Operations (BODMAS)",
            prompt: "Evaluate carefully:",
            expression: `(${a} × ${b} + ${c}) ÷ ${d} + ${tail}`,
            answer: String(ans),
            choices: buildSmartStringChoices(String(ans), [
              String(ans + 2),
              String(Math.max(1, ans - 2)),
              String(q + tail + d),
              String(Math.round((prod + c) / (d + tail)) || ans + 3),
            ]),
            hint: `Inside brackets multiply ${a} × ${b} first, add ${c}, divide by ${d}, then add ${tail}.`,
            solveSpeech: `Simplifying inside brackets then dividing gives ${ans}!`,
          },
        };
      }
    }

    const x = randInt(2, 7);
    const y = randInt(2, 6);
    const z = randInt(2, 5);
    const m = randInt(2, 5);
    const n = randInt(2, 4);
    const ans = x * (y + z) - m * n;
    return {
      sig: `m-ops2:${x}:${y}:${z}:${m}:${n}`,
      puzzle: {
        id: `m-ops2-${uid}`,
        kind,
        categoryLabel: "Order of Operations (BODMAS)",
        prompt: "Solve step by step:",
        expression: `${x} × (${y} + ${z}) − ${m} × ${n}`,
        answer: String(ans),
        choices: buildSmartStringChoices(String(ans), [
          String(x * y + z - m * n),
          String(ans + m),
          String((x * (y + z) - m) * n),
          String(Math.max(1, ans - n)),
        ]),
        hint: `Compute brackets (${y} + ${z}) and both multiplications before subtracting!`,
        solveSpeech: `Evaluating brackets and multiplication before subtraction gives ${ans}!`,
      },
    };
  }

  if (kind === "preAlgebra") {
    const form = randInt(0, 2);
    if (form === 0) {
      const a = randInt(2, 9);
      const x = randInt(3, 14);
      const b = randInt(4, 24);
      const c = a * x + b;
      const ans = `x = ${x}`;
      const trapAdd = Math.max(1, Math.round((c + b) / a));
      return {
        sig: `m-alg0:${a}:${b}:${c}`,
        puzzle: {
          id: `m-alg0-${uid}`,
          kind,
          categoryLabel: "Pre-Algebra · Solve for x",
          prompt: "Find the value of x:",
          expression: `${a}x + ${b} = ${c}`,
          answer: ans,
          choices: buildSmartStringChoices(ans, [
            `x = ${x + 1}`,
            `x = ${Math.max(1, x - 1)}`,
            `x = ${trapAdd}`,
            `x = ${x + 2}`,
          ]),
          hint: `Subtract ${b} from both sides first (${c} − ${b} = ${a * x}), then divide by ${a}.`,
          solveSpeech: `Subtracting ${b} and dividing by ${a} gives x equals ${x}!`,
        },
      };
    }

    if (form === 1) {
      const a = randInt(3, 9);
      const x = randInt(4, 15);
      const b = randInt(3, a * x - 6);
      const c = a * x - b;
      const ans = `x = ${x}`;
      const trapSub = Math.max(1, Math.round((c - b) / a));
      return {
        sig: `m-alg1:${a}:${b}:${c}`,
        puzzle: {
          id: `m-alg1-${uid}`,
          kind,
          categoryLabel: "Pre-Algebra · Solve for x",
          prompt: "Solve the equation for x:",
          expression: `${a}x − ${b} = ${c}`,
          answer: ans,
          choices: buildSmartStringChoices(ans, [
            `x = ${trapSub}`,
            `x = ${x + 1}`,
            `x = ${Math.max(1, x - 1)}`,
            `x = ${x + 2}`,
          ]),
          hint: `Add ${b} to both sides (${c} + ${b} = ${a * x}), then divide by ${a}.`,
          solveSpeech: `Adding ${b} and dividing by ${a} gives x equals ${x}!`,
        },
      };
    }

    const d = randInt(3, 9);
    const q = randInt(5, 14);
    const xVal = d * q;
    const ans = `x = ${xVal}`;
    return {
      sig: `m-alg2:${d}:${q}`,
      puzzle: {
        id: `m-alg2-${uid}`,
        kind,
        categoryLabel: "Pre-Algebra · Solve for x",
        prompt: "Solve for x:",
        expression: `x / ${d} = ${q}`,
        answer: ans,
        choices: buildSmartStringChoices(ans, [
          `x = ${xVal + d}`,
          `x = ${Math.max(2, xVal - d)}`,
          `x = ${d + q}`,
          `x = ${Math.round(q / d) || q + 1}`,
        ]),
        hint: `Undo dividing by ${d}: multiply both sides by ${d} (${q} × ${d}).`,
        solveSpeech: `Multiplying ${q} by ${d} gives x equals ${xVal}!`,
      },
    };
  }

  // ratioWord
  const form = randInt(0, 3);
  if (form === 0) {
    // Ratio scaling
    const baseRatios: Array<[number, number]> = [
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 5],
      [2, 7],
    ];
    const [r1, r2] = pickOne(baseRatios);
    const k = randInt(3, 8);
    const given = r1 * k;
    const ans = r2 * k;
    return {
      sig: `m-rat:${r1}:${r2}:${k}`,
      puzzle: {
        id: `m-rat-${uid}`,
        kind,
        categoryLabel: "Ratios & Proportions",
        prompt: `The ratio of red marbles to blue marbles is ${r1} : ${r2}. If there are ${given} red marbles, how many blue marbles are there?`,
        expression: `${r1} : ${r2} = ${given} : ?`,
        answer: String(ans),
        choices: buildSmartStringChoices(String(ans), [
          String(ans + r2),
          String(Math.max(2, ans - r2)),
          String(r2 * (k + 1) - 1),
          String(given + r2),
        ]),
        hint: `Find the scale factor (${given} ÷ ${r1} = ${k}), then multiply ${r2} × ${k}.`,
        solveSpeech: `Scaling by ${k} gives ${ans} blue marbles!`,
      },
    };
  }

  if (form === 1) {
    // Speed / distance / time
    const speed = pickOne([40, 50, 60, 70, 80]);
    const hours = pickOne([1.5, 2, 2.5, 3, 3.5]);
    const dist = Math.round(speed * hours);
    const askSpeed = Math.random() < 0.45 && Number.isInteger(hours);
    if (askSpeed) {
      return {
        sig: `m-spd:${dist}:${hours}`,
        puzzle: {
          id: `m-spd-${uid}`,
          kind,
          categoryLabel: "Speed · Distance · Time",
          prompt: `A cyclist rides ${dist} km in ${hours} hours at a steady pace. What is the speed?`,
          expression: `${dist} km ÷ ${hours} h`,
          answer: `${speed} km/h`,
          choices: buildSmartStringChoices(`${speed} km/h`, [
            `${speed + 10} km/h`,
            `${Math.max(10, speed - 10)} km/h`,
            `${speed + 5} km/h`,
          ]),
          hint: `Speed = Distance ÷ Time (${dist} ÷ ${hours}).`,
          solveSpeech: `${dist} kilometers in ${hours} hours is ${speed} kilometers per hour!`,
        },
      };
    }
    return {
      sig: `m-dst:${speed}:${hours}`,
      puzzle: {
        id: `m-dst-${uid}`,
        kind,
        categoryLabel: "Speed · Distance · Time",
        prompt: `A train travels at ${speed} km/h for ${hours} hours. How far does it go?`,
        expression: `${speed} km/h × ${hours} h`,
        answer: `${dist} km`,
        choices: buildSmartStringChoices(`${dist} km`, [
          `${dist + speed} km`,
          `${Math.max(20, dist - speed / 2)} km`,
          `${dist + 15} km`,
        ]),
        hint: `Distance = Speed × Time (multiply ${speed} × ${hours}).`,
        solveSpeech: `${speed} kilometers per hour for ${hours} hours covers ${dist} kilometers!`,
      },
    };
  }

  if (form === 2) {
    // Triangle area or Rectangle inverse perimeter
    if (Math.random() < 0.5) {
      const base = randInt(4, 14) * 2;
      const height = randInt(5, 13);
      const area = (base * height) / 2;
      return {
        sig: `m-tri:${base}:${height}`,
        puzzle: {
          id: `m-tri-${uid}`,
          kind,
          categoryLabel: "Geometry · Area",
          prompt: `Find the AREA of a triangle with base ${base} cm and height ${height} cm:`,
          expression: `½ × ${base} × ${height}`,
          answer: `${area} cm²`,
          choices: buildSmartStringChoices(`${area} cm²`, [
            `${base * height} cm²`,
            `${area + base} cm²`,
            `${Math.max(4, area - height)} cm²`,
          ]),
          hint: `Triangle area is half of base × height: (${base} × ${height}) ÷ 2.`,
          solveSpeech: `Half of ${base} times ${height} gives an area of ${area} square centimeters!`,
        },
      };
    }
    const len = randInt(9, 18);
    const width = randInt(4, len - 2);
    const perim = 2 * (len + width);
    return {
      sig: `m-perim:${len}:${width}`,
      puzzle: {
        id: `m-perim-${uid}`,
        kind,
        categoryLabel: "Geometry · Perimeter",
        prompt: `A rectangle has a perimeter of ${perim} cm and length ${len} cm. What is its width?`,
        expression: `2 × (${len} + ?) = ${perim}`,
        answer: `${width} cm`,
        choices: buildSmartStringChoices(`${width} cm`, [
          `${perim - len} cm`,
          `${width + 2} cm`,
          `${Math.max(1, width - 2)} cm`,
          `${perim / 2} cm`,
        ]),
        hint: `Half the perimeter is length + width (${perim / 2} cm); subtract ${len} cm!`,
        solveSpeech: `The width is ${width} centimeters!`,
      },
    };
  }

  // Multi-step real-world shopping/budget problem
  const qty1 = randInt(2, 5);
  const price1 = randInt(3, 8);
  const qty2 = randInt(2, 4);
  const price2 = randInt(2, 6);
  const totalCost = qty1 * price1 + qty2 * price2;
  const paid = totalCost + randInt(6, 19);
  const change = paid - totalCost;
  return {
    sig: `m-shop:${qty1}:${price1}:${qty2}:${price2}:${paid}`,
    puzzle: {
      id: `m-shop-${uid}`,
      kind,
      categoryLabel: "Multi-Step Word Problem",
      prompt: `Sam buys ${qty1} notebooks at $${price1} each and ${qty2} markers at $${price2} each. How much change from $${paid}?`,
      expression: `$${paid} − (${qty1}×$${price1} + ${qty2}×$${price2})`,
      answer: `$${change}`,
      choices: buildSmartStringChoices(`$${change}`, [
        `$${totalCost}`,
        `$${change + 4}`,
        `$${Math.max(1, change - 3)}`,
        `$${change + price2}`,
      ]),
      hint: `Multiply each item's cost, add them ($${totalCost}), then subtract from $${paid}.`,
      solveSpeech: `The items cost ${totalCost} dollars, so the change from ${paid} dollars is ${change} dollars!`,
    },
  };
}

export function pickMasterPuzzle(): MasterPuzzle {
  const kind = nextMasterKind();
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = generateMasterPuzzleOnce(kind);
    if (
      rememberSignature(recentMasterSignatures, candidate.sig) ||
      attempt === 7
    ) {
      return candidate.puzzle;
    }
  }
  return generateMasterPuzzleOnce(kind).puzzle;
}

export function speakMasterSolve(puzzle: MasterPuzzle): string {
  return puzzle.solveSpeech;
}

export const AGE_MODE_META: Record<
  MathAgeMode,
  {
    title: string;
    blurb: string;
    emoji: string;
    accent: string;
    ageLabel: string;
    requiresPro: boolean;
  }
> = {
  toddler: {
    title: "Toddler Visual Math",
    blurb: "Mode A · Under 3 — tap fruits to count, then pick the total.",
    emoji: "👶",
    accent: "from-rose-400 to-orange-400",
    ageLabel: "Under 3 Years",
    requiresPro: false,
  },
  explorer: {
    title: "Explorer Coin Math & Subtraction",
    blurb: "Mode B · 3+ — coin add, Saving Box take-away, and apple groups.",
    emoji: "👦",
    accent: "from-amber-400 to-yellow-500",
    ageLabel: "3+ Years",
    requiresPro: false,
  },
  pro: {
    title: "Pro Challenge Math",
    blurb: "Mode C · 7–8 — division, tables to 12, missing numbers, fractions & rounding.",
    emoji: "🧠",
    accent: "from-violet-500 to-indigo-600",
    ageLabel: "7–8 Years · Pro",
    requiresPro: true,
  },
  master: {
    title: "Master Math Lab",
    blurb: "Mode D · Grades 5–6 — long division, fractions, % discounts, BODMAS & algebra.",
    emoji: "🏆",
    accent: "from-emerald-500 to-teal-700",
    ageLabel: "Grades 5–6 · Pro",
    requiresPro: true,
  },
};
