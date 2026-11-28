import type {
  PracticeLevel,
  PracticeSheet,
} from "@/utils/practiceSheetsData";

type RawMcq = [
  prompt: string,
  options: string[],
  answer: string,
  visual?: string,
];
type RawPair = [left: string, right: string, leftVis?: string, rightVis?: string];
type RawWrite = [
  prompt: string,
  sample: string,
  accepted: string[],
  hint?: string,
];

function extraMcq(
  level: PracticeLevel,
  num: number,
  title: string,
  emoji: string,
  instruction: string,
  items: RawMcq[],
  wordBank?: string[]
): PracticeSheet {
  return {
    id: `ps-l${level}-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level,
    mode: "multiple_choice",
    subject: "English",
    title,
    emoji,
    instruction,
    wordBank,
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

function extraMatch(
  level: PracticeLevel,
  num: number,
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
    subject: "English",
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

function extraWrite(
  num: number,
  title: string,
  emoji: string,
  instruction: string,
  items: RawWrite[]
): PracticeSheet {
  return {
    id: `ps-l3-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level: 3,
    mode: "direct_write",
    subject: "English",
    title,
    emoji,
    instruction,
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
// 52 EXTRA UNIQUE SHEETS FOR LEVEL 2 (AGES 5–7 / ADVANCED) — SHEETS #43..#94
// ============================================================================
export const EXTRA_LEVEL_2_SHEETS: PracticeSheet[] = [
  // --- TOPIC 1: Choose the Correct Article (a / an / the) [8 Sheets: #43..#50] ---
  extraMcq(2, 43, "Choose the Correct Article (a / an / the) • Set 2", "🍊", "Tap a, an, or the to complete each fruit & food sentence.", [
    ["a) Mom peeled ______ juicy orange for me.", ["a", "an", "the"], "an", "🍊"],
    ["b) Can I have ______ banana from the bowl?", ["a", "an", "the"], "a", "🍌"],
    ["c) Dad boiled ______ egg for breakfast.", ["a", "an", "the"], "an", "🥚"],
    ["d) Please pass ______ salt shaker on our table.", ["a", "an", "the"], "the", "🧂"],
    ["e) Grandma baked ______ sweet mango pie.", ["a", "an", "the"], "a", "🥧"],
  ], ["a", "an", "the"]),

  extraMcq(2, 44, "Choose the Correct Article (a / an / the) • Set 3", "🐘", "Pick a, an, or the for each animal sentence.", [
    ["a) ______ alligator is resting near the river.", ["A", "An", "The"], "An", "🐊"],
    ["b) We spotted ______ tall giraffe at the safari.", ["a", "an", "the"], "a", "🦒"],
    ["c) Look at ______ ostrich running across the grass!", ["a", "an", "the"], "an", "🦤"],
    ["d) ______ blue whale is the biggest ocean animal.", ["A", "An", "The"], "The", "🐋"],
    ["e) A tiny ant carried ______ crumb of bread.", ["a", "an", "the"], "a", "🐜"],
  ], ["a", "an", "the"]),

  extraMcq(2, 45, "Choose the Correct Article (a / an / the) • Set 4", "🎒", "Complete each classroom sentence with a, an, or the.", [
    ["a) Please lend me ______ eraser for a minute.", ["a", "an", "the"], "an"],
    ["b) Our teacher wrote on ______ classroom whiteboard.", ["a", "an", "the"], "the"],
    ["c) Zara drew ______ colorful castle in her art book.", ["a", "an", "the"], "a", "🏰"],
    ["d) Leo dipped his brush into ______ ink pot.", ["a", "an", "the"], "an"],
    ["e) Everyone stood up when ______ school bell rang.", ["a", "an", "the"], "the", "🔔"],
  ], ["a", "an", "the"]),

  extraMcq(2, 46, "Choose the Correct Article (a / an / the) • Set 5", "✈️", "Tap a, an, or the for travel & sky sentences.", [
    ["a) ______ airplane flew high above the clouds.", ["A", "An", "The"], "An", "✈️"],
    ["b) Captain Sam steered ______ wooden sailboat.", ["a", "an", "the"], "a", "⛵"],
    ["c) ______ moon looks silver tonight.", ["A", "An", "The"], "The", "🌙"],
    ["d) An astronaut wears ______ spacesuit in space.", ["a", "an", "the"], "a", "🧑‍🚀"],
    ["e) An ambulance has ______ loud siren.", ["a", "an", "the"], "a", "🚑"],
  ], ["a", "an", "the"]),

  extraMcq(2, 47, "Choose the Correct Article (a / an / the) • Set 6", "🏡", "Pick the right article for things around the house.", [
    ["a) Grandpa sits in ______ cozy armchair.", ["a", "an", "the"], "a", "🪑"],
    ["b) Mom pressed my shirt with ______ hot iron.", ["a", "an", "the"], "an"],
    ["c) Please lock ______ front door before bedtime.", ["a", "an", "the"], "the", "🚪"],
    ["d) There is ______ apricot in my lunchbox.", ["a", "an", "the"], "an"],
    ["e) I hung my jacket on ______ wooden peg.", ["a", "an", "the"], "a", "🧥"],
  ], ["a", "an", "the"]),

  extraMcq(2, 48, "Choose the Correct Article (a / an / the) • Set 7", "❄️", "Choose a, an, or the for weather & nature sentences.", [
    ["a) An Inuit family built ______ igloo out of snow.", ["a", "an", "the"], "an"],
    ["b) ______ rainbow has seven bright colors.", ["A", "An", "The"], "A", "🌈"],
    ["c) Wind blew ______ dry leaf off the porch.", ["a", "an", "the"], "a", "🍂"],
    ["d) ______ sky turned pink at sunset.", ["A", "An", "The"], "The", "🌅"],
    ["e) Water froze into ______ icicle on the roof.", ["a", "an", "the"], "an", "🧊"],
  ], ["a", "an", "the"]),

  extraMcq(2, 49, "Choose the Correct Article (a / an / the) • Set 8", "🎻", "Pick a, an, or the for music & play sentences.", [
    ["a) Mina plays ______ violin in music class.", ["a", "an", "the"], "the", "🎻"],
    ["b) Ben bounced ______ orange basketball.", ["a", "an", "the"], "an", "🏀"],
    ["c) Let's build ______ sandcastle on the beach!", ["a", "an", "the"], "a", "🏖️"],
    ["d) We watched ______ acrobat flip in the circus.", ["a", "an", "the"], "an", "🎪"],
    ["e) ______ winner received a shiny gold medal.", ["A", "An", "The"], "The", "🏅"],
  ], ["a", "an", "the"]),

  extraMcq(2, 50, "Choose the Correct Article (a / an / the) • Set 9", "🦋", "Complete each garden sentence with a, an, or the.", [
    ["a) ______ insect landed on the yellow daisy.", ["A", "An", "The"], "An", "🐞"],
    ["b) Dad dug ______ hole to plant rose bushes.", ["a", "an", "the"], "a", "🌹"],
    ["c) Please water ______ plants on the balcony.", ["a", "an", "the"], "the", "🪴"],
    ["d) A squirrel hid ______ acorn under the oak.", ["a", "an", "the"], "an", "🐿️"],
    ["e) I spotted ______ green caterpillar on a twig.", ["a", "an", "the"], "a", "🐛"],
  ], ["a", "an", "the"]),

  // --- TOPIC 2: Match Words with Their Opposites [8 Sheets: #51..#58] ---
  extraMatch(2, 51, "Match Words with Their Opposites • Set 2", "🔄", "Draw a line with your finger to connect each word to its opposite.", [
    ["up", "down", "⬆️", "⬇️"],
    ["in", "out", "📥", "📤"],
    ["tall", "short", "🦒", "🐁"],
    ["wet", "dry", "🌧️", "☀️"],
    ["clean", "dirty", "✨", "泥"],
  ].map(([l, r, lv, rv]) => [l, r, lv, rv === "泥" ? "🐾" : rv] as RawPair)),

  extraMatch(2, 52, "Match Words with Their Opposites • Set 3", "⚖️", "Use your finger to draw a line between opposite words.", [
    ["heavy", "light", "🏋️", "🪶"],
    ["hard", "soft", "🪨", "🧸"],
    ["loud", "quiet", "📢", "🤫"],
    ["sweet", "sour", "🍯", "🍋"],
    ["bright", "dim", "💡", "🕯️"],
  ]),

  extraMatch(2, 53, "Match Words with Their Opposites • Set 4", "🧭", "Match each word on the left to its opposite on the right.", [
    ["near", "far"],
    ["left", "right"],
    ["front", "back"],
    ["top", "bottom"],
    ["inside", "outside"],
  ]),

  extraMatch(2, 54, "Match Words with Their Opposites • Set 5", "🏃", "Draw a line to connect each action word with its opposite.", [
    ["push", "pull"],
    ["give", "take"],
    ["laugh", "cry"],
    ["wake", "sleep"],
    ["start", "finish"],
  ]),

  extraMatch(2, 55, "Match Words with Their Opposites • Set 6", "🌟", "Connect each describing word to its exact opposite.", [
    ["rich", "poor"],
    ["strong", "weak"],
    ["thick", "thin"],
    ["wide", "narrow"],
    ["deep", "shallow"],
  ]),

  extraMatch(2, 56, "Match Words with Their Opposites • Set 7", "🎯", "Slide your finger to match every opposite pair.", [
    ["smooth", "rough"],
    ["sharp", "blunt"],
    ["straight", "curly"],
    ["tight", "loose"],
    ["neat", "messy"],
  ]),

  extraMatch(2, 57, "Match Words with Their Opposites • Set 8", "🏁", "Draw lines to pair up all five opposites.", [
    ["win", "lose"],
    ["buy", "sell"],
    ["float", "sink"],
    ["whisper", "shout"],
    ["build", "break"],
  ]),

  extraMatch(2, 58, "Match Words with Their Opposites • Set 9", "☀️", "Match each everyday word with its opposite.", [
    ["first", "last"],
    ["many", "few"],
    ["safe", "dangerous"],
    ["asleep", "awake"],
    ["always", "never"],
  ]),

  // --- TOPIC 3: Choose the Correct Pronoun [8 Sheets: #59..#66] ---
  extraMcq(2, 59, "Choose the Correct Pronoun • Set 2", "🙋", "Pick He, She, It, or They for each sentence.", [
    ["a) My uncle drives a red tractor. ______ works on a farm.", ["He", "She", "They"], "He"],
    ["b) Aunt Lily bakes cupcakes. ______ decorates them with sprinkles.", ["He", "She", "It"], "She"],
    ["c) The bicycle has a flat tire. ______ needs air.", ["He", "She", "It"], "It"],
    ["d) Omar and Bilal are cousins. ______ ride scooters together.", ["It", "She", "They"], "They"],
    ["e) Grandma knitted a scarf. ______ is warm and soft.", ["She", "It", "They"], "It"],
  ], ["He", "She", "It", "They"]),

  extraMcq(2, 60, "Choose the Correct Pronoun • Set 3", "👫", "Tap We or They to complete each sentence.", [
    ["a) My sister and I tidy our room. ______ make our beds neatly.", ["We", "They", "It"], "We"],
    ["b) The frogs sit on lily pads. ______ catch tiny flies.", ["We", "They", "He"], "They"],
    ["c) Mom, Dad, and I had a picnic. ______ sat on a checkered mat.", ["We", "They", "She"], "We"],
    ["d) Stars shine in the dark sky. ______ look like tiny diamonds.", ["We", "They", "It"], "They"],
    ["e) You and I are on the same team. ______ will do our best!", ["We", "They", "Him"], "We"],
  ], ["We", "They"]),

  extraMcq(2, 61, "Choose the Correct Pronoun • Set 4", "🎁", "Choose the right object pronoun (me / him / her / us / them).", [
    ["a) Sam lost his pencil, so I lent ______ mine.", ["he", "him", "his"], "him"],
    ["b) Maya carried heavy books, so I helped ______.", ["she", "her", "they"], "her"],
    ["c) Grandpa told ______ a funny bedtime story.", ["we", "us", "they"], "us"],
    ["d) These strawberries are fresh. Wash ______ before eating.", ["they", "them", "it"], "them"],
    ["e) Please pass ______ the blue crayon.", ["I", "me", "my"], "me"],
  ], ["me", "him", "her", "us", "them"]),

  extraMcq(2, 62, "Choose the Correct Pronoun • Set 5", "🎒", "Choose my, your, his, her, or their.", [
    ["a) I brush ______ teeth twice a day.", ["my", "me", "I"], "my"],
    ["b) Ali wore ______ new raincoat in the drizzle.", ["he", "him", "his"], "his"],
    ["c) Hina tied ______ shoelaces all by herself.", ["she", "her", "hers"], "her"],
    ["d) The birds built ______ nest in the mango tree.", ["they", "them", "their"], "their"],
    ["e) Don't forget to pack ______ water bottle!", ["you", "your", "yours"], "your"],
  ], ["my", "your", "his", "her", "their"]),

  extraMcq(2, 63, "Choose the Correct Pronoun • Set 6", "🐶", "Tap the correct pronoun inside the brackets.", [
    ["a) ______ am learning to ride a two-wheel bike.", ["I", "Me", "My"], "I"],
    ["b) Our puppy wags ______ tail when Dad comes home.", ["it", "its", "they"], "its"],
    ["c) Coach praised ______ for playing fairly.", ["we", "us", "our"], "us"],
    ["d) Are ______ coming to the library with me?", ["you", "your", "yours"], "you"],
    ["e) Mr. Khan is our neighbor. ______ grows sweet guavas.", ["He", "Him", "His"], "He"],
  ]),

  extraMcq(2, 64, "Choose the Correct Pronoun • Set 7", "🏡", "Pick the best pronoun to avoid repeating nouns.", [
    ["a) The teapot is hot. Do not touch ______!", ["him", "her", "it"], "it"],
    ["b) Zara and Sana love painting. ______ share watercolor palettes.", ["We", "They", "She"], "They"],
    ["c) Dad packed sandwiches for ______ lunch.", ["we", "us", "our"], "our"],
    ["d) My baby brother smiled at ______.", ["I", "me", "my"], "me"],
    ["e) Miss Noor is kind. Everyone listens to ______.", ["she", "her", "they"], "her"],
  ]),

  extraMcq(2, 65, "Choose the Correct Pronoun • Set 8", "🎪", "Tap Subject vs Object pronouns carefully!", [
    ["a) ______ baked chocolate chip cookies together.", ["We", "Us"], "We"],
    ["b) Mom called ______ in for dinner.", ["we", "us"], "us"],
    ["c) ______ climbed up the wooden ladder.", ["He", "Him"], "He"],
    ["d) I waved happily at ______ from the bus.", ["they", "them"], "them"],
    ["e) ______ sang the school song proudly.", ["She", "Her"], "She"],
  ]),

  extraMcq(2, 66, "Choose the Correct Pronoun • Set 9", "🌟", "Complete each sentence with the right pronoun.", [
    ["a) Look at this seashell! ______ has pink stripes.", ["He", "She", "It"], "It"],
    ["b) My grandparents live nearby. I visit ______ every Friday.", ["they", "them", "their"], "them"],
    ["c) Tariq and I built a kite. ______ kite flew super high!", ["We", "Us", "Our"], "Our"],
    ["d) Can ______ help me carry this basket?", ["you", "your", "me"], "you"],
    ["e) Nadia found a lost kitten and gave ______ warm milk.", ["it", "they", "we"], "it"],
  ]),

  // --- TOPIC 4: Fill in the Blanks (am / is / are) [9 Sheets: #67..#75] ---
  extraMcq(2, 67, "Fill in the Blanks (am / is / are) • Set 2", "✏️", "Fill in each blank using am, is, or are.", [
    ["a) I ______ six years old today.", ["am", "is", "are"], "am"],
    ["b) My backpack ______ on the wooden chair.", ["am", "is", "are"], "is"],
    ["c) You ______ my favorite reading buddy!", ["am", "is", "are"], "are"],
    ["d) The yellow ducklings ______ swimming in a row.", ["am", "is", "are"], "are"],
    ["e) Our classroom ______ bright and tidy.", ["am", "is", "are"], "is"],
  ], ["am", "is", "are"]),

  extraMcq(2, 68, "Fill in the Blanks (am / is / are) • Set 3", "🌻", "Choose am, is, or are from the box.", [
    ["a) Sunflowers ______ tall and bright yellow.", ["am", "is", "are"], "are"],
    ["b) I ______ ready for morning assembly.", ["am", "is", "are"], "am"],
    ["c) This watermelon ______ juicy and sweet.", ["am", "is", "are"], "is"],
    ["d) My shoes ______ clean and polished.", ["am", "is", "are"], "are"],
    ["e) Grandpa ______ watering the tomato plants.", ["am", "is", "are"], "is"],
  ], ["am", "is", "are"]),

  extraMcq(2, 69, "Fill in the Blanks (am / is / are) • Set 4", "🐾", "Tap am, is, or are for each animal sentence.", [
    ["a) A cheetah ______ a very fast runner.", ["am", "is", "are"], "is"],
    ["b) Monkeys ______ swinging from branch to branch.", ["am", "is", "are"], "are"],
    ["c) I ______ gentle with baby animals.", ["am", "is", "are"], "am"],
    ["d) The honeybee ______ sitting on a clover.", ["am", "is", "are"], "is"],
    ["e) Dolphins ______ playful ocean mammals.", ["am", "is", "are"], "are"],
  ], ["am", "is", "are"]),

  extraMcq(2, 70, "Fill in the Blanks (am / is / are) • Set 5", "🌦️", "Complete each weather & sky sentence with am, is, or are.", [
    ["a) Dark clouds ______ gathering in the sky.", ["am", "is", "are"], "are"],
    ["b) The morning breeze ______ cool and fresh.", ["am", "is", "are"], "is"],
    ["c) I ______ wearing my yellow rain boots.", ["am", "is", "are"], "am"],
    ["d) Puddles ______ fun to splash in!", ["am", "is", "are"], "are"],
    ["e) Today ______ a sunny Saturday.", ["am", "is", "are"], "is"],
  ], ["am", "is", "are"]),

  extraMcq(2, 71, "Fill in the Blanks (am / is / are) • Set 6", "🍎", "Pick am, is, or are for kitchen & food sentences.", [
    ["a) Warm soup ______ in the blue bowl.", ["am", "is", "are"], "is"],
    ["b) Carrots and peas ______ healthy vegetables.", ["am", "is", "are"], "are"],
    ["c) I ______ helping Mom set the plates.", ["am", "is", "are"], "am"],
    ["d) Fresh cookies ______ cooling on the tray.", ["am", "is", "are"], "are"],
    ["e) Dinner ______ ready on the table!", ["am", "is", "are"], "is"],
  ], ["am", "is", "are"]),

  extraMcq(2, 72, "Fill in the Blanks (am / is / are) • Set 7", "🛝", "Tap am, is, or are for playground sentences.", [
    ["a) We ______ taking turns on the slide.", ["am", "is", "are"], "are"],
    ["b) The seesaw ______ painted red and blue.", ["am", "is", "are"], "is"],
    ["c) I ______ swinging higher and higher!", ["am", "is", "are"], "am"],
    ["d) My friends ______ building a sand tower.", ["am", "is", "are"], "are"],
    ["e) Coach Bilal ______ blowing the whistle.", ["am", "is", "are"], "is"],
  ], ["am", "is", "are"]),

  extraMcq(2, 73, "Fill in the Blanks (am / is / are) • Set 8", "❓", "Complete each question with Am, Is, or Are!", [
    ["a) ______ you coming to the park today?", ["Am", "Is", "Are"], "Are"],
    ["b) ______ your kitten sleeping in the basket?", ["Am", "Is", "Are"], "Is"],
    ["c) ______ I sitting in the right seat?", ["Am", "Is", "Are"], "Am"],
    ["d) ______ these crayons yours?", ["Am", "Is", "Are"], "Are"],
    ["e) ______ the library open on Monday?", ["Am", "Is", "Are"], "Is"],
  ], ["Am", "Is", "Are"]),

  extraMcq(2, 74, "Fill in the Blanks (am / is / are) • Set 9", "🎨", "Pick am, is, or are for hobby & craft sentences.", [
    ["a) I ______ folding a paper boat.", ["am", "is", "are"], "am"],
    ["b) Scissors ______ on the craft shelf.", ["am", "is", "are"], "are"],
    ["c) This glitter glue ______ shiny silver.", ["am", "is", "are"], "is"],
    ["d) Sara and Sana ______ painting seashells.", ["am", "is", "are"], "are"],
    ["e) My drawing ______ hanging on the fridge.", ["am", "is", "are"], "is"],
  ], ["am", "is", "are"]),

  extraMcq(2, 75, "Fill in the Blanks (am / is / are) • Set 10", "🚆", "Choose am, is, or are for city & travel sentences.", [
    ["a) The express train ______ arriving at platform two.", ["am", "is", "are"], "is"],
    ["b) Passengers ______ waiting with their suitcases.", ["am", "is", "are"], "are"],
    ["c) I ______ sitting beside the window.", ["am", "is", "are"], "am"],
    ["d) Traffic lights ______ red, yellow, and green.", ["am", "is", "are"], "are"],
    ["e) That bridge ______ made of strong steel.", ["am", "is", "are"], "is"],
  ], ["am", "is", "are"]),

  // --- TOPIC 5: Choose the Correct Action Verb [8 Sheets: #76..#83] ---
  extraMcq(2, 76, "Choose the Correct Action Verb • Set 2", "🏃", "Tap the correct action verb to match the subject.", [
    ["a) My brother ______ his teeth every night.", ["brush", "brushes"], "brushes"],
    ["b) Rabbits ______ across the green meadow.", ["hop", "hops"], "hop"],
    ["c) Mom ______ delicious pancakes on Sunday.", ["bake", "bakes"], "bakes"],
    ["d) We ______ our toys after playtime.", ["pack", "packs"], "pack"],
    ["e) A frog ______ insects with its sticky tongue.", ["catch", "catches"], "catches"],
  ]),

  extraMcq(2, 77, "Choose the Correct Action Verb • Set 3", "⚽", "Pick the verb that makes each sentence right.", [
    ["a) The goalkeeper ______ the flying ball.", ["stop", "stops"], "stops"],
    ["b) Children ______ happily in the puddle.", ["splash", "splashes"], "splash"],
    ["c) Grandpa ______ newspaper every morning.", ["read", "reads"], "reads"],
    ["d) Butterflies ______ from flower to flower.", ["flutter", "flutters"], "flutter"],
    ["e) Our baby sister ______ when we play peekaboo.", ["giggle", "giggles"], "giggles"],
  ]),

  extraMcq(2, 78, "Choose the Correct Action Verb • Set 4", "🎨", "Choose the right action word for each sentence.", [
    ["a) I ______ a rainbow with wax crayons.", ["draw", "draws"], "draw"],
    ["b) The baker ______ soft bread dough.", ["knead", "kneads"], "kneads"],
    ["c) Squirrels ______ nuts for the winter.", ["gather", "gathers"], "gather"],
    ["d) Rain ______ gently on the rooftop.", ["fall", "falls"], "falls"],
    ["e) You ______ very neatly in your notebook.", ["write", "writes"], "write"],
  ]),

  extraMcq(2, 79, "Choose the Correct Action Verb • Set 5", "🌊", "Tap the verb that fits the meaning of the sentence!", [
    ["a) Fish ______ underwater using their fins.", ["swim", "climb", "drive"], "swim", "🐟"],
    ["b) Kangaroos ______ high on their strong back legs.", ["hop", "sail", "melt"], "hop", "🦘"],
    ["c) Chefs ______ vegetables on a wooden board.", ["chop", "wear", "fly"], "chop", "🥕"],
    ["d) Spiders ______ silky webs between branches.", ["spin", "bark", "drink"], "spin", "🕷️"],
    ["e) Owls ______ awake at night.", ["stay", "bake", "row"], "stay", "🦉"],
  ]),

  extraMcq(2, 80, "Choose the Correct Action Verb • Set 6", "🌱", "Pick the right verb (singular -s vs plural base verb).", [
    ["a) The gardener ______ the rose bushes daily.", ["water", "waters"], "waters"],
    ["b) Bees ______ sweet golden honey.", ["make", "makes"], "make"],
    ["c) A clock ______ every single second.", ["tick", "ticks"], "ticks"],
    ["d) Stars ______ in the midnight sky.", ["twinkle", "twinkles"], "twinkle"],
    ["e) My cat ______ up on the warm rug.", ["curl", "curls"], "curls"],
  ]),

  extraMcq(2, 81, "Choose the Correct Action Verb • Set 7", "🏫", "Complete each school sentence with the right verb.", [
    ["a) Our teacher ______ the math puzzle clearly.", ["explain", "explains"], "explains"],
    ["b) Students ______ their hands to answer.", ["raise", "raises"], "raise"],
    ["c) The school bus ______ at our corner at eight.", ["arrive", "arrives"], "arrives"],
    ["d) We ______ lunch together in the canteen.", ["eat", "eats"], "eat"],
    ["e) Hassan ______ his ruler with his desk partner.", ["share", "shares"], "shares"],
  ]),

  extraMcq(2, 82, "Choose the Correct Action Verb • Set 8", "🎶", "Tap the action verb that matches who is doing it.", [
    ["a) Crickets ______ softly in the evening grass.", ["chirp", "chirps"], "chirp"],
    ["b) The wind ______ the colorful pinwheel.", ["spin", "spins"], "spins"],
    ["c) They ______ seashells along the shore.", ["collect", "collects"], "collect"],
    ["d) A firefighter ______ a tall ladder bravely.", ["climb", "climbs"], "climbs"],
    ["e) I ______ my grandma on the phone.", ["call", "calls"], "call"],
  ]),

  extraMcq(2, 83, "Choose the Correct Action Verb • Set 9", "🚀", "Choose the best action verb for each sentence.", [
    ["a) Rockets ______ up into outer space!", ["blast", "swim", "whisper"], "blast", "🚀"],
    ["b) Ice cubes ______ in warm sunshine.", ["melt", "gallop", "knit"], "melt", "🧊"],
    ["c) Horses ______ across the wide open ranch.", ["gallop", "sew", "peel"], "gallop", "🐎"],
    ["d) Sailors ______ their boats across the bay.", ["row", "bark", "bloom"], "row", "🚣"],
    ["e) Tulips ______ in early spring.", ["bloom", "drive", "chew"], "bloom", "🌷"],
  ]),

  // --- TOPIC 6: Match Rhyming Word Pairs [8 Sheets: #84..#91] ---
  extraMatch(2, 84, "Match Rhyming Word Pairs • Set 2", "🎵", "Draw a line with your finger to connect the words that rhyme.", [
    ["frog", "log", "🐸", "🪵"],
    ["ship", "lip", "🚢", "👄"],
    ["bell", "shell", "🔔", "🐚"],
    ["duck", "truck", "🦆", "🚚"],
    ["nest", "vest", "🪹", "🦺"],
  ]),

  extraMatch(2, 85, "Match Rhyming Word Pairs • Set 3", "🎶", "Slide your finger to match each rhyming pair.", [
    ["moon", "spoon", "🌙", "🥄"],
    ["train", "rain", "🚂", "🌧️"],
    ["mouse", "house", "🐭", "🏠"],
    ["clock", "sock", "⏰", "🧦"],
    ["bee", "key", "🐝", "🔑"],
  ]),

  extraMatch(2, 86, "Match Rhyming Word Pairs • Set 4", "🎤", "Connect each word on the left to the word it rhymes with.", [
    ["goat", "flute? No -> moat"],
    ["bear", "pear", "🐻", "🍐"],
    ["whale", "snail", "🐋", "🐌"],
    ["crown", "clown", "👑", "🤡"],
    ["drum", "plum", "🥁", "🍑"],
  ].map((p, idx) => (idx === 0 ? (["kite", "white", "🪁", "⬜"] as RawPair) : (p as RawPair)))),

  extraMatch(2, 87, "Match Rhyming Word Pairs • Set 5", "🎸", "Draw lines to pair up the rhyming words.", [
    ["box", "fox", "📦", "🦊"],
    ["pen", "hen", "🖊️", "🐔"],
    ["map", "cap", "🗺️", "🧢"],
    ["bug", "mug", "🐞", "☕"],
    ["dish", "fish", "🍽️", "🐟"],
  ]),

  extraMatch(2, 88, "Match Rhyming Word Pairs • Set 6", "🥁", "Match the long-vowel rhyming words with your finger.", [
    ["seed", "weed"],
    ["broom", "room"],
    ["tail", "mail"],
    ["bone", "cone"],
    ["cube", "tube"],
  ]),

  extraMatch(2, 89, "Match Rhyming Word Pairs • Set 7", "🎺", "Draw a line between words that end with the same sound.", [
    ["gold", "cold"],
    ["tent", "went"],
    ["pink", "sink"],
    ["sand", "hand"],
    ["jump", "bump"],
  ]),

  extraMatch(2, 90, "Match Rhyming Word Pairs • Set 8", "🎻", "Connect all five rhyming pairs!", [
    ["chair", "hair"],
    ["brick", "stick"],
    ["glass", "grass"],
    ["swing", "wing"],
    ["slide", "ride"],
  ]),

  extraMatch(2, 91, "Match Rhyming Word Pairs • Set 9", "🎹", "Match each word to its rhyming partner.", [
    ["shark", "park", "🦈", "🌳"],
    ["corn", "horn", "🌽", "📯"],
    ["coat", "goat", "🧥", "🐐"],
    ["plate", "gate", "🍽️", "⛩️"],
    ["ball", "wall", "⚽", "🧱"],
  ]),

  // --- TOPIC 7 (Level 2 Intro): Helping Verbs (was / were / is / are / am) [3 Sheets: #92..#94] ---
  extraMcq(2, 92, "Past & Present Helping Verbs (was / were) • Set 1", "⏳", "Use 'was' for one and 'were' for more than one (or 'you')!", [
    ["a) Yesterday the kitten ______ sleepy.", ["was", "were"], "was"],
    ["b) Last night the stars ______ super bright.", ["was", "were"], "were"],
    ["c) I ______ happy to see my cousins.", ["was", "were"], "was"],
    ["d) You ______ very helpful in class yesterday.", ["was", "were"], "were"],
    ["e) The picnic basket ______ full of fruit.", ["was", "were"], "was"],
  ], ["was", "were"]),

  extraMcq(2, 93, "Past & Present Helping Verbs (was / were / is / are / am) • Set 2", "🕰️", "Look for time clues like 'yesterday' or 'today' and tap the right word!", [
    ["a) Today I ______ in Grade 2.", ["am", "was", "were"], "am"],
    ["b) Last year I ______ in Grade 1.", ["is", "was", "were"], "was"],
    ["c) Right now the puppies ______ barking.", ["are", "was", "am"], "are"],
    ["d) Yesterday the puppies ______ tiny and quiet.", ["is", "was", "were"], "were"],
    ["e) Today Mom ______ baking banana bread.", ["is", "were", "am"], "is"],
  ], ["was", "were", "is", "are", "am"]),

  extraMcq(2, 94, "Past & Present Helping Verbs (was / were / is / are / am) • Set 3", "🌤️", "Choose the correct helping verb from the box.", [
    ["a) Yesterday morning the grass ______ wet with dew.", ["was", "were", "are"], "was"],
    ["b) Today the swings ______ dry and ready!", ["is", "are", "was"], "are"],
    ["c) Last Friday we ______ at the science museum.", ["was", "were", "is"], "were"],
    ["d) Right now I ______ drawing a dinosaur.", ["am", "was", "were"], "am"],
    ["e) Now my pencil ______ nice and sharp.", ["is", "are", "were"], "is"],
  ], ["was", "were", "is", "are", "am"]),
];

// ============================================================================
// 38 EXTRA UNIQUE SHEETS FOR LEVEL 3 (AGES 7–10 / PRO LEVEL) — SHEETS #43..#80
// ============================================================================
export const EXTRA_LEVEL_3_SHEETS: PracticeSheet[] = [
  // --- TOPIC 1: Choose the Correct Article (a / an / the) [5 Pro Sheets: #43..#47] ---
  extraMcq(3, 43, "Articles Mastery: Silent Letters & Vowel Sounds • Set 2", "🎓", "Listen to the starting SOUND of the word and choose a, an, or the.", [
    ["a) Mr. Tariq is ______ honest shopkeeper. (silent 'h')", ["a", "an", "the"], "an"],
    ["b) My sister studies at ______ university in London. ('yoo' sound)", ["a", "an", "the"], "a"],
    ["c) It was ______ honor to meet the astronaut.", ["a", "an", "the"], "an"],
    ["d) ______ Pacific Ocean is the deepest ocean on Earth.", ["A", "An", "The"], "The"],
    ["e) Pass me ______ one-rupee coin from the jar. ('wun' sound)", ["a", "an", "the"], "a"],
  ], ["a", "an", "the"]),

  extraMcq(3, 44, "Articles Mastery: Geography & Unique Things • Set 3", "🌍", "Tap a, an, or the to complete each sentence.", [
    ["a) ______ Sahara is a vast hot desert in Africa.", ["A", "An", "The"], "The"],
    ["b) An eagle built ______ aerie high on the cliff.", ["a", "an", "the"], "an"],
    ["c) Mount Everest is ______ highest peak in the Himalayas.", ["a", "an", "the"], "the"],
    ["d) Do you have ______ European stamp in your album?", ["a", "an", "the"], "a"],
    ["e) ______ equator divides Earth into two hemispheres.", ["A", "An", "The"], "The"],
  ], ["a", "an", "the"]),

  extraWrite(45, "Direct Write Articles (a / an / the) • Set 4", "✍️", "Type or write ONLY a, an, or the to complete each sentence.", [
    ["a) She waited at the station for ______ hour.", "an", ["an"], "Silent 'h' starts with a vowel sound."],
    ["b) Every student wore ______ uniform on Sports Day.", "a", ["a"], "'Uniform' starts with a 'yoo' sound."],
    ["c) ______ Earth revolves around the Sun once a year.", "The", ["the"], "Unique planet name."],
    ["d) My cousin is ______ engineer who designs bridges.", "an", ["an"]],
    ["e) He found ______ shiny seashell and showed me the shell.", "a", ["a"]],
  ]),

  extraWrite(46, "Direct Write Articles (a / an / the) • Set 5", "🦉", "Write a, an, or the in each blank — no multiple-choice options!", [
    ["a) ______ octopus has eight flexible arms.", "An", ["an"]],
    ["b) Please close ______ classroom door quietly.", "the", ["the"]],
    ["c) Is there ______ unicorn in that fairy tale?", "a", ["a"], "Starts with 'yoo' sound."],
    ["d) Grandma told us ______ exciting adventure story.", "an", ["an"]],
    ["e) Amir plays ______ flute in our school band.", "the", ["the"], "Musical instruments take 'the'."],
  ]),

  extraMcq(3, 47, "Articles in Context Paragraphs • Set 6", "📖", "Pick the right article for each connected story line.", [
    ["a) Yesterday I spotted ______ injured pigeon on our porch.", ["a", "an", "the"], "an"],
    ["b) Dad brought ______ small cardboard box with soft towels.", ["a", "an", "the"], "a"],
    ["c) We placed ______ pigeon gently inside the warm box.", ["a", "an", "the"], "the"],
    ["d) Soon ______ vet checked its wing and gave it water.", ["a", "an", "the"], "the"],
    ["e) What ______ unforgettable rescue that afternoon was!", ["a", "an", "the"], "an"],
  ], ["a", "an", "the"]),

  // --- TOPIC 2: Match Words with Their Opposites [5 Pro Sheets: #48..#52] ---
  extraMatch(3, 48, "Advanced Opposites Match • Set 2", "🔄", "Draw a line to connect each vocabulary word with its antonym.", [
    ["generous", "selfish"],
    ["polite", "impolite"],
    ["victory", "defeat"],
    ["arrive", "depart"],
    ["expand", "shrink"],
  ]),

  extraMatch(3, 49, "Advanced Opposites Match • Set 3", "⚖️", "Match each adjective on the left to its exact opposite.", [
    ["artificial", "natural"],
    ["permanent", "temporary"],
    ["abundant", "scarce"],
    ["transparent", "opaque"],
    ["maximum", "minimum"],
  ]),

  extraMatch(3, 50, "Advanced Opposites Match • Set 4", "🧭", "Connect each verb or adjective to its antonym.", [
    ["accept", "refuse"],
    ["include", "exclude"],
    ["optimistic", "gloomy"],
    ["wild", "tame"],
    ["vertical", "horizontal"],
  ]),

  extraWrite(51, "Direct Write Antonyms • Set 5", "✒️", "Write the opposite word directly — no options given!", [
    ["a) Opposite of VISIBLE (using prefix in-) → ______", "invisible", ["invisible"]],
    ["b) Opposite of PATIENT (using prefix im-) → ______", "impatient", ["impatient"]],
    ["c) Opposite of CHEAP → ______", "expensive", ["expensive", "costly", "dear"]],
    ["d) Opposite ofBORROW? Write the opposite of BORROW → ______", "lend", ["lend"], "Starts with L."].map((v, i) => (i === 0 ? "d) Opposite of BORROW → ______" : v)) as unknown as RawWrite,
    ["e) Opposite of ENTRANCE → ______", "exit", ["exit"]],
  ]),

  extraWrite(52, "Direct Write Antonyms • Set 6", "🏆", "Write a clear opposite word for each bold clue.", [
    ["a) Opposite of SUCCESS → ______", "failure", ["failure", "fail"]],
    ["b) Opposite of REMEMBER → ______", "forget", ["forget"]],
    ["c) Opposite of INNOCENT → ______", "guilty", ["guilty"]],
    ["d) Opposite of MAJORITY → ______", "minority", ["minority"]],
    ["e) Opposite of SHALLOW → ______", "deep", ["deep"]],
  ]),

  // --- TOPIC 3: Choose the Correct Pronoun [5 Pro Sheets: #53..#57] ---
  extraMcq(3, 53, "Reflexive Pronouns Mastery • Set 2", "🪞", "Choose the correct reflexive pronoun (-self / -selves).", [
    ["a) I packed my school bag all by ______.", ["myself", "me", "mine"], "myself"],
    ["b) The cat licked ______ clean after eating.", ["itself", "himself", "themselves"], "itself"],
    ["c) Children, please pour water for ______ carefully!", ["yourself", "yourselves", "ourselves"], "yourselves"],
    ["d) Hamza taught ______ how to fold origami cranes.", ["himself", "his", "him"], "himself"],
    ["e) We decorated the classroom banner ______.", ["ourselves", "us", "ourself"], "ourselves"],
  ]),

  extraMcq(3, 54, "Relative Pronouns (who / which / whose / that) • Set 3", "🔗", "Tap the relative pronoun that joins the sentence smoothly.", [
    ["a) The girl ______ won the spelling bee is my classmate.", ["who", "which", "whose"], "who"],
    ["b) Where is the library book ______ was on the desk?", ["who", "which", "whom"], "which"],
    ["c) That is the boy ______ bicycle has a silver bell.", ["who", "which", "whose"], "whose"],
    ["d) Doctors are people ______ care for sick patients.", ["who", "which", "whose"], "who"],
    ["e) The telescope ______ Grandpa bought shows Saturn's rings!", ["who", "that", "whose"], "that"],
  ]),

  extraWrite(55, "Direct Write Possessive Pronouns • Set 4", "🎒", "Write mine, yours, his, hers, ours, or theirs on each line.", [
    ["a) This notebook belongs to me. It is ______.", "mine", ["mine"]],
    ["b) Those skates belong to Sara. They are ______.", "hers", ["hers"]],
    ["c) This trophy belongs to our team. It is ______.", "ours", ["ours"]],
    ["d) That red umbrella belongs to you. It is ______.", "yours", ["yours"]],
    ["e) Those backpacks belong to the twins. They are ______.", "theirs", ["theirs"]],
  ]),

  extraWrite(56, "Direct Write Subject & Object Pronouns • Set 5", "🙋", "Replace the bracketed words with ONE correct pronoun.", [
    ["a) [My brother and I] ______ planted mint in clay pots.", "We", ["we"]],
    ["b) Mom handed the watering can to [Sana] ______.", "her", ["her"]],
    ["c) [The baby turtles] ______ crawled toward the sea.", "They", ["they"]],
    ["d) Grandpa invited [Ali and me] ______ for mango smoothies.", "us", ["us"]],
    ["e) Did you see [Bilal] ______ at chess club?", "him", ["him"]],
  ]),

  extraMcq(3, 57, "Tricky Pronoun Agreement • Set 6", "🧠", "Pick the grammatically accurate pronoun!", [
    ["a) Neither of the boys forgot ______ raincoat.", ["his", "their", "him"], "his"],
    ["b) My cousin and ______ built a model volcano.", ["I", "me", "myself"], "I"],
    ["c) Between you and ______, this riddle is fun!", ["I", "me", "myself"], "me"],
    ["d) Everyone in the hall clapped ______ hands.", ["his or her", "them", "us"], "his or her"],
    ["e) Whose paintbrush is this? It is ______.", ["hers", "her", "she"], "hers"],
  ]),

  // --- TOPIC 4: Fill in the Blanks (am / is / are) [4 Pro Sheets: #58..#61] ---
  extraMcq(3, 58, "Tricky Subject Agreement (am / is / are) • Set 2", "⚖️", "Watch collective & tricky subjects carefully! Tap am, is, or are.", [
    ["a) Each of the players ______ wearing a team jersey.", ["am", "is", "are"], "is"],
    ["b) A bouquet of yellow roses ______ on the counter.", ["am", "is", "are"], "is"],
    ["c) My pair of scissors ______ in the top drawer.", ["am", "is", "are"], "is"],
    ["d) Both of my sisters ______ learning calligraphy.", ["am", "is", "are"], "are"],
    ["e) Neither the cat nor I ______ afraid of thunder.", ["am", "is", "are"], "am"],
  ], ["am", "is", "are"]),

  extraWrite(59, "Direct Write (am / is / are) • Set 3", "✏️", "Write am, is, or are directly on each line.", [
    ["a) Mathematics ______ my favorite school subject.", "is", ["is"]],
    ["b) The cattle ______ grazing peacefully in the valley.", "are", ["are"]],
    ["c) I ______ determined to solve every puzzle today.", "am", ["am"]],
    ["d) There ______ twelve months in a calendar year.", "are", ["are"]],
    ["e) Everyone in our family ______ excited for Eid!", "is", ["is"]],
  ]),

  extraWrite(60, "Direct Write Questions with Am / Is / Are • Set 4", "❓", "Start each question by writing Am, Is, or Are.", [
    ["a) ______ the planets moving in elliptical orbits?", "Are", ["are"]],
    ["b) ______ honey made by worker bees?", "Is", ["is"]],
    ["c) ______ I pronouncing this new word right?", "Am", ["am"]],
    ["d) ______ whales warm-blooded mammals?", "Are", ["are"]],
    ["e) ______ there enough flour to bake bread?", "Is", ["is"]],
  ]),

  extraMcq(3, 61, "There Is vs There Are Mastery • Set 5", "🏛️", "Look at the noun that follows and choose is or are!", [
    ["a) There ______ seven continents on our globe.", ["is", "are", "am"], "are"],
    ["b) There ______ a microscope on the science bench.", ["is", "are", "am"], "is"],
    ["c) There ______ many constellations in the night sky.", ["is", "are", "am"], "are"],
    ["d) There ______ plenty of cool water in the jug.", ["is", "are", "am"], "is"],
    ["e) ______ I listed on the library honor roll?", ["Am", "Is", "Are"], "Am"],
  ], ["am", "is", "are"]),

  // --- TOPIC 5: Choose the Correct Action Verb [5 Pro Sheets: #62..#66] ---
  extraMcq(3, 62, "Precise Action Verbs Vocabulary • Set 2", "🏃", "Choose the strongest, most accurate action verb!", [
    ["a) The eagle ______ high above the mountain peaks.", ["soared", "crawled", "dripped"], "soared"],
    ["b) Volcanoes ______ hot lava and ash.", ["erupt", "whisper", "stitch"], "erupt"],
    ["c) Detective Sami ______ the footprints with a magnifying glass.", ["examined", "baked", "melted"], "examined"],
    ["d) Leaves ______ softly when autumn wind blows.", ["rustle", "gallop", "boil"], "rustle"],
    ["e) Beavers ______ sturdy dams across forest streams.", ["construct", "evaporate", "chirp"], "construct"],
  ]),

  extraMcq(3, 63, "Subject-Verb Agreement Challenge • Set 3", "🎯", "Match the action verb carefully to the true subject!", [
    ["a) The box of colorful marbles ______ to my cousin.", ["belong", "belongs"], "belongs"],
    ["b) Dogs and wolves ______ a keen sense of smell.", ["share", "shares"], "share"],
    ["c) Nobody ______ a messy playground.", ["like", "likes"], "likes"],
    ["d) Several migrating birds ______ over this lake each autumn.", ["fly", "flies"], "fly"],
    ["e) Every student in Grade 4 ______ a library card.", ["carry", "carries"], "carries"],
  ]),

  extraWrite(64, "Direct Write Action Verbs (Present Tense) • Set 4", "✍️", "Write the correct present-tense form of the verb in brackets.", [
    ["a) She (study) ______ astronomy every weekend.", "studies", ["studies"]],
    ["b) My dad (fix) ______ broken bicycles in the garage.", "fixes", ["fixes"]],
    ["c) Fireflies (glow) ______ in the warm summer dusk.", "glow", ["glow"]],
    ["d) Abusy chef (mix) ______ spices in a bowl.", "mixes", ["mixes"]].map((v, i) => (i === 0 ? "d) A busy chef (mix) ______ spices in a bowl." : v)) as unknown as RawWrite,
    ["e) Our earth (rotate) ______ on its tilted axis.", "rotates", ["rotates"]],
  ]),

  extraWrite(65, "Direct Write Action Verbs (Past Tense) • Set 5", "⏮️", "Write the past-tense action verb for each sentence.", [
    ["a) Yesterday Zara (catch) ______ the ball with one hand.", "caught", ["caught"]],
    ["b) Last week we (build) ______ a birdhouse from pine wood.", "built", ["built"]],
    ["c) The swimmer (dive) ______ cleanly into the pool.", "dived", ["dived", "dove"]],
    ["d) Grandpa (teach) ______ me how to play chess.", "taught", ["taught"]],
    ["e) The choir (sing) ______ two joyful songs.", "sang", ["sang"]],
  ]),

  extraMcq(3, 66, "Action Verbs in Science & Nature • Set 6", "🌱", "Tap the verb that completes each scientific fact.", [
    ["a) Magnets ______ iron nails and steel paperclips.", ["attract", "attracts"], "attract"],
    ["b) The human heart ______ blood nonstop.", ["pump", "pumps"], "pumps"],
    ["c) Plant roots ______ water and minerals from soil.", ["absorb", "absorbs"], "absorb"],
    ["d) Sunlight ______ slowly through dense forest canopies.", ["filter", "filters"], "filters"],
    ["e) Camels ______ fat in their humps for desert journeys.", ["store", "stores"], "store"],
  ]),

  // --- TOPIC 6: Match Rhyming Word Pairs [4 Pro Sheets: #67..#70] ---
  extraMatch(3, 67, "Tricky Spelling Rhymes (Different Spellings!) • Set 2", "🎵", "Words can rhyme even when spelled differently! Draw lines to match them.", [
    ["blue", "through"],
    ["laugh", "giraffe"],
    ["weight", "skate"],
    ["fruit", "boot"],
    ["thumb", "drum"],
  ]),

  extraMatch(3, 68, "Two-Syllable Rhyming Words • Set 3", "🎶", "Slide your finger to connect each two-syllable rhyming pair.", [
    ["mountain", "fountain"],
    ["treasure", "measure"],
    ["rocket", "pocket"],
    ["candle", "handle"],
    ["feather", "weather"],
  ]),

  extraMatch(3, 69, "Poetic Rhyming Pairs • Set 4", "📜", "Match the rhyming words poets love to use!", [
    ["breeze", "trees"],
    ["flight", "bright"],
    ["stream", "dream"],
    ["gleam", "beam"],
    ["shore", "roar"],
  ]),

  extraMatch(3, 70, "Silent-Letter & Sight Rhymes • Set 5", "🎤", "Listen to the ending sound (use the speaker if needed!) and match the rhymes.", [
    ["comb", "foam"],
    ["wrist", "mist"],
    ["chalk", "walk"],
    ["sleigh", "tray"],
    ["climb", "time"],
  ]),

  // --- TOPIC 7: Past & Present Helping Verbs (was / were / is / are / am) [10 Pro Sheets: #71..#80] ---
  extraMcq(3, 71, "Past & Present Helping Verbs • Set 4", "⏳", "Read the time clue and tap was, were, is, are, or am.", [
    ["a) Last Tuesday our class ______ visiting the planetarium.", ["was", "were", "are"], "was"],
    ["b) Right now the telescopes ______ aimed at Jupiter.", ["is", "are", "were"], "are"],
    ["c) Yesterday both goalies ______ super alert.", ["was", "were", "is"], "were"],
    ["d) Today I ______ the captain of the quiz team.", ["am", "was", "are"], "am"],
    ["e) Currently the weather ______ mild and breezy.", ["is", "were", "am"], "is"],
  ], ["was", "were", "is", "are", "am"]),

  extraMcq(3, 72, "Past & Present Helping Verbs • Set 5", "🦕", "Complete each history & today sentence accurately!", [
    ["a) Millions of years ago, dinosaurs ______ roaming Earth.", ["was", "were", "are"], "were"],
    ["b) Tyrannosaurus rex ______ a giant meat-eating dinosaur.", ["was", "were", "is"], "was"],
    ["c) Today dinosaur fossils ______ displayed in museums.", ["is", "are", "was"], "are"],
    ["d) I ______ fascinated by ancient fossils!", ["am", "was", "were"], "am"],
    ["e) Paleontology ______ the study of ancient life.", ["is", "are", "were"], "is"],
  ], ["was", "were", "is", "are", "am"]),

  extraMcq(3, 73, "Past & Present Helping Verbs • Set 6", "🏕️", "Choose was, were, is, are, or am for camping sentences.", [
    ["a) Last night our campfire ______ glowing warmly.", ["was", "were", "are"], "was"],
    ["b) Owls ______ hooting in the pine trees all night.", ["was", "were", "is"], "were"],
    ["c) This morning I ______ wide awake at sunrise.", ["am", "is", "were"], "am"],
    ["d) Now our sleeping bags ______ rolled up neatly.", ["is", "are", "was"], "are"],
    ["e) Breakfast on the trail ______ hot oatmeal.", ["is", "are", "were"], "is"],
  ], ["was", "were", "is", "are", "am"]),

  extraMcq(3, 74, "Past & Present Helping Verbs • Set 7", "❓", "Complete each question with Was, Were, Is, Are, or Am!", [
    ["a) ______ you at chess practice yesterday afternoon?", ["Was", "Were", "Are"], "Were"],
    ["b) ______ the science fair project due tomorrow?", ["Is", "Were", "Am"], "Is"],
    ["c) ______ Marco Polo an explorer centuries ago?", ["Was", "Were", "Are"], "Was"],
    ["d) ______ whales and dolphins mammals?", ["Is", "Are", "Was"], "Are"],
    ["e) ______ I speaking loudly enough for the back row?", ["Am", "Is", "Were"], "Am"],
  ], ["Was", "Were", "Is", "Are", "Am"]),

  extraMcq(3, 75, "Past & Present Helping Verbs • Set 8", "🎭", "Watch tricky subjects and time words!", [
    ["a) Yesterday a flock of geese ______ flying south.", ["was", "were", "are"], "was"],
    ["b) Last winter my mittens ______ lost in the snow.", ["was", "were", "are"], "were"],
    ["c) Right now the news ______ on television.", ["is", "are", "were"], "is"],
    ["d) Today my cousins and I ______ baking pretzels.", ["am", "is", "are"], "are"],
    ["e) Five minutes ago I ______ tying my sneakers.", ["am", "was", "were"], "was"],
  ], ["was", "were", "is", "are", "am"]),

  extraWrite(76, "Direct Write Helping Verbs (was / were / is / are / am) • Set 9", "✍️", "Write was, were, is, are, or am — pay close attention to past vs present!", [
    ["a) Yesterday the library ______ closed for inventory.", "was", ["was"]],
    ["b) Last evening the fireflies ______ blinking in the hedge.", "were", ["were"]],
    ["c) Right now I ______ writing in my gratitude journal.", "am", ["am"]],
    ["d) Today fresh mangoes ______ in season!", "are", ["are"]],
    ["e) Honest speech ______ always the best choice.", "is", ["is"]],
  ]),

  extraWrite(77, "Direct Write Helping Verbs (was / were / is / are / am) • Set 10", "🕰️", "Fill in each blank directly with was, were, is, are, or am.", [
    ["a) Two hours ago the dough ______ rising in a warm bowl.", "was", ["was"]],
    ["b) Now the loaves ______ golden brown and fragrant.", "are", ["are"]],
    ["c) Last Saturday my grandparents ______ visiting us.", "were", ["were"]],
    ["d) At this moment Mom ______ slicing the warm bread.", "is", ["is"]],
    ["e) I ______ eager to taste the first slice!", "am", ["am"]],
  ]),

  extraWrite(78, "Direct Write Helping Verbs (was / were / is / are / am) • Set 11", "🚀", "Complete each space & science sentence with was, were, is, are, or am.", [
    ["a) In 1969, Neil Armstrong ______ the first person on the Moon.", "was", ["was"]],
    ["b) Millions of people ______ watching the Moon landing on TV.", "were", ["were"]],
    ["c) Today rovers ______ exploring the rocky surface of Mars.", "are", ["are"]],
    ["d) Jupiter ______ a giant gas planet.", "is", ["is"]],
    ["e) I ______ curious about galaxies and nebulae.", "am", ["am"]],
  ]),

  extraWrite(79, "Direct Write Helping Verbs (was / were / is / are / am) • Set 12", "🌊", "Write the exact helping verb (was / were / is / are / am).", [
    ["a) Earlier today the tide ______ low along the beach.", "was", ["was"]],
    ["b) Tiny crabs ______ scurrying across the wet sand earlier.", "were", ["were"]],
    ["c) Now the ocean waves ______ rolling higher.", "are", ["are"]],
    ["d) The lighthouse ______ shining brightly tonight.", "is", ["is"]],
    ["e) I ______ careful near deep water.", "am", ["am"]],
  ]),

  extraWrite(80, "Direct Write Helping Verbs Grand Finale • Set 13", "👑", "Mastery check! Write was, were, is, are, or am for each sentence.", [
    ["a) Yesterday you ______ the fastest runner in the relay!", "were", ["were"]],
    ["b) Last night the full moon ______ glowing behind thin clouds.", "was", ["was"]],
    ["c) Today I ______ proud of finishing eighty Pro sheets!", "am", ["am"]],
    ["d) Good books ______ windows to the whole world.", "are", ["are"]],
    ["e) Practice ______ the secret to mastery!", "is", ["is"]],
  ]),
];
