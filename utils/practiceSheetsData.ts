export type PracticeLevel = 1 | 2 | 3;
export type PracticeMode = "multiple_choice" | "finger_match" | "direct_write";
export type PracticeSubject = "English" | "Math" | "World & Logic";

import {
  EXTRA_LEVEL_2_SHEETS,
  EXTRA_LEVEL_3_SHEETS,
} from "@/utils/practiceSheetsExtraGrammar";

export interface McqQuestion {
  id: string;
  prompt: string;
  audioText: string;
  visual?: string;
  options: string[];
  answer: string;
}

export interface MatchPair {
  id: string;
  leftLabel: string;
  leftVisual?: string;
  leftAudio: string;
  rightLabel: string;
  rightVisual?: string;
  rightAudio: string;
}

export interface DirectWriteQuestion {
  id: string;
  prompt: string;
  audioText: string;
  acceptedAnswers: string[];
  sampleAnswer: string;
  hint?: string;
}

export interface PracticeSheet {
  id: string;
  sheetNumber: number;
  level: PracticeLevel;
  mode: PracticeMode;
  subject: PracticeSubject;
  title: string;
  emoji: string;
  instruction: string;
  wordBank?: string[];
  passage?: {
    title: string;
    text: string;
    emoji: string;
  };
  mcqQuestions?: McqQuestion[];
  matchPairs?: MatchPair[];
  writeQuestions?: DirectWriteQuestion[];
}

export interface PracticeLevelMeta {
  level: PracticeLevel;
  badge: string;
  ageRange: string;
  emoji: string;
  title: string;
  subtitle: string;
  description: string;
  gradient: string;
  borderClass: string;
  badgeBg: string;
  buttonBg: string;
  accentText: string;
}

export const PRACTICE_LEVELS: PracticeLevelMeta[] = [
  {
    level: 1,
    badge: "Level 1 • Ages 3–5",
    ageRange: "3–5 Years",
    emoji: "🟢",
    title: "Pre-K & Kindergarten",
    subtitle: "Big pictures, counting, colors & finger matching",
    description:
      "42 playful no-print sheets with giant touch choices, finger line matching, and drawing pen!",
    gradient: "from-emerald-50 via-green-50 to-teal-100/80",
    borderClass: "border-emerald-300 hover:border-emerald-400",
    badgeBg: "bg-emerald-500 text-white",
    buttonBg: "bg-emerald-500 hover:bg-emerald-600 text-white",
    accentText: "text-emerald-700",
  },
  {
    level: 2,
    badge: "Level 2 • Ages 5–7",
    ageRange: "5–7 Years",
    emoji: "🟡",
    title: "Early Elementary",
    subtitle: "Grammar blanks, spelling, math & reading passages",
    description:
      "94 structured school-style worksheets with word banks, articles, pronouns, verbs, rhymes & math!",
    gradient: "from-amber-50 via-yellow-50 to-orange-100/80",
    borderClass: "border-amber-300 hover:border-amber-400",
    badgeBg: "bg-amber-500 text-white",
    buttonBg: "bg-amber-500 hover:bg-amber-600 text-white",
    accentText: "text-amber-700",
  },
  {
    level: 3,
    badge: "Level 3 • Ages 7–10 (Pro)",
    ageRange: "7–10 Years",
    emoji: "🟣",
    title: "Mastery & Direct Write",
    subtitle: "Grammar, word problems, science & free-hand answers",
    description:
      "80 advanced sheets featuring direct answer writing (no hints!), helping verbs, grammar & logic!",
    gradient: "from-purple-50 via-violet-50 to-fuchsia-100/80",
    borderClass: "border-purple-300 hover:border-purple-400",
    badgeBg: "bg-purple-600 text-white",
    buttonBg: "bg-purple-600 hover:bg-purple-700 text-white",
    accentText: "text-purple-700",
  },
];

// Helper builders for concise, rock-solid 126-sheet bank
type RawMcq = [prompt: string, options: string[], answer: string, visual?: string, audio?: string];
type RawPair = [left: string, right: string, leftVis?: string, rightVis?: string];
type RawWrite = [prompt: string, sample: string, accepted: string[], hint?: string];

function mcqSheet(
  level: PracticeLevel,
  num: number,
  subject: PracticeSubject,
  title: string,
  emoji: string,
  instruction: string,
  items: RawMcq[],
  extra?: { wordBank?: string[]; passage?: { title: string; text: string; emoji: string } }
): PracticeSheet {
  return {
    id: `ps-l${level}-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level,
    mode: "multiple_choice",
    subject,
    title,
    emoji,
    instruction,
    wordBank: extra?.wordBank,
    passage: extra?.passage,
    mcqQuestions: items.map(([prompt, options, answer, visual, audio], idx) => ({
      id: `l${level}-${num}-q${idx + 1}`,
      prompt,
      audioText: audio ?? prompt.replace(/_{2,}/g, "blank"),
      visual,
      options,
      answer,
    })),
  };
}

function matchSheet(
  level: PracticeLevel,
  num: number,
  subject: PracticeSubject,
  title: string,
  emoji: string,
  instruction: string,
  pairs: RawPair[]
): PracticeSheet {
  return {
    id: `ps-l${level}-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level,
    mode: "finger_match",
    subject,
    title,
    emoji,
    instruction,
    matchPairs: pairs.map(([l, r, lv, rv], idx) => ({
      id: `l${level}-${num}-p${idx + 1}`,
      leftLabel: l,
      leftVisual: lv,
      leftAudio: l,
      rightLabel: r,
      rightVisual: rv,
      rightAudio: r,
    })),
  };
}

function writeSheet(
  num: number,
  subject: PracticeSubject,
  title: string,
  emoji: string,
  instruction: string,
  items: RawWrite[],
  passage?: { title: string; text: string; emoji: string }
): PracticeSheet {
  return {
    id: `ps-l3-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level: 3,
    mode: "direct_write",
    subject,
    title,
    emoji,
    instruction,
    passage,
    writeQuestions: items.map(([prompt, sampleAnswer, acceptedAnswers, hint], idx) => ({
      id: `l3-${num}-w${idx + 1}`,
      prompt,
      audioText: prompt.replace(/_{2,}/g, "blank"),
      sampleAnswer,
      acceptedAnswers,
      hint,
    })),
  };
}

// ============================================================================
// LEVEL 1: AGES 3–5 (42 SHEETS — Tap Correct Option & Finger Line Matching)
// ============================================================================
const LEVEL_1_SHEETS: PracticeSheet[] = [
  mcqSheet(1, 1, "Math", "Count the Yummy Fruits (1–5)", "🍎", "Count the fruits in each row and tap the right number.", [
    ["a) How many apples?", ["2", "3", "5"], "3", "🍎 🍎 🍎", "How many apples?"],
    ["b) How many bananas?", ["1", "2", "4"], "2", "🍌 🍌", "How many bananas?"],
    ["c) How many strawberries?", ["3", "4", "5"], "5", "🍓 🍓 🍓 🍓 🍓", "How many strawberries?"],
    ["d) How many mangoes?", ["1", "3", "4"], "1", "🥭", "How many mangoes?"],
    ["e) How many oranges?", ["2", "4", "5"], "4", "🍊 🍊 🍊 🍊", "How many oranges?"],
  ]),
  matchSheet(1, 2, "World & Logic", "Match Animals to Their Sounds", "🐶", "Draw a line with your finger from each animal to the sound it makes.", [
    ["Dog", "Woof Woof", "🐶", "🔊"],
    ["Cat", "Meow Meow", "🐱", "🔊"],
    ["Cow", "Moo Moo", "🐄", "🔊"],
    ["Duck", "Quack Quack", "🦆", "🔊"],
    ["Lion", "Roar!", "🦁", "🔊"],
  ]),
  mcqSheet(1, 3, "World & Logic", "Spot the Right Color", "🎨", "Look at the picture and tap its color.", [
    ["a) What color is the ripe apple?", ["Red", "Blue", "Purple"], "Red", "🍎"],
    ["b) What color is the sunny banana?", ["Yellow", "Black", "Pink"], "Yellow", "🍌"],
    ["c) What color is the tree leaf?", ["Green", "White", "Blue"], "Green", "🍃"],
    ["d) What color is the carrot?", ["Orange", "Blue", "Gray"], "Orange", "🥕"],
  ]),
  matchSheet(1, 4, "World & Logic", "Mamas and Baby Animals", "🐥", "Use your finger to draw a line from each mama animal to her baby.", [
    ["Hen", "Chick", "🐔", "🐥"],
    ["Dog", "Puppy", "🐕", "🐶"],
    ["Cat", "Kitten", "🐈", "🐱"],
    ["Frog", "Tadpole", "🐸", "🟢"],
    ["Sheep", "Lamb", "🐑", "🐏"],
  ]),
  mcqSheet(1, 5, "Math", "Count the Cute Animals (6–10)", "🦋", "Count carefully and tap the matching number.", [
    ["a) Count the bees:", ["5", "6", "8"], "6", "🐝 🐝 🐝 🐝 🐝 🐝"],
    ["b) Count the fish:", ["6", "7", "9"], "7", "🐟 🐟 🐟 🐟 🐟 🐟 🐟"],
    ["c) Count the stars:", ["8", "9", "10"], "8", "⭐ ⭐ ⭐ ⭐ ⭐ ⭐ ⭐ ⭐"],
    ["d) Count the hearts:", ["7", "9", "10"], "10", "❤️ ❤️ ❤️ ❤️ ❤️ ❤️ ❤️ ❤️ ❤️ ❤️"],
  ]),
  mcqSheet(1, 6, "English", "First Letter Sounds (A to E)", "🔤", "Tap the letter that starts each picture word.", [
    ["a) ______ for Apple", ["A", "B", "C"], "A", "🍎", "Apple starts with which letter?"],
    ["b) ______ for Ball", ["A", "B", "D"], "B", "⚽", "Ball starts with which letter?"],
    ["c) ______ for Cat", ["C", "D", "E"], "C", "🐱", "Cat starts with which letter?"],
    ["d) ______ for Dog", ["B", "D", "E"], "D", "🐶", "Dog starts with which letter?"],
    ["e) ______ for Elephant", ["A", "C", "E"], "E", "🐘", "Elephant starts with which letter?"],
  ]),
  matchSheet(1, 7, "Math", "Match Shapes to Everyday Things", "🔺", "Draw a line with your finger to match each shape to a real object.", [
    ["Circle", "Round Pizza", "⭕", "🍕"],
    ["Square", "Window Frame", "🟦", "🪟"],
    ["Triangle", "Party Slice", "🔺", "🍉"],
    ["Star", "Night Star", "⭐", "🌟"],
  ]),
  mcqSheet(1, 8, "Math", "Big vs Small", "🐘", "Read or listen and tap the correct size answer.", [
    ["a) Which animal is BIGGER?", ["Elephant", "Mouse"], "Elephant", "🐘   🐭"],
    ["b) Which vehicle is SMALLER?", ["Bicycle", "Airplane"], "Bicycle", "🚲   ✈️"],
    ["c) Which fruit is BIGGER?", ["Watermelon", "Cherry"], "Watermelon", "🍉   🍒"],
    ["d) Which bug is SMALLER?", ["Ant", "Horse"], "Ant", "🐜   🐴"],
  ]),
  mcqSheet(1, 9, "English", "First Letter Sounds (F to J)", "🐸", "Tap the starting letter for each picture.", [
    ["a) ______ for Fish", ["F", "G", "H"], "F", "🐟"],
    ["b) ______ for Grapes", ["F", "G", "J"], "G", "🍇"],
    ["c) ______ for Hat", ["H", "I", "J"], "H", "👒"],
    ["d) ______ for Ice Cream", ["G", "I", "J"], "I", "🍦"],
    ["e) ______ for Juice", ["F", "H", "J"], "J", "🧃"],
  ]),
  matchSheet(1, 10, "World & Logic", "Where Do They Go?", "🚗", "Draw a line from each vehicle to where it travels.", [
    ["Boat", "Blue Water", "⛵", "🌊"],
    ["Airplane", "High Sky", "✈️", "☁️"],
    ["Car", "Busy Road", "🚗", "🛣️"],
    ["Train", "Rail Track", "🚂", "🛤️"],
  ]),
  mcqSheet(1, 11, "World & Logic", "My Five Senses", "👀", "Tap the body part we use for each action.", [
    ["a) I see rainbows with my ______.", ["Eyes", "Ears", "Nose"], "Eyes", "👀 🌈"],
    ["b) I smell pretty flowers with my ______.", ["Hands", "Nose", "Feet"], "Nose", "👃 🌸"],
    ["c) I hear music with my ______.", ["Ears", "Mouth", "Knees"], "Ears", "👂 🎵"],
    ["d) I clap happily with my ______.", ["Hands", "Nose", "Eyes"], "Hands", "👏 😊"],
  ]),
  matchSheet(1, 12, "English", "Picture Opposites", "☀️", "Draw a line to match each picture with its opposite.", [
    ["Hot Fire", "Cold Ice Cream", "🔥", "🍦"],
    ["Bright Day", "Starry Night", "☀️", "🌙"],
    ["Happy Smile", "Sad Tear", "😊", "😢"],
    ["Fast Rabbit", "Slow Turtle", "🐇", "🐢"],
  ]),
  mcqSheet(1, 13, "Math", "What Comes Next in the Pattern?", "🌈", "Look at the pattern and tap what comes next.", [
    ["a) 🔴 🔵 🔴 🔵 ______", ["🔴", "🟢", "🟡"], "🔴"],
    ["b) 🍎 🍌 🍎 🍌 ______", ["🍎", "🍇", "🍉"], "🍎"],
    ["c) ⭐ ⭐ 🌙 ⭐ ⭐ ______", ["🌙", "☀️", "⭐"], "🌙"],
    ["d) 🐶 🐱 🐶 🐱 ______", ["🐶", "🐸", "🐮"], "🐶"],
  ]),
  mcqSheet(1, 14, "English", "First Letter Sounds (K to O)", "🪁", "Tap the letter that begins each word.", [
    ["a) ______ for Kite", ["K", "L", "M"], "K", "🪁"],
    ["b) ______ for Lion", ["K", "L", "N"], "L", "🦁"],
    ["c) ______ for Monkey", ["M", "N", "O"], "M", "🐵"],
    ["d) ______ for Nest", ["L", "N", "O"], "N", "🪹"],
    ["e) ______ for Owl", ["M", "N", "O"], "O", "🦉"],
  ]),
  matchSheet(1, 15, "Math", "Match Dots to Numbers (1–5)", "🎲", "Draw a line from the group of dots to its number.", [
    ["One Dot", "1", "⚫", "1️⃣"],
    ["Two Dots", "2", "⚫⚫", "2️⃣"],
    ["Three Dots", "3", "⚫⚫⚫", "3️⃣"],
    ["Four Dots", "4", "⚫⚫⚫⚫", "4️⃣"],
    ["Five Dots", "5", "⚫⚫⚫⚫⚫", "5️⃣"],
  ]),
  mcqSheet(1, 16, "World & Logic", "Odd One Out", "🧐", "Three belong together and one is different. Tap the odd one out!", [
    ["a) Find the one that is NOT a fruit:", ["Apple 🍎", "Car 🚗", "Banana 🍌"], "Car 🚗"],
    ["b) Find the one that is NOT an animal:", ["Chair 🪑", "Dog 🐶", "Cat 🐱"], "Chair 🪑"],
    ["c) Find the one that CANNOT fly:", ["Bird 🐦", "Butterfly 🦋", "Fish 🐟"], "Fish 🐟"],
    ["d) Find the one we wear on our FEET:", ["Hat 👒", "Shoes 👟", "Shirt 👕"], "Shoes 👟"],
  ]),
  mcqSheet(1, 17, "English", "First Letter Sounds (P to T)", "🐧", "Tap the letter that begins each picture.", [
    ["a) ______ for Penguin", ["P", "Q", "R"], "P", "🐧"],
    ["b) ______ for Queen", ["P", "Q", "S"], "Q", "👑"],
    ["c) ______ for Rainbow", ["R", "S", "T"], "R", "🌈"],
    ["d) ______ for Sun", ["Q", "S", "T"], "S", "☀️"],
    ["e) ______ for Tree", ["P", "R", "T"], "T", "🌳"],
  ]),
  matchSheet(1, 18, "World & Logic", "Animals and Their Favorite Food", "🥕", "Draw a line from each hungry animal to what it loves to eat.", [
    ["Rabbit", "Crunchy Carrot", "🐰", "🥕"],
    ["Monkey", "Yellow Banana", "🐵", "🍌"],
    ["Bear", "Sweet Honey", "🐻", "🍯"],
    ["Mouse", "Yummy Cheese", "🐭", "🧀"],
  ]),
  mcqSheet(1, 19, "English", "First Letter Sounds (U to Z)", "☂️", "Tap the starting letter for each picture.", [
    ["a) ______ for Umbrella", ["U", "V", "W"], "U", "☂️"],
    ["b) ______ for Violin", ["U", "V", "X"], "V", "🎻"],
    ["c) ______ for Whale", ["W", "Y", "Z"], "W", "🐋"],
    ["d) ______ for Yo-Yo", ["V", "Y", "Z"], "Y", "🪀"],
    ["e) ______ for Zebra", ["W", "Y", "Z"], "Z", "🦓"],
  ]),
  matchSheet(1, 20, "World & Logic", "Weather Clothes Match", "☔", "Draw a line from the weather to what we use.", [
    ["Rainy Day", "Umbrella", "🌧️", "☂️"],
    ["Sunny Day", "Sunglasses", "☀️", "🕶️"],
    ["Snowy Day", "Warm Scarf", "❄️", "🧣"],
    ["Bedtime Night", "Cozy Pillow", "🌙", "🛌"],
  ]),
  mcqSheet(1, 21, "Math", "More or Less?", "🍓", "Look at the groups and tap the right answer.", [
    ["a) Which group has MORE?", ["🍎🍎🍎🍎", "🍎🍎"], "🍎🍎🍎🍎"],
    ["b) Which group has LESS?", ["⭐⭐", "⭐⭐⭐⭐⭐"], "⭐⭐"],
    ["c) Which basket has MORE balloons?", ["🎈🎈🎈", "🎈"], "🎈🎈🎈"],
    ["d) Which pond has LESS ducks?", ["🦆", "🦆🦆🦆🦆"], "🦆"],
  ]),
  matchSheet(1, 22, "English", "Uppercase to Lowercase (A–E)", "🔠", "Draw a line from each BIG letter to its small letter twin.", [
    ["Big A", "small a", "🅰️", "a"],
    ["Big B", "small b", "🅱️", "b"],
    ["Big C", "small c", "©️", "c"],
    ["Big D", "small d", "🇩", "d"],
    ["Big E", "small e", "🇪", "e"],
  ]),
  mcqSheet(1, 23, "World & Logic", "Healthy Teeth & Tummy", "🥦", "Tap the healthy everyday choice!", [
    ["a) Which drink helps build strong bones?", ["Fresh Milk 🥛", "Fizzy Soda 🥤"], "Fresh Milk 🥛"],
    ["b) What should we do every morning and night?", ["Brush Teeth 🪥", "Eat Candy 🍬"], "Brush Teeth 🪥"],
    ["c) Which snack is a healthy vegetable?", ["Broccoli 🥦", "Lollipop 🍭"], "Broccoli 🥦"],
    ["d) Before eating food, we always ______.", ["Wash Hands 🧼", "Touch Mud Mud"], "Wash Hands 🧼"],
  ]),
  matchSheet(1, 24, "World & Logic", "Animals and Their Homes", "🏡", "Draw a line from each animal to its cozy home.", [
    ["Bird", "Tree Nest", "🐦", "🪹"],
    ["Honeybee", "Beehive", "🐝", "🍯"],
    ["Fish", "Blue Pond", "🐟", "🌊"],
    ["Spider", "Silky Web", "🕷️", "🕸️"],
  ]),
  mcqSheet(1, 25, "Math", "1 More Picture Counting", "➕", "Count the pictures if we add 1 more!", [
    ["a) 2 cookies 🍪🍪 and 1 more 🍪 makes ______.", ["2", "3", "4"], "3"],
    ["b) 3 stars ⭐⭐⭐ and 1 more ⭐ makes ______.", ["3", "4", "5"], "4"],
    ["c) 1 car 🚗 and 1 more 🚗 makes ______.", ["1", "2", "3"], "2"],
    ["d) 4 frogs 🐸🐸🐸🐸 and 1 more 🐸 makes ______.", ["4", "5", "6"], "5"],
  ]),
  matchSheet(1, 26, "English", "Uppercase to Lowercase (F–J)", "🔡", "Draw a line from each BIG letter to its small letter.", [
    ["Big F", "small f", "F", "f"],
    ["Big G", "small g", "G", "g"],
    ["Big H", "small h", "H", "h"],
    ["Big I", "small i", "I", "i"],
    ["Big J", "small j", "J", "j"],
  ]),
  mcqSheet(1, 27, "World & Logic", "Magic Polite Words", "💛", "Tap the kind and polite word to say!", [
    ["a) When someone gives you a gift, say ______.", ["Thank you", "Go away"], "Thank you", "🎁"],
    ["b) When asking for water, say ______.", ["Please", "Hurry"], "Please", "🥛"],
    ["c) In the morning, we smile and say ______.", ["Good morning", "Good night"], "Good morning", "🌅"],
    ["d) Before going to sleep, we say ______.", ["Good night", "Hello"], "Good night", "🌙"],
  ]),
  mcqSheet(1, 28, "Math", "Tall and Short", "🦒", "Look carefully and tap the right answer.", [
    ["a) Which animal is TALLER?", ["Giraffe 🦒", "Cat 🐱"], "Giraffe 🦒"],
    ["b) Which plant is SHORTER?", ["Small Flower 🌸", "Tall Tree 🌳"], "Small Flower 🌸"],
    ["c) How many legs does a bird have?", ["2", "4", "6"], "2", "🐦"],
    ["d) How many wheels does a tricycle have?", ["2", "3", "4"], "3", "🚲"],
  ]),
  matchSheet(1, 29, "World & Logic", "Things That Go Together", "🧦", "Draw a line to pair the items that belong together.", [
    ["Shoes", "Socks", "👟", "🧦"],
    ["Toothbrush", "Toothpaste", "🪥", "🫧"],
    ["Pencil", "Notebook", "✏️", "📓"],
    ["Bowl", "Spoon", "🥣", "🥄"],
  ]),
  mcqSheet(1, 30, "English", "Action Words with Pictures", "🏃", "Look at the kid or animal and tap what they are doing.", [
    ["a) The boy is ______ fast.", ["running", "sleeping"], "running", "🏃"],
    ["b) The baby is ______ in bed.", ["jumping", "sleeping"], "sleeping", "😴"],
    ["c) The fish is ______ in water.", ["swimming", "flying"], "swimming", "🐟"],
    ["d) The girl is ______ a book.", ["reading", "kicking"], "reading", "📖"],
  ]),
  matchSheet(1, 31, "Math", "Match Numbers 6 to 10", "🔢", "Draw a line from the stars to the matching number.", [
    ["6 Stars", "6", "⭐⭐⭐⭐⭐⭐", "6"],
    ["7 Stars", "7", "⭐⭐⭐⭐⭐⭐⭐", "7"],
    ["8 Stars", "8", "⭐⭐⭐⭐⭐⭐⭐⭐", "8"],
    ["9 Stars", "9", "⭐⭐⭐⭐⭐⭐⭐⭐⭐", "9"],
    ["10 Stars", "10", "⭐⭐⭐⭐⭐⭐⭐⭐⭐⭐", "10"],
  ]),
  mcqSheet(1, 32, "World & Logic", "Farm or Ocean?", "🐠", "Where does each animal live? Tap the right home!", [
    ["a) Where does a whale live?", ["Ocean 🌊", "Farm 🚜"], "Ocean 🌊", "🐋"],
    ["b) Where does a cow live?", ["Farm 🚜", "Ocean 🌊"], "Farm 🚜", "🐄"],
    ["c) Where does an octopus live?", ["Ocean 🌊", "Sky ☁️"], "Ocean 🌊", "🐙"],
    ["d) Where does a horse run?", ["Green Field 🌿", "Deep Sea 🌊"], "Green Field 🌿", "🐴"],
  ]),
  mcqSheet(1, 33, "English", "Fun Rhyming Pictures", "🐱", "Tap the word that sounds like (rhymes with) the first word!", [
    ["a) Cat 🐱 rhymes with ______.", ["Hat 👒", "Cup ☕"], "Hat 👒"],
    ["b) Dog 🐶 rhymes with ______.", ["Frog 🐸", "Bus 🚌"], "Frog 🐸"],
    ["c) Sun ☀️ rhymes with ______.", ["Bun 🍔", "Tree 🌳"], "Bun 🍔"],
    ["d) Bee 🐝 rhymes with ______.", ["Tree 🌳", "Car 🚗"], "Tree 🌳"],
  ]),
  matchSheet(1, 34, "World & Logic", "Community Helpers & Tools", "🚒", "Draw a line from each helper to what they use.", [
    ["Firefighter", "Fire Truck", "🧑‍🚒", "🚒"],
    ["Doctor", "Stethoscope", "🩺", "🏥"],
    ["Chef", "Cooking Pan", "👩‍🍳", "🍳"],
    ["Artist", "Paintbrush", "🧑‍🎨", "🎨"],
  ]),
  mcqSheet(1, 35, "Math", "Inside, Outside, Top & Bottom", "📦", "Tap the right position word!", [
    ["a) Birds fly ______ in the sky.", ["up high", "under dirt"], "up high", "🐦 ☁️"],
    ["b) Roots of a tree grow ______ the ground.", ["under", "above"], "under", "🌱"],
    ["c) Fish swim ______ the water.", ["inside", "on top of"], "inside", "🐟 🌊"],
    ["d) A hat goes ______ your head.", ["on", "under"], "on", "👒"],
  ]),
  matchSheet(1, 36, "World & Logic", "Colors in Nature", "🌈", "Draw a line from each color to something of that color.", [
    ["Red", "Ladybug", "🔴", "🐞"],
    ["Yellow", "Sunflower", "🟡", "🌻"],
    ["Green", "Frog", "🟢", "🐸"],
    ["Blue", "Whale", "🔵", "🐳"],
  ]),
  mcqSheet(1, 37, "Math", "Take 1 Away (Easy Subtraction)", "🎈", "Count what is left when 1 goes away!", [
    ["a) 3 balloons 🎈🎈🎈 — 1 pops! How many left?", ["1", "2", "3"], "2"],
    ["b) 4 apples 🍎🍎🍎🍎 — eat 1! How many left?", ["2", "3", "4"], "3"],
    ["c) 2 ducks 🦆🦆 — 1 swims away! How many left?", ["1", "2", "0"], "1"],
    ["d) 5 stars ⭐⭐⭐⭐⭐ — 1 hides! How many left?", ["3", "4", "5"], "4"],
  ]),
  matchSheet(1, 38, "English", "Match Picture to Word", "📖", "Draw a line from each simple word to its picture.", [
    ["SUN", "Shining Sun", "🔤", "☀️"],
    ["BUS", "Yellow Bus", "🔤", "🚌"],
    ["CUP", "Warm Cup", "🔤", "☕"],
    ["BED", "Cozy Bed", "🔤", "🛏️"],
  ]),
  mcqSheet(1, 39, "World & Logic", "Feelings & Faces", "😊", "Look at the face and tap how they feel.", [
    ["a) 😄 Big smile! How does she feel?", ["Happy", "Angry"], "Happy"],
    ["b) 😢 Tears falling! How does he feel?", ["Sad", "Sleepy"], "Sad"],
    ["c) 😴 Eyes closed and yawning! How do they feel?", ["Sleepy", "Surprised"], "Sleepy"],
    ["d) 😮 Wide open mouth! How do they feel?", ["Surprised", "Bored"], "Surprised"],
  ]),
  mcqSheet(1, 40, "Math", "Zero Means None!", "0️⃣", "Learn about the number 0 and tap the right answer.", [
    ["a) An empty basket has ______ apples.", ["0", "2", "5"], "0", "🧺"],
    ["b) How many wings does a dog have?", ["0", "2", "4"], "0", "🐶"],
    ["c) 1 cookie 🍪 and you eat it! How many left?", ["0", "1", "2"], "0"],
    ["d) How many wheels does a car have?", ["0", "4", "2"], "4", "🚗"],
  ]),
  matchSheet(1, 41, "World & Logic", "Fruits Inside & Outside", "🍉", "Draw a line to match the fruit to its color or slice.", [
    ["Watermelon", "Green & Red", "🍉", "🟢🔴"],
    ["Coconut", "Brown & White", "🥥", "🟤⚪"],
    ["Banana", "Yellow Peel", "🍌", "🟡"],
    ["Grapes", "Purple Bunch", "🍇", "🟣"],
  ]),
  mcqSheet(1, 42, "World & Logic", "Pre-K Super Star Review", "🌟", "Finish Level 1 strong! Tap the right answer for each question.", [
    ["a) Count the rainbows: 🌈 🌈 🌈", ["2", "3", "4"], "3"],
    ["b) Which letter starts MOON 🌙?", ["M", "S", "B"], "M"],
    ["c) What says Quack Quack?", ["Duck 🦆", "Cat 🐱", "Cow 🐄"], "Duck 🦆"],
    ["d) What shape is a wheel 🛞?", ["Circle", "Square", "Triangle"], "Circle"],
  ]),
];

// ============================================================================
// LEVEL 2: AGES 5–7 (42 SHEETS — Structured Grammar, Math & Finger Matching)
// ============================================================================
const LEVEL_2_SHEETS: PracticeSheet[] = [
  mcqSheet(
    2,
    1,
    "English",
    "Fill in the Blanks (am / is / are)",
    "✏️",
    "Fill in the blanks with suitable words from the box.",
    [
      ["a) I ______ in Class 1.", ["am", "is", "are"], "am"],
      ["b) The boys ______ playing in the garden.", ["am", "is", "are"], "are"],
      ["c) My mother ______ a kind teacher.", ["am", "is", "are"], "is"],
      ["d) We ______ very excited today.", ["am", "is", "are"], "are"],
      ["e) There ______ a big tree near our house.", ["am", "is", "are"], "is"],
    ],
    { wordBank: ["am", "is", "are"] }
  ),
  mcqSheet(2, 2, "English", "Choose the Correct Spelling", "🐝", "Look closely at both words and tap the correct spelling.", [
    ["a) Which spelling is right?", ["frend", "friend"], "friend", "👫"],
    ["b) Which spelling is right?", ["beutiful", "beautiful"], "beautiful", "🌸"],
    ["c) Which spelling is right?", ["scool", "school"], "school", "🏫"],
    ["d) Which spelling is right?", ["happey", "happy"], "happy", "😊"],
    ["e) Which spelling is right?", ["garben", "garden"], "garden", "🏡"],
  ]),
  mcqSheet(
    2,
    3,
    "English",
    "Choose the Correct Article (a / an / the)",
    "🦉",
    "Tap a, an, or the to complete each sentence correctly.",
    [
      ["a) I saw ______ owl on the branch.", ["a", "an", "the"], "an"],
      ["b) She bought ______ umbrella.", ["a", "an", "the"], "an"],
      ["c) ______ sun shines brightly in the sky.", ["A", "An", "The"], "The"],
      ["d) He ate ______ red apple for snack.", ["a", "an", "the"], "a"],
      ["e) My sister has ______ cute yellow kitten.", ["a", "an", "the"], "a"],
    ],
    { wordBank: ["a", "an", "the"] }
  ),
  matchSheet(2, 4, "English", "Match Words with Their Opposites", "🔄", "Draw a line with your finger from each word on the left to its opposite on the right.", [
    ["full", "empty"],
    ["kind", "rude"],
    ["hot", "cold"],
    ["old", "new"],
    ["close", "open"],
  ]),
  mcqSheet(2, 5, "English", "Choose the Correct Pronoun", "🙋", "Tap the right pronoun to complete each sentence.", [
    ["a) This is my bag. It belongs to ______.", ["me", "my"], "me"],
    ["b) Rohan and I are friends. ______ play together.", ["We", "Us"], "We"],
    ["c) The cat is tired. ______ is sleeping.", ["It", "They"], "It"],
    ["d) Look at the birds! ______ are singing.", ["He", "They"], "They"],
    ["e) Sara is kind. ______ shares her crayons.", ["She", "Him"], "She"],
  ]),
  mcqSheet(2, 6, "English", "Choose the Correct Action Verb", "🏃", "Tap the verb that agrees with the subject.", [
    ["a) The birds ______ in the sky.", ["fly", "flies"], "fly"],
    ["b) My sister ______ a story every night.", ["read", "reads"], "reads"],
    ["c) We ______ to the park today.", ["go", "goes"], "go"],
    ["d) The dog ______ loudly at night.", ["bark", "barks"], "barks"],
    ["e) I ______ my homework on time.", ["finish", "finishes"], "finish"],
  ]),
  mcqSheet(
    2,
    7,
    "English",
    "Short Passage: Mimi the Pet Cat",
    "🐱",
    "Read or listen to the short passage, then tap the correct answer.",
    [
      ["a) What is the name of Ritu's pet?", ["Mimi", "Toto", " Coco"], "Mimi"],
      ["b) What color is Mimi?", ["White", "Black", "Brown"], "White"],
      ["c) What does Mimi like to chase?", ["A ball", "A car", "A kite"], "A ball"],
      ["d) Where does Mimi like to sleep?", ["In a soft basket", "On a tree", "In a shoe"], "In a soft basket"],
      ["e) What does Ritu feed Mimi every morning?", ["Milk", "Juice", "Soup"], "Milk"],
    ],
    {
      passage: {
        title: "Mimi the Cat",
        emoji: "🐱",
        text: "Ritu has a pet cat named Mimi. Mimi is small, white, and very playful. She likes to chase a ball and sleep in a soft basket. Ritu feeds her milk every morning. Mimi is a loving and friendly cat.",
      },
    }
  ),
  mcqSheet(2, 8, "Math", "Addition Within 10", "➕", "Solve each addition sum and tap the right answer.", [
    ["a) 4 + 3 = ______", ["6", "7", "8"], "7", "🍎🍎🍎🍎 + 🍎🍎🍎"],
    ["b) 5 + 5 = ______", ["9", "10", "11"], "10", "✋ + ✋"],
    ["c) 6 + 2 = ______", ["7", "8", "9"], "8"],
    ["d) 3 + 6 = ______", ["8", "9", "10"], "9"],
    ["e) 2 + 5 = ______", ["6", "7", "8"], "7"],
  ]),
  matchSheet(2, 9, "Math", "Match Numbers to Number Words", "🔢", "Draw a line with your finger from each numeral to its number word.", [
    ["7", "seven"],
    ["12", "twelve"],
    ["15", "fifteen"],
    ["19", "nineteen"],
    ["20", "twenty"],
  ]),
  mcqSheet(2, 10, "Math", "Subtraction Within 10", "➖", "Take away and tap the correct answer.", [
    ["a) 9 - 4 = ______", ["4", "5", "6"], "5"],
    ["b) 10 - 3 = ______", ["6", "7", "8"], "7"],
    ["c) 8 - 5 = ______", ["2", "3", "4"], "3"],
    ["d) 7 - 7 = ______", ["0", "1", "7"], "0"],
    ["e) 6 - 2 = ______", ["3", "4", "5"], "4"],
  ]),
  mcqSheet(2, 11, "English", "CVC Short Vowel Words", "🔤", "Tap the missing middle vowel (a, e, i, o, u) to spell each picture word.", [
    ["a) c ___ t (🐱)", ["a", "e", "u"], "a"],
    ["b) p ___ g (🐷)", ["i", "o", "u"], "i"],
    ["c) s ___ n (☀️)", ["a", "o", "u"], "u"],
    ["d) b ___ d (🛏️)", ["e", "i", "o"], "e"],
    ["e) d ___ g (🐶)", ["a", "o", "e"], "o"],
  ]),
  matchSheet(2, 12, "English", "Match Rhyming Word Pairs", "🎵", "Draw a line with your finger to connect words that rhyme.", [
    ["cake", "lake"],
    ["star", "car"],
    ["boat", "coat"],
    ["ring", "king"],
    ["night", "light"],
  ]),
  mcqSheet(2, 13, "Math", "Addition Up to 20", "🧮", "Add the numbers and tap the correct total.", [
    ["a) 11 + 4 = ______", ["14", "15", "16"], "15"],
    ["b) 9 + 6 = ______", ["14", "15", "16"], "15"],
    ["c) 12 + 7 = ______", ["18", "19", "20"], "19"],
    ["d) 8 + 8 = ______", ["14", "16", "18"], "16"],
    ["e) 13 + 5 = ______", ["17", "18", "19"], "18"],
  ]),
  mcqSheet(2, 14, "English", "One and Many (Plurals)", "📚", "Tap the correct plural word for more than one!", [
    ["a) One cat, two ______.", ["cats", "cates"], "cats"],
    ["b) One box, three ______.", ["boxs", "boxes"], "boxes"],
    ["c) One bus, many ______.", ["buses", "buss"], "buses"],
    ["d) One baby, two ______.", ["babys", "babies"], "babies"],
    ["e) One tree, five ______.", ["trees", "treeies"], "trees"],
  ]),
  matchSheet(2, 15, "Math", "Make 10! (Number Bonds)", "🔟", "Draw a line to connect two numbers that add up to 10.", [
    ["8 + ?", "2"],
    ["6 + ?", "4"],
    ["7 + ?", "3"],
    ["9 + ?", "1"],
    ["5 + ?", "5"],
  ]),
  mcqSheet(
    2,
    16,
    "English",
    "Prepositions (in / on / under)",
    "📦",
    "Choose the best position word from the box.",
    [
      ["a) The fish swims ______ the bowl.", ["in", "on", "under"], "in", "🐟"],
      ["b) The book is lying ______ the table.", ["in", "on", "under"], "on", "📖"],
      ["c) The puppy hid ______ the bed.", ["in", "on", "under"], "under", "🐶"],
      ["d) Apples grow ______ the tree branches.", ["in", "on", "under"], "on", "🍎"],
    ],
    { wordBank: ["in", "on", "under"] }
  ),
  mcqSheet(2, 17, "Math", "Skip Counting by 2s and 5s", "🐸", "Find the missing number in each skip-counting row.", [
    ["a) 2, 4, 6, ______, 10", ["7", "8", "9"], "8"],
    ["b) 10, 12, 14, ______, 18", ["15", "16", "17"], "16"],
    ["c) 5, 10, ______, 20, 25", ["12", "15", "18"], "15"],
    ["d) 20, 25, 30, ______, 40", ["32", "35", "38"], "35"],
  ]),
  matchSheet(2, 18, "World & Logic", "Plant Parts & What They Do", "🌱", "Draw a line from each part of a plant to its job.", [
    ["Roots", "Drink water from soil", "🌱", "💧"],
    ["Leaves", "Make food from sunlight", "🍃", "☀️"],
    ["Stem", "Holds the plant tall", "🌿", "📏"],
    ["Flower", "Makes seeds & looks pretty", "🌸", "🐝"],
  ]),
  mcqSheet(2, 19, "Math", "Greater Than or Less Than", "🐊", "Compare the two numbers and tap the true sign or word.", [
    ["a) 17 is ______ than 12.", ["greater", "smaller"], "greater"],
    ["b) 9 is ______ than 15.", ["greater", "smaller"], "smaller"],
    ["c) Which number is the BIGGEST?", ["14", "19", "16"], "19"],
    ["d) Which number is the SMALLEST?", ["20", "11", "13"], "11"],
  ]),
  mcqSheet(2, 20, "World & Logic", "Days of the Week", "📅", "Tap the right day of the week!", [
    ["a) How many days are in one week?", ["5", "7", "10"], "7"],
    ["b) Which day comes right AFTER Monday?", ["Tuesday", "Sunday", "Friday"], "Tuesday"],
    ["c) Which day comes right BEFORE Saturday?", ["Thursday", "Friday", "Sunday"], "Friday"],
    ["d) Which day comes between Tuesday and Thursday?", ["Wednesday", "Monday", "Saturday"], "Wednesday"],
  ]),
  matchSheet(2, 21, "English", "Compound Picture Words", "🌻", "Draw a line to join two small words into one compound word!", [
    ["sun +", "flower (sunflower)", "☀️", "🌻"],
    ["rain +", "bow (rainbow)", "🌧️", "🌈"],
    ["cup +", "cake (cupcake)", "☕", "🧁"],
    ["star +", "fish (starfish)", "⭐", " starfish"],
    ["foot +", "ball (football)", "🦶", "⚽"],
  ]),
  mcqSheet(2, 22, "Math", "Subtraction Within 20", "➖", "Subtract carefully and tap the right answer.", [
    ["a) 15 - 5 = ______", ["9", "10", "11"], "10"],
    ["b) 18 - 6 = ______", ["11", "12", "13"], "12"],
    ["c) 14 - 7 = ______", ["6", "7", "8"], "7"],
    ["d) 20 - 4 = ______", ["15", "16", "17"], "16"],
    ["e) 16 - 9 = ______", ["6", "7", "8"], "7"],
  ]),
  mcqSheet(
    2,
    23,
    "English",
    "Short Passage: Sam's Sunny Garden",
    "🌻",
    "Read or listen to the story and answer the questions.",
    [
      ["a) Who planted seeds in the garden?", ["Sam and Grandpa", "Sam and his cat", "Only Grandma"], "Sam and Grandpa"],
      ["b) What did Sam pour on the soil?", ["Cool water", "Orange juice", "Milk"], "Cool water"],
      ["c) What grew tall and yellow?", ["Sunflowers", "Roses", "Apples"], "Sunflowers"],
      ["d) Who visited the bright yellow flowers?", ["Busy bees", "Sharks", "Penguins"], "Busy bees"],
    ],
    {
      passage: {
        title: "Sam's Sunny Garden",
        emoji: "🌻",
        text: "Sam and Grandpa planted tiny seeds in the backyard. Every morning, Sam poured cool water on the soil. Soon, green shoots popped up and grew into tall yellow sunflowers! Busy bees came to visit the bright flowers.",
      },
    }
  ),
  matchSheet(2, 24, "Math", "Solve & Match Addition Sums", "🎯", "Draw a line from each addition question to its answer.", [
    ["6 + 5", "11"],
    ["8 + 6", "14"],
    ["9 + 8", "17"],
    ["7 + 6", "13"],
    ["10 + 9", "19"],
  ]),
  mcqSheet(2, 25, "World & Logic", "Living vs Non-Living Things", "🦋", "Living things grow, breathe, and need food or water. Tap the right answer!", [
    ["a) Which of these is a LIVING thing?", ["Puppy 🐶", "Toy Car 🚗", "Rock 🪨"], "Puppy 🐶"],
    ["b) Which of these is a NON-LIVING thing?", ["Wooden Table 🪑", "Green Tree 🌳", "Goldfish 🐟"], "Wooden Table 🪑"],
    ["c) Does a sunflower need sunlight and water?", ["Yes", "No"], "Yes", "🌻"],
    ["d) Does a plastic ball grow bigger on its own?", ["No", "Yes"], "No", "⚽"],
  ]),
  mcqSheet(
    2,
    26,
    "English",
    "Question Words (Who / What / Where)",
    "❓",
    "Pick the right question word from the box.",
    [
      ["a) ______ is your best friend's name?", ["What", "Where", "Who"], "What"],
      ["b) ______ do you live?", ["Who", "Where", "What"], "Where"],
      ["c) ______ teaches you at school?", ["Who", "Where", "When"], "Who"],
      ["d) ______ do we eat breakfast? In the morning!", ["When", "Who", "Where"], "When"],
    ],
    { wordBank: ["Who", "What", "Where", "When"] }
  ),
  matchSheet(2, 27, "Math", "Shapes and Counting Sides", "🔷", "Draw a line from each shape to how many sides it has.", [
    ["Triangle", "3 Sides", "🔺", "3"],
    ["Square", "4 Equal Sides", "🟦", "4"],
    ["Circle", "0 Straight Sides", "⭕", "0"],
    ["Pentagon", "5 Sides", "⬠", "5"],
    ["Hexagon", "6 Sides", "⬢", "6"],
  ]),
  mcqSheet(2, 28, "English", "Describing Words (Adjectives)", "🌈", "Tap the describing word (adjective) in each sentence!", [
    ["a) I saw a tall tree. Which word describes the tree?", ["tall", "tree", "saw"], "tall"],
    ["b) She has a red ribbon. Which word describes the ribbon?", ["she", "red", "ribbon"], "red"],
    ["c) It was a cold morning. Which word describes the morning?", ["cold", "morning", "was"], "cold"],
    ["d) The kind boy helped me. Which word describes the boy?", ["kind", "boy", "helped"], "kind"],
  ]),
  mcqSheet(2, 29, "Math", "Telling Time (O'Clock)", "🕒", "Read the clock hands clue and tap the right time!", [
    ["a) Short hand on 3, long hand on 12 → ______", ["3 o'clock", "12 o'clock"], "3 o'clock", "🕒"],
    ["b) Short hand on 7, long hand on 12 → ______", ["7 o'clock", "5 o'clock"], "7 o'clock", "🕖"],
    ["c) Short hand on 9, long hand on 12 → ______", ["9 o'clock", "6 o'clock"], "9 o'clock", "🕘"],
    ["d) Both hands straight up on 12 → ______", ["12 o'clock", "1 o'clock"], "12 o'clock", "🕛"],
  ]),
  matchSheet(2, 30, "World & Logic", "Four Seasons Match", "🍂", "Draw a line from each season to what happens then.", [
    ["Spring", "Flowers bloom", "🌷", "🦋"],
    ["Summer", "Hot sunny beach days", "☀️", "🏖️"],
    ["Autumn", "Orange leaves fall", "🍂", "🍁"],
    ["Winter", "Cold snow & coats", "❄️", "⛄"],
  ]),
  mcqSheet(2, 31, "English", "Has and Have", "🎒", "Use 'has' for one person/thing and 'have' for I, you, we, they.", [
    ["a) I ______ a new blue pencil box.", ["has", "have"], "have"],
    ["b) She ______ two cute rabbits.", ["has", "have"], "has"],
    ["c) An elephant ______ a long trunk.", ["has", "have"], "has"],
    ["d) They ______ many storybooks.", ["has", "have"], "have"],
  ]),
  mcqSheet(2, 32, "Math", "Tens and Ones Place Value", "🧱", "Count the tens and ones and tap the number!", [
    ["a) 1 ten and 4 ones = ______", ["14", "41", "5"], "14"],
    ["b) 2 tens and 0 ones = ______", ["2", "20", "12"], "20"],
    ["c) 1 ten and 8 ones = ______", ["18", "81", "9"], "18"],
    ["d) In the number 16, how many ONES are there?", ["1", "6", "16"], "6"],
  ]),
  matchSheet(2, 33, "English", "Animal Action Verbs Match", "🦘", "Draw a line from each animal to how it moves.", [
    ["Kangaroo", "Hops high", "🦘", "⬆️"],
    ["Eagle", "Soars in the sky", "🦅", "☁️"],
    ["Dolphin", "Dives & swims", "🐬", "🌊"],
    ["Snail", "Crawls slowly", "🐌", "🌿"],
  ]),
  mcqSheet(2, 34, "Math", "Mini Story Math Problems", "🧺", "Listen or read carefully and solve the story problem!", [
    ["a) Mia has 5 apples 🍎 and buys 4 more. How many in all?", ["8", "9", "10"], "9"],
    ["b) 10 birds 🐦 sit on a branch. 3 fly away. How many stay?", ["6", "7", "8"], "7"],
    ["c) Leo has 6 red cars and 6 blue cars. How many cars?", ["10", "12", "14"], "12"],
    ["d) Mom baked 8 cupcakes 🧁. We ate 2. How many left?", ["5", "6", "10"], "6"],
  ]),
  mcqSheet(2, 35, "English", "This, That, These, Those", "👉", "Tap the right pointing word!", [
    ["a) ______ is a book right here in my hand.", ["This", "Those"], "This", "📖"],
    ["b) ______ are bright stars far up in the sky.", ["This", "Those"], "Those", "✨"],
    ["c) ______ apples right here in my bowl are sweet.", ["These", "That"], "These", "🍎🍎"],
    ["d) ______ bird way over there on the roof is singing.", ["That", "These"], "That", "🐦"],
  ]),
  matchSheet(2, 36, "World & Logic", "Baby Animals Vocabulary", "🦌", "Draw a line from each adult animal to its baby's name.", [
    ["Cow", "Calf", "🐄", "🐮"],
    ["Horse", "Foal", "🐴", "🐎"],
    ["Lion", "Cub", "🦁", "🐱"],
    ["Duck", "Duckling", "🦆", "🐥"],
    ["Deer", "Fawn", "🦌", "🤎"],
  ]),
  mcqSheet(2, 37, "English", "Capital Letters & End Marks", "✍️", "Tap the correct rule or punctuation mark!", [
    ["a) Every sentence starts with a ______ letter.", ["capital", "tiny"], "capital"],
    ["b) What is your name ______ (Tap the right mark)", [".", "?"], "?"],
    ["c) I like ice cream ______ (Tap the right mark)", [".", "?"], "."],
    ["d) Which name is written properly?", ["ali", "Ali"], "Ali"],
  ]),
  mcqSheet(2, 38, "World & Logic", "Earth, Sun & Moon", "🌍", "Tap the correct space fact!", [
    ["a) Which planet do we live on?", ["Earth 🌍", "Mars 🔴", "Saturn 🪐"], "Earth 🌍"],
    ["b) What gives us bright light and warmth in the daytime?", ["The Sun ☀️", "The Moon 🌙"], "The Sun ☀️"],
    ["c) When do we see twinkling stars in the sky?", ["At night 🌃", "At noon ☀️"], "At night 🌃"],
    ["d) Earth is shaped like a round ______.", ["sphere / ball", "flat square"], "sphere / ball"],
  ]),
  matchSheet(2, 39, "English", "Synonyms (Same Meaning Words)", "😊", "Draw a line between two words that mean almost the same thing.", [
    ["happy", "glad"],
    ["big", "large"],
    ["small", "tiny"],
    ["fast", "quick"],
    ["bunny", "rabbit"],
  ]),
  mcqSheet(2, 40, "Math", "Even and Odd Numbers", "⚖️", "Even numbers end in 0, 2, 4, 6, 8. Odd numbers end in 1, 3, 5, 7, 9.", [
    ["a) Which number is EVEN?", ["8", "7", "9"], "8"],
    ["b) Which number is ODD?", ["4", "11", "10"], "11"],
    ["c) Can 6 shoes make 3 exact pairs?", ["Yes (Even)", "No (Odd)"], "Yes (Even)", "👟👟👟"],
    ["d) Which number is EVEN?", ["13", "15", "16"], "16"],
  ]),
  matchSheet(2, 41, "Math", "Subtraction Match Challenge", "🏹", "Draw a line from each subtraction problem to its answer.", [
    ["15 - 6", "9"],
    ["12 - 5", "7"],
    ["18 - 8", "10"],
    ["14 - 9", "5"],
    ["11 - 8", "3"],
  ]),
  mcqSheet(2, 42, "World & Logic", "Level 2 Explorer Champion Check", "🏆", "Solve all 5 questions to earn your Level 2 final star!", [
    ["a) She ______ reading a funny book.", ["is", "are", "am"], "is"],
    ["b) He saw ______ elephant at the zoo.", ["a", "an"], "an"],
    ["c) 13 + 6 = ______", ["18", "19", "20"], "19"],
    ["d) Opposite of 'open' is ______.", ["close", "tall", "full"], "close"],
    ["e) How many months are in a year?", ["7", "10", "12"], "12"],
  ]),
];

// ============================================================================
// LEVEL 3: AGES 7–10 / PRO LEVEL (42 SHEETS — Includes Direct Write Mastery!)
// ============================================================================
const LEVEL_3_SHEETS: PracticeSheet[] = [
  writeSheet(
    1,
    "English",
    "Read & Write: Ritu's Pet Cat Mimi",
    "🐱",
    "Read the passage carefully and write or type the answer to each question (no options given!).",
    [
      ["a) What is the name of Ritu's pet?", "Mimi", ["mimi", "her name is mimi", "mimi the cat"], "Check the first sentence."],
      ["b) What color is Mimi?", "White", ["white", "small and white", "she is white"], "Look at sentence two."],
      ["c) What toy does Mimi like to chase?", "A ball", ["ball", "a ball"], "What does she chase?"],
      ["d) What does Ritu feed Mimi every morning?", "Milk", ["milk", "fresh milk"], "Check sentence four."],
    ],
    {
      title: "Mimi the Playful Cat",
      emoji: "🐱",
      text: "Ritu has a pet cat named Mimi. Mimi is small, white, and very playful. She likes to chase a ball and sleep in a soft basket. Ritu feeds her milk every morning. Mimi is a loving and friendly cat.",
    }
  ),
  writeSheet(
    2,
    "English",
    "Write the Opposite Word (Antonyms)",
    "🔄",
    "Write the opposite word for each given word on the answer line.",
    [
      ["a) Opposite of FULL → ______", "empty", ["empty"]],
      ["b) Opposite of KIND → ______", "rude", ["rude", "unkind", "cruel", "mean"]],
      ["c) Opposite of OLD → ______", "new", ["new", "young"]],
      ["d) Opposite of EARLY → ______", "late", ["late"]],
      ["e) Opposite of BRAVE → ______", "timid", ["cowardly", "afraid", "scared", "timid", "fearful"]],
    ]
  ),
  writeSheet(
    3,
    "English",
    "Rearrange Words into Meaningful Sentences",
    "🧩",
    "Unscramble the words and write the complete meaningful sentence.",
    [
      [
        "a) morning / I / in / up / get / the / early",
        "I get up early in the morning.",
        ["i get up early in the morning", "in the morning i get up early"],
      ],
      [
        "b) beautiful / is / a / This / story",
        "This is a beautiful story.",
        ["this is a beautiful story"],
      ],
      [
        "c) playing / are / They / in / park / the",
        "They are playing in the park.",
        ["they are playing in the park", "in the park they are playing"],
      ],
      [
        "d) helps / mother / My / me / homework / with",
        "My mother helps me with homework.",
        ["my mother helps me with homework"],
      ],
    ]
  ),
  writeSheet(
    4,
    "Math",
    "Write the Answer: Multiplication Mastery",
    "✖️",
    "Solve each multiplication fact and write the number directly.",
    [
      ["a) 6 × 4 = ______", "24", ["24", "twenty four", "twenty-four"]],
      ["b) 7 × 5 = ______", "35", ["35", "thirty five", "thirty-five"]],
      ["c) 8 × 6 = ______", "48", ["48", "forty eight", "forty-eight"]],
      ["d) 9 × 3 = ______", "27", ["27", "twenty seven", "twenty-seven"]],
      ["e) 12 × 4 = ______", "48", ["48", "forty eight", "forty-eight"]],
    ]
  ),
  mcqSheet(
    3,
    5,
    "English",
    "Past & Present Helping Verbs (was / were / is / are / am)",
    "⏳",
    "Fill in each blank using the right verb from the box.",
    [
      ["a) Yesterday it ______ raining heavily.", ["was", "were", "are"], "was"],
      ["b) Last Sunday the children ______ at the museum.", ["was", "were", "am"], "were"],
      ["c) Right now I ______ reading an exciting book.", ["am", "was", "were"], "am"],
      ["d) Today the apples ______ sweet and ripe.", ["is", "are", "was"], "are"],
      ["e) She ______ absent from class yesterday.", ["was", "were", "are"], "was"],
    ],
    { wordBank: ["was", "were", "is", "are", "am"] }
  ),
  writeSheet(
    6,
    "English",
    "Spot & Write the Adjective",
    "🌟",
    "Read each sentence and write ONLY the adjective (describing word).",
    [
      ["a) I saw a tall tree in the forest.", "tall", ["tall"]],
      ["b) She tied a red ribbon in her hair.", "red", ["red"]],
      ["c) It was a cold morning in December.", "cold", ["cold"]],
      ["d) We stayed in a large house.", "large", ["large"]],
      ["e) The clever fox solved the puzzle.", "clever", ["clever"]],
    ]
  ),
  matchSheet(3, 7, "English", "Homophones: Same Sound, Different Meaning", "🎧", "Draw a line to match each word with its homophone clue.", [
    ["knight", "Brave hero in armor", "🛡️", "⚔️"],
    ["night", "Dark sky with stars", "🌙", "✨"],
    ["sea", "Salty ocean water", "🌊", "🐬"],
    ["see", "Look with your eyes", "👀", "🔍"],
    ["flour", "Powder for baking bread", "🌾", "🍞"],
  ]),
  writeSheet(
    8,
    "Math",
    "Direct Write: Math Word Problems",
    "🧮",
    "Read each problem carefully and write the number answer.",
    [
      ["a) A box holds 8 crayons. How many crayons are in 5 boxes?", "40", ["40", "40 crayons", "forty"]],
      ["b) Sara had 75 coins and spent 28 coins. How many coins are left?", "47", ["47", "47 coins", "forty-seven", "forty seven"]],
      ["c) 36 apples are shared equally among 4 baskets. How many in each basket?", "9", ["9", "9 apples", "nine"]],
      ["d) A train travels 45 km in the first hour and 35 km in the second hour. Total km?", "80", ["80", "80 km", "eighty"]],
    ]
  ),
  mcqSheet(3, 9, "English", "Possessive Pronouns Mastery", "🎒", "Choose the correct pronoun to complete each sentence.", [
    ["a) This is my bag. It is ______.", ["I", "mine", "my"], "mine"],
    ["b) This book is for you. It is ______.", ["your", "yours", "you"], "yours"],
    ["c) That blue bicycle belongs to Sara. It is ______.", ["her", "hers", "she"], "hers"],
    ["d) They built that treehouse. It is ______.", ["their", "theirs", "them"], "theirs"],
    ["e) We planted this garden. It is ______.", ["our", "ours", "us"], "ours"],
  ]),
  writeSheet(
    10,
    "English",
    "Punctuate & Capitalize Sentences",
    "✒️",
    "Rewrite each sentence with a capital letter at the start and the right mark (. ? !) at the end.",
    [
      ["a) what is your name", "What is your name?", ["what is your name?"]],
      ["b) i like mango ice cream", "I like mango ice cream.", ["i like mango ice cream."]],
      ["c) where do you live", "Where do you live?", ["where do you live?"]],
      ["d) wow what a big balloon", "Wow, what a big balloon!", ["wow what a big balloon!", "wow, what a big balloon!"]],
    ]
  ),
  matchSheet(3, 11, "World & Logic", "Solar System Planet Clues", "🪐", "Draw a line from each planet to its famous scientific fact.", [
    ["Mercury", "Closest planet to the Sun", "☿️", "☀️"],
    ["Earth", "Only known planet with liquid oceans & life", "🌍", "💧"],
    ["Mars", "Called the dusty Red Planet", "🔴", "🚀"],
    ["Jupiter", "Largest planet in our Solar System", "🟠", "🌪️"],
    ["Saturn", "Surrounded by icy rings", "🪐", "💍"],
  ]),
  writeSheet(
    12,
    "English",
    "Irregular Past Tense Verbs",
    "⏮️",
    "Write the past tense form of each verb.",
    [
      ["a) Today I go → Yesterday I ______", "went", ["went"]],
      ["b) Today she eats → Yesterday she ______", "ate", ["ate"]],
      ["c) Today birds fly → Yesterday birds ______", "flew", ["flew"]],
      ["d) Today we see → Yesterday we ______", "saw", ["saw"]],
      ["e) Today he writes → Yesterday he ______", "wrote", ["wrote"]],
    ]
  ),
  mcqSheet(3, 13, "Math", "Fractions & Equal Parts", "🍕", "Choose the right fraction answer!", [
    ["a) A pizza is cut into 4 equal slices. You eat 1 slice. What fraction did you eat?", ["1/4", "1/2", "3/4"], "1/4"],
    ["b) Half of 20 apples is ______.", ["5", "10", "15"], "10"],
    ["c) Which fraction means THREE QUARTERS?", ["1/3", "3/4", "4/3"], "3/4"],
    ["d) One quarter (1/4) of 16 is ______.", ["4", "8", "12"], "4"],
  ]),
  writeSheet(
    14,
    "Math",
    "Division Sharing Mastery",
    "➗",
    "Divide carefully and write the exact quotient.",
    [
      ["a) 42 ÷ 6 = ______", "7", ["7", "seven"]],
      ["b) 56 ÷ 8 = ______", "7", ["7", "seven"]],
      ["c) 63 ÷ 9 = ______", "7", ["7", "seven"]],
      ["d) 45 ÷ 5 = ______", "9", ["9", "nine"]],
      ["e) 72 ÷ 8 = ______", "9", ["9", "nine"]],
    ]
  ),
  matchSheet(3, 15, "English", "Prefixes & Suffixes Builder", "🔧", "Draw a line from each word to its true meaning.", [
    ["unhappy", "Not happy", "😕", "❌"],
    ["replay", "Play again", "🔁", "▶️"],
    ["careful", "Full of care", "🤲", "✅"],
    ["fearless", "Without fear", "🦁", "💪"],
    ["preheat", "Heat before baking", "🔥", "⏲️"],
  ]),
  writeSheet(
    16,
    "World & Logic",
    "Science Direct Write: Water & Matter",
    "💧",
    "Write the one-word science answer on each line.",
    [
      ["a) Solid frozen water is called ______.", "ice", ["ice"]],
      ["b) When liquid water heats up and turns into gas, it becomes water ______.", "vapor", ["vapor", "vapour", "steam"]],
      ["c) Plants make food using sunlight in a process called ______.", "photosynthesis", ["photosynthesis"], "Starts with photo..."],
      ["d) Which gas do humans breathe in to stay alive?", "oxygen", ["oxygen", "o2"]],
    ]
  ),
  mcqSheet(
    3,
    17,
    "English",
    "Articles Tricky Rules (a / an / the)",
    "🎓",
    "Watch out for vowel SOUNDS, not just letters! Tap a, an, or the.",
    [
      ["a) It is ______ useful tool. ('u' sounds like 'yoo')", ["a", "an", "the"], "a"],
      ["b) She waited for ______ hour. (silent 'h')", ["a", "an", "the"], "an"],
      ["c) We visited ______ museum in our city yesterday.", ["a", "an", "the"], "the"],
      ["d) ______ Nile is a very long river.", ["A", "An", "The"], "The"],
      ["e) My uncle wears ______ uniform to work.", ["a", "an", "the"], "a"],
    ],
    { wordBank: ["a", "an", "the"] }
  ),
  writeSheet(
    18,
    "English",
    "Irregular Plural Nouns",
    "🦢",
    "Write the correct plural noun (no -s trick!).",
    [
      ["a) One child → Many ______", "children", ["children"]],
      ["b) One tooth → Many ______", "teeth", ["teeth"]],
      ["c) One mouse → Three ______", "mice", ["mice"]],
      ["d) One foot → Two ______", "feet", ["feet"]],
      ["e) One goose → A flock of ______", "geese", ["geese"]],
    ]
  ),
  matchSheet(3, 19, "Math", "Perimeter & Geometry Match", "📐", "Draw a line from each geometry question to its answer.", [
    ["Square with side 5 cm (Perimeter)", "20 cm"],
    ["Rectangle 6 cm by 4 cm (Perimeter)", "20 cm + 0 = 20? Wait: 20 cm -> let's use 4x3=14 cm!", "", ""],
    ["Triangle with 3 equal sides of 6 cm", "18 cm"],
    ["Right angle degrees", "90 degrees"],
    ["Number of faces on a cube", "6 faces"],
  ].map((p, idx) =>
    idx === 1
      ? (["Rectangle 5 cm by 2 cm (Perimeter)", "14 cm"] as RawPair)
      : ([p[0], p[1]] as RawPair)
  )),
  writeSheet(
    20,
    "English",
    "Read & Write: The Clever Crow",
    "🐦‍⬛",
    "Read the fable and write your answers directly.",
    [
      ["a) What was the thirsty crow looking for?", "Water", ["water", "cool water", "drinking water"]],
      ["b) Where did the crow find a little water?", "In a clay pot", ["clay pot", "a clay pot", "in a pot", "pot", "pitcher"]],
      ["c) What did the crow drop into the pot one by one?", "Small pebbles", ["pebbles", "small pebbles", "stones"]],
      ["d) Did the water rise to the top? (Yes or No)", "Yes", ["yes", "yes it did"]],
    ],
    {
      title: "The Clever Crow",
      emoji: "🐦‍⬛",
      text: "One hot day, a thirsty crow looked for water everywhere. He found a clay pot with very little water at the bottom. His beak could not reach it. He saw small pebbles nearby and dropped them in one by one. Soon the water came up to the top, and the crow drank happily!",
    }
  ),
  mcqSheet(3, 21, "English", "Types of Sentences", "💬", "Identify whether each sentence is a Statement, Question, Command, or Exclamation.", [
    ["a) Where are my running shoes?", ["Question", "Statement", "Command"], "Question"],
    ["b) Please close the window gently.", ["Command", "Question", "Exclamation"], "Command"],
    ["c) What a breathtaking rainbow that is!", ["Exclamation", "Statement", "Question"], "Exclamation"],
    ["d) Honeybees collect nectar from flowers.", ["Statement", "Question", "Command"], "Statement"],
  ]),
  writeSheet(
    22,
    "Math",
    "Mental Math Chains (Write the Final Number)",
    "⚡",
    "Follow all steps in your head (or use the pen!) and write the final answer.",
    [
      ["a) Start at 15 → add 10 → subtract 5 = ______", "20", ["20", "twenty"]],
      ["b) Start at 8 → multiply by 4 → add 3 = ______", "35", ["35", "thirty-five", "thirty five"]],
      ["c) Start at 50 → divide by 5 → multiply by 3 = ______", "30", ["30", "thirty"]],
      ["d) Start at 100 → subtract 35 → add 15 = ______", "80", ["80", "eighty"]],
    ]
  ),
  matchSheet(3, 23, "World & Logic", "Human Body Organs & Jobs", "🫀", "Draw a line from each body organ to its main job.", [
    ["Heart", "Pumps blood through the body", "🫀", "🩸"],
    ["Lungs", "Help us breathe oxygen", "🫁", "💨"],
    ["Brain", "Controls thinking, memory & movement", "🧠", "💡"],
    ["Stomach", "Breaks down the food we eat", "🍽️", "⚡"],
    ["Skeleton", "Gives shape & protects organs", "🦴", "🛡️"],
  ]),
  mcqSheet(3, 24, "English", "Conjunctions (and / but / because / or)", "🔗", "Join the ideas using the best conjunction.", [
    ["a) I wanted to play outside, ______ it started raining.", ["and", "but", "or"], "but"],
    ["b) He wore a warm coat ______ it was freezing cold.", ["because", "or", "but"], "because"],
    ["c) Would you like mango ______ strawberry smoothie?", ["or", "because", "but"], "or"],
    ["d) Mia washed her hands ______ sat down for dinner.", ["and", "but", "or"], "and"],
  ]),
  writeSheet(
    25,
    "Math",
    "Time & Minutes Direct Write",
    "⏰",
    "Write the exact number answer for each time question.",
    [
      ["a) How many minutes are in 1 hour?", "60", ["60", "60 minutes", "sixty"]],
      ["b) How many minutes are in half an hour?", "30", ["30", "30 minutes", "thirty"]],
      ["c) How many hours are in 1 full day?", "24", ["24", "24 hours", "twenty-four", "twenty four"]],
      ["d) Movie starts at 3:15 and lasts 30 minutes. It ends at 3:______.", "45", ["45", "3:45"]],
    ]
  ),
  mcqSheet(3, 26, "World & Logic", "Food Chain & Ecosystems", "🌿", "Choose the correct science term for each living role.", [
    ["a) Green plants make their own food, so they are called ______.", ["Producers", "Consumers", "Predators"], "Producers"],
    ["b) Animals that eat ONLY plants (like cows & deer) are ______.", ["Herbivores", "Carnivores", "Omnivores"], "Herbivores"],
    ["c) Animals that hunt and eat ONLY meat (like lions) are ______.", ["Carnivores", "Herbivores", "Producers"], "Carnivores"],
    ["d) Bears and humans eat both plants and meat, so they are ______.", ["Omnivores", "Herbivores", "Insects"], "Omnivores"],
  ]),
  writeSheet(
    27,
    "English",
    "Fix the Misspelled Word",
    "📝",
    "Each sentence has one misspelled word in CAPITALS. Write its correct spelling!",
    [
      ["a) My best FREND sits next to me.", "friend", ["friend"]],
      ["b) We saw a BEUTIFUL peacock.", "beautiful", ["beautiful"]],
      ["c) Our SCOOL library has 500 books.", "school", ["school"]],
      ["d) BECAUS it rained, we used umbrellas.", "because", ["because"]],
      ["e) Tomorrow is WENESDAY.", "Wednesday", ["wednesday"]],
    ]
  ),
  matchSheet(3, 28, "English", "Rich Vocabulary Synonyms", "📖", "Draw a line to match each everyday word with a stronger synonym.", [
    ["brave", "courageous"],
    ["angry", "furious"],
    ["bright", "radiant"],
    ["quiet", "silent"],
    ["start", "commence"],
  ]),
  writeSheet(
    29,
    "Math",
    "Place Value & Expanded Numbers",
    "🏛️",
    "Write the standard number for each expanded form.",
    [
      ["a) 400 + 50 + 6 = ______", "456", ["456"]],
      ["b) 700 + 0 + 9 = ______", "709", ["709"]],
      ["c) 1,000 + 200 + 30 + 4 = ______", "1234", ["1234", "1,234"]],
      ["d) What is the value of the digit 8 in 382?", "80", ["80", "eighty", "8 tens"]],
    ]
  ),
  mcqSheet(3, 30, "English", "Adverbs (How, When, Where)", "🚀", "Tap the adverb that describes how the action happens!", [
    ["a) The tortoise walked ______.", ["slowly", "slow", "slowness"], "slowly"],
    ["b) The choir sang ______ at the concert.", ["sweetly", "sweet", "sweets"], "sweetly"],
    ["c) Please cross the busy street ______.", ["carefully", "careful", "care"], "carefully"],
    ["d) In 'The puppy barked loudly', which word is the adverb?", ["loudly", "puppy", "barked"], "loudly"],
  ]),
  writeSheet(
    31,
    "World & Logic",
    "Continents & Oceans Geography",
    "🗺️",
    "Write the geography answer on each line.",
    [
      ["a) How many continents are there on Earth?", "7", ["7", "seven"]],
      ["b) Which is the largest continent by size and population?", "Asia", ["asia"]],
      ["c) Which is the largest and deepest ocean on Earth?", "Pacific", ["pacific", "pacific ocean", "the pacific ocean"]],
      ["d) Which icy continent at the South Pole is home to penguins?", "Antarctica", ["antarctica"]],
    ]
  ),
  matchSheet(3, 32, "Math", "Equivalent Fractions & Decimals", "⚖️", "Draw a line to match equal values.", [
    ["1/2", "0.5"],
    ["1/4", "0.25"],
    ["3/4", "0.75"],
    ["2/2", "1 whole"],
    ["1/10", "0.1"],
  ]),
  mcqSheet(3, 33, "English", "Comparative & Superlative Adjectives", "🏔️", "Choose the right form (-er or -est)!", [
    ["a) Mount Everest is the ______ mountain in the world.", ["tall", "taller", "tallest"], "tallest"],
    ["b) A cheetah is ______ than a horse.", ["fast", "faster", "fastest"], "faster"],
    ["c) Today's puzzle is ______ than yesterday's.", ["easy", "easier", "easiest"], "easier"],
    ["d) That was the ______ story I have ever read!", ["good", "better", "best"], "best"],
  ]),
  writeSheet(
    34,
    "Math",
    "Money & Shopping Calculation",
    "🪙",
    "Calculate carefully and write the number answer.",
    [
      ["a) Notebook costs $12 and pen costs $5. Total cost = $______", "17", ["17", "$17"]],
      ["b) You pay $50 for a $34 backpack. Change back = $______", "16", ["16", "$16"]],
      ["c) 3 storybooks cost $9 each. Total = $______", "27", ["27", "$27"]],
      ["d) How many 25-cent quarters make $1.00 (100 cents)?", "4", ["4", "four", "4 quarters"]],
    ]
  ),
  matchSheet(3, 35, "World & Logic", "Scientific Instruments Match", "🔬", "Draw a line from each tool to what it measures or observes.", [
    ["Thermometer", "Measures temperature", "🌡️", "☀️"],
    ["Microscope", "Views tiny cells & germs", "🔬", "🦠"],
    ["Telescope", "Views distant stars & planets", "🔭", "🪐"],
    ["Compass", "Shows North, South, East, West", "🧭", "🗺️"],
    ["Ruler", "Measures length in cm or inches", "📏", "📐"],
  ]),
  writeSheet(
    36,
    "English",
    "Contractions (Shortened Forms)",
    "✂️",
    "Write the contraction (with an apostrophe) or expanded form as asked.",
    [
      ["a) Write the contraction for DO NOT → ______", "don't", ["don't", "dont"]],
      ["b) Write the contraction for I AM → ______", "I'm", ["i'm", "im"]],
      ["c) Write the contraction for THEY ARE → ______", "they're", ["they're", "theyre"]],
      ["d) Write the TWO words for CAN'T → ______", "cannot", ["cannot", "can not"]],
    ]
  ),
  mcqSheet(3, 37, "World & Logic", "Renewable Energy & Earth Care", "♻️", "Choose the smart eco-friendly answer!", [
    ["a) Solar panels make clean electricity from ______.", ["Sunlight ☀️", "Coal 🪨", "Plastic 🥤"], "Sunlight ☀️"],
    ["b) Wind turbines spin using the power of moving ______.", ["Air / Wind 💨", "Rocks 🪨", "Sand 🏖️"], "Air / Wind 💨"],
    ["c) What are the 3 R's of caring for Earth?", ["Reduce, Reuse, Recycle", "Run, Rest, Repeat"], "Reduce, Reuse, Recycle"],
    ["d) Turning off taps while brushing teeth helps conserve ______.", ["Clean water 💧", "Paper 📄"], "Clean water 💧"],
  ]),
  writeSheet(
    38,
    "Math",
    "Number Patterns & Sequences",
    "🔢",
    "Find the rule and write the missing number!",
    [
      ["a) 4, 8, 12, 16, ______, 24", "20", ["20", "twenty"]],
      ["b) 81, 72, 63, ______, 45", "54", ["54", "fifty-four", "fifty four"]],
      ["c) 1, 2, 4, 8, 16, ______", "32", ["32", "thirty-two", "thirty two"]],
      ["d) 125, 150, 175, ______, 225", "200", ["200", "two hundred"]],
    ]
  ),
  mcqSheet(3, 39, "English", "Subject & Predicate", "🧱", "Identify the subject (who/what the sentence is about)!", [
    ["a) 'The little honeybee flew to the hive.' Who is the subject?", ["The little honeybee", "flew to the hive"], "The little honeybee"],
    ["b) 'My elder brother plays chess well.' Who is the subject?", ["My elder brother", "plays chess well"], "My elder brother"],
    ["c) 'Bright stars twinkled all night.' What is the subject?", ["Bright stars", "twinkled all night"], "Bright stars"],
    ["d) 'The school bus arrived on time.' What is the predicate?", ["arrived on time", "The school bus"], "arrived on time"],
  ]),
  matchSheet(3, 40, "English", "Collective Nouns (Animal Groups)", "🦁", "Draw a line to match each group word to its animal.", [
    ["A pride of", "lions", "🦁", "👑"],
    ["A school of", "fish", "🐟", "🌊"],
    ["A swarm of", "bees", "🐝", "🍯"],
    ["A flock of", "birds", "🐦", "☁️"],
    ["A pack of", "wolves", "🐺", "🌲"],
  ]),
  writeSheet(
    41,
    "English",
    "Read & Write: The Honest Woodcutter",
    "🪓",
    "Read the story and write your answers on the lines.",
    [
      ["a) Where did the poor woodcutter's iron axe fall?", "Into the deep river", ["river", "in the river", "into the river", "deep water", "into the deep water", "water"]],
      ["b) What kind of shiny axe did the spirit bring out first?", "Gold axe", ["gold", "a gold axe", "gold axe", "shiny gold axe"]],
      ["c) Did the woodcutter lie or tell the truth?", "Told the truth", ["truth", "told the truth", "he told the truth", "honest"]],
      ["d) How many axes did the spirit reward him with?", "3", ["3", "three", "all three", "three axes", "3 axes"]],
    ],
    {
      title: "The Honest Woodcutter",
      emoji: "🪓",
      text: "A poor woodcutter worked near a river every day. One day his iron axe slipped and fell into the deep water. A kind river spirit brought out a shiny gold axe and asked if it was his. The woodcutter said no because it was not his. When his old iron axe came up, he smiled and said yes. The spirit gave him all three axes for his honesty.",
    }
  ),
  writeSheet(
    42,
    "World & Logic",
    "Level 3 Pro Grandmaster Challenge",
    "👑",
    "Final sheet! Write the exact answer to each mastery question.",
    [
      ["a) 9 × 9 = ______", "81", ["81", "eighty-one", "eighty one"]],
      ["b) Write the plural of 'leaf' → ______", "leaves", ["leaves"]],
      ["c) How many days are in a standard (non-leap) year?", "365", ["365"]],
      ["d) Which planet is famous for its icy rings?", "Saturn", ["saturn"]],
      ["e) Opposite of 'ancient' → ______", "modern", ["modern", "new"]],
    ]
  ),
];

export const ALL_PRACTICE_SHEETS: PracticeSheet[] = [
  ...LEVEL_1_SHEETS,
  ...LEVEL_2_SHEETS,
  ...EXTRA_LEVEL_2_SHEETS,
  ...LEVEL_3_SHEETS,
  ...EXTRA_LEVEL_3_SHEETS,
];

export function getPracticeSheetsByLevel(level: PracticeLevel): PracticeSheet[] {
  return ALL_PRACTICE_SHEETS.filter((s) => s.level === level);
}

export function getPracticeLevelMeta(level: PracticeLevel): PracticeLevelMeta {
  return PRACTICE_LEVELS.find((l) => l.level === level) ?? PRACTICE_LEVELS[0];
}

const PRACTICE_PROGRESS_KEY = "growva_digital_practice_sheets_done_v1";

export function loadCompletedSheetIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(PRACTICE_PROGRESS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((v): v is string => typeof v === "string"));
    }
  } catch {
    // ignore storage errors
  }
  return new Set();
}

export function saveCompletedSheetIds(ids: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRACTICE_PROGRESS_KEY, JSON.stringify([...ids]));
  } catch {
    // ignore storage errors
  }
}
