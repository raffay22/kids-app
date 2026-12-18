import { getNounCardByWord } from "@/utils/nounFlashcards";
import { getObjectCardByWord } from "@/utils/objectFlashcards";
import { getVerbCardByWord } from "@/utils/verbFlashcards";

export type SentenceVectorKey =
  | "bag-blue"
  | "bag-red"
  | "bag-school"
  | "crayon-green"
  | "medals"
  | "chess"
  | "science-lab"
  | "coins"
  | "mountain-jacket"
  | "loud-sound";

export type SentenceMedia = {
  imageSrc?: string;
  videoSrc?: string;
  vectorKey?: SentenceVectorKey;
  emoji?: string;
  label: string;
};

const STOP = new Set([
  "a", "an", "the", "to", "in", "on", "at", "of", "for", "and", "or", "but", "so", "yet", "nor",
  "my", "me", "i", "we", "you", "he", "she", "it", "they", "them", "his", "her", "our", "their", "your", "this", "that",
  "is", "am", "are", "was", "were", "be", "can", "cannot", "could", "would", "should", "will", "do", "does", "did", "not",
  "with", "from", "by", "as", "into", "onto", "near", "past", "around",
  "under", "above", "below", "behind", "beside", "between", "inside", "through", "across", "before", "after", "during", "throughout",
  "where", "when", "why", "who", "whose", "which", "what", "how",
  "because", "although", "though", "even", "while", "until", "unless", "since", "whenever", "whether", "either", "neither", "both",
  "yesterday", "today", "tomorrow", "tonight", "last", "next", "soon", "early", "always", "every", "often", "rarely",
  "red", "blue", "green", "yellow", "white", "silver", "bronze", "dark", "bright", "shiny",
  "tiny", "small", "big", "tall", "heavy", "warm", "cool", "icy", "fresh", "sweet", "crisp", "dirty", "neat", "broken",
  "wooden", "sturdy", "colorful", "curious", "kind", "good", "shy", "sleepy", "friendly", "fast", "speedy", "distant",
  "fragile", "coastal", "balanced", "demanding", "busy", "outdoor", "hard", "sharp", "clear", "factual", "helpful",
  "quietly", "loudly", "smoothly", "slowly", "quickly", "rapidly", "safely", "clearly", "thoughtfully", "peacefully",
  "down", "downward", "outside", "indoors", "away", "here", "please",
  "two", "three", "five", "nine", "half", "twice", "first", "all", "many", "some", "other", "someone", "everyone",
  "kept", "stayed", "remained", "seemed", "looked", "felt", "puts", "make", "give", "gave", "keep", "hold", "held", "decide", "support",
]);

/** Direct, verified local Reading Hub images (all confirmed in /public/reading/). */
const READING_IMAGE_MAP: Record<string, { src: string; label: string }> = {
  school: { src: "/reading/level-1-pics/20-school.jpg", label: "School" },
  homework: { src: "/reading/level-1-pics/16-book.jpg", label: "Book" },
  math: { src: "/reading/level-1-pics/20-school.jpg", label: "School" },
  lesson: { src: "/reading/level-2-pics/11-my-school.jpg", label: "School" },
  students: { src: "/reading/level-2-pics/11-my-school.jpg", label: "Students" },
  teacher: { src: "/reading/level-2-pics/05-teacher.jpg", label: "Teacher" },
  library: { src: "/reading/level-2-pics/21-library.jpg", label: "Library" },
  book: { src: "/reading/level-1-pics/16-book.jpg", label: "Book" },
  books: { src: "/reading/level-1-pics/16-book.jpg", label: "Books" },
  stories: { src: "/reading/level-3-pics/37-inside-my-storybook.jpg", label: "Storybook" },
  writers: { src: "/reading/level-3-pics/37-inside-my-storybook.jpg", label: "Writers" },
  authors: { src: "/reading/level-3-pics/37-inside-my-storybook.jpg", label: "Authors" },
  report: { src: "/reading/level-1-pics/16-book.jpg", label: "Report" },
  chair: { src: "/reading/level-1-pics/26-chair.jpg", label: "Chair" },
  bicycle: { src: "/reading/level-1-pics/49-bicycle.jpg", label: "Bicycle" },
  bike: { src: "/reading/level-1-pics/49-bicycle.jpg", label: "Bicycle" },
  ride: { src: "/reading/level-1-pics/49-bicycle.jpg", label: "Bicycle" },
  water: { src: "/reading/level-2-pics/19-water.jpg", label: "Water" },
  rainwater: { src: "/reading/level-3-pics/20-save-water.jpg", label: "Water" },
  rain: { src: "/reading/level-1-pics/37-rain.jpg", label: "Rain" },
  cloud: { src: "/reading/level-1-pics/45-cloud.jpg", label: "Cloud" },
  clouds: { src: "/reading/level-1-pics/45-cloud.jpg", label: "Clouds" },
  park: { src: "/reading/level-2-pics/14-the-park.jpg", label: "Park" },
  picnic: { src: "/reading/level-2-pics/14-the-park.jpg", label: "Park" },
  garden: { src: "/reading/level-2-pics/34-my-garden.jpg", label: "Garden" },
  sunflower: { src: "/reading/level-2-pics/24-sunflower.jpg", label: "Sunflower" },
  seedlings: { src: "/reading/level-3-pics/13-the-little-seed.jpg", label: "Seedlings" },
  plants: { src: "/reading/level-3-pics/14-green-trees.jpg", label: "Plants" },
  planted: { src: "/reading/level-3-pics/13-the-little-seed.jpg", label: "Planting" },
  kitchen: { src: "/reading/level-3-pics/26-grandmas-cozy-kitchen.jpg", label: "Kitchen" },
  grandma: { src: "/reading/level-3-pics/26-grandmas-cozy-kitchen.jpg", label: "Grandma's Kitchen" },
  cookies: { src: "/reading/level-2-pics/32-bakery.jpg", label: "Cookies" },
  bread: { src: "/reading/level-2-pics/32-bakery.jpg", label: "Bread" },
  baked: { src: "/reading/level-2-pics/32-bakery.jpg", label: "Bakery" },
  bake: { src: "/reading/level-2-pics/32-bakery.jpg", label: "Bakery" },
  lunch: { src: "/reading/level-2-pics/08-healthy-food.jpg", label: "Healthy Food" },
  meals: { src: "/reading/level-2-pics/08-healthy-food.jpg", label: "Balanced Meals" },
  oats: { src: "/reading/level-2-pics/08-healthy-food.jpg", label: "Breakfast" },
  breakfast: { src: "/reading/level-2-pics/08-healthy-food.jpg", label: "Breakfast" },
  shoes: { src: "/reading/level-1-pics/31-shoes.jpg", label: "Shoes" },
  cup: { src: "/reading/level-1-pics/32-cup.jpg", label: "Cup" },
  toys: { src: "/reading/level-1-pics/33-teddy-bear.jpg", label: "Toys" },
  room: { src: "/reading/level-1-pics/17-house.jpg", label: "Room" },
  bird: { src: "/reading/level-1-pics/23-bird.jpg", label: "Bird" },
  birdhouse: { src: "/reading/level-1-pics/23-bird.jpg", label: "Bird" },
  sailboats: { src: "/reading/level-3-pics/48-brave-little-sailboat.jpg", label: "Sailboat" },
  sailboat: { src: "/reading/level-3-pics/48-brave-little-sailboat.jpg", label: "Sailboat" },
  boat: { src: "/reading/level-1-pics/24-boat.jpg", label: "Boat" },
  ocean: { src: "/reading/level-2-pics/40-blue-ocean.jpg", label: "Ocean" },
  globe: { src: "/reading/level-2-pics/09-earth.jpg", label: "Earth" },
  earth: { src: "/reading/level-2-pics/09-earth.jpg", label: "Earth" },
  gravity: { src: "/reading/level-2-pics/09-earth.jpg", label: "Earth" },
  seasons: { src: "/reading/level-2-pics/28-four-seasons.jpg", label: "Four Seasons" },
  telescope: { src: "/reading/level-3-pics/17-solar-system.jpg", label: "Space" },
  compass: { src: "/reading/level-3-pics/50-the-dreamers-compass.jpg", label: "Compass" },
  creek: { src: "/reading/level-2-pics/19-water.jpg", label: "Water" },
  bridge: { src: "/reading/level-3-pics/36-bridge-of-seven-colors.jpg", label: "Bridge" },
  artist: { src: "/reading/level-3-pics/44-my-paintbrush-magic.jpg", label: "Paintbrush" },
  mural: { src: "/reading/level-3-pics/44-my-paintbrush-magic.jpg", label: "Painting" },
  progress: { src: "/reading/level-2-pics/07-computer.jpg", label: "Computer" },
  computer: { src: "/reading/level-2-pics/07-computer.jpg", label: "Computer" },
  mom: { src: "/reading/level-2-pics/15-my-mother.jpg", label: "Mom" },
  dad: { src: "/reading/level-2-pics/16-my-father.jpg", label: "Dad" },
  spoon: { src: "/reading/level-1-pics/46-spoon.jpg", label: "Spoon" },
  bee: { src: "/reading/level-1-pics/47-bee.jpg", label: "Bee" },
  honeybee: { src: "/reading/level-2-pics/18-honeybee.jpg", label: "Honeybee" },
  honey: { src: "/reading/level-2-pics/18-honeybee.jpg", label: "Honey" },
  priorities: { src: "/reading/level-1-pics/43-clock.jpg", label: "Schedule" },
  schedule: { src: "/reading/level-1-pics/43-clock.jpg", label: "Schedule" },
  walking: { src: "/reading/level-2-pics/06-good-habits.jpg", label: "Healthy Walk" },
  heartbeat: { src: "/reading/level-2-pics/06-good-habits.jpg", label: "Healthy Heart" },
  tidy: { src: "/reading/level-2-pics/37-keeping-clean.jpg", label: "Tidy Clean" },
  clean: { src: "/reading/level-2-pics/37-keeping-clean.jpg", label: "Clean" },
  teeth: { src: "/reading/level-2-pics/37-keeping-clean.jpg", label: "Brush Teeth" },
  brush: { src: "/reading/level-2-pics/37-keeping-clean.jpg", label: "Brush" },
};

/** Exact vector cards for items with no photo in flashcards/reading-hub. */
const VECTOR_WORD_MAP: Record<string, { key: SentenceVectorKey; label: string }> = {
  bag: { key: "bag-school", label: "School Bag" },
  backpack: { key: "bag-school", label: "Backpack" },
  crayon: { key: "crayon-green", label: "Crayon" },
  medals: { key: "medals", label: "Medals" },
  medal: { key: "medals", label: "Medal" },
  chess: { key: "chess", label: "Chess" },
  lab: { key: "science-lab", label: "Science Lab" },
  experiment: { key: "science-lab", label: "Experiment" },
  coins: { key: "coins", label: "Coins" },
  budget: { key: "coins", label: "Budget" },
  jackets: { key: "mountain-jacket", label: "Mountain Jacket" },
  mountain: { key: "mountain-jacket", label: "Mountain" },
  noise: { key: "loud-sound", label: "Sound" },
};

/** Verb & noun flashcard aliases (strictly accurate semantic matches only!). */
const FLASHCARD_ALIASES: Record<string, string> = {
  sleeps: "Sleep",
  sleeping: "Sleep",
  slept: "Sleep",
  runs: "Run",
  running: "Run",
  runners: "Run",
  jumps: "Jump",
  jumping: "Jump",
  eats: "Eat",
  eating: "Eat",
  ate: "Eat",
  drinks: "Drink",
  drinking: "Drink",
  drank: "Drink",
  swims: "Swim",
  swimming: "Swim",
  writes: "Write",
  writing: "Write",
  wrote: "Write",
  walks: "Walk",
  reads: "Read",
  reading: "Read",
  plays: "Play",
  playing: "Play",
  flies: "Fly",
  flying: "Fly",
  flew: "Fly",
  washes: "Wash",
  washing: "Wash",
  smiles: "Smile",
  smiling: "Smile",
  waves: "Wave",
  waving: "Wave",
  claps: "Clap",
  clapping: "Clap",
  hugs: "Hug",
  hugging: "Hug",
  looks: "Look",
  listens: "Listen",
  listen: "Listen",
  sings: "Sing",
  singing: "Sing",
  dances: "Dance",
  dancing: "Dance",
  draws: "Draw",
  drawing: "Draw",
  drew: "Draw",
  paints: "Paint",
  painting: "Paint",
  climbs: "Climb",
  hops: "Hop",
  hopping: "Hop",
  stretches: "Stretch",
  yawns: "Yawn",
  wakes: "Wake",
  wake: "Wake",
  cooks: "Cook",
  helps: "Help",
  kicks: "Kick",
  kick: "Kick",
  caught: "Catch",
  chopped: "Cook",
  apple: "Apple",
  apples: "Apple",
  banana: "Banana",
  dog: "Dog",
  dogs: "Dog",
  puppy: "Dog",
  cat: "Cat",
  cats: "Cat",
  sun: "Sun",
  moon: "Moon",
  moons: "Moon",
  star: "Star",
  stars: "Star",
  ball: "Ball",
  baseball: "Ball",
  tree: "Tree",
  trees: "Tree",
  fish: "Fish",
  duck: "Duck",
  ducks: "Duck",
  butterfly: "Butterfly",
  turtle: "Turtle",
  turtles: "Turtle",
  fox: "Fox",
  owl: "Owl",
  owls: "Owl",
  penguin: "Penguin",
  penguins: "Penguin",
  dolphin: "Dolphin",
  dolphins: "Dolphin",
  rabbit: "Rabbit",
  bunny: "Rabbit",
  bunnies: "Rabbit",
  flower: "Flower",
  flowers: "Flower",
  leaf: "Leaf",
  leaves: "Leaf",
  car: "Car",
  bus: "Bus",
  train: "Train",
  trains: "Train",
  kite: "Kite",
  umbrella: "Umbrella",
  pencil: "Pencil",
  pencils: "Pencil",
  milk: "Milk",
  juice: "Juice",
  pizza: "Pizza",
  rainbow: "Rainbow",
  watermelon: "Watermelon",
  geese: "Duck",
  terns: "Eagle",
  insects: "Butterfly",
  puzzle: "Key",
  unlocked: "Key",
  clue: "Key",
};

function titleCase(word: string): string {
  if (!word) return word;
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function singularCandidates(lower: string): string[] {
  const list = [lower];
  if (lower.endsWith("ies") && lower.length > 4) {
    list.push(`${lower.slice(0, -3)}y`);
  }
  if (lower.endsWith("es") && lower.length > 4) {
    list.push(lower.slice(0, -2));
  }
  if (lower.endsWith("s") && !lower.endsWith("ss") && lower.length > 3) {
    list.push(lower.slice(0, -1));
  }
  return list;
}

function lookupConcreteWord(raw: string): SentenceMedia | null {
  const clean = raw.replace(/[^a-zA-Z'-]/g, "").toLowerCase();
  if (!clean) return null;

  for (const cand of singularCandidates(clean)) {
    const vec = VECTOR_WORD_MAP[cand];
    if (vec) return { vectorKey: vec.key, label: vec.label };

    const reading = READING_IMAGE_MAP[cand];
    if (reading) return { imageSrc: reading.src, label: reading.label };

    const alias = FLASHCARD_ALIASES[cand] ?? titleCase(cand);
    const noun = getNounCardByWord(alias);
    if (noun) return { imageSrc: noun.imageSrc, label: noun.word };

    const object = getObjectCardByWord(alias);
    if (object) return { imageSrc: object.imageSrc, label: object.word };

    const verb = getVerbCardByWord(alias);
    if (verb) return { videoSrc: verb.videoSrc, imageSrc: verb.imageSrc, label: verb.word };
  }

  return null;
}

/** Matches multi-word phrases first so colored/specific objects are exact. */
function matchPhraseMedia(sentenceLower: string): SentenceMedia | null {
  if (sentenceLower.includes("blue bag")) {
    return { vectorKey: "bag-blue", label: "Blue Bag" };
  }
  if (sentenceLower.includes("red bag")) {
    return { vectorKey: "bag-red", label: "Red Bag" };
  }
  if (sentenceLower.includes("green crayon")) {
    return { vectorKey: "crayon-green", label: "Green Crayon" };
  }
  if (sentenceLower.includes("thank you")) {
    return { imageSrc: "/reading/level-3-pics/07-thank-you-mom.jpg", label: "Thank You" };
  }
  if (sentenceLower.includes("water bottle") || sentenceLower.includes("fresh water")) {
    return { imageSrc: "/reading/level-2-pics/19-water.jpg", label: "Fresh Water" };
  }
  if (sentenceLower.includes("science lab")) {
    return { vectorKey: "science-lab", label: "Science Lab" };
  }
  if (sentenceLower.includes("morning sun")) {
    return lookupConcreteWord("sun");
  }
  return null;
}

/**
 * Picks a matching illustration, 3D video/still, or custom vector graphic
 * for each sentence — never defaulting to an unrelated Sun picture.
 */
export function resolveSentenceMedia(
  fullSentence: string,
  preferredWord?: string,
): SentenceMedia {
  const lower = fullSentence.toLowerCase();

  const phraseHit = matchPhraseMedia(lower);
  if (phraseHit) return phraseHit;

  if (preferredWord && !STOP.has(preferredWord.toLowerCase())) {
    const prefHit = lookupConcreteWord(preferredWord);
    if (prefHit) return prefHit;
  }

  const tokens = fullSentence.split(/\s+/);
  for (const token of tokens) {
    const key = token.replace(/[^a-zA-Z'-]/g, "").toLowerCase();
    if (!key || STOP.has(key)) continue;
    const hit = lookupConcreteWord(key);
    if (hit) return hit;
  }

  return {
    emoji: "📖",
    label: preferredWord || "Sentence",
  };
}
