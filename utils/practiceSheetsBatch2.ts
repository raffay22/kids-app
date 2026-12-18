import type {
  PracticeLevel,
  PracticeSheet,
  PracticeSubject,
} from "@/utils/practiceSheetsData";

type RawMcq = [prompt: string, options: string[], answer: string, visual?: string];
type RawPair = [left: string, right: string, leftVis?: string, rightVis?: string];
type RawWrite = [prompt: string, sample: string, accepted: string[], hint?: string];

function b2Mcq(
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
    mcqQuestions: items.map(([prompt, options, answer, visual], idx) => ({
      id: `l${level}-${num}-q${idx + 1}`,
      prompt,
      audioText: prompt.replace(/_{2,}/g, "blank"),
      visual,
      options,
      answer,
    })),
  };
}

function b2Match(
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

function b2Write(
  level: PracticeLevel,
  num: number,
  subject: PracticeSubject,
  title: string,
  emoji: string,
  instruction: string,
  items: RawWrite[]
): PracticeSheet {
  return {
    id: `ps-l${level}-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level,
    mode: "direct_write",
    subject,
    title,
    emoji,
    instruction,
    writeQuestions: items.map(([prompt, sample, accepted, hint], idx) => ({
      id: `l${level}-${num}-w${idx + 1}`,
      prompt,
      audioText: prompt.replace(/_{2,}/g, "blank"),
      sampleAnswer: sample,
      acceptedAnswers: accepted,
      hint,
    })),
  };
}

// ============================================================================
// LEVEL 1 — 10 NEW SHEETS (#43 .. #52 • Ages 3–5 Pre-K & Kindergarten)
// ============================================================================
export const BATCH2_LEVEL_1_SHEETS: PracticeSheet[] = [
  b2Mcq(1, 43, "World & Logic", "Weather Watchers", "🌦️", "Tap the right item for each kind of weather!", [
    ["What do we hold when it rains?", ["Umbrella ☂️", "Sunglasses 🕶️", "Bucket 🪣"], "Umbrella ☂️", "🌧️"],
    ["What keeps our hands warm in snow?", ["Mittens 🧤", "Sandals 🩴", "Fan 🪭"], "Mittens 🧤", "❄️"],
    ["What shines bright on a hot sunny day?", ["The Sun ☀️", "Snowman ⛄", "Moon 🌙"], "The Sun ☀️", "🏖️"],
    ["What blows colorful kites up high?", ["Wind 💨", "Bed 🛏️", "Spoon 🥄"], "Wind 💨", "🪁"],
    ["What appears in the sky after sun and rain?", ["Rainbow 🌈", "Carpet 🧶", "Clock ⏰"], "Rainbow 🌈", "🌦️"],
  ]),

  b2Match(1, 44, "World & Logic", "Match Baby Animals to Moms", "🐣", "Draw a line from each mom to her baby!", [
    ["Hen", "Chick", "🐔", "🐣"],
    ["Dog", "Puppy", "🐕", "🐶"],
    ["Cat", "Kitten", "🐈", "🐱"],
    ["Duck", "Duckling", "🦆", "🐤"],
    ["Cow", "Calf", "🐄", "🐮"],
  ]),

  b2Mcq(1, 45, "Math", "Count the Tasty Fruits (1–10)", "🍓", "Count the fruits carefully and tap the number!", [
    ["How many strawberries?", ["5", "6", "7"], "6", "🍓🍓🍓🍓🍓🍓"],
    ["How many bananas?", ["3", "4", "5"], "4", "🍌🍌🍌🍌"],
    ["How many apples?", ["7", "8", "9"], "8", "🍎🍎🍎🍎🍎🍎🍎🍎"],
    ["How many grapes?", ["4", "5", "6"], "5", "🍇🍇🍇🍇🍇"],
    ["How many oranges?", ["6", "7", "8"], "7", "🍊🍊🍊🍊🍊🍊🍊"],
  ]),

  b2Match(1, 46, "English", "Match Beginning Letter Sounds", "🔤", "Match each letter to a picture that starts with its sound!", [
    ["M", "Moon", "Ⓜ️", "🌙"],
    ["S", "Sun", "🇸", "☀️"],
    ["B", "Ball", "🇧", "⚽"],
    ["T", "Tree", "🇹", "🌳"],
    ["F", "Fish", "🇫", "🐟"],
  ]),

  b2Mcq(1, 47, "World & Logic", "My Five Senses", "👀", "Tap which body part helps us sense each thing!", [
    ["We see bright rainbows with our...", ["Eyes 👀", "Ears 👂", "Feet 🦶"], "Eyes 👀", "🌈"],
    ["We hear sweet bird songs with our...", ["Ears 👂", "Nose 👃", "Hands 👐"], "Ears 👂", "🐦"],
    ["We smell fresh roses with our...", ["Nose 👃", "Eyes 👀", "Knees 🦵"], "Nose 👃", "🌹"],
    ["We taste sweet mangoes with our...", ["Tongue 👅", "Ears 👂", "Elbows 💪"], "Tongue 👅", "🥭"],
    ["We feel soft fluffy bunnies with our...", ["Hands 👐", "Nose 👃", "Eyes 👀"], "Hands 👐", "🐰"],
  ]),

  b2Mcq(1, 48, "Math", "Big, Bigger, Smallest!", "🐘", "Tap the right size animal or object!", [
    ["Which animal is the BIGGEST?", ["Elephant 🐘", "Mouse 🐭", "Ant 🐜"], "Elephant 🐘", "🐘🐭🐜"],
    ["Which one is the SMALLEST?", ["Ladybug 🐞", "Bus 🚌", "Giraffe 🦒"], "Ladybug 🐞", "🐞🚌🦒"],
    ["Which vehicle is LONGER?", ["Train 🚂", "Bicycle 🚲", "Skateboard 🛹"], "Train 🚂", "🚂🚲"],
    ["Which animal is TALLER?", ["Giraffe 🦒", "Frog 🐸", "Duck 🦆"], "Giraffe 🦒", "🦒🐸"],
    ["Which fruit is SMALLER?", ["Cherry 🍒", "Watermelon 🍉", "Pumpkin 🎃"], "Cherry 🍒", "🍒🍉"],
  ]),

  b2Match(1, 49, "World & Logic", "Who Uses This Tool?", "🚒", "Connect each helper to the tool they use!", [
    ["Firefighter", "Fire Truck", "🧑‍🚒", "🚒"],
    ["Doctor", "Stethoscope", "👩‍⚕️", "🩺"],
    ["Chef", "Cooking Pot", "👨‍🍳", "🍲"],
    ["Artist", "Paintbrush", "🧑‍🎨", "🖌️"],
    ["Gardener", "Watering Can", "👩‍🌾", "🚿"],
  ]),

  b2Mcq(1, 50, "English", "Rhyming Fun for Little Ears", "🎶", "Tap the word that rhymes!", [
    ["Which word rhymes with CAT?", ["Hat 🎩", "Dog 🐶", "Bus 🚌"], "Hat 🎩", "🐱"],
    ["Which word rhymes with SUN?", ["Bun 🥯", "Cup 🥤", "Car 🚗"], "Bun 🥯", "☀️"],
    ["Which word rhymes with BEE?", ["Tree 🌳", "Pig 🐷", "Bed 🛏️"], "Tree 🌳", "🐝"],
    ["Which word rhymes with STAR?", ["Car 🚗", "Fish 🐟", "Book 📖"], "Car 🚗", "⭐"],
    ["Which word rhymes with CAKE?", ["Lake 🌊", "Shoe 👟", "Owl 🦉"], "Lake 🌊", "🎂"],
  ]),

  b2Mcq(1, 51, "Math", "Complete the Color Pattern!", "🎨", "Look at the pattern and tap what comes next!", [
    ["🔴 🔵 🔴 🔵 ___", ["🔴", "🟢", "🟡"], "🔴", "🔴🔵🔴🔵❓"],
    ["⭐ 🌙 ⭐ 🌙 ___", ["⭐", "☀️", "☁️"], "⭐", "⭐🌙⭐🌙❓"],
    ["🍎 🍌 🍎 🍌 ___", ["🍎", "🍇", "🍊"], "🍎", "🍎🍌🍎🍌❓"],
    ["🐶 🐱 🐶 🐱 ___", ["🐶", "🐸", "🦆"], "🐶", "🐶🐱🐶🐱❓"],
    ["🌸 🌸 🍃 🌸 🌸 ___", ["🍃", "🌸", "⭐"], "🍃", "🌸🌸🍃🌸🌸❓"],
  ]),

  b2Match(1, 52, "World & Logic", "Land, Sea, or Sky?", "✈️", "Match each animal or vehicle to where it travels!", [
    ["Airplane", "Sky", "✈️", "☁️"],
    ["Whale", "Ocean", "🐋", "🌊"],
    ["Train", "Tracks", "🚂", "🛤️"],
    ["Bird", "Clouds", "🐦", "🌤️"],
    ["Submarine", "Deep Sea", "🚢", "🐠"],
  ]),
];

// ============================================================================
// LEVEL 2 — 10 NEW SHEETS (#95 .. #104 • Ages 5–7 Early Elementary)
// ============================================================================
export const BATCH2_LEVEL_2_SHEETS: PracticeSheet[] = [
  b2Mcq(2, 95, "English", "Prepositions of Place (in / on / under / beside)", "📦", "Choose the right position word to complete each sentence!", [
    ["a) The sleepy cat is curled ______ the warm basket.", ["in", "on", "above"], "in"],
    ["b) The red apple sits ______ top of the kitchen table.", ["on", "under", "between"], "on"],
    ["c) My shiny shoes are tucked ______ the bed.", ["under", "in", "over"], "under"],
    ["d) Ali sat right ______ his best friend on the bus.", ["beside", "under", "inside"], "beside"],
    ["e) The little bird flew high ______ the tall green trees.", ["above", "under", "in"], "above"],
  ], { wordBank: ["in", "on", "under", "beside", "above"] }),

  b2Mcq(2, 96, "Math", "Addition Within 20 • Park Adventure", "➕", "Add the two numbers carefully and tap the sum!", [
    ["a) 8 + 5 = ______", ["12", "13", "14"], "13", "🌸"],
    ["b) 9 + 7 = ______", ["15", "16", "17"], "16", "🦋"],
    ["c) 6 + 8 = ______", ["13", "14", "15"], "14", "🐦"],
    ["d) 11 + 6 = ______", ["16", "17", "18"], "17", "🎈"],
    ["e) 12 + 7 = ______", ["18", "19", "20"], "19", "⭐"],
  ]),

  b2Mcq(2, 97, "Math", "Subtraction Within 20 • Snack Shop", "➖", "Take away the second number and tap what is left!", [
    ["a) 15 − 6 = ______", ["8", "9", "10"], "9", "🍪"],
    ["b) 18 − 5 = ______", ["12", "13", "14"], "13", "🍓"],
    ["c) 14 − 7 = ______", ["6", "7", "8"], "7", "🧁"],
    ["d) 20 − 8 = ______", ["11", "12", "13"], "12", "🍎"],
    ["e) 17 − 9 = ______", ["7", "8", "9"], "8", "🍌"],
  ]),

  b2Match(2, 98, "English", "Compound Word Builder", "🧩", "Match two small words to make one compound word!", [
    ["Sun", "Flower (Sunflower)", "☀️", "🌻"],
    ["Rain", "Bow (Rainbow)", "🌧️", "🌈"],
    ["Butter", "Fly (Butterfly)", "🧈", "🦋"],
    ["Star", "Fish (Starfish)", "⭐", "🦀"],
    ["Cup", "Cake (Cupcake)", "☕", "🧁"],
  ]),

  b2Mcq(2, 99, "World & Logic", "Plant Life Cycle & Needs", "🌱", "Tap the correct science answer about how plants grow!", [
    ["a) Most new plants begin their life as a tiny ______.", ["seed", "stone", "cloud"], "seed"],
    ["b) Which part of the plant drinks water from the soil?", ["Roots", "Petals", "Fruit"], "Roots"],
    ["c) Plants need water, air, soil, and warm ______ to grow.", ["sunlight", "snow", "paint"], "sunlight"],
    ["d) Which green part of the plant makes food using sunlight?", ["Leaves", "Rocks", "Bark"], "Leaves"],
    ["e) Bees help flowers make new seeds by carrying ______.", ["pollen", "pebbles", "sand"], "pollen"],
  ]),

  b2Mcq(2, 100, "English", "Mini Reading: Zara's Library Visit", "📚", "Read the short story and answer each question!", [
    ["a) Where did Zara go on Saturday morning?", ["The library", "The beach", "The bakery"], "The library"],
    ["b) What kind of book did Zara choose first?", ["A dinosaur book", "A cooking book", "A car magazine"], "A dinosaur book"],
    ["c) Who helped Zara find a book about space?", ["Ms. Hina the librarian", "Her bus driver", "A firefighter"], "Ms. Hina the librarian"],
    ["d) How many books did Zara borrow in total?", ["Two books", "Five books", "Ten books"], "Two books"],
    ["e) How should we speak inside a library?", ["In a quiet whisper", "By shouting loudly", "By clapping"], "In a quiet whisper"],
  ], {
    passage: {
      title: "Zara's Library Visit",
      emoji: "📚",
      text: "On Saturday morning, Zara walked to the sunny town library with her dad. She whispered quietly and picked a bright book about friendly dinosaurs. Then Ms. Hina the librarian helped her find a second book about planets in outer space. Zara borrowed both books and smiled all the way home!",
    },
  }),

  b2Mcq(2, 101, "Math", "Skip Counting by 2s, 5s & 10s", "🦘", "Find the missing number in each skip-counting jump!", [
    ["a) 2, 4, 6, 8, ______, 12", ["9", "10", "11"], "10"],
    ["b) 5, 10, 15, ______, 25", ["18", "20", "22"], "20"],
    ["c) 10, 20, 30, 40, ______", ["45", "50", "60"], "50"],
    ["d) 14, 16, 18, ______, 22", ["19", "20", "21"], "20"],
    ["e) 25, 30, 35, 40, ______", ["42", "45", "50"], "45"],
  ]),

  b2Match(2, 102, "English", "Match Opposites (Antonyms)", "🔄", "Connect each word to its exact opposite!", [
    ["Hot", "Cold", "🔥", "❄️"],
    ["Fast", "Slow", "🐆", "🐢"],
    ["Bright", "Dark", "☀️", "🌙"],
    ["Full", "Empty", "🥛", "🫗"],
    ["Happy", "Sad", "😊", "😢"],
  ]),

  b2Mcq(2, 103, "World & Logic", "Healthy Habits & Safety", "🪥", "Choose the smartest healthy habit for each situation!", [
    ["a) When should we wash our hands with soap?", ["Before eating & after playing", "Once a week", "Never"], "Before eating & after playing"],
    ["b) How many times a day should we brush our teeth?", ["Twice a day", "Once a month", "Only on Sundays"], "Twice a day"],
    ["c) What should you wear when riding a bicycle?", ["A safety helmet", "Swim goggles", "Slippers"], "A safety helmet"],
    ["d) Before crossing a road with a parent, we look...", ["Left, right, and left again", "Up at the clouds", "Down at our shoes"], "Left, right, and left again"],
    ["e) Which drink keeps our body best hydrated all day?", ["Clean fresh water", "Salty ocean water", "Paint"], "Clean fresh water"],
  ]),

  b2Mcq(2, 104, "Math", "Telling Time (O'Clock & Half Past)", "🕒", "Read the clock clues and tap the right time!", [
    ["a) Short hand on 7, long hand on 12. What time is it?", ["7:00", "12:07", "7:30"], "7:00", "🕖"],
    ["b) Short hand between 3 and 4, long hand on 6.", ["3:30", "6:03", "4:00"], "3:30", "🕞"],
    ["c) How many minutes are in ONE full hour?", ["30 minutes", "60 minutes", "100 minutes"], "60 minutes", "⏰"],
    ["d) School starts at 8:00. One hour later is ______.", ["9:00", "7:00", "8:30"], "9:00", "🕘"],
    ["e) Short hand between 9 and 10, long hand on 6.", ["9:30", "10:30", "6:09"], "9:30", "🕤"],
  ]),
];

// ============================================================================
// LEVEL 3 — 10 NEW SHEETS (#81 .. #90 • Ages 7–10 Mastery & Direct Write)
// ============================================================================
export const BATCH2_LEVEL_3_SHEETS: PracticeSheet[] = [
  b2Write(3, 81, "Math", "Direct Write: Multiplication Tables (6×, 7×, 8×)", "✖️", "Write the exact product for each multiplication fact!", [
    ["a) 6 × 7 = ______", "42", ["42", "forty-two", "forty two"]],
    ["b) 7 × 8 = ______", "56", ["56", "fifty-six", "fifty six"]],
    ["c) 8 × 6 = ______", "48", ["48", "forty-eight", "forty eight"]],
    ["d) 7 × 7 = ______", "49", ["49", "forty-nine", "forty nine"]],
    ["e) 8 × 9 = ______", "72", ["72", "seventy-two", "seventy two"]],
  ]),

  b2Write(3, 82, "Math", "Direct Write: Equal Sharing Division", "➗", "Solve each division problem and write the exact quotient.", [
    ["a) 36 ÷ 6 = ______", "6", ["6", "six"]],
    ["b) 45 ÷ 5 = ______", "9", ["9", "nine"]],
    ["c) 56 ÷ 8 = ______", "7", ["7", "seven"]],
    ["d) 63 ÷ 9 = ______", "7", ["7", "seven"]],
    ["e) 48 ÷ 4 = ______", "12", ["12", "twelve"]],
  ]),

  b2Write(3, 83, "English", "Direct Write: Irregular Past Tense Verbs", "⏳", "Write the irregular past tense of the verb in brackets!", [
    ["a) Yesterday I ______ (go) to the science museum.", "went", ["went"]],
    ["b) Last night Sara ______ (write) a poem about stars.", "wrote", ["wrote"]],
    ["c) The bird ______ (fly) high above the misty valley.", "flew", ["flew"]],
    ["d) We ______ (eat) crisp red apples after our hike.", "ate", ["ate"]],
    ["e) Bilal ______ (find) a shiny seashell on the shore.", "found", ["found"]],
  ]),

  b2Write(3, 84, "English", "Direct Write: Irregular Plurals Mastery", "✍️", "Write the correct plural form of each noun!", [
    ["a) One child → three ______", "children", ["children"]],
    ["b) One tooth → twenty ______", "teeth", ["teeth"]],
    ["c) One mouse → five ______", "mice", ["mice"]],
    ["d) One foot → two ______", "feet", ["feet"]],
    ["e) One wolf → a pack of ______", "wolves", ["wolves"]],
  ]),

  b2Mcq(3, 85, "World & Logic", "Solar System & Space Mastery", "🪐", "Choose the accurate astronomy fact for each question!", [
    ["a) Which planet is known as the Red Planet?", ["Mars", "Venus", "Neptune"], "Mars"],
    ["b) Which is the LARGEST planet in our solar system?", ["Jupiter", "Earth", "Mercury"], "Jupiter"],
    ["c) How long does Earth take to orbit the Sun once?", ["About 365 days", "24 hours", "30 days"], "About 365 days"],
    ["d) What causes day and night on Earth?", ["Earth spinning on its axis", "Clouds blocking the sky", "Moonlight"], "Earth spinning on its axis"],
    ["e) Which planet is closest to the Sun?", ["Mercury", "Saturn", "Uranus"], "Mercury"],
  ]),

  b2Write(3, 86, "Math", "Direct Write: Two-Step Word Problems", "🧠", "Read carefully and write the final number answer!", [
    ["a) Amina had 24 stickers. She gave 9 away and earned 5 more. How many now?", "20", ["20", "twenty"]],
    ["b) A baker packed 4 boxes with 6 muffins each. How many muffins in total?", "24", ["24", "twenty-four", "twenty four"]],
    ["c) A book has 60 pages. Omar read 18 pages on Monday and 12 on Tuesday. Pages left?", "30", ["30", "thirty"]],
    ["d) Each tricycle has 3 wheels. How many wheels do 9 tricycles have?", "27", ["27", "twenty-seven", "twenty seven"]],
    ["e) Half of 50 apples are red and the rest are green. How many are green?", "25", ["25", "twenty-five", "twenty five"]],
  ]),

  b2Match(3, 87, "English", "Match Powerful Synonyms", "📖", "Connect each word to a synonym with a similar meaning!", [
    ["Enormous", "Huge", "🐘", "🏔️"],
    ["Brave", "Courageous", "🦁", "🛡️"],
    ["Ancient", "Very Old", "🏺", "🏛️"],
    ["Swift", "Fast", "⚡", "🐆"],
    ["Joyful", "Cheerful", "🌟", "😊"],
  ]),

  b2Write(3, 88, "World & Logic", "Direct Write: Water Cycle & Earth Science", "💧", "Write the exact science word for each clue!", [
    ["a) Liquid water turns into invisible gas during ______ (evaporation / freezing).", "evaporation", ["evaporation"]],
    ["b) Water vapor cools high in the sky to form clouds during ______ (condensation / melting).", "condensation", ["condensation"]],
    ["c) Rain, snow, and hail falling from clouds is called ______.", "precipitation", ["precipitation"]],
    ["d) What gas do green trees release that humans breathe in?", "oxygen", ["oxygen"]],
    ["e) What force pulls objects gently down toward the Earth?", "gravity", ["gravity"]],
  ]),

  b2Write(3, 89, "English", "Direct Write: Prefixes (un- / re- / dis-)", "🔤", "Add un-, re-, or dis- to build the right word!", [
    ["a) To write a story again → ______write", "rewrite", ["rewrite", "re"]],
    ["b) The opposite of happy → ______happy", "unhappy", ["unhappy", "un"]],
    ["c) The opposite of agree → ______agree", "disagree", ["disagree", "dis"]],
    ["d) To build a tower again → ______build", "rebuild", ["rebuild", "re"]],
    ["e) The opposite of kind → ______kind", "unkind", ["unkind", "un"]],
  ]),

  b2Write(3, 90, "Math", "Direct Write: Fractions & Geometry Challenge", "📐", "Write the exact number or shape name for each question!", [
    ["a) How many sides does a hexagon have?", "6", ["6", "six"]],
    ["b) How many sides does an octagon have?", "8", ["8", "eight"]],
    ["c) A pizza is cut into 4 equal slices. Eating 1 slice leaves how many quarters?", "3", ["3", "three", "3/4"]],
    ["d) What is 1/2 of 36?", "18", ["18", "eighteen"]],
    ["e) What is the perimeter of a square whose side is 7 cm? (number only)", "28", ["28", "28 cm", "28cm"]],
  ]),
];
