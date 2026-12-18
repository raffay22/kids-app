import {
  tile,
  writeRotationIndex,
  type BloomChallenge,
  type BloomLevelConfig,
  type BloomShapeKind,
  type BloomTileKind,
} from "@/components/games/bloom-blast/levelsConfig";

function fruitTile(
  id: string,
  name: string,
  shape: BloomShapeKind,
  colorName: string,
  colorKey: string,
  fill: string,
  glow: string,
  adjective: string,
  emoji?: string,
): BloomTileKind {
  return tile({
    id,
    colorName,
    colorKey,
    shapeName: name,
    shape,
    fill,
    glow,
    speakLabel: `${adjective} ${name}`,
    category: "fruit",
    emoji,
  });
}

function veggieTile(
  id: string,
  name: string,
  shape: BloomShapeKind,
  colorName: string,
  colorKey: string,
  fill: string,
  glow: string,
  adjective: string,
  emoji?: string,
): BloomTileKind {
  return tile({
    id,
    colorName,
    colorKey,
    shapeName: name,
    shape,
    fill,
    glow,
    speakLabel: `${adjective} ${name}`,
    category: "vegetable",
    emoji,
  });
}

function vehicleTile(
  id: string,
  name: string,
  shape: BloomShapeKind,
  colorName: string,
  colorKey: string,
  fill: string,
  glow: string,
  adjective: string,
  emoji?: string,
): BloomTileKind {
  return tile({
    id,
    colorName,
    colorKey,
    shapeName: name,
    shape,
    fill,
    glow,
    speakLabel: `${adjective} ${name}`,
    category: "vehicle",
    emoji,
  });
}

/** Level 6 — Sweet & Crunchy Fruits (expanded set) */
export const LEVEL6_FRUITS: BloomTileKind[] = [
  fruitTile("fruit-apple", "Apple", "apple", "Red", "red", "#ef4444", "#fb7185", "Crunchy"),
  fruitTile("fruit-banana", "Banana", "banana", "Yellow", "yellow", "#eab308", "#fde047", "Tasty"),
  fruitTile("fruit-strawberry", "Strawberry", "strawberry", "Red", "red", "#dc2626", "#f87171", "Sweet"),
  fruitTile("fruit-orange", "Orange", "orange_fruit", "Orange", "orange", "#f97316", "#fdba74", "Juicy"),
  fruitTile("fruit-grapes", "Grapes", "grapes", "Purple", "purple", "#7c3aed", "#c4b5fd", "Yummy"),
  fruitTile("fruit-watermelon", "Watermelon", "watermelon", "Green", "green", "#16a34a", "#86efac", "Juicy"),
  fruitTile("fruit-mango", "Mango", "mango", "Orange", "orange", "#ea580c", "#fdba74", "Sweet"),
  fruitTile("fruit-pear", "Pear", "pear", "Green", "green", "#65a30d", "#bef264", "Fresh"),
  fruitTile("fruit-cherry", "Cherry", "cherry", "Red", "red", "#be123c", "#fb7185", "Sweet"),
  fruitTile("fruit-pineapple", "Pineapple", "pineapple", "Yellow", "yellow", "#ca8a04", "#facc15", "Tangy"),
  fruitTile("fruit-kiwi", "Kiwi", "kiwi", "Green", "green", "#4d7c0f", "#a3e635", "Fuzzy"),
  fruitTile("fruit-peach", "Peach", "peach", "Orange", "orange", "#fb923c", "#fdba74", "Soft"),
  fruitTile("fruit-lemon", "Lemon", "lemon", "Yellow", "yellow", "#facc15", "#fef08a", "Zesty"),
  fruitTile("fruit-blueberry", "Blueberry", "blueberry", "Blue", "blue", "#2563eb", "#93c5fd", "Tiny"),
  fruitTile("fruit-coconut", "Coconut", "circle", "Brown", "brown", "#92400e", "#fde68a", "Sweet", "🥥"),
  fruitTile("fruit-melon", "Melon", "oval", "Green", "green", "#22c55e", "#bbf7d0", "Juicy", "🍈"),
  fruitTile("fruit-green-apple", "Green Apple", "apple", "Green", "green", "#16a34a", "#86efac", "Crisp", "🍏"),
  fruitTile("fruit-tangerine", "Tangerine", "orange_fruit", "Orange", "orange", "#f97316", "#fed7aa", "Sweet", "🍊"),
  fruitTile("fruit-plum", "Plum", "circle", "Purple", "purple", "#9333ea", "#e9d5ff", "Juicy", "🫐"),
  fruitTile("fruit-avocado", "Avocado", "pear", "Green", "green", "#15803d", "#bbf7d0", "Creamy", "🥑"),
  fruitTile("fruit-guava", "Guava", "pear", "Green", "green", "#4d7c0f", "#bef264", "Fresh", "🍐"),
  fruitTile("fruit-berries", "Cherries", "cherry", "Red", "red", "#e11d48", "#fecdd3", "Yummy", "🍒"),
];

/** Level 7 — Healthy Garden Vegetables (expanded set) */
export const LEVEL7_VEGGIES: BloomTileKind[] = [
  veggieTile("veg-carrot", "Carrot", "carrot", "Orange", "orange", "#f97316", "#fdba74", "Fresh"),
  veggieTile("veg-broccoli", "Broccoli", "broccoli", "Green", "green", "#16a34a", "#86efac", "Green"),
  veggieTile("veg-tomato", "Tomato", "tomato", "Red", "red", "#ef4444", "#fb7185", "Bright"),
  veggieTile("veg-corn", "Corn", "corn", "Yellow", "yellow", "#eab308", "#fde047", "Yummy"),
  veggieTile("veg-peas", "Peas", "peas", "Green", "green", "#22c55e", "#4ade80", "Little"),
  veggieTile("veg-pumpkin", "Pumpkin", "pumpkin", "Orange", "orange", "#ea580c", "#fb923c", "Round"),
  veggieTile("veg-cucumber", "Cucumber", "cucumber", "Green", "green", "#15803d", "#4ade80", "Cool"),
  veggieTile("veg-potato", "Potato", "potato", "Brown", "brown", "#a16207", "#fbbf24", "Tasty"),
  veggieTile("veg-onion", "Onion", "onion", "Purple", "purple", "#a855f7", "#d8b4fe", "Crunchy"),
  veggieTile("veg-cabbage", "Cabbage", "cabbage", "Green", "green", "#4d7c0f", "#a3e635", "Leafy"),
  veggieTile("veg-spinach", "Spinach", "spinach", "Green", "green", "#166534", "#86efac", "Leafy"),
  veggieTile("veg-pepper", "Pepper", "pepper", "Red", "red", "#dc2626", "#f87171", "Spicy"),
  veggieTile("veg-radish", "Radish", "radish", "Red", "red", "#e11d48", "#fb7185", "Crispy"),
  veggieTile("veg-eggplant", "Eggplant", "eggplant", "Purple", "purple", "#7c3aed", "#c4b5fd", "Shiny"),
  veggieTile("veg-sweet-potato", "Sweet Potato", "potato", "Purple", "purple", "#9333ea", "#e9d5ff", "Sweet", "🍠"),
  veggieTile("veg-chili", "Chili", "pepper", "Red", "red", "#dc2626", "#fca5a5", "Bright", "🌶️"),
  veggieTile("veg-bell-pepper", "Bell Pepper", "pepper", "Green", "green", "#16a34a", "#86efac", "Crunchy", "🫑"),
  veggieTile("veg-mushroom", "Mushroom", "circle", "Brown", "brown", "#a16207", "#fde68a", "Fresh", "🍄"),
  veggieTile("veg-garlic", "Garlic", "onion", "White", "white", "#cbd5e1", "#f8fafc", "Fresh", "🧄"),
  veggieTile("veg-olive", "Olive", "peas", "Green", "green", "#4d7c0f", "#bef264", "Tasty", "🫒"),
  veggieTile("veg-greens", "Greens", "spinach", "Green", "green", "#15803d", "#86efac", "Leafy", "🥬"),
  veggieTile("veg-corn-cob", "Sweet Corn", "corn", "Yellow", "yellow", "#eab308", "#fef08a", "Golden", "🌽"),
];

/** Level 8 — Vehicles & Fast Transport (expanded set) */
export const LEVEL8_VEHICLES: BloomTileKind[] = [
  vehicleTile("veh-car", "Car", "car", "Red", "red", "#ef4444", "#fb7185", "Speedy"),
  vehicleTile("veh-airplane", "Airplane", "airplane", "Blue", "blue", "#3b82f6", "#93c5fd", "Flying"),
  vehicleTile("veh-rocket", "Rocket", "rocket", "Orange", "orange", "#f97316", "#fdba74", "Fast"),
  vehicleTile("veh-train", "Train", "train", "Green", "green", "#16a34a", "#86efac", "Choo-Choo"),
  vehicleTile("veh-boat", "Boat", "boat", "Cyan", "cyan", "#06b6d4", "#67e8f9", "Sailing"),
  vehicleTile("veh-bicycle", "Bicycle", "bicycle", "Yellow", "yellow", "#eab308", "#fde047", "Pedaling"),
  vehicleTile("veh-bus", "Bus", "bus", "Yellow", "yellow", "#ca8a04", "#facc15", "Big"),
  vehicleTile("veh-truck", "Truck", "truck", "Blue", "blue", "#2563eb", "#60a5fa", "Heavy"),
  vehicleTile("veh-helicopter", "Helicopter", "helicopter", "Red", "red", "#dc2626", "#f87171", "Spinning"),
  vehicleTile("veh-scooter", "Scooter", "scooter", "Green", "green", "#22c55e", "#4ade80", "Zippy"),
  vehicleTile("veh-submarine", "Submarine", "submarine", "Purple", "purple", "#7c3aed", "#c4b5fd", "Deep"),
  vehicleTile("veh-taxi", "Taxi", "taxi", "Yellow", "yellow", "#facc15", "#fef08a", "Busy"),
  vehicleTile("veh-fire-truck", "Fire Truck", "truck", "Red", "red", "#ef4444", "#fca5a5", "Brave", "🚒"),
  vehicleTile("veh-ambulance", "Ambulance", "bus", "White", "white", "#ef4444", "#fecaca", "Helpful", "🚑"),
  vehicleTile("veh-police", "Police Car", "car", "Blue", "blue", "#2563eb", "#93c5fd", "Fast", "🚓"),
  vehicleTile("veh-tractor", "Tractor", "truck", "Green", "green", "#16a34a", "#86efac", "Strong", "🚜"),
  vehicleTile("veh-sailboat", "Sailboat", "boat", "Cyan", "cyan", "#06b6d4", "#a5f3fc", "Sailing", "⛵"),
  vehicleTile("veh-motorcycle", "Motorbike", "scooter", "Orange", "orange", "#ea580c", "#fed7aa", "Zippy", "🏍️"),
  vehicleTile("veh-speed-train", "Bullet Train", "train", "Blue", "blue", "#0284c7", "#7dd3fc", "Zooming", "🚄"),
];

/** Level 9 / 10 shared food pool (fruits + vegetables) */
export const LEVEL9_FOOD: BloomTileKind[] = [
  ...LEVEL6_FRUITS,
  ...LEVEL7_VEGGIES,
];

/** Rotate 6 fruits each Level 6 play so boards stay readable. */
export function level6TilesForPlay(playIndex: number): BloomTileKind[] {
  const pool = LEVEL6_FRUITS;
  const take = 6;
  const start = (playIndex * 2) % pool.length;
  const out: BloomTileKind[] = [];
  for (let i = 0; i < take; i++) out.push(pool[(start + i) % pool.length]!);
  return out;
}

export function level7TilesForPlay(playIndex: number): BloomTileKind[] {
  const pool = LEVEL7_VEGGIES;
  const take = 6;
  const start = (playIndex * 2) % pool.length;
  const out: BloomTileKind[] = [];
  for (let i = 0; i < take; i++) out.push(pool[(start + i) % pool.length]!);
  return out;
}

export function level8TilesForPlay(playIndex: number): BloomTileKind[] {
  const pool = LEVEL8_VEHICLES;
  const take = 6;
  const start = (playIndex * 2) % pool.length;
  const out: BloomTileKind[] = [];
  for (let i = 0; i < take; i++) out.push(pool[(start + i) % pool.length]!);
  return out;
}

const COLOR_CATEGORY_ROTATION: Extract<
  BloomChallenge,
  { type: "colorCategory" }
>[] = [
  {
    type: "colorCategory",
    colorKey: "green",
    categoryKey: "vegetable",
    banner: "Blast only GREEN VEGETABLES!",
  },
  {
    type: "colorCategory",
    colorKey: "red",
    categoryKey: "fruit",
    banner: "Blast only RED FRUITS!",
  },
  {
    type: "colorCategory",
    colorKey: "yellow",
    categoryKey: "fruit",
    banner: "Blast only YELLOW FRUITS!",
  },
  {
    type: "colorCategory",
    colorKey: "orange",
    categoryKey: "vegetable",
    banner: "Blast only ORANGE VEGETABLES!",
  },
  {
    type: "colorCategory",
    colorKey: "red",
    categoryKey: "vegetable",
    banner: "Blast only RED VEGETABLES!",
  },
  {
    type: "colorCategory",
    colorKey: "purple",
    categoryKey: "fruit",
    banner: "Blast only PURPLE FRUITS!",
  },
];


export const GROUP2_LEVELS: BloomLevelConfig[] = [
  {
    id: 6,
    group: 2,
    groupLevel: 1,
    title: "Sweet & Crunchy Fruits",
    blurb: "Match 3 of the same fruit — Crunchy Apple!",
    enabled: true,
    gridSize: 5,
    targetMatches: 10,
    tiles: LEVEL6_FRUITS,
    challenge: { type: "none" },
  },
  {
    id: 7,
    group: 2,
    groupLevel: 2,
    title: "Healthy Garden Vegetables",
    blurb: "Match 3 of the same veggie — Fresh Carrot!",
    enabled: true,
    gridSize: 5,
    targetMatches: 10,
    tiles: LEVEL7_VEGGIES,
    challenge: { type: "none" },
  },
  {
    id: 8,
    group: 2,
    groupLevel: 3,
    title: "Vehicles & Fast Transport",
    blurb: "Match 3 of the same vehicle — Speedy Car!",
    enabled: true,
    gridSize: 5,
    targetMatches: 10,
    tiles: LEVEL8_VEHICLES,
    challenge: { type: "none" },
  },
  {
    id: 9,
    group: 2,
    groupLevel: 4,
    title: "Category Challenge",
    blurb: "Match only VEGETABLES or only FRUITS — it changes each play!",
    enabled: true,
    gridSize: 5,
    targetMatches: 8,
    tiles: LEVEL9_FOOD,
    challenge: {
      type: "category",
      categoryKey: "vegetable",
      banner: "Target: VEGETABLES!",
    },
  },
  {
    id: 10,
    group: 2,
    groupLevel: 5,
    title: "Color + Category Combo",
    blurb: "Match only GREEN VEGETABLES or RED FRUITS — two clues at once!",
    enabled: true,
    gridSize: 5,
    targetMatches: 8,
    tiles: LEVEL9_FOOD,
    challenge: {
      type: "colorCategory",
      colorKey: "green",
      categoryKey: "vegetable",
      banner: "Target: GREEN VEGETABLES!",
    },
  },
];

const FRUIT_SCENARIOS = [
  { label: "Berry Basket", startOffset: 0, bgTheme: "from-rose-100 via-pink-50 to-amber-100" },
  { label: "Tropical Trio", startOffset: 5, bgTheme: "from-amber-100 via-orange-50 to-lime-100" },
  { label: "Orchard Harvest", startOffset: 10, bgTheme: "from-emerald-100 via-lime-50 to-yellow-100" },
  { label: "Juice Stand Mix", startOffset: 16, bgTheme: "from-orange-100 via-rose-50 to-purple-100" },
] as const;

const VEGGIE_SCENARIOS = [
  { label: "Crunchy Garden", startOffset: 0, bgTheme: "from-emerald-100 via-green-50 to-lime-100" },
  { label: "Harvest Patch", startOffset: 5, bgTheme: "from-amber-100 via-orange-50 to-emerald-100" },
  { label: "Leafy Basket", startOffset: 10, bgTheme: "from-lime-100 via-emerald-50 to-teal-100" },
  { label: "Rainbow Veggies", startOffset: 16, bgTheme: "from-purple-100 via-rose-50 to-amber-100" },
] as const;

const VEHICLE_SCENARIOS = [
  { label: "City Roads", startOffset: 0, bgTheme: "from-sky-100 via-cyan-50 to-indigo-100" },
  { label: "Fast Travel", startOffset: 5, bgTheme: "from-amber-100 via-sky-50 to-blue-100" },
  { label: "Rescue Fleet", startOffset: 10, bgTheme: "from-rose-100 via-amber-50 to-sky-100" },
  { label: "Sky & Sea", startOffset: 14, bgTheme: "from-cyan-100 via-teal-50 to-violet-100" },
] as const;

const CATEGORY_SCENARIOS = [
  {
    challenge: {
      type: "category" as const,
      categoryKey: "vegetable" as const,
      banner: "Target: VEGETABLES!",
    },
    poolMode: "food" as const,
    scenarioLabel: "Only Veggies",
    title: "Match only VEGETABLES!",
    blurb: "Mixed fruits & veggies — match only VEGETABLES!",
    bgTheme: "from-emerald-100 via-lime-50 to-amber-100",
  },
  {
    challenge: {
      type: "category" as const,
      categoryKey: "fruit" as const,
      banner: "Target: FRUITS!",
    },
    poolMode: "food" as const,
    scenarioLabel: "Only Fruits",
    title: "Match only FRUITS!",
    blurb: "Mixed fruits & veggies — match only FRUITS!",
    bgTheme: "from-rose-100 via-pink-50 to-amber-100",
  },
  {
    challenge: {
      type: "category" as const,
      categoryKey: "vehicle" as const,
      banner: "Target: VEHICLES!",
    },
    poolMode: "fruits_vehicles" as const,
    scenarioLabel: "Only Vehicles",
    title: "Match only VEHICLES!",
    blurb: "Mixed fruits & transport — match only VEHICLES!",
    bgTheme: "from-sky-100 via-cyan-50 to-indigo-100",
  },
  {
    challenge: {
      type: "category" as const,
      categoryKey: "fruit" as const,
      banner: "Target: FRUITS!",
    },
    poolMode: "fruits_vehicles" as const,
    scenarioLabel: "Only Fruits",
    title: "Match only FRUITS!",
    blurb: "Mixed fruits & transport — match only FRUITS!",
    bgTheme: "from-amber-100 via-rose-50 to-pink-100",
  },
] as const;

const COLOR_CATEGORY_BG_THEMES: string[] = [
  "from-emerald-100 via-lime-50 to-teal-100",
  "from-rose-100 via-red-50 to-amber-100",
  "from-amber-100 via-yellow-50 to-lime-100",
  "from-orange-100 via-amber-50 to-rose-100",
  "from-red-100 via-rose-50 to-emerald-100",
  "from-purple-100 via-violet-50 to-pink-100",
];

export function beginGroup2Session(
  levelId: number,
  playIndex: number,
): BloomLevelConfig {
  const base = GROUP2_LEVELS.find((l) => l.id === levelId) ?? GROUP2_LEVELS[0]!;

  if (base.id === 6) {
    const scenario = FRUIT_SCENARIOS[playIndex % FRUIT_SCENARIOS.length]!;
    const pool = LEVEL6_FRUITS;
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

  if (base.id === 7) {
    const scenario = VEGGIE_SCENARIOS[playIndex % VEGGIE_SCENARIOS.length]!;
    const pool = LEVEL7_VEGGIES;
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

  if (base.id === 8) {
    const scenario = VEHICLE_SCENARIOS[playIndex % VEHICLE_SCENARIOS.length]!;
    const pool = LEVEL8_VEHICLES;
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

  if (base.challenge.type === "category") {
    const scenario = CATEGORY_SCENARIOS[playIndex % CATEGORY_SCENARIOS.length]!;
    writeRotationIndex(levelId, playIndex + 1);
    const tiles =
      scenario.poolMode === "fruits_vehicles"
        ? [...LEVEL6_FRUITS.slice(0, 12), ...LEVEL8_VEHICLES.slice(0, 12)]
        : LEVEL9_FOOD;
    return {
      ...base,
      tiles,
      challenge: scenario.challenge,
      bgTheme: scenario.bgTheme,
      scenarioLabel: scenario.scenarioLabel,
      title: scenario.title,
      blurb: scenario.blurb,
    };
  }

  if (base.challenge.type === "colorCategory") {
    const idx = playIndex % COLOR_CATEGORY_ROTATION.length;
    const challenge = COLOR_CATEGORY_ROTATION[idx]!;
    writeRotationIndex(levelId, playIndex + 1);
    const cleanBanner = challenge.banner.replace(/^Blast\s+/i, "Target: ");
    return {
      ...base,
      challenge: {
        ...challenge,
        banner: cleanBanner,
      },
      bgTheme:
        COLOR_CATEGORY_BG_THEMES[idx] ??
        "from-emerald-100 via-lime-50 to-teal-100",
      title: cleanBanner.replace(/!$/, ""),
      blurb: cleanBanner,
    };
  }

  writeRotationIndex(levelId, playIndex + 1);
  return base;
}
