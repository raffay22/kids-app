import {
  LOGIC_OBJECTS,
  TANGRAM_SNAP_RADIUS_PX,
  shuffle,
  type LogicObjectId,
  type OddOneOutPuzzle,
  type PatternPuzzle,
  type TangramPuzzle,
} from "@/utils/logicPuzzles";
import {
  CLOSE_OUTSIDERS,
  ODD_CATEGORIES,
  combinations3,
} from "@/utils/logicPoolsShared";

export const PATTERN_POOL_EASY: PatternPuzzle[] = [
  {
    id: "p-ab-star-moon",
    prompt: "What comes next in the pattern?",
    sequence: ["star", "moon", "star"],
    answer: "moon",
    choices: ["moon", "sun", "heart"],
    patternLabel: "AB",
  },
  {
    id: "p-ab-sun-heart",
    prompt: "What comes next in the pattern?",
    sequence: ["sun", "heart", "sun"],
    answer: "heart",
    choices: ["moon", "heart", "star"],
    patternLabel: "AB",
  },
  {
    id: "p-ab-circle-square",
    prompt: "What comes next in the pattern?",
    sequence: ["circle", "square", "circle"],
    answer: "square",
    choices: ["triangle", "square", "star"],
    patternLabel: "AB",
  },
  {
    id: "p-ab-apple-banana",
    prompt: "What comes next in the pattern?",
    sequence: ["apple", "banana", "apple"],
    answer: "banana",
    choices: ["banana", "car", "flower"],
    patternLabel: "AB",
  },
  {
    id: "p-ab-dog-cat",
    prompt: "What comes next in the pattern?",
    sequence: ["dog", "cat", "dog"],
    answer: "cat",
    choices: ["cat", "bus", "tree"],
    patternLabel: "AB",
  },
];

export const TANGRAM_POOL_EASY: TangramPuzzle[] = [
  {
    id: "t-basic-4",
    prompt: "Fit every shape into its matching cutout!",
    slots: ["circle", "star", "triangle", "square"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_PX,
    hideGhosts: false,
    dragOnly: false,
  },
  {
    id: "t-circle-star",
    prompt: "Snap the glowing shapes into the glass board!",
    slots: ["circle", "star", "square", "triangle"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_PX,
    hideGhosts: false,
    dragOnly: false,
  },
  {
    id: "t-mix",
    prompt: "Match each 3D shape to its cozy home!",
    slots: ["triangle", "circle", "square", "star"],
    snapRadiusPx: TANGRAM_SNAP_RADIUS_PX,
    hideGhosts: false,
    dragOnly: false,
  },
];

const EASY_ODD_CATEGORY_IDS = new Set([
  "fruits",
  "animals",
  "vehicles",
  "toys",
  "food",
  "vegetables",
  "farm",
  "ocean",
  "sports",
  "home",
]);

/** Easy bank: 3 matching + 1 obvious outsider, with category hints. */
function buildEasyOddPool(): OddOneOutPuzzle[] {
  const allIds = (Object.keys(LOGIC_OBJECTS) as LogicObjectId[]).filter(
    (id) => !String(id).startsWith("num"),
  );
  const puzzles: OddOneOutPuzzle[] = [];
  const seen = new Set<string>();
  const categories = ODD_CATEGORIES.filter(
    (c) => EASY_ODD_CATEGORY_IDS.has(c.id) && c.members.length >= 3,
  );

  for (const category of categories) {
    const trios = shuffle(combinations3(category.members)).slice(0, 40);
    const obviousOutsiders = shuffle(
      allIds.filter(
        (id) =>
          !category.members.includes(id) &&
          !(CLOSE_OUTSIDERS[category.id] ?? []).includes(id),
      ),
    ).slice(0, 28);

    let made = 0;
    for (const trio of trios) {
      for (const odd of obviousOutsiders) {
        const key = `easy:${category.id}:${[...trio].sort().join("-")}|${odd}`;
        if (seen.has(key)) continue;
        seen.add(key);
        puzzles.push({
          id: `o-easy-${category.id}-${puzzles.length + 1}`,
          prompt: "Which one does not belong here?",
          items: [...trio, odd],
          oddOne: odd,
          categoryId: category.id,
          categoryHint: category.label,
          revealHint: true,
          hideLabels: false,
        });
        made += 1;
        if (made >= 24) break;
      }
      if (made >= 24) break;
    }
  }

  return shuffle(puzzles);
}

let cachedEasyOddPool: OddOneOutPuzzle[] | null = null;
export function getEasyOddPool(): OddOneOutPuzzle[] {
  if (!cachedEasyOddPool) {
    cachedEasyOddPool = buildEasyOddPool();
  }
  return cachedEasyOddPool;
}
