import {
  LOGIC_OBJECTS,
  TANGRAM_SNAP_RADIUS_PRO_PX,
  shuffle,
  type LogicMultiplyPuzzle,
  type LogicObjectId,
  type OddOneOutPuzzle,
  type PatternPuzzle,
  type TangramPuzzle,
} from "@/utils/logicPuzzles";

export const PATTERN_POOL_PRO: PatternPuzzle[] = [
  {
    id: "p-pro-interleave-ab-xy",
    prompt: "Two patterns weave together — what comes next?",
    sequence: ["sun", "car", "moon", "bus", "sun", "train", "moon"],
    answer: "plane",
    choices: ["plane", "sun", "car", "moon", "rocket"],
    patternLabel: "PRO",
  },
  {
    id: "p-pro-grow-block",
    prompt: "The block grows each time — what comes next?",
    sequence: ["star", "star", "moon", "star", "star", "moon", "moon", "star"],
    answer: "star",
    choices: ["star", "moon", "sun", "heart", "cloud"],
    patternLabel: "PRO",
  },
  {
    id: "p-pro-reverse-mirror",
    prompt: "It goes forward, then mirrors back — next?",
    sequence: ["circle", "square", "triangle", "diamond", "triangle", "square"],
    answer: "circle",
    choices: ["circle", "diamond", "star", "heart", "square"],
    patternLabel: "PRO",
  },
  {
    id: "p-pro-every-third",
    prompt: "Every third friend is a vehicle — what fruit comes next?",
    sequence: ["apple", "banana", "car", "grapes", "orange", "bus", "strawberry"],
    answer: "watermelon",
    choices: ["watermelon", "train", "cherry", "bike", "lemon"],
    patternLabel: "PRO",
  },
  {
    id: "p-pro-pair-swap",
    prompt: "Pairs swap places each round — next?",
    sequence: ["dog", "cat", "cat", "dog", "bunny", "duck", "duck"],
    answer: "bunny",
    choices: ["bunny", "dog", "cat", "lion", "sheep"],
    patternLabel: "PRO",
  },
  {
    id: "p-pro-nested-abcd",
    prompt: "Find the nested ABCD rule — next?",
    sequence: ["heart", "star", "diamond", "crown", "heart", "star", "diamond"],
    answer: "crown",
    choices: ["crown", "flower", "moon", "star", "rainbow"],
    patternLabel: "PRO",
  },
  {
    id: "p-pro-skip-vehicle",
    prompt: "Vehicles loop in order — which comes next?",
    sequence: ["bike", "car", "bus", "train", "bike", "car", "bus"],
    answer: "train",
    choices: ["train", "plane", "truck", "scooter", "taxi"],
    patternLabel: "PRO",
  },
  {
    id: "p-pro-music-then-rest",
    prompt: "Instrument, instrument, rest note — next?",
    sequence: ["drum", "guitar", "notes", "piano", "violin", "notes", "trumpet"],
    answer: "mic",
    choices: ["mic", "notes", "drum", "bell", "headphones"],
    patternLabel: "PRO",
  },
  {
    id: "p-pro-num-count-by-2",
    prompt: "Count by twos — what number comes next?",
    sequence: ["num2", "num4", "num6", "num8"],
    answer: "num10",
    choices: ["num10", "num9", "num12", "num7", "num11"],
    patternLabel: "NUMBER",
  },
  {
    id: "p-pro-num-count-by-3",
    prompt: "Count by threes — what number comes next?",
    sequence: ["num3", "num6", "num9"],
    answer: "num12",
    choices: ["num12", "num10", "num11", "num8", "num7"],
    patternLabel: "NUMBER",
  },
  {
    id: "p-pro-num-countdown",
    prompt: "Counting down by one — next?",
    sequence: ["num9", "num8", "num7", "num6"],
    answer: "num5",
    choices: ["num5", "num4", "num7", "num10", "num3"],
    patternLabel: "NUMBER",
  },
  {
    id: "p-pro-num-odd",
    prompt: "Only odd numbers — what comes next?",
    sequence: ["num1", "num3", "num5", "num7"],
    answer: "num9",
    choices: ["num9", "num8", "num10", "num6", "num11"],
    patternLabel: "NUMBER",
  },
  {
    id: "p-pro-num-even-down",
    prompt: "Even numbers stepping down — next?",
    sequence: ["num10", "num8", "num6", "num4"],
    answer: "num2",
    choices: ["num2", "num3", "num1", "num5", "num12"],
    patternLabel: "NUMBER",
  },
  {
    id: "p-pro-times-2",
    prompt: "Times-table of 2 — what comes next?",
    sequence: ["num2", "num4", "num6", "num8"],
    answer: "num10",
    choices: ["num10", "num9", "num12", "num7", "num11"],
    patternLabel: "TIMES",
  },
  {
    id: "p-pro-times-3",
    prompt: "Times-table of 3 — what comes next?",
    sequence: ["num3", "num6", "num9"],
    answer: "num12",
    choices: ["num12", "num10", "num11", "num8", "num7"],
    patternLabel: "TIMES",
  },
  {
    id: "p-pro-times-4",
    prompt: "Times-table of 4 — what comes next?",
    sequence: ["num4", "num8"],
    answer: "num12",
    choices: ["num12", "num10", "num6", "num2", "num9"],
    patternLabel: "TIMES",
  },
  {
    id: "p-pro-times-5",
    prompt: "Times-table of 5 — what comes next?",
    sequence: ["num5", "num10"],
    answer: "num15",
    choices: ["num15", "num12", "num11", "num20", "num8"],
    patternLabel: "TIMES",
  },
  {
    id: "p-pro-times-double",
    prompt: "Each number doubles — what comes next?",
    sequence: ["num1", "num2", "num4", "num8"],
    answer: "num16",
    choices: ["num16", "num10", "num12", "num9", "num6"],
    patternLabel: "TIMES",
  },
  {
    id: "p-pro-times-6",
    prompt: "Times-table of 6 — what comes next?",
    sequence: ["num6", "num12"],
    answer: "num18",
    choices: ["num18", "num14", "num16", "num10", "num15"],
    patternLabel: "TIMES",
  },
];

/** Pro tangram (7–8): blank cutouts + laser-tight snap. */
export const TANGRAM_POOL_PRO: TangramPuzzle[] = [
  {
    id: "t-pro-laser-a",
    prompt: "Pro laser board! Blank windows — place every shape with tiny magnets!",
    slots: ["circle", "star", "triangle", "square", "heart", "moon"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_PRO_PX,
    hideGhosts: true,
    dragOnly: true,
  },
  {
    id: "t-pro-laser-b",
    prompt: "Champion fit! Memorize the order — cutouts stay empty!",
    slots: ["moon", "triangle", "heart", "circle", "square", "star"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_PRO_PX,
    hideGhosts: true,
    dragOnly: true,
  },
  {
    id: "t-pro-laser-c",
    prompt: "Ultimate blank board — only exact drops count!",
    slots: ["square", "moon", "star", "heart", "triangle", "circle"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_PRO_PX,
    hideGhosts: true,
    dragOnly: true,
  },
  {
    id: "t-pro-laser-d",
    prompt: "Genius tangram! Six blank homes, almost no magnet help!",
    slots: ["heart", "star", "moon", "square", "circle", "triangle"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_PRO_PX,
    hideGhosts: true,
    dragOnly: true,
  },
  {
    id: "t-pro-laser-e",
    prompt: "Master scramble! Find each silhouette with laser precision!",
    slots: ["triangle", "heart", "circle", "moon", "star", "square"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_PRO_PX,
    hideGhosts: true,
    dragOnly: true,
  },
];

/**
 * Hardest Pro odd-one-out (7–8): abstract rules, near-miss traps, 6 cards.
 */
function buildProOddPool(): OddOneOutPuzzle[] {
  const curated: Array<{
    categoryId: string;
    categoryHint: string;
    match: LogicObjectId[];
    odd: LogicObjectId;
  }> = [
    {
      categoryId: "living",
      categoryHint: "living animals",
      match: ["dog", "cat", "bird", "fish", "bunny"],
      odd: "robot",
    },
    {
      categoryId: "has-wheels",
      categoryHint: "things that roll on wheels",
      match: ["car", "bus", "bike", "truck", "scooter"],
      odd: "boat",
    },
    {
      categoryId: "you-wear",
      categoryHint: "things you put on your body",
      match: ["hat", "shoe", "shirt", "gloves", "scarf"],
      odd: "backpack",
    },
    {
      categoryId: "make-music",
      categoryHint: "instruments you play",
      match: ["drum", "guitar", "piano", "violin", "trumpet"],
      odd: "headphones",
    },
    {
      categoryId: "grow-from-ground",
      categoryHint: "plants that grow from the ground",
      match: ["flower", "tree", "cactus", "seedling", "palm"],
      odd: "mushroom",
    },
    {
      categoryId: "read-write",
      categoryHint: "school tools for reading or writing",
      match: ["book", "pencil", "crayon", "ruler", "backpack"],
      odd: "trophy",
    },
    {
      categoryId: "sweet-dessert",
      categoryHint: "desserts",
      match: ["cookie", "cake", "donut", "icecream", "candy"],
      odd: "bread",
    },
    {
      categoryId: "water-dwell",
      categoryHint: "animals that live in water",
      match: ["fish", "octopus", "whale", "dolphin", "crab"],
      odd: "duck",
    },
    {
      categoryId: "fly-sky",
      categoryHint: "things that fly in the sky",
      match: ["plane", "helicopter", "rocket", "kite", "bird"],
      odd: "submarine",
    },
    {
      categoryId: "four-legs",
      categoryHint: "animals with four legs",
      match: ["dog", "cat", "lion", "tiger", "elephant"],
      odd: "penguin",
    },
    {
      categoryId: "round-fruit",
      categoryHint: "round fruits",
      match: ["orange", "apple", "watermelon", "cherry", "peach"],
      odd: "banana",
    },
    {
      categoryId: "night-only",
      categoryHint: "night-time things",
      match: ["moon", "star", "owl", "lamp", "bed"],
      odd: "sun",
    },
    {
      categoryId: "hot-cook",
      categoryHint: "hot cooked foods",
      match: ["pizza", "burger", "fries", "bread", "egg"],
      odd: "icecream",
    },
    {
      categoryId: "farm-work",
      categoryHint: "farm animals people keep",
      match: ["cow", "sheep", "horse", "chick", "duck"],
      odd: "tiger",
    },
    {
      categoryId: "container-shape",
      categoryHint: "things that hold other things",
      match: ["cup", "backpack", "boat", "bus", "train"],
      odd: "key",
    },
    {
      categoryId: "sports-ball",
      categoryHint: "sports balls",
      match: ["basketball", "tennis", "baseball", "ball"],
      odd: "trophy",
    },
    {
      categoryId: "faces-clock",
      categoryHint: "things with a face you can read",
      match: ["clock", "phone", "camera", "globe", "book"],
      odd: "key",
    },
    {
      categoryId: "no-engine",
      categoryHint: "vehicles with engines",
      match: ["car", "bus", "truck", "plane", "helicopter"],
      odd: "bike",
    },
    {
      categoryId: "insect-bug",
      categoryHint: "bugs / insects",
      match: ["bee", "butterfly", "ladybug", "snail"],
      odd: "bird",
    },
    {
      categoryId: "peel-fruit",
      categoryHint: "fruits you usually peel",
      match: ["banana", "orange", "mango", "pineapple", "kiwi"],
      odd: "apple",
    },
  ];

  const puzzles: OddOneOutPuzzle[] = [];
  for (const round of curated) {
    // Skip rounds that reference missing object ids.
    const ids = [...round.match, round.odd];
    if (ids.some((id) => !LOGIC_OBJECTS[id])) continue;
    const match = [...round.match];
    while (match.length < 5) {
      // pad from same themed pool if short
      const pad = (Object.keys(LOGIC_OBJECTS) as LogicObjectId[]).find(
        (id) =>
          !id.startsWith("num") &&
          !match.includes(id) &&
          id !== round.odd &&
          !ids.includes(id),
      );
      if (!pad) break;
      // Prefer not padding randomly — leave shorter only if curated had 4.
      break;
    }
    if (match.length < 4) continue;
    puzzles.push({
      id: `o-pro-hard-${round.categoryId}-${puzzles.length + 1}`,
      prompt: "Pro challenge — which one breaks the hidden rule?",
      items: [...match, round.odd],
      oddOne: round.odd,
      categoryId: round.categoryId,
      categoryHint: round.categoryHint,
      revealHint: false,
      hideLabels: true,
    });
  }

  return shuffle(puzzles);
}

let cachedProOddPool: OddOneOutPuzzle[] | null = null;
export function getProOddPool(): OddOneOutPuzzle[] {
  if (!cachedProOddPool) {
    cachedProOddPool = buildProOddPool();
  }
  return cachedProOddPool;
}

const LOGIC_TIMES_FACTS: Array<{ left: number; right: number }> = [
  { left: 2, right: 3 },
  { left: 2, right: 4 },
  { left: 2, right: 5 },
  { left: 2, right: 6 },
  { left: 2, right: 7 },
  { left: 2, right: 8 },
  { left: 2, right: 9 },
  { left: 3, right: 3 },
  { left: 3, right: 4 },
  { left: 3, right: 5 },
  { left: 3, right: 6 },
  { left: 3, right: 7 },
  { left: 3, right: 8 },
  { left: 4, right: 4 },
  { left: 4, right: 5 },
  { left: 4, right: 6 },
  { left: 4, right: 7 },
  { left: 5, right: 5 },
  { left: 5, right: 6 },
  { left: 5, right: 7 },
  { left: 6, right: 6 },
  { left: 6, right: 7 },
  { left: 7, right: 7 },
  { left: 8, right: 8 },
  { left: 9, right: 9 },
];

function multiplyChoices(answer: number, span: number): number[] {
  const set = new Set<number>([answer]);
  while (set.size < 4) {
    const delta = Math.floor(Math.random() * span) + 1;
    const sign = Math.random() < 0.5 ? -1 : 1;
    const next = answer + sign * delta;
    if (next > 0 && next !== answer) set.add(next);
  }
  return shuffle([...set]);
}

export function pickMultiplyLogicPuzzle(): LogicMultiplyPuzzle {
  const fact =
    LOGIC_TIMES_FACTS[Math.floor(Math.random() * LOGIC_TIMES_FACTS.length)];
  const product = fact.left * fact.right;
  if (Math.random() < 0.55) {
    return {
      id: `logic-mul-${fact.left}x${fact.right}-${Date.now().toString(36)}`,
      kind: "multiply",
      left: fact.left,
      right: fact.right,
      answer: product,
      choices: multiplyChoices(product, 12),
      prompt: `What is ${fact.left} times ${fact.right}?`,
    };
  }
  return {
    id: `logic-miss-${fact.left}x-${product}-${Date.now().toString(36)}`,
    kind: "missingFactor",
    left: fact.left,
    right: product,
    answer: fact.right,
    choices: multiplyChoices(fact.right, 8),
    prompt: `${fact.left} times what number makes ${product}?`,
  };
}
