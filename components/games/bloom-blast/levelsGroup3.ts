import {
  tile,
  writeRotationIndex,
  type BloomChallenge,
  type BloomLevelConfig,
  type BloomSpeechPart,
  type BloomTileKind,
} from "@/components/games/bloom-blast/levelsConfig";

/* ——— Group 3 Master Champions (Ages 6–9) ——— */

export const LEVEL11_SPACE: BloomTileKind[] = [
  tile({
    id: "space-sun",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Sun",
    shape: "sun",
    fill: "#f59e0b",
    glow: "#fde047",
    speakLabel: "Bright sun",
  }),
  tile({
    id: "space-earth",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Earth",
    shape: "earth_planet",
    fill: "#2563eb",
    glow: "#22c55e",
    speakLabel: "Earth",
  }),
  tile({
    id: "space-moon",
    colorName: "Silver",
    colorKey: "silver",
    shapeName: "Moon",
    shape: "moon",
    fill: "#e2e8f0",
    glow: "#94a3b8",
    speakLabel: "Moon",
  }),
  tile({
    id: "space-saturn",
    colorName: "Gold",
    colorKey: "gold",
    shapeName: "Saturn",
    shape: "saturn",
    fill: "#d97706",
    glow: "#fbbf24",
    speakLabel: "Saturn",
  }),
  tile({
    id: "space-shooting-star",
    colorName: "Cyan",
    colorKey: "cyan",
    shapeName: "Shooting Star",
    shape: "shooting_star",
    fill: "#67e8f9",
    glow: "#a5f3fc",
    speakLabel: "Shooting star",
  }),
  tile({
    id: "space-rain-cloud",
    colorName: "Gray",
    colorKey: "gray",
    shapeName: "Rain Cloud",
    shape: "rain_cloud",
    fill: "#64748b",
    glow: "#38bdf8",
    speakLabel: "Rain cloud",
  }),
  tile({
    id: "space-cloud",
    colorName: "White",
    colorKey: "white",
    shapeName: "Cloud",
    shape: "cloud",
    fill: "#f8fafc",
    glow: "#cbd5e1",
    speakLabel: "Cloud",
  }),
  tile({
    id: "space-star",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Star",
    shape: "star",
    fill: "#facc15",
    glow: "#fef08a",
    speakLabel: "Star",
  }),
  tile({
    id: "space-mars",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Mars",
    shape: "circle",
    fill: "#dc2626",
    glow: "#fb7185",
    speakLabel: "Mars",
    emoji: "🔴",
  }),
  tile({
    id: "space-rocket",
    colorName: "Orange",
    colorKey: "orange",
    shapeName: "Rocket",
    shape: "rocket",
    fill: "#ea580c",
    glow: "#fdba74",
    speakLabel: "Rocket",
    emoji: "🚀",
  }),
  tile({
    id: "space-comet",
    colorName: "Cyan",
    colorKey: "cyan",
    shapeName: "Comet",
    shape: "shooting_star",
    fill: "#06b6d4",
    glow: "#a5f3fc",
    speakLabel: "Comet",
    emoji: "☄️",
  }),
  tile({
    id: "space-galaxy",
    colorName: "Purple",
    colorKey: "purple",
    shapeName: "Galaxy",
    shape: "star",
    fill: "#7c3aed",
    glow: "#d8b4fe",
    speakLabel: "Galaxy",
    emoji: "🌌",
  }),
  tile({
    id: "space-telescope",
    colorName: "Indigo",
    colorKey: "indigo",
    shapeName: "Telescope",
    shape: "diamond",
    fill: "#4f46e5",
    glow: "#a5b4fc",
    speakLabel: "Telescope",
    emoji: "🔭",
  }),
  tile({
    id: "space-rainbow",
    colorName: "Rainbow",
    colorKey: "rainbow",
    shapeName: "Rainbow",
    shape: "rainbow",
    fill: "#a855f7",
    glow: "#f472b6",
    speakLabel: "Rainbow",
    emoji: "🌈",
  }),
  tile({
    id: "space-crescent",
    colorName: "Gold",
    colorKey: "gold",
    shapeName: "Crescent",
    shape: "moon",
    fill: "#f59e0b",
    glow: "#fde68a",
    speakLabel: "Crescent moon",
    emoji: "🌙",
  }),
  tile({
    id: "space-ufo",
    colorName: "Lime",
    colorKey: "lime",
    shapeName: "Saucer",
    shape: "oval",
    fill: "#22c55e",
    glow: "#86efac",
    speakLabel: "Flying saucer",
    emoji: "🛸",
  }),
];

export function level11TilesForPlay(playIndex: number): BloomTileKind[] {
  const pool = LEVEL11_SPACE;
  const take = 6;
  const start = (playIndex * 2) % pool.length;
  const out: BloomTileKind[] = [];
  for (let i = 0; i < take; i++) out.push(pool[(start + i) % pool.length]!);
  return out;
}

export const LEVEL12_PLANTS: BloomTileKind[] = [
  tile({
    id: "plant-leaf",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Green Leaf",
    shape: "leaf",
    fill: "#16a34a",
    glow: "#86efac",
    speakLabel: "Green Leaf",
    plantPart: "leaf",
  }),
  tile({
    id: "plant-maple-leaf",
    colorName: "Orange",
    colorKey: "orange",
    shapeName: "Maple Leaf",
    shape: "leaf",
    fill: "#ea580c",
    glow: "#fdba74",
    speakLabel: "Maple Leaf",
    plantPart: "leaf",
    emoji: "🍁",
  }),
  tile({
    id: "plant-herb-leaf",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Herb Leaf",
    shape: "leaf",
    fill: "#22c55e",
    glow: "#86efac",
    speakLabel: "Herb Leaf",
    plantPart: "leaf",
    emoji: "🌿",
  }),
  tile({
    id: "plant-roots",
    colorName: "Brown",
    colorKey: "brown",
    shapeName: "Roots",
    shape: "roots",
    fill: "#92400e",
    glow: "#fbbf24",
    speakLabel: "Roots",
    plantPart: "root",
  }),
  tile({
    id: "plant-carrot-root",
    colorName: "Orange",
    colorKey: "orange",
    shapeName: "Carrot Root",
    shape: "carrot",
    fill: "#f97316",
    glow: "#fdba74",
    speakLabel: "Carrot Root",
    plantPart: "root",
    emoji: "🥕",
  }),
  tile({
    id: "plant-potato-root",
    colorName: "Brown",
    colorKey: "brown",
    shapeName: "Root Tuber",
    shape: "potato",
    fill: "#a16207",
    glow: "#fde68a",
    speakLabel: "Potato Root",
    plantPart: "root",
    emoji: "🥔",
  }),
  tile({
    id: "plant-petal",
    colorName: "Pink",
    colorKey: "pink",
    shapeName: "Flower Petal",
    shape: "petal",
    fill: "#ec4899",
    glow: "#f9a8d4",
    speakLabel: "Flower Petal",
    plantPart: "petal",
  }),
  tile({
    id: "plant-hibiscus",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Hibiscus",
    shape: "petal",
    fill: "#e11d48",
    glow: "#fda4af",
    speakLabel: "Hibiscus Petal",
    plantPart: "petal",
    emoji: "🌺",
  }),
  tile({
    id: "plant-blossom",
    colorName: "Pink",
    colorKey: "pink",
    shapeName: "Blossom",
    shape: "petal",
    fill: "#f472b6",
    glow: "#fbcfe8",
    speakLabel: "Blossom Petal",
    plantPart: "petal",
    emoji: "🌸",
  }),
  tile({
    id: "plant-seed",
    colorName: "Tan",
    colorKey: "tan",
    shapeName: "Seed",
    shape: "seed",
    fill: "#a16207",
    glow: "#fde68a",
    speakLabel: "Seed",
    plantPart: "seed",
  }),
  tile({
    id: "plant-chestnut-seed",
    colorName: "Brown",
    colorKey: "brown",
    shapeName: "Acorn Seed",
    shape: "seed",
    fill: "#78350f",
    glow: "#fbbf24",
    speakLabel: "Acorn Seed",
    plantPart: "seed",
    emoji: "🌰",
  }),
  tile({
    id: "plant-bean-seed",
    colorName: "Brown",
    colorKey: "brown",
    shapeName: "Bean Seed",
    shape: "seed",
    fill: "#92400e",
    glow: "#fde68a",
    speakLabel: "Bean Seed",
    plantPart: "seed",
    emoji: "🫘",
  }),
  tile({
    id: "plant-stem",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Stem",
    shape: "stem_plant",
    fill: "#15803d",
    glow: "#4ade80",
    speakLabel: "Stem",
    plantPart: "stem",
  }),
  tile({
    id: "plant-bamboo-stem",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Bamboo Stem",
    shape: "bamboo",
    fill: "#16a34a",
    glow: "#86efac",
    speakLabel: "Bamboo Stem",
    plantPart: "stem",
    emoji: "🎋",
  }),
  tile({
    id: "plant-sprout-stem",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Sprout Stem",
    shape: "stem_plant",
    fill: "#22c55e",
    glow: "#bbf7d0",
    speakLabel: "Sprout Stem",
    plantPart: "stem",
    emoji: "🌱",
  }),
];

const PLANT_PART_ROTATION: Extract<BloomChallenge, { type: "plantPart" }>[] = [
  {
    type: "plantPart",
    partKey: "root",
    banner: "Target: Roots (absorb water)!",
  },
  {
    type: "plantPart",
    partKey: "leaf",
    banner: "Target: Leaves (make food)!",
  },
  {
    type: "plantPart",
    partKey: "petal",
    banner: "Target: Flower Petals!",
  },
  {
    type: "plantPart",
    partKey: "seed",
    banner: "Target: Plant Seeds!",
  },
  {
    type: "plantPart",
    partKey: "stem",
    banner: "Target: Plant Stems!",
  },
];

export const LEVEL13_LIVING: BloomTileKind[] = [
  tile({
    id: "live-human",
    colorName: "Peach",
    colorKey: "peach",
    shapeName: "Human",
    shape: "human",
    fill: "#fdba74",
    glow: "#fed7aa",
    speakLabel: "Living thing",
    living: true,
  }),
  tile({
    id: "live-fish",
    colorName: "Cyan",
    colorKey: "cyan",
    shapeName: "Fish",
    shape: "fish",
    fill: "#06b6d4",
    glow: "#67e8f9",
    speakLabel: "Living thing",
    living: true,
  }),
  tile({
    id: "live-bird",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Bird",
    shape: "bird",
    fill: "#0ea5e9",
    glow: "#7dd3fc",
    speakLabel: "Living thing",
    living: true,
  }),
  tile({
    id: "live-tree",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Tree",
    shape: "tree",
    fill: "#16a34a",
    glow: "#86efac",
    speakLabel: "Living thing",
    living: true,
  }),
  tile({
    id: "live-flower",
    colorName: "Pink",
    colorKey: "pink",
    shapeName: "Flower",
    shape: "flower",
    fill: "#ec4899",
    glow: "#f9a8d4",
    speakLabel: "Living thing",
    living: true,
  }),
  tile({
    id: "live-bug",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Bug",
    shape: "bug",
    fill: "#65a30d",
    glow: "#bef264",
    speakLabel: "Living thing",
    living: true,
  }),
  tile({
    id: "live-boy",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Boy",
    shape: "boy",
    fill: "#3b82f6",
    glow: "#93c5fd",
    speakLabel: "Living thing",
    living: true,
  }),
  tile({
    id: "live-girl",
    colorName: "Pink",
    colorKey: "pink",
    shapeName: "Girl",
    shape: "girl",
    fill: "#f472b6",
    glow: "#fbcfe8",
    speakLabel: "Girl",
    living: true,
  }),
  tile({
    id: "live-lion",
    colorName: "Amber",
    colorKey: "amber",
    shapeName: "Lion",
    shape: "circle",
    fill: "#f59e0b",
    glow: "#fde68a",
    speakLabel: "Lion",
    living: true,
    emoji: "🦁",
  }),
  tile({
    id: "live-elephant",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Elephant",
    shape: "circle",
    fill: "#64748b",
    glow: "#cbd5e1",
    speakLabel: "Elephant",
    living: true,
    emoji: "🐘",
  }),
  tile({
    id: "live-butterfly",
    colorName: "Purple",
    colorKey: "purple",
    shapeName: "Butterfly",
    shape: "flower",
    fill: "#a855f7",
    glow: "#d8b4fe",
    speakLabel: "Butterfly",
    living: true,
    emoji: "🦋",
  }),
  tile({
    id: "live-dolphin",
    colorName: "Cyan",
    colorKey: "cyan",
    shapeName: "Dolphin",
    shape: "fish",
    fill: "#0284c7",
    glow: "#7dd3fc",
    speakLabel: "Dolphin",
    living: true,
    emoji: "🐬",
  }),
  tile({
    id: "live-owl",
    colorName: "Brown",
    colorKey: "brown",
    shapeName: "Owl",
    shape: "bird",
    fill: "#92400e",
    glow: "#fde68a",
    speakLabel: "Owl",
    living: true,
    emoji: "🦉",
  }),
  tile({
    id: "live-frog",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Frog",
    shape: "circle",
    fill: "#22c55e",
    glow: "#86efac",
    speakLabel: "Frog",
    living: true,
    emoji: "🐸",
  }),
  tile({
    id: "live-sunflower",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Sunflower",
    shape: "flower",
    fill: "#eab308",
    glow: "#fef08a",
    speakLabel: "Sunflower",
    living: true,
    emoji: "🌻",
  }),
];

export const LEVEL13_NONLIVING: BloomTileKind[] = [
  tile({
    id: "nl-rock",
    colorName: "Gray",
    colorKey: "gray",
    shapeName: "Rock",
    shape: "rock",
    fill: "#78716c",
    glow: "#a8a29e",
    speakLabel: "Non living thing",
    living: false,
  }),
  tile({
    id: "nl-car",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Car",
    shape: "car",
    fill: "#ef4444",
    glow: "#fb7185",
    speakLabel: "Non living thing",
    living: false,
  }),
  tile({
    id: "nl-sun",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Sun",
    shape: "sun",
    fill: "#f59e0b",
    glow: "#fde047",
    speakLabel: "Non living thing",
    living: false,
  }),
  tile({
    id: "nl-mountain",
    colorName: "Slate",
    colorKey: "slate",
    shapeName: "Mountain",
    shape: "mountain",
    fill: "#64748b",
    glow: "#94a3b8",
    speakLabel: "Non living thing",
    living: false,
  }),
  tile({
    id: "nl-cloud",
    colorName: "White",
    colorKey: "white",
    shapeName: "Cloud",
    shape: "cloud",
    fill: "#f1f5f9",
    glow: "#cbd5e1",
    speakLabel: "Non living thing",
    living: false,
  }),
  tile({
    id: "nl-book",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Book",
    shape: "book",
    fill: "#2563eb",
    glow: "#93c5fd",
    speakLabel: "Non living thing",
    living: false,
  }),
  tile({
    id: "nl-house",
    colorName: "Orange",
    colorKey: "orange",
    shapeName: "House",
    shape: "house",
    fill: "#ea580c",
    glow: "#fdba74",
    speakLabel: "Non living thing",
    living: false,
  }),
  tile({
    id: "nl-chair",
    colorName: "Brown",
    colorKey: "brown",
    shapeName: "Chair",
    shape: "chair",
    fill: "#a16207",
    glow: "#fbbf24",
    speakLabel: "Chair",
    living: false,
  }),
  tile({
    id: "nl-key",
    colorName: "Gold",
    colorKey: "gold",
    shapeName: "Key",
    shape: "diamond",
    fill: "#eab308",
    glow: "#fde047",
    speakLabel: "Key",
    living: false,
    emoji: "🔑",
  }),
  tile({
    id: "nl-crown",
    colorName: "Amber",
    colorKey: "amber",
    shapeName: "Crown",
    shape: "star",
    fill: "#f59e0b",
    glow: "#fde68a",
    speakLabel: "Crown",
    living: false,
    emoji: "👑",
  }),
  tile({
    id: "nl-bulb",
    colorName: "Yellow",
    colorKey: "yellow",
    shapeName: "Lamp",
    shape: "circle",
    fill: "#facc15",
    glow: "#fef08a",
    speakLabel: "Lamp",
    living: false,
    emoji: "💡",
  }),
  tile({
    id: "nl-guitar",
    colorName: "Orange",
    colorKey: "orange",
    shapeName: "Guitar",
    shape: "oval",
    fill: "#ea580c",
    glow: "#fdba74",
    speakLabel: "Guitar",
    living: false,
    emoji: "🎸",
  }),
  tile({
    id: "nl-umbrella",
    colorName: "Purple",
    colorKey: "purple",
    shapeName: "Umbrella",
    shape: "triangle",
    fill: "#8b5cf6",
    glow: "#c4b5fd",
    speakLabel: "Umbrella",
    living: false,
    emoji: "☂️",
  }),
  tile({
    id: "nl-clock",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Clock",
    shape: "circle",
    fill: "#ef4444",
    glow: "#fda4af",
    speakLabel: "Clock",
    living: false,
    emoji: "⏰",
  }),
  tile({
    id: "nl-camera",
    colorName: "Slate",
    colorKey: "slate",
    shapeName: "Camera",
    shape: "square",
    fill: "#475569",
    glow: "#cbd5e1",
    speakLabel: "Camera",
    living: false,
    emoji: "📷",
  }),
];

export const LEVEL13_MIX: BloomTileKind[] = [
  ...LEVEL13_LIVING,
  ...LEVEL13_NONLIVING,
];

const LIVING_ROTATION: Extract<BloomChallenge, { type: "living" }>[] = [
  {
    type: "living",
    living: true,
    banner: "Blast only LIVING things!",
  },
  {
    type: "living",
    living: false,
    banner: "Blast only NON-LIVING things!",
  },
];

export const LEVEL14_MATTER: BloomTileKind[] = [
  tile({
    id: "matter-ice",
    colorName: "Cyan",
    colorKey: "cyan",
    shapeName: "Ice",
    shape: "ice_cube",
    fill: "#67e8f9",
    glow: "#a5f3fc",
    speakLabel: "Ice",
    matterState: "solid",
  }),
  tile({
    id: "matter-wood",
    colorName: "Brown",
    colorKey: "brown",
    shapeName: "Wood",
    shape: "wood_block",
    fill: "#92400e",
    glow: "#fbbf24",
    speakLabel: "Wood",
    matterState: "solid",
  }),
  tile({
    id: "matter-rock",
    colorName: "Gray",
    colorKey: "gray",
    shapeName: "Rock",
    shape: "rock",
    fill: "#57534e",
    glow: "#a8a29e",
    speakLabel: "Rock",
    matterState: "solid",
  }),
  tile({
    id: "matter-brick",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Brick",
    shape: "square",
    fill: "#dc2626",
    glow: "#fca5a5",
    speakLabel: "Brick",
    matterState: "solid",
    emoji: "🧱",
  }),
  tile({
    id: "matter-diamond",
    colorName: "Cyan",
    colorKey: "cyan",
    shapeName: "Crystal",
    shape: "diamond",
    fill: "#06b6d4",
    glow: "#a5f3fc",
    speakLabel: "Crystal",
    matterState: "solid",
    emoji: "💎",
  }),
  tile({
    id: "matter-coin",
    colorName: "Gold",
    colorKey: "gold",
    shapeName: "Coin",
    shape: "circle",
    fill: "#eab308",
    glow: "#fde047",
    speakLabel: "Coin",
    matterState: "solid",
    emoji: "🪙",
  }),
  tile({
    id: "matter-water",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Water",
    shape: "water_splash",
    fill: "#2563eb",
    glow: "#93c5fd",
    speakLabel: "Water",
    matterState: "liquid",
  }),
  tile({
    id: "matter-juice",
    colorName: "Orange",
    colorKey: "orange",
    shapeName: "Juice",
    shape: "juice_bottle",
    fill: "#f97316",
    glow: "#fdba74",
    speakLabel: "Juice",
    matterState: "liquid",
  }),
  tile({
    id: "matter-milk",
    colorName: "White",
    colorKey: "white",
    shapeName: "Milk",
    shape: "milk_bottle",
    fill: "#f8fafc",
    glow: "#e2e8f0",
    speakLabel: "Milk",
    matterState: "liquid",
  }),
  tile({
    id: "matter-raindrop",
    colorName: "Blue",
    colorKey: "blue",
    shapeName: "Raindrop",
    shape: "water_splash",
    fill: "#3b82f6",
    glow: "#93c5fd",
    speakLabel: "Raindrop",
    matterState: "liquid",
    emoji: "💧",
  }),
  tile({
    id: "matter-honey",
    colorName: "Amber",
    colorKey: "amber",
    shapeName: "Honey",
    shape: "juice_bottle",
    fill: "#d97706",
    glow: "#fde68a",
    speakLabel: "Honey",
    matterState: "liquid",
    emoji: "🍯",
  }),
  tile({
    id: "matter-tea",
    colorName: "Green",
    colorKey: "green",
    shapeName: "Warm Tea",
    shape: "juice_bottle",
    fill: "#16a34a",
    glow: "#86efac",
    speakLabel: "Warm tea",
    matterState: "liquid",
    emoji: "🍵",
  }),
  tile({
    id: "matter-steam",
    colorName: "Gray",
    colorKey: "gray",
    shapeName: "Steam",
    shape: "steam",
    fill: "#94a3b8",
    glow: "#cbd5e1",
    speakLabel: "Steam",
    matterState: "gas",
  }),
  tile({
    id: "matter-balloon",
    colorName: "Red",
    colorKey: "red",
    shapeName: "Balloon",
    shape: "helium_balloon",
    fill: "#ef4444",
    glow: "#fb7185",
    speakLabel: "Helium",
    matterState: "gas",
  }),
  tile({
    id: "matter-smoke",
    colorName: "Slate",
    colorKey: "slate",
    shapeName: "Smoke",
    shape: "smoke",
    fill: "#64748b",
    glow: "#94a3b8",
    speakLabel: "Smoke",
    matterState: "gas",
  }),
  tile({
    id: "matter-wind",
    colorName: "Sky",
    colorKey: "sky",
    shapeName: "Air",
    shape: "cloud",
    fill: "#38bdf8",
    glow: "#bae6fd",
    speakLabel: "Air",
    matterState: "gas",
    emoji: "💨",
  }),
  tile({
    id: "matter-bubbles",
    colorName: "Cyan",
    colorKey: "cyan",
    shapeName: "Oxygen",
    shape: "steam",
    fill: "#06b6d4",
    glow: "#a5f3fc",
    speakLabel: "Oxygen",
    matterState: "gas",
    emoji: "🫧",
  }),
  tile({
    id: "matter-vapor",
    colorName: "White",
    colorKey: "white",
    shapeName: "Vapor",
    shape: "cloud",
    fill: "#cbd5e1",
    glow: "#f8fafc",
    speakLabel: "Cloud vapor",
    matterState: "gas",
    emoji: "☁️",
  }),
];

const MATTER_ROTATION: Extract<BloomChallenge, { type: "matter" }>[] = [
  {
    type: "matter",
    state: "liquid",
    banner: "Target: LIQUIDS!",
  },
  {
    type: "matter",
    state: "solid",
    banner: "Target: SOLIDS!",
  },
  {
    type: "matter",
    state: "gas",
    banner: "Target: GASES!",
  },
];

function wordGem(
  word: string,
  speechPart: BloomSpeechPart,
  fill: string,
  glow: string,
): BloomTileKind {
  const partLabel =
    speechPart === "adjective"
      ? "an Adjective"
      : speechPart === "verb"
        ? "an Action Verb"
        : "a Noun";
  return tile({
    id: `word-${word.toLowerCase()}`,
    colorName: speechPart,
    colorKey: speechPart,
    shapeName: word,
    shape: "word_gem",
    fill,
    glow,
    speakLabel: `${word} is ${partLabel}`,
    speechPart,
    displayWord: word,
  });
}

export const LEVEL15_WORDS: BloomTileKind[] = [
  wordGem("Fluffy", "adjective", "#a855f7", "#d8b4fe"),
  wordGem("Shiny", "adjective", "#eab308", "#fde047"),
  wordGem("Cold", "adjective", "#06b6d4", "#67e8f9"),
  wordGem("Loud", "adjective", "#ef4444", "#fb7185"),
  wordGem("Quick", "adjective", "#22c55e", "#86efac"),
  wordGem("Sweet", "adjective", "#ec4899", "#f9a8d4"),
  wordGem("Brave", "adjective", "#f97316", "#fdba74"),
  wordGem("Happy", "adjective", "#eab308", "#fef08a"),
  wordGem("Bright", "adjective", "#0ea5e9", "#7dd3fc"),
  wordGem("Running", "verb", "#3b82f6", "#93c5fd"),
  wordGem("Jumping", "verb", "#f97316", "#fdba74"),
  wordGem("Singing", "verb", "#8b5cf6", "#c4b5fd"),
  wordGem("Dancing", "verb", "#db2777", "#f9a8d4"),
  wordGem("Sleeping", "verb", "#6366f1", "#a5b4fc"),
  wordGem("Swimming", "verb", "#0ea5e9", "#7dd3fc"),
  wordGem("Flying", "verb", "#06b6d4", "#a5f3fc"),
  wordGem("Clapping", "verb", "#ec4899", "#fbcfe8"),
  wordGem("Drawing", "verb", "#16a34a", "#86efac"),
  wordGem("Book", "noun", "#64748b", "#94a3b8"),
  wordGem("Chair", "noun", "#78716c", "#a8a29e"),
  wordGem("Dog", "noun", "#a16207", "#fbbf24"),
  wordGem("Tree", "noun", "#166534", "#86efac"),
  wordGem("Apple", "noun", "#b91c1c", "#fca5a5"),
  wordGem("Cloud", "noun", "#475569", "#cbd5e1"),
  wordGem("Star", "noun", "#ca8a04", "#fde047"),
  wordGem("Boat", "noun", "#0284c7", "#7dd3fc"),
  wordGem("Moon", "noun", "#4f46e5", "#a5b4fc"),
];

const SPEECH_ROTATION: Extract<BloomChallenge, { type: "speechPart" }>[] = [
  {
    type: "speechPart",
    part: "adjective",
    banner: "Target: ADJECTIVES!",
  },
  {
    type: "speechPart",
    part: "verb",
    banner: "Target: VERBS!",
  },
  {
    type: "speechPart",
    part: "noun",
    banner: "Target: NOUNS!",
  },
];

function mathEq(
  expr: string,
  value: number,
  speak: string,
  fill: string,
  glow: string,
): BloomTileKind {
  const slug = expr.replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase();
  return tile({
    id: `math-${slug}-${value}`,
    colorName: "Math",
    colorKey: "math",
    shapeName: expr,
    shape: "math_bubble",
    fill,
    glow,
    speakLabel: speak,
    displayWord: expr,
    mathValue: value,
  });
}

/** Level 16 — equation bubbles for rotating targets 10 / 12 / 15 / 20 / 30 */
export const LEVEL16_MATH: BloomTileKind[] = [
  // Target 10
  mathEq("5 × 2", 10, "5 times 2 is 10", "#3b82f6", "#93c5fd"),
  mathEq("7 + 3", 10, "7 plus 3 is 10", "#22c55e", "#86efac"),
  mathEq("20 ÷ 2", 10, "20 divided by 2 is 10", "#a855f7", "#d8b4fe"),
  mathEq("14 - 4", 10, "14 minus 4 is 10", "#f97316", "#fdba74"),
  mathEq("6 + 4", 10, "6 plus 4 is 10", "#06b6d4", "#67e8f9"),
  mathEq("8 + 2", 10, "8 plus 2 is 10", "#ec4899", "#f9a8d4"),
  // Target 12
  mathEq("6 × 2", 12, "6 times 2 is 12", "#2563eb", "#60a5fa"),
  mathEq("9 + 3", 12, "9 plus 3 is 12", "#16a34a", "#4ade80"),
  mathEq("15 - 3", 12, "15 minus 3 is 12", "#ea580c", "#fb923c"),
  mathEq("4 × 3", 12, "4 times 3 is 12", "#7c3aed", "#c4b5fd"),
  mathEq("10 + 2", 12, "10 plus 2 is 12", "#0891b2", "#22d3ee"),
  mathEq("7 + 5", 12, "7 plus 5 is 12", "#db2777", "#f9a8d4"),
  // Target 15
  mathEq("5 × 3", 15, "5 times 3 is 15", "#1d4ed8", "#93c5fd"),
  mathEq("10 + 5", 15, "10 plus 5 is 15", "#15803d", "#86efac"),
  mathEq("20 - 5", 15, "20 minus 5 is 15", "#c2410c", "#fdba74"),
  mathEq("3 × 5", 15, "3 times 5 is 15", "#6d28d9", "#c4b5fd"),
  mathEq("12 + 3", 15, "12 plus 3 is 15", "#0e7490", "#67e8f9"),
  mathEq("8 + 7", 15, "8 plus 7 is 15", "#be185d", "#f9a8d4"),
  // Target 20
  mathEq("4 × 5", 20, "4 times 5 is 20", "#1e40af", "#60a5fa"),
  mathEq("10 + 10", 20, "10 plus 10 is 20", "#166534", "#4ade80"),
  mathEq("25 - 5", 20, "25 minus 5 is 20", "#9a3412", "#fb923c"),
  mathEq("2 × 10", 20, "2 times 10 is 20", "#5b21b6", "#a78bfa"),
  mathEq("16 + 4", 20, "16 plus 4 is 20", "#155e75", "#22d3ee"),
  mathEq("12 + 8", 20, "12 plus 8 is 20", "#9d174d", "#f9a8d4"),
  // Target 30
  mathEq("5 × 6", 30, "5 times 6 is 30", "#1e3a8a", "#93c5fd"),
  mathEq("20 + 10", 30, "20 plus 10 is 30", "#14532d", "#86efac"),
  mathEq("35 - 5", 30, "35 minus 5 is 30", "#7c2d12", "#fdba74"),
  mathEq("3 × 10", 30, "3 times 10 is 30", "#4c1d95", "#c4b5fd"),
  mathEq("15 + 15", 30, "15 plus 15 is 30", "#164e63", "#67e8f9"),
  mathEq("6 × 5", 30, "6 times 5 is 30", "#831843", "#f9a8d4"),
  // Distractors (never equal 10/12/15/20/30 — preserving exact target-to-distractor ratio)
  mathEq("3 × 3", 9, "3 times 3 is 9", "#64748b", "#94a3b8"),
  mathEq("5 + 4", 9, "5 plus 4 is 9", "#78716c", "#a8a29e"),
  mathEq("2 × 4", 8, "2 times 4 is 8", "#57534e", "#a8a29e"),
  mathEq("12 - 5", 7, "12 minus 5 is 7", "#44403c", "#a8a29e"),
  mathEq("4 + 2", 6, "4 plus 2 is 6", "#52525b", "#a1a1aa"),
  mathEq("11 + 2", 13, "11 plus 2 is 13", "#71717a", "#d4d4d8"),
  mathEq("8 × 2", 16, "8 times 2 is 16", "#6b7280", "#d1d5db"),
  mathEq("9 + 9", 18, "9 plus 9 is 18", "#737373", "#d4d4d4"),
  mathEq("9 + 5", 14, "9 plus 5 is 14", "#64748b", "#cbd5e1"),
  mathEq("8 + 9", 17, "8 plus 9 is 17", "#6b7280", "#cbd5e1"),
];

const MATH_TARGET_ROTATION: Extract<
  BloomChallenge,
  { type: "mathTarget" }
>[] = [
  { type: "mathTarget", target: 10, banner: "Target: 10" },
  { type: "mathTarget", target: 12, banner: "Target: 12" },
  { type: "mathTarget", target: 15, banner: "Target: 15" },
  { type: "mathTarget", target: 20, banner: "Target: 20" },
  { type: "mathTarget", target: 30, banner: "Target: 30" },
];


export const GROUP3_LEVELS: BloomLevelConfig[] = [
  {
    id: 11,
    group: 3,
    groupLevel: 1,
    title: "Outer Space and Sky",
    blurb: "Match space & sky friends — Bright sun, Moon, Mars & more!",
    enabled: true,
    gridSize: 5,
    targetMatches: 10,
    tiles: LEVEL11_SPACE,
    challenge: { type: "none" },
  },
  {
    id: 12,
    group: 3,
    groupLevel: 2,
    title: "Plant Biology",
    blurb: "Match the plant part on the banner — Leaves, Roots, Petals, Seeds & Stems!",
    enabled: true,
    gridSize: 5,
    targetMatches: 8,
    tiles: LEVEL12_PLANTS,
    challenge: {
      type: "plantPart",
      partKey: "root",
      banner: "Target: Roots (absorb water)!",
    },
  },
  {
    id: 13,
    group: 3,
    groupLevel: 3,
    title: "Living and Non-Living",
    blurb: "Match only living or non-living things — it changes each play!",
    enabled: true,
    gridSize: 5,
    targetMatches: 8,
    tiles: LEVEL13_MIX,
    challenge: {
      type: "living",
      living: true,
      banner: "Target: LIVING things!",
    },
  },
  {
    id: 14,
    group: 3,
    groupLevel: 4,
    title: "States of Matter",
    blurb: "Match only solids, liquids, or gases — learn the science!",
    enabled: true,
    gridSize: 5,
    targetMatches: 8,
    tiles: LEVEL14_MATTER,
    challenge: {
      type: "matter",
      state: "liquid",
      banner: "Target: LIQUIDS!",
    },
  },
  {
    id: 15,
    group: 3,
    groupLevel: 5,
    title: "Parts of Speech",
    blurb: "Match adjectives or verbs — Fluffy, Shiny, Running & more!",
    enabled: true,
    gridSize: 5,
    targetMatches: 8,
    tiles: LEVEL15_WORDS,
    challenge: {
      type: "speechPart",
      part: "adjective",
      banner: "Target: ADJECTIVES!",
    },
  },
  {
    id: 16,
    group: 3,
    groupLevel: 6,
    title: "Rapid Equation Balloons",
    blurb: "Match equations that equal the Target number!",
    enabled: true,
    gridSize: 5,
    targetMatches: 8,
    tiles: LEVEL16_MATH,
    challenge: {
      type: "mathTarget",
      target: 10,
      banner: "Target: 10",
    },
  },
];

const SPACE_SCENARIOS = [
  { label: "Solar System", startOffset: 0, bgTheme: "from-indigo-100 via-amber-50 to-sky-100" },
  { label: "Night Sky & Moon", startOffset: 4, bgTheme: "from-slate-200 via-indigo-100 to-violet-100" },
  { label: "Comets & Rockets", startOffset: 8, bgTheme: "from-cyan-100 via-sky-50 to-purple-100" },
  { label: "Galaxy & Rainbows", startOffset: 12, bgTheme: "from-fuchsia-100 via-violet-50 to-amber-100" },
] as const;

const PLANT_BG_THEMES: Record<string, string> = {
  root: "from-amber-100 via-orange-50 to-emerald-100",
  leaf: "from-emerald-100 via-lime-50 to-green-100",
  petal: "from-pink-100 via-rose-50 to-violet-100",
  seed: "from-yellow-100 via-amber-50 to-lime-100",
  stem: "from-teal-100 via-emerald-50 to-lime-100",
};

const LIVING_SCENARIOS = [
  { livingIdx: 0, bgTheme: "from-emerald-100 via-lime-50 to-sky-100" },
  { livingIdx: 1, bgTheme: "from-amber-100 via-orange-50 to-rose-100" },
  { livingIdx: 0, bgTheme: "from-cyan-100 via-teal-50 to-emerald-100", offset: 8 },
  { livingIdx: 1, bgTheme: "from-violet-100 via-pink-50 to-sky-100", offset: 8 },
] as const;

const MATTER_BG_THEMES: Record<string, string> = {
  liquid: "from-sky-100 via-cyan-50 to-blue-100",
  solid: "from-amber-100 via-stone-100 to-orange-100",
  gas: "from-violet-100 via-slate-50 to-sky-100",
};

const SPEECH_BG_THEMES: Record<string, string> = {
  adjective: "from-fuchsia-100 via-purple-50 to-pink-100",
  verb: "from-sky-100 via-blue-50 to-cyan-100",
  noun: "from-amber-100 via-emerald-50 to-teal-100",
};

const MATH_BG_THEMES: Record<number, string> = {
  10: "from-sky-100 via-blue-50 to-indigo-100",
  12: "from-emerald-100 via-lime-50 to-teal-100",
  15: "from-purple-100 via-violet-50 to-pink-100",
  20: "from-orange-100 via-amber-50 to-yellow-100",
  30: "from-rose-100 via-pink-50 to-violet-100",
};

export function beginGroup3Session(
  levelId: number,
  playIndex: number,
): BloomLevelConfig {
  const base = GROUP3_LEVELS.find((l) => l.id === levelId) ?? GROUP3_LEVELS[0]!;

  if (base.id === 11) {
    const scenario = SPACE_SCENARIOS[playIndex % SPACE_SCENARIOS.length]!;
    const pool = LEVEL11_SPACE;
    const tiles: BloomTileKind[] = [];
    for (let i = 0; i < 6; i++) tiles.push(pool[(scenario.startOffset + i) % pool.length]!);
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

  if (base.challenge.type === "plantPart") {
    const challenge =
      PLANT_PART_ROTATION[playIndex % PLANT_PART_ROTATION.length]!;
    writeRotationIndex(levelId, playIndex + 1);
    return {
      ...base,
      challenge,
      bgTheme:
        PLANT_BG_THEMES[challenge.partKey] ??
        "from-emerald-100 via-lime-50 to-teal-100",
      scenarioLabel: `Only ${challenge.partKey.charAt(0).toUpperCase() + challenge.partKey.slice(1)}s`,
      title: challenge.banner.replace(/!$/, ""),
      blurb: challenge.banner,
    };
  }

  if (base.challenge.type === "living") {
    const sc = LIVING_SCENARIOS[playIndex % LIVING_SCENARIOS.length]!;
    const challenge = LIVING_ROTATION[sc.livingIdx]!;
    const offset = "offset" in sc ? sc.offset : 0;
    const liveSlice: BloomTileKind[] = [];
    const nonLiveSlice: BloomTileKind[] = [];
    for (let i = 0; i < 8; i++) {
      liveSlice.push(LEVEL13_LIVING[(offset + i) % LEVEL13_LIVING.length]!);
      nonLiveSlice.push(LEVEL13_NONLIVING[(offset + i) % LEVEL13_NONLIVING.length]!);
    }
    const cleanBanner = challenge.living
      ? "Target: LIVING things!"
      : "Target: NON-LIVING things!";
    writeRotationIndex(levelId, playIndex + 1);
    return {
      ...base,
      tiles: [...liveSlice, ...nonLiveSlice],
      challenge: {
        ...challenge,
        banner: cleanBanner,
      },
      bgTheme: sc.bgTheme,
      scenarioLabel: challenge.living ? "Only Living Things" : "Only Non-Living",
      title: cleanBanner.replace(/!$/, ""),
      blurb: cleanBanner,
    };
  }

  if (base.challenge.type === "matter") {
    const challenge = MATTER_ROTATION[playIndex % MATTER_ROTATION.length]!;
    writeRotationIndex(levelId, playIndex + 1);
    return {
      ...base,
      challenge,
      bgTheme:
        MATTER_BG_THEMES[challenge.state] ??
        "from-sky-100 via-cyan-50 to-blue-100",
      scenarioLabel: `Only ${challenge.state.charAt(0).toUpperCase() + challenge.state.slice(1)}s`,
      title: challenge.banner.replace(/!$/, ""),
      blurb: challenge.banner,
    };
  }

  if (base.challenge.type === "speechPart") {
    const challenge = SPEECH_ROTATION[playIndex % SPEECH_ROTATION.length]!;
    writeRotationIndex(levelId, playIndex + 1);
    return {
      ...base,
      challenge,
      bgTheme:
        SPEECH_BG_THEMES[challenge.part] ??
        "from-fuchsia-100 via-purple-50 to-pink-100",
      scenarioLabel: `Only ${challenge.part.charAt(0).toUpperCase() + challenge.part.slice(1)}s`,
      title: challenge.banner.replace(/!$/, ""),
      blurb: challenge.banner,
    };
  }

  if (base.challenge.type === "mathTarget") {
    const challenge =
      MATH_TARGET_ROTATION[playIndex % MATH_TARGET_ROTATION.length]!;
    writeRotationIndex(levelId, playIndex + 1);
    return {
      ...base,
      challenge,
      bgTheme:
        MATH_BG_THEMES[challenge.target] ??
        "from-sky-100 via-blue-50 to-indigo-100",
      scenarioLabel: `Target: ${challenge.target}`,
      title: challenge.banner,
      blurb: `Match equations that equal ${challenge.target}!`,
    };
  }

  writeRotationIndex(levelId, playIndex + 1);
  return base;
}
