import {
  TANGRAM_SNAP_RADIUS_ADVANCED_PX,
  shuffle,
  type LogicObjectId,
  type OddOneOutPuzzle,
  type PatternPuzzle,
  type TangramPuzzle,
} from "@/utils/logicPuzzles";
import {
  CLOSE_OUTSIDERS,
  ODD_CATEGORIES,
  combinations4,
} from "@/utils/logicPoolsShared";

export const PATTERN_POOL_ADVANCED: PatternPuzzle[] = [
  {
    id: "p-abc-star-moon-sun",
    prompt: "What comes next in this longer pattern?",
    sequence: ["star", "moon", "sun", "star", "moon"],
    answer: "sun",
    choices: ["sun", "heart", "moon", "cloud"],
    patternLabel: "ABC",
  },
  {
    id: "p-aabb-apple",
    prompt: "What comes next in this longer pattern?",
    sequence: ["apple", "apple", "banana", "banana", "apple"],
    answer: "apple",
    choices: ["apple", "grapes", "car", "banana"],
    patternLabel: "AABB",
  },
  {
    id: "p-abba-circle",
    prompt: "What comes next in this longer pattern?",
    sequence: ["circle", "square", "square", "circle", "circle"],
    answer: "square",
    choices: ["square", "triangle", "star", "circle"],
    patternLabel: "ABBA",
  },
  {
    id: "p-hard-fish-bird",
    prompt: "What comes next in this longer pattern?",
    sequence: ["fish", "bird", "fish", "bird", "fish"],
    answer: "bird",
    choices: ["bird", "duck", "ball", "frog"],
    patternLabel: "HARD",
  },
  {
    id: "p-hard-car-bus-train",
    prompt: "What comes next in this longer pattern?",
    sequence: ["car", "bus", "train", "car", "bus"],
    answer: "train",
    choices: ["train", "bike", "plane", "bus"],
    patternLabel: "HARD",
  },
  {
    id: "p-aabb-heart-star",
    prompt: "What comes next in this longer pattern?",
    sequence: ["heart", "heart", "star", "star", "heart"],
    answer: "heart",
    choices: ["heart", "flower", "moon", "star"],
    patternLabel: "AABB",
  },
  // Former Pro warm-ups — now Ages 3+ Advanced.
  {
    id: "p-adv-abcd-vehicles",
    prompt: "What comes next in this longer pattern?",
    sequence: ["car", "bus", "train", "plane", "car", "bus", "train"],
    answer: "plane",
    choices: ["plane", "bike", "rocket", "bus", "helicopter"],
    patternLabel: "HARD",
  },
  {
    id: "p-adv-abac",
    prompt: "Find the hidden rule — what comes next?",
    sequence: ["star", "moon", "star", "sun", "star", "moon", "star"],
    answer: "sun",
    choices: ["sun", "moon", "cloud", "heart", "star"],
    patternLabel: "HARD",
  },
  {
    id: "p-adv-aabbcc",
    prompt: "Pairs keep growing — what comes next?",
    sequence: ["apple", "apple", "banana", "banana", "grapes", "grapes", "apple"],
    answer: "apple",
    choices: ["apple", "banana", "grapes", "orange", "strawberry"],
    patternLabel: "HARD",
  },
  {
    id: "p-adv-skip-shapes",
    prompt: "Shapes march in order — what comes next?",
    sequence: ["circle", "square", "triangle", "circle", "square", "triangle", "circle"],
    answer: "square",
    choices: ["square", "diamond", "triangle", "star", "circle"],
    patternLabel: "HARD",
  },
  {
    id: "p-adv-abba-long",
    prompt: "Mirror pattern — what comes next?",
    sequence: ["fish", "bird", "bird", "fish", "fish", "bird", "bird"],
    answer: "fish",
    choices: ["fish", "duck", "frog", "bird", "butterfly"],
    patternLabel: "HARD",
  },
  {
    id: "p-adv-nature-cycle",
    prompt: "Nature cycle — what comes next?",
    sequence: ["seedling", "flower", "tree", "leaf", "seedling", "flower", "tree"],
    answer: "leaf",
    choices: ["leaf", "cactus", "mushroom", "palm", "flower"],
    patternLabel: "HARD",
  },
  {
    id: "p-adv-music-repeat",
    prompt: "Listen with your eyes — what comes next?",
    sequence: ["drum", "guitar", "piano", "drum", "guitar", "piano", "drum"],
    answer: "guitar",
    choices: ["guitar", "violin", "trumpet", "piano", "notes"],
    patternLabel: "HARD",
  },
  {
    id: "p-adv-double-then",
    prompt: "Two the same, then a new friend — what comes next?",
    sequence: ["dog", "dog", "cat", "bunny", "bunny", "duck", "lion"],
    answer: "lion",
    choices: ["lion", "tiger", "sheep", "cat", "monkey"],
    patternLabel: "HARD",
  },
  {
    id: "p-adv-sky-switch",
    prompt: "Sky friends swap — what comes next?",
    sequence: ["sun", "cloud", "moon", "star", "sun", "cloud", "moon"],
    answer: "star",
    choices: ["star", "rainbow", "snowflake", "cloud", "rocket"],
    patternLabel: "HARD",
  },
  {
    id: "p-adv-ababc",
    prompt: "The rule gets longer — what comes next?",
    sequence: ["heart", "star", "heart", "star", "diamond", "heart", "star"],
    answer: "heart",
    choices: ["heart", "diamond", "flower", "crown", "star"],
    patternLabel: "HARD",
  },
];

export const TANGRAM_POOL_ADVANCED: TangramPuzzle[] = [
  {
    id: "t-adv-6a",
    prompt: "Expert board! Match all six shapes — drag carefully onto each icon!",
    slots: ["circle", "star", "triangle", "square", "heart", "moon"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_ADVANCED_PX,
    hideGhosts: false,
    dragOnly: true,
  },
  {
    id: "t-adv-6b",
    prompt: "Super hard! Six shapes with tiny magnets — drag onto the matching icon!",
    slots: ["moon", "heart", "square", "triangle", "star", "circle"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_ADVANCED_PX,
    hideGhosts: false,
    dragOnly: true,
  },
  {
    id: "t-adv-6c",
    prompt: "Master board! Drag every shape onto its matching cutout icon!",
    slots: ["heart", "circle", "moon", "star", "square", "triangle"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_ADVANCED_PX,
    hideGhosts: false,
    dragOnly: true,
  },
  // Former Pro blank boards — now Ages 3+ Advanced.
  {
    id: "t-adv-blank-6a",
    prompt: "Blank cutouts — drag each shape to its exact home!",
    slots: ["circle", "star", "triangle", "square", "heart", "moon"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_ADVANCED_PX,
    hideGhosts: true,
    dragOnly: true,
  },
  {
    id: "t-adv-blank-6b",
    prompt: "No icons inside — only the silhouette outline!",
    slots: ["moon", "triangle", "heart", "circle", "square", "star"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_ADVANCED_PX,
    hideGhosts: true,
    dragOnly: true,
  },
  {
    id: "t-adv-blank-6c",
    prompt: "Tiny magnets and empty windows — drag carefully!",
    slots: ["square", "moon", "star", "heart", "triangle", "circle"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_ADVANCED_PX,
    hideGhosts: true,
    dragOnly: true,
  },
  {
    id: "t-adv-blank-6d",
    prompt: "Remember each shape — the board stays blank!",
    slots: ["heart", "star", "moon", "square", "circle", "triangle"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_ADVANCED_PX,
    hideGhosts: true,
    dragOnly: true,
  },
];

const ADVANCED_ODD_CATEGORY_IDS = new Set([
  "sky",
  "nature",
  "school",
  "clothes",
  "music",
  "pretty",
  "shapes",
  "bugs",
  "weather",
  "sweets",
  "ocean",
  "sports",
]);

/** Advanced bank: 4 matching + 1 near-miss outsider, no hints/labels. */
function buildAdvancedOddPool(): OddOneOutPuzzle[] {
  const puzzles: OddOneOutPuzzle[] = [];
  const seen = new Set<string>();
  const categories = ODD_CATEGORIES.filter(
    (c) => ADVANCED_ODD_CATEGORY_IDS.has(c.id) && c.members.length >= 4,
  );

  const curated: Array<{
    categoryId: string;
    categoryHint: string;
    match: LogicObjectId[];
    odd: LogicObjectId;
  }> = [
    { categoryId: "sky", categoryHint: "things in the sky", match: ["sun", "moon", "star", "cloud"], odd: "flower" },
    { categoryId: "sky", categoryHint: "things in the sky", match: ["sun", "moon", "rainbow", "helicopter"], odd: "bird" },
    { categoryId: "sky", categoryHint: "things in the sky", match: ["kite", "plane", "rocket", "cloud"], odd: "boat" },
    { categoryId: "nature", categoryHint: "nature friends", match: ["flower", "tree", "leaf", "cactus"], odd: "rainbow" },
    { categoryId: "nature", categoryHint: "nature friends", match: ["mushroom", "palm", "seedling", "leaf"], odd: "pizza" },
    { categoryId: "shapes", categoryHint: "shapes", match: ["circle", "triangle", "square", "diamond"], odd: "ball" },
    { categoryId: "shapes", categoryHint: "shapes", match: ["circle", "heart", "square", "star"], odd: "clock" },
    { categoryId: "pretty", categoryHint: "pretty sparkly things", match: ["heart", "flower", "star", "diamond"], odd: "sun" },
    { categoryId: "pretty", categoryHint: "pretty sparkly things", match: ["crown", "rainbow", "diamond", "star"], odd: "cookie" },
    { categoryId: "music", categoryHint: "music things", match: ["drum", "guitar", "violin", "trumpet"], odd: "phone" },
    { categoryId: "music", categoryHint: "music things", match: ["piano", "mic", "headphones", "notes"], odd: "globe" },
    { categoryId: "clothes", categoryHint: "things to wear", match: ["hat", "dress", "gloves", "scarf"], odd: "robot" },
    { categoryId: "clothes", categoryHint: "things to wear", match: ["shoe", "shirt", "pants", "glasses"], odd: "teddy" },
    { categoryId: "school", categoryHint: "school things", match: ["book", "pencil", "backpack", "ruler"], odd: "donut" },
    { categoryId: "school", categoryHint: "school things", match: ["crayon", "scissors", "globe", "cup"], odd: "lion" },
    { categoryId: "bugs", categoryHint: "little bugs", match: ["bee", "butterfly", "ladybug", "snail"], odd: "plane" },
    { categoryId: "weather", categoryHint: "weather things", match: ["sun", "cloud", "snowflake", "umbrella"], odd: "banana" },
    { categoryId: "weather", categoryHint: "weather things", match: ["rainbow", "snowman", "cloud", "umbrella"], odd: "car" },
    { categoryId: "sweets", categoryHint: "sweet treats", match: ["cookie", "cake", "donut", "candy"], odd: "broccoli" },
    { categoryId: "ocean", categoryHint: "ocean friends", match: ["octopus", "crab", "whale", "dolphin"], odd: "cow" },
    { categoryId: "sports", categoryHint: "sports things", match: ["basketball", "tennis", "baseball", "trophy"], odd: "lamp" },
    { categoryId: "animals-fly", categoryHint: "flying animals", match: ["bird", "bee", "butterfly", "owl"], odd: "helicopter" },
    { categoryId: "round", categoryHint: "round foods", match: ["orange", "cookie", "donut", "tomato"], odd: "banana" },
  ];

  for (const round of curated) {
    puzzles.push({
      id: `o-adv-curated-${puzzles.length + 1}`,
      prompt: "Look carefully — which one does not belong?",
      items: [...round.match, round.odd],
      oddOne: round.odd,
      categoryId: round.categoryId,
      categoryHint: round.categoryHint,
      revealHint: false,
      hideLabels: true,
    });
  }

  for (const category of categories) {
    const fours = shuffle(combinations4(category.members)).slice(0, 28);
    const nearMisses = shuffle(
      (CLOSE_OUTSIDERS[category.id] ?? []).filter(
        (id) => !category.members.includes(id),
      ),
    );

    let made = 0;
    for (const four of fours) {
      for (const odd of nearMisses) {
        const key = `adv:${category.id}:${[...four].sort().join("-")}|${odd}`;
        if (seen.has(key)) continue;
        seen.add(key);
        puzzles.push({
          id: `o-adv-${category.id}-${puzzles.length + 1}`,
          prompt: "Look carefully — which one does not belong?",
          items: [...four, odd],
          oddOne: odd,
          categoryId: category.id,
          categoryHint: category.label,
          revealHint: false,
          hideLabels: true,
        });
        made += 1;
        if (made >= 20) break;
      }
      if (made >= 20) break;
    }
  }

  return shuffle(puzzles);
}

/**
 * Former Pro odd-one-out — moved into Ages 3+ Advanced.
 */
function buildFormerProOddPool(): OddOneOutPuzzle[] {
  const curated: Array<{
    categoryId: string;
    categoryHint: string;
    match: LogicObjectId[];
    odd: LogicObjectId;
  }> = [
    {
      categoryId: "instruments",
      categoryHint: "musical instruments",
      match: ["drum", "guitar", "violin", "trumpet", "piano"],
      odd: "notes",
    },
    {
      categoryId: "fly-animals",
      categoryHint: "animals that fly",
      match: ["bird", "bee", "butterfly", "owl", "ladybug"],
      odd: "helicopter",
    },
    {
      categoryId: "mammals",
      categoryHint: "mammals",
      match: ["dog", "cat", "bunny", "sheep", "cow"],
      odd: "duck",
    },
    {
      categoryId: "ocean-animals",
      categoryHint: "ocean animals",
      match: ["fish", "octopus", "crab", "whale", "dolphin"],
      odd: "frog",
    },
    {
      categoryId: "write-tools",
      categoryHint: "things for writing or drawing",
      match: ["pencil", "crayon", "scissors", "ruler", "book"],
      odd: "globe",
    },
    {
      categoryId: "wear-body",
      categoryHint: "clothes you wear",
      match: ["hat", "shirt", "pants", "dress", "scarf"],
      odd: "backpack",
    },
    {
      categoryId: "round-food",
      categoryHint: "round foods",
      match: ["orange", "cookie", "donut", "tomato", "pizza"],
      odd: "banana",
    },
    {
      categoryId: "night-sky",
      categoryHint: "night sky friends",
      match: ["moon", "star", "owl", "snowman", "cloud"],
      odd: "sun",
    },
    {
      categoryId: "wheels",
      categoryHint: "things with wheels",
      match: ["car", "bus", "bike", "truck", "scooter"],
      odd: "boat",
    },
    {
      categoryId: "sweet-only",
      categoryHint: "sweet treats",
      match: ["cookie", "cake", "donut", "candy", "icecream"],
      odd: "pizza",
    },
    {
      categoryId: "plants",
      categoryHint: "growing plants",
      match: ["flower", "tree", "leaf", "cactus", "seedling"],
      odd: "mushroom",
    },
    {
      categoryId: "sports-gear",
      categoryHint: "sports things",
      match: ["basketball", "tennis", "baseball", "trophy", "bike"],
      odd: "gamepad",
    },
    {
      categoryId: "home-furniture",
      categoryHint: "home furniture",
      match: ["bed", "chair", "lamp", "clock", "key"],
      odd: "phone",
    },
    {
      categoryId: "farm-only",
      categoryHint: "farm animals",
      match: ["cow", "sheep", "chick", "horse", "duck"],
      odd: "lion",
    },
    {
      categoryId: "red-fruit",
      categoryHint: "red or pink fruits",
      match: ["apple", "strawberry", "cherry", "watermelon", "peach"],
      odd: "carrot",
    },
    {
      categoryId: "fly-machines",
      categoryHint: "things that can fly",
      match: ["plane", "helicopter", "rocket", "kite", "bird"],
      odd: "submarine",
    },
  ];

  const puzzles: OddOneOutPuzzle[] = [];
  for (const round of curated) {
    let match = [...round.match];
    if (match.length < 5) {
      const cat = ODD_CATEGORIES.find((c) => c.id === round.categoryId);
      const extras = (cat?.members ?? []).filter(
        (id) => !match.includes(id) && id !== round.odd,
      );
      match = [...match, ...extras].slice(0, 5);
    }
    if (match.length < 5) continue;
    puzzles.push({
      id: `o-adv-expro-${round.categoryId}-${puzzles.length + 1}`,
      prompt: "Look carefully — which one does not belong?",
      items: [...match.slice(0, 5), round.odd],
      oddOne: round.odd,
      categoryId: round.categoryId,
      categoryHint: round.categoryHint,
      revealHint: false,
      hideLabels: true,
    });
  }

  const seen = new Set<string>(puzzles.map((p) => p.id));
  const categories = ODD_CATEGORIES.filter((c) => c.members.length >= 5);
  for (const category of categories) {
    const fives = shuffle(combinations4(category.members))
      .map((four) => {
        const extra = category.members.find((id) => !four.includes(id));
        return extra ? [...four, extra] : null;
      })
      .filter((x): x is LogicObjectId[] => Boolean(x))
      .slice(0, 12);
    const nearMisses = shuffle(
      (CLOSE_OUTSIDERS[category.id] ?? []).filter(
        (id) => !category.members.includes(id),
      ),
    );
    let made = 0;
    for (const five of fives) {
      for (const odd of nearMisses) {
        const key = `adv-expro:${category.id}:${[...five].sort().join("-")}|${odd}`;
        if (seen.has(key)) continue;
        seen.add(key);
        puzzles.push({
          id: `o-adv-expro-${category.id}-${puzzles.length + 1}`,
          prompt: "Look carefully — which one does not belong?",
          items: [...five, odd],
          oddOne: odd,
          categoryId: category.id,
          categoryHint: category.label,
          revealHint: false,
          hideLabels: true,
        });
        made += 1;
        if (made >= 8) break;
      }
      if (made >= 8) break;
    }
  }

  return shuffle(puzzles);
}


let cachedAdvancedOddPool: OddOneOutPuzzle[] | null = null;
export function getAdvancedOddPool(): OddOneOutPuzzle[] {
  if (!cachedAdvancedOddPool) {
    cachedAdvancedOddPool = shuffle([
      ...buildAdvancedOddPool(),
      ...buildFormerProOddPool(),
    ]);
  }
  return cachedAdvancedOddPool;
}
