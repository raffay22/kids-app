import {
  matchSheet,
  mcqSheet,
  writeSheet,
  type PracticeSheet,
  type RawPair,
} from "@/utils/practiceSheetsCore";

// ============================================================================
// LEVEL 3: AGES 7–10 / PRO LEVEL (42 SHEETS — Includes Direct Write Mastery!)
// ============================================================================
export const BASE_LEVEL_3_SHEETS: PracticeSheet[] = [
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
