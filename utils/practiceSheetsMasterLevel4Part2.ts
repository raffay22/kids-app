import type {
  PracticeSheet,
  PracticeSubject,
} from "@/utils/practiceSheetsData";

type RawMcq = [prompt: string, options: string[], answer: string, visual?: string];
type RawPair = [left: string, right: string, leftVis?: string, rightVis?: string];
type RawWrite = [prompt: string, sample: string, accepted: string[], hint?: string];

function m4p2Mcq(
  num: number,
  subject: PracticeSubject,
  title: string,
  emoji: string,
  instruction: string,
  items: RawMcq[],
  extra?: { wordBank?: string[]; passage?: { title: string; text: string; emoji: string } }
): PracticeSheet {
  return {
    id: `ps-l4-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level: 4,
    mode: "multiple_choice",
    subject,
    title,
    emoji,
    instruction,
    wordBank: extra?.wordBank,
    passage: extra?.passage,
    mcqQuestions: items.map(([prompt, options, answer, visual], idx) => ({
      id: `l4-${num}-q${idx + 1}`,
      prompt,
      audioText: prompt.replace(/_{2,}/g, "blank"),
      visual,
      options,
      answer,
    })),
  };
}

function m4p2Match(
  num: number,
  subject: PracticeSubject,
  title: string,
  emoji: string,
  instruction: string,
  pairs: RawPair[]
): PracticeSheet {
  return {
    id: `ps-l4-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level: 4,
    mode: "finger_match",
    subject,
    title,
    emoji,
    instruction,
    matchPairs: pairs.map(([l, r, lv, rv], idx) => ({
      id: `l4-${num}-p${idx + 1}`,
      leftLabel: l,
      leftVisual: lv,
      leftAudio: l,
      rightLabel: r,
      rightVisual: rv,
      rightAudio: r,
    })),
  };
}

function m4p2Write(
  num: number,
  subject: PracticeSubject,
  title: string,
  emoji: string,
  instruction: string,
  items: RawWrite[],
  passage?: { title: string; text: string; emoji: string }
): PracticeSheet {
  return {
    id: `ps-l4-${String(num).padStart(2, "0")}`,
    sheetNumber: num,
    level: 4,
    mode: "direct_write",
    subject,
    title,
    emoji,
    instruction,
    passage,
    writeQuestions: items.map(([prompt, sampleAnswer, acceptedAnswers, hint], idx) => ({
      id: `l4-${num}-w${idx + 1}`,
      prompt,
      audioText: prompt.replace(/_{2,}/g, "blank"),
      sampleAnswer,
      acceptedAnswers,
      hint,
    })),
  };
}

// ============================================================================
// LEVEL 4 (MASTER • AGES 9–11) — BATCH 2: SHEETS #41..#80 (200 ITEMS)
//   #41..#52 : Advanced Grammar (Homophones, Relative Pronouns, Similes/Metaphors,
//              Punctuation/Dialogue, Reading Comprehension Inference)
//   #53..#68 : Advanced Logic & IQ (Syllogisms, Odd-Rule-Out, Calendar/Ranking/Age,
//              Verbal & Number Analogies)
//   #69..#80 : Math Bridge (Percentages 10–75%, Area & Perimeter, Ratio & Proportion)
// ============================================================================
export const LEVEL_4_MASTER_PART2_SHEETS: PracticeSheet[] = [
  // ---------------- A. ADVANCED GRAMMAR: SHEETS #41..#52 ----------------
  m4p2Mcq(
    41,
    "English",
    "Confusing Homophones: Their / There / They're & Your / You're",
    "🔤",
    "Choose the exact homophone that fits the grammar of each sentence.",
    [
      ["a) ______ building a model suspension bridge for Science Day.", ["Their", "There", "They're", "Theirs"], "They're", "🌉"],
      ["b) The hikers left ______ backpacks neatly beside the cabin door.", ["there", "they're", "their", "theirs"], "their", "🎒"],
      ["c) Look over ______ at the double rainbow above the valley!", ["their", "there", "they're", "where"], "there", "🌈"],
      ["d) Remember to double-check ______ answers before handing in the quiz.", ["you're", "your", "yours", "yore"], "your", "📝"],
      ["e) ______ going to love the astronomy exhibit at the museum!", ["Your", "You're", "Yours", "You"], "You're", "🪐"],
    ],
    { wordBank: ["They're", "their", "there", "your", "You're"] }
  ),

  m4p2Mcq(
    42,
    "English",
    "Tricky Confusing Words (Affect/Effect, Accept/Except & More)",
    "🎯",
    "Pick the word whose exact meaning matches the sentence.",
    [
      ["a) Lack of sleep can negatively ______ your concentration in class. (verb)", ["effect", "affect", "accept", "except"], "affect", "😴"],
      ["b) Everyone in our row brought a ruler ______ Bilal, who borrowed mine.", ["accept", "except", "expect", "affect"], "except", "📏"],
      ["c) Fatima bought envelopes, colored pens, and graph paper from the ______ shop.", ["stationary", "stationery", "statuary", "sanctuary"], "stationery", "✉️"],
      ["d) Our school ______ congratulated the debate team at morning assembly.", ["principle", "principal", "printsipal", "principel"], "principal", "🏫"],
      ["e) Fresh lemon juice had a refreshing ______ on the warm afternoon.", ["affect", "effect", "except", "accept"], "effect", "🍋"],
    ]
  ),

  m4p2Write(
    43,
    "English",
    "Homophone Context Builder: Type the Exact Spelling",
    "✍️",
    "Read the two bracketed homophones and type the ONE spelling that fits the sentence.",
    [
      ["a) We checked the forecast to see ______ (weather / whether) it would rain.", "whether", ["whether"]],
      ["b) Cyclists must press the hand ______ (brake / break) gently on steep hills.", "brake", ["brake"]],
      ["c) Grandfather cut a generous ______ (peace / piece) of walnut cake.", "piece", ["piece"]],
      ["d) Whispering is fine, but talking ______ (aloud / allowed) is not permitted in the library.", "aloud", ["aloud"]],
      ["e) Sunlight streamed ______ (threw / through) the stained-glass window.", "through", ["through"]],
    ]
  ),

  m4p2Mcq(
    44,
    "English",
    "Relative Pronouns: Who, Whom, Whose, Which & That",
    "🔗",
    "Select the relative pronoun that properly links the clause.",
    [
      ["a) An astronomer is a scientist ______ studies stars, moons, and galaxies.", ["which", "who", "whose", "whom"], "who", "🔭"],
      ["b) Maryam helped the little boy ______ bicycle chain had slipped off.", ["who", "which", "whose", "whom"], "whose", "🚲"],
      ["c) The compass, ______ belonged to my great-uncle, still points due north.", ["who", "whom", "which", "whose"], "which", "🧭"],
      ["d) To ______ should we address this formal invitation letter?", ["who", "whom", "whose", "which"], "whom", "📩"],
      ["e) Is this the puzzle book ______ you recommended yesterday?", ["who", "whose", "that", "whom"], "that", "📘"],
    ],
    { wordBank: ["who", "whose", "which", "whom", "that"] }
  ),

  m4p2Match(
    45,
    "English",
    "Relative Clauses Connector Match",
    "🧩",
    "Connect each main noun phrase on the left with its matching relative clause on the right.",
    [
      ["The botanist who", "discovered a rare orchid won an award.", "🌺", "🏅"],
      ["The student whose", "essay won first prize read it on stage.", "📜", "🎤"],
      ["The telescope which", "stands on the roof magnifies Saturn's rings.", "🔭", "🪐"],
      ["The bakery where", "Dad buys sourdough bread opens at dawn.", "🥖", "🌅"],
      ["The morning when", "snow covered our orchard was unforgettable.", "❄️", "🌳"],
    ]
  ),

  m4p2Write(
    46,
    "English",
    "Relative Pronouns Direct Fill",
    "🖊️",
    "Fill each blank with who, whom, whose, which, or where.",
    [
      ["a) The surgeon ______ operated on Grandma is very kind.", "who", ["who", "that"]],
      ["b) That is the author ______ mystery novels we read all summer.", "whose", ["whose"]],
      ["c) This is the quiet courtyard ______ students play chess at lunch.", "where", ["where"]],
      ["d) The solar lantern, ______ charges in six hours, glows all night.", "which", ["which"]],
      ["e) The teammate with ______ Ali practiced won the relay medal.", "whom", ["whom"]],
    ]
  ),

  m4p2Mcq(
    47,
    "English",
    "Similes & Metaphors Detective",
    "🌟",
    "Distinguish between similes (using 'like' or 'as') and metaphors (direct comparison).",
    [
      ["a) 'The calm lake was a giant silver mirror at dawn.' What figure of speech is this?", ["Simile", "Metaphor", "Homophone", "Preposition"], "Metaphor", "🪞"],
      ["b) 'Her explanation was as clear as crystal.' What figure of speech is this?", ["Simile", "Metaphor", "Proverb", "Conjunction"], "Simile", "💎"],
      ["c) 'Books are keys that unlock distant worlds.' What does this metaphor mean?", ["Reading opens up new knowledge and imagination", "Books are made of metal", "Libraries stay locked", "Keys have pages"], "Reading opens up new knowledge and imagination", "🗝️"],
      ["d) Which sentence contains a SIMILE?", ["The classroom was a beehive of activity.", "Time is a thief.", "Zain sprinted like a cheetah across the field.", "Snow is a white blanket."], "Zain sprinted like a cheetah across the field.", "🐆"],
      ["e) Which sentence contains a METAPHOR?", ["The pillow felt as soft as a cloud.", "The camel is the ship of the desert.", "He swam like a dolphin.", "Her hands were as cold as ice."], "The camel is the ship of the desert.", "🐪"],
    ]
  ),

  m4p2Match(
    48,
    "English",
    "Match Similes & Metaphors to Their Vivid Meanings",
    "🎨",
    "Connect each figurative expression on the left with what it describes on the right.",
    [
      ["As steady as a rock", "Completely calm and dependable", "🪨", "💪"],
      ["A heart of gold", "A deeply generous and kind nature", "💛", "🤝"],
      ["Like a fish out of water", "Feeling uncomfortable in a new place", "🐟", "😅"],
      ["A blanket of snow", "Thick white snow covering the ground", "❄️", "🏔️"],
      ["As wise as an owl", "Showing thoughtful judgment and insight", "🦉", "🧠"],
    ]
  ),

  m4p2Mcq(
    49,
    "English",
    "Punctuation & Dialogue Quotation Rules",
    "❝",
    "Choose the sentence with 100% accurate dialogue punctuation and capitalization.",
    [
      ["a) Which direct quotation is punctuated accurately?", ["\"Have you packed your compass?\" asked Omar.", "\"Have you packed your compass\"? asked Omar.", "\"have you packed your compass?\" Asked Omar.", "Have you packed your compass, \"asked Omar.\""], "\"Have you packed your compass?\" asked Omar.", "🧭"],
      ["b) Choose the accurately punctuated split dialogue:", ["\"Wait a second,\" whispered Sara, \"the robin is feeding its chicks.\"", "\"Wait a second\" whispered Sara \"The robin is feeding its chicks.\"", "\"Wait a second,\" whispered Sara. \"the robin is feeding its chicks.\"", "\"Wait a second;\" whispered Sara, \"the robin is feeding its chicks\""], "\"Wait a second,\" whispered Sara, \"the robin is feeding its chicks.\"", "🐦"],
      ["c) Which list uses commas properly?", ["We packed dates, almonds, figs, and water.", "We packed, dates almonds, figs and water.", "We packed dates almonds figs, and, water.", "We, packed dates, almonds figs and water."], "We packed dates, almonds, figs, and water.", "🧺"],
      ["d) Where does the comma belong after an introductory clause?", ["Before the sun rose, the fishermen set sail.", "Before the sun, rose the fishermen set sail.", "Before, the sun rose the fishermen set sail.", "Before the sun rose the fishermen, set sail."], "Before the sun rose, the fishermen set sail.", "⛵"],
      ["e) Which punctuation mark joins two closely related independent clauses without 'and'?", ["Semicolon (;)", "Question mark (?)", "Apostrophe (')", "Hyphen (-)"], "Semicolon (;)", "✍️"],
    ]
  ),

  m4p2Mcq(
    50,
    "English",
    "Apostrophes: Singular vs. Plural Possession & Contractions",
    "✒️",
    "Select the exact apostrophe form for singular, plural, or irregular plural nouns.",
    [
      ["a) Books belonging to MORE THAN ONE student → the ______ textbooks", ["student's", "students'", "students's", "students"], "students'", "📚"],
      ["b) Coats belonging to the children → the ______ coats", ["childrens'", "children's", "childs'", "childrens's"], "children's", "🧥"],
      ["c) Tail of ONE fox → the ______ bushy tail", ["fox's", "foxes'", "foxs'", "foxes"], "fox's", "🦊"],
      ["d) Lounge for all teachers → the ______ lounge", ["teacher's", "teachers'", "teachers's", "teacher"], "teachers'", "☕"],
      ["e) Choose the sentence with zero apostrophe mistakes:", ["Who's going to return its battery cover?", "Whose going to return it's battery cover?", "Who's going to return it's battery cover?", "Whose going to return its' battery cover?"], "Who's going to return its battery cover?", "🔋"],
    ]
  ),

  m4p2Mcq(
    51,
    "English",
    "Reading Comprehension & Inference: The Lighthouse Keeper",
    "🗼",
    "Read the short passage carefully and use clues in the text to infer each answer.",
    [
      ["a) What can we INFER about the weather outside the lighthouse?", ["A fierce coastal storm was blowing", "It was a calm sunny afternoon", "Snow had frozen the sea", "There was no wind at all"], "A fierce coastal storm was blowing", "🌊"],
      ["b) Why did Captain Tariq polish the glass lens before sunset?", ["So the beam would shine as far and clearly as possible for ships", "Because visitors were coming to take photos", "To warm his hands", "Because the lamp was broken"], "So the beam would shine as far and clearly as possible for ships", "💡"],
      ["c) What does the word 'relentless' in 'relentless waves' most nearly mean?", ["Never stopping or weakening", "Gentle and quiet", "Warm and shallow", "Easy to predict"], "Never stopping or weakening", "🌊"],
      ["d) How did Tariq feel when he spotted the fishing boat's green signal light turn safely toward the harbor?", ["Relieved and proud", "Angry and confused", "Bored and sleepy", "Afraid of heights"], "Relieved and proud", "⚓"],
      ["e) Which theme best summarizes this passage?", ["Quiet responsibility and vigilance can protect many lives", "Lighthouses are easy to build", "Sailing in storms is a fun game", "Machines never need care"], "Quiet responsibility and vigilance can protect many lives", "🌟"],
    ],
    {
      passage: {
        title: "The Midnight Lighthouse Keeper",
        emoji: "🗼",
        text: "Long before sunset, Captain Tariq climbed the 140 spiral steps to the lantern room. Relentless waves crashed against the cliff below as dark clouds swallowed the horizon. Tariq carefully polished the curved glass lens until it gleamed. At midnight, through sheets of rain, he spotted a tiny fishing boat pitching near the jagged reef—until his bright revolving beam swept across the water, and the boat's green signal light turned safely toward the harbor.",
      },
    }
  ),

  m4p2Write(
    52,
    "English",
    "Reading Inference: Ibn al-Haytham & the Camera Obscura",
    "🔬",
    "Read the historical science passage and type your concise answer to each question.",
    [
      ["a) Does light travel in curved lines or straight lines?", "straight lines", ["straight", "straight lines", "in straight lines"]],
      ["b) Was the projected image inside the dark room upright or upside down?", "upside down", ["upside down", "inverted"]],
      ["c) What Latin-derived two-word name means 'dark chamber' in the text?", "camera obscura", ["camera obscura"]],
      ["d) Which modern everyday device grew from this pinhole-light discovery?", "camera", ["camera", "a camera", "cameras", "modern camera"]],
      ["e) Instead of just guessing, what method did Ibn al-Haytham use to prove his ideas?", "experiments", ["experiments", "experiment", "careful experiments", "testing"]],
    ],
    {
      title: "The Scientist of Light",
      emoji: "🔬",
      text: "Over a thousand years ago, the scientist Ibn al-Haytham noticed sunlight entering a tiny pinhole in a darkened room. On the opposite wall, an upside-down image of the outside trees appeared! By running careful experiments rather than merely guessing, he proved that light travels in straight lines. This 'camera obscura' (dark chamber) laid the foundation for every modern camera.",
    }
  ),

  // ---------------- B. ADVANCED LOGIC & IQ: SHEETS #53..#68 ----------------
  m4p2Mcq(
    53,
    "World & Logic",
    "Syllogisms & Three-Step Deductive Chains",
    "🧠",
    "Follow all premises strictly to choose the inescapable logical conclusion.",
    [
      ["a) All conifers keep their needles in winter. Pine trees are conifers. The tree in our yard is a pine tree. Therefore:", ["The tree in our yard keeps its needles in winter.", "All trees in our yard are oak trees.", "Pine trees drop all leaves in autumn.", "Only our yard has pine trees."], "The tree in our yard keeps its needles in winter.", "🌲"],
      ["b) No metal conducts zero electricity. Copper is a metal. Therefore:", ["Copper conducts electricity.", "Copper is plastic.", "No metal conducts electricity.", "Only copper conducts electricity."], "Copper conducts electricity.", "⚡"],
      ["c) All finalists solved Puzzle 5. Rayan did NOT solve Puzzle 5. Therefore:", ["Rayan is a finalist.", "Rayan is not a finalist.", "Nobody solved Puzzle 5.", "Puzzle 5 had no answer."], "Rayan is not a finalist.", "🧩"],
      ["d) Every planet in our solar system orbits the Sun. Mars is a planet in our solar system. Therefore:", ["The Sun orbits Mars.", "Mars orbits the Sun.", "Mars is larger than Jupiter.", "Mars has rings."], "Mars orbits the Sun.", "🪐"],
      ["e) Some musicians are painters. All painters appreciate color. Therefore:", ["No musician appreciates color.", "Some musicians appreciate color.", "Every person is a painter.", "Painters never listen to music."], "Some musicians appreciate color.", "🎨"],
    ]
  ),

  m4p2Mcq(
    54,
    "World & Logic",
    "True, False, or Cannot Tell? Critical Statements",
    "⚖️",
    "Evaluate whether each conclusion is True, False, or Cannot Tell from the statement alone.",
    [
      ["a) Fact: 'All honor-roll students completed at least 20 library books. Hina completed 24 library books.' Is Hina guaranteed to be on the honor roll? (Other rules like grades might exist!)", ["True", "False", "Cannot Tell"], "Cannot Tell", "📚"],
      ["b) Using the same fact: Zain completed only 12 library books. Can Zain be on the honor roll?", ["True", "False", "Cannot Tell"], "False", "🚫"],
      ["c) Fact: 'Train A leaves earlier than Train B, and Train B leaves earlier than Train C.' Does Train A leave earlier than Train C?", ["True", "False", "Cannot Tell"], "True", "🚆"],
      ["d) Fact: 'Only ticket holders may enter Gate 3. Omar entered Gate 3.' Does Omar hold a ticket?", ["True", "False", "Cannot Tell"], "True", "🎟️"],
      ["e) Fact: 'Some desert lizards are nocturnal.' We spot a desert lizard. Is it definitely nocturnal?", ["True", "False", "Cannot Tell"], "Cannot Tell", "🦎"],
    ]
  ),

  m4p2Mcq(
    55,
    "World & Logic",
    "If–Then Conditional Logic & Contrapositives",
    "🔀",
    "Apply strict 'If P, then Q' reasoning without falling into reverse-assumption traps!",
    [
      ["a) Rule: 'If a number ends in 0, then it is divisible by 5.' The number 45 is divisible by 5. Must it end in 0?", ["No—45 ends in 5", "Yes, always", "45 is not divisible by 5", "Only even numbers"], "No—45 ends in 5", "🔢"],
      ["b) Rule: 'If it snows heavily, the mountain pass closes.' Today the mountain pass is OPEN. What must be true?", ["It did not snow heavily.", "It snowed heavily.", "Summer has arrived.", "Cars cannot drive."], "It did not snow heavily.", "🏔️"],
      ["c) Rule: 'If a polygon is a hexagon, it has 6 sides.' Shape X has 5 sides. Therefore:", ["Shape X is not a hexagon.", "Shape X is a large hexagon.", "All polygons have 6 sides.", "Shape X is a circle."], "Shape X is not a hexagon.", "⬡"],
      ["d) Rule: 'If Sara finishes chores by 5 PM, she plays badminton.' Sara finished chores at 4:30 PM. Therefore:", ["She plays badminton.", "She missed badminton.", "It is 6 PM.", "Cannot know."], "She plays badminton.", "🏸"],
      ["e) Rule: 'A circuit bulb glows ONLY IF the switch is closed.' The bulb is glowing. Is the switch closed?", ["Yes, definitely closed", "No, it is open", "Switches do not matter", "Cannot tell"], "Yes, definitely closed", "💡"],
    ]
  ),

  m4p2Mcq(
    56,
    "World & Logic",
    "Odd-Rule-Out: Number Properties & Divisibility",
    "🔢",
    "Identify the ONE number that does NOT share the mathematical property of the other three.",
    [
      ["a) Perfect Cubes check: 8, 27, 49, 64 — which one is NOT a cube (n³)?", ["8", "27", "49", "64"], "49", "🧊"],
      ["b) Multiples of 7 check: 28, 42, 54, 63 — which one does NOT divide evenly by 7?", ["28", "42", "54", "63"], "54", "✖️"],
      ["c) Digit-Sum = 9 check: 18, 27, 45, 56 — which number's digits do NOT add up to 9?", ["18", "27", "45", "56"], "56", "➕"],
      ["d) Factors of 36 check: 4, 8, 9, 12 — which one is NOT a factor of 36?", ["4", "8", "9", "12"], "8", "➗"],
      ["e) Prime Numbers check: 13, 19, 23, 27 — which one is composite (3 × 9)?", ["13", "19", "23", "27"], "27", "🎯"],
    ]
  ),

  m4p2Mcq(
    57,
    "World & Logic",
    "Odd-Rule-Out: Science, Words & Geometry",
    "🌍",
    "Spot the hidden classification rule shared by three choices and pick the outsider!",
    [
      ["a) Which planet is a rocky inner planet while the other three are gas/ice giants?", ["Jupiter", "Saturn", "Mars", "Neptune"], "Mars", "🪐"],
      ["b) Which word has 3 syllables while the other three have 2 syllables?", ["Garden", "Telescope", "Pencil", "Window"], "Telescope", "🗣️"],
      ["c) Which 3D solid has NO flat circular faces, unlike Cylinder and Cone?", ["Cylinder", "Cone", "Cube", "Half-Sphere"], "Cube", "📦"],
      ["d) Which animal is an AMPHIBIAN while the other three are MAMMALS?", ["Dolphin", "Bat", "Salamander", "Elephant"], "Salamander", "🦎"],
      ["e) Which letter pair does NOT skip exactly one letter in the alphabet? (AC, EG, IK, MN)", ["AC", "EG", "IK", "MN"], "MN", "🔤"],
    ]
  ),

  m4p2Match(
    58,
    "World & Logic",
    "Match Each Pattern Sequence to Its Rule",
    "🧭",
    "Connect each sequence on the left with the exact rule generating it on the right.",
    [
      ["2, 3, 5, 7, 11, 13", "Consecutive prime numbers", "🔢", "✨"],
      ["1, 3, 6, 10, 15, 21", "Triangular numbers (+2, +3, +4...)", "🔺", "📐"],
      ["64, 32, 16, 8, 4", "Halve each term (÷ 2)", "➗", "📉"],
      ["A, D, G, J, M", "Jump forward +3 letters each step", "🔤", "➡️"],
      ["1, 4, 9, 16, 25", "Square numbers (n × n)", "🟦", "✖️"],
    ]
  ),

  m4p2Mcq(
    59,
    "World & Logic",
    "Calendar & Day-of-the-Week Riddles",
    "📅",
    "Use 7-day week cycles and month lengths to solve each calendar puzzle.",
    [
      ["a) Today is Thursday. What day of the week will it be 17 days from today? (17 = 2 weeks + 3 days)", ["Saturday", "Sunday", "Monday", "Friday"], "Sunday", "📆"],
      ["b) How many days are there altogether in July and August combined? (31 + 31)", ["60", "61", "62", "59"], "62", "☀️"],
      ["c) Which of these years is a LEAP year (divisible by 4)?", ["2025", "2026", "2028", "2030"], "2028", "🐸"],
      ["d) If the day BEFORE yesterday was Friday, what day will TOMORROW be?", ["Sunday", "Monday", "Tuesday", "Saturday"], "Monday", "⏰"],
      ["e) Fatima's birthday is on the last day of February in a leap year. What date is that?", ["February 28", "February 29", "February 30", "March 1"], "February 29", "🎂"],
    ]
  ),

  m4p2Write(
    60,
    "World & Logic",
    "Time, Clocks & Elapsed Minutes Riddles",
    "⌚",
    "Calculate carefully and type the exact number.",
    [
      ["a) A train departs at 9:45 AM and arrives at 12:15 PM. Total journey in MINUTES = ______", "150", ["150", "150 minutes", "150 mins"]],
      ["b) How many minutes are in 2.5 hours?", "150", ["150", "150 minutes"]],
      ["c) A wall clock chimes once every 15 minutes. How many times does it chime in 2 full hours (after starting)?", "8", ["8", "eight"]],
      ["d) London is 5 hours behind Islamabad. When it is 14:00 (2 PM) in Islamabad, what hour (1–12) is it in London AM?", "9", ["9", "9 am", "9:00", "9:00 am"]],
      ["e) How many degrees does a clock's MINUTE hand rotate in 30 minutes?", "180", ["180", "180 degrees"]],
    ]
  ),

  m4p2Mcq(
    61,
    "World & Logic",
    "Ranking Riddle: Five Cyclists in the Mountain Sprint",
    "🚴",
    "Read the race clues in the box and determine each cyclist's finishing place (1st to 5th).",
    [
      ["a) Who won 1ST place (gold medal)?", ["Bilal", "Zain", "Omar", "Ali"], "Omar", "🥇"],
      ["b) Who finished in 2ND place?", ["Ali", "Bilal", "Rayan", "Zain"], "Ali", "🥈"],
      ["c) Who finished in 3RD place?", ["Bilal", "Rayan", "Zain", "Omar"], "Bilal", "🥉"],
      ["d) Who finished in LAST (5th) place?", ["Rayan", "Zain", "Bilal", "Ali"], "Rayan", "🏁"],
      ["e) How many cyclists finished ahead of Zain (who took 4th)?", ["2", "3", "4", "1"], "3", "🔢"],
    ],
    {
      passage: {
        title: "Clues: Mountain Sprint Finish Line",
        emoji: "🚴",
        text: "Five cyclists (Omar, Ali, Bilal, Zain, Rayan) finished with no ties: 1) Bilal finished dead center in 3rd place. 2) Omar beat everyone to cross the line 1st. 3) Ali finished ahead of Bilal. 4) Zain finished ahead of Rayan.",
      },
    }
  ),

  m4p2Write(
    62,
    "World & Logic",
    "Shelf Order Deduction: Five Colored Encyclopedias",
    "📚",
    "Arrange the 5 colored books from Left (1) to Right (5) and type the color or position asked.",
    [
      ["a) Which color book is at Position 1 (far left)?", "green", ["green", "green book"]],
      ["b) Which color book is at Position 5 (far right)?", "purple", ["purple", "purple book"]],
      ["c) Which color book sits dead center at Position 3?", "yellow", ["yellow", "yellow book"]],
      ["d) What position number (1–5) is the Blue book in?", "2", ["2", "two", "second"]],
      ["e) What position number (1–5) is the Red book in?", "4", ["4", "four", "fourth"]],
    ],
    {
      title: "Clues: Bookshelf Left (1) to Right (5)",
      emoji: "📚",
      text: "Five encyclopedias—Green, Blue, Yellow, Red, and Purple—stand in positions 1 to 5 from left to right. • Green is at the far left (1), and Purple is at the far right (5). • Yellow is right in the middle (3). • Blue is immediately between Green and Yellow. • Red takes the remaining spot.",
    }
  ),

  m4p2Mcq(
    63,
    "World & Logic",
    "Age & Family Generation Logic Riddles",
    "👨‍👩‍👧‍👦",
    "Set up a quick mental equation to crack each age puzzle.",
    [
      ["a) Today Dad is 36 and his son is 8. In how many years will Dad be TWICE as old as his son? (36+x = 2(8+x))", ["16 years", "18 years", "20 years", "14 years"], "20 years", "⏳"],
      ["b) Twin brothers plus their 11-year-old sister have ages summing to 29. How old is EACH twin?", ["8", "9", "10", "7"], "9", "👦"],
      ["c) Three years ago, Maryam was 9. How old will she be 5 years from NOW?", ["14", "16", "17", "15"], "17", "🎂"],
      ["d) Uncle Tariq is 4 times as old as 9-year-old Hina. What is the difference between their ages?", ["24 years", "27 years", "36 years", "30 years"], "27 years", "🧮"],
      ["e) A mother and daughter's ages add up to 50, and their difference is 26. How old is the daughter?", ["11", "12", "13", "14"], "12", "💐"],
    ]
  ),

  m4p2Write(
    64,
    "World & Logic",
    "Coin, Weight & Balance Scale Riddles",
    "⚖️",
    "Use equal-weight reasoning and coin math to type the exact numerical answer.",
    [
      ["a) 1 melon balances 3 mangoes, and 1 mango balances 4 plums. How many plums balance 1 melon?", "12", ["12", "twelve"]],
      ["b) You have 9 coins totaling Rs. 33 made only of Rs. 5 coins and Rs. 2 coins. How many Rs. 5 coins do you have? (5×5 + 4×2 = 33)", "5", ["5", "five"]],
      ["c) Two identical bricks plus a 3 kg weight balance 11 kg. How many kg does ONE brick weigh?", "4", ["4", "4 kg", "four"]],
      ["d) A jar full of honey weighs 900 g. When half the honey is eaten, Jar + Half Honey weighs 550 g. How many grams does the EMPTY jar weigh?", "200", ["200", "200 g", "200 grams"]],
      ["e) How many quarters (25-cent coins) make $3.50?", "14", ["14", "fourteen"]],
    ]
  ),

  m4p2Mcq(
    65,
    "World & Logic",
    "Verbal Analogies: Relationships & Precision",
    "💡",
    "Identify how the first pair relates, then pick the word that completes the second pair the same way.",
    [
      ["a) Thermometer is to Temperature as Barometer is to ______.", ["Length", "Air Pressure", "Electricity", "Sound"], "Air Pressure", "🌡️"],
      ["b) Petal is to Flower as Chapter is to ______.", ["Library", "Novel", "Alphabet", "Pencil"], "Novel", "📖"],
      ["c) Architect is to Blueprint as Choreographer is to ______.", ["Dance", "Sculpture", "Medicine", "Bridge"], "Dance", "🎭"],
      ["d) Timid is to Bold as Ancient is to ______.", ["Old", "Modern", "Historic", "Quiet"], "Modern", "🏛️"],
      ["e) Flock is to Birds as Pod is to ______.", ["Lions", "Dolphins", "Bees", "Wolves"], "Dolphins", "🐬"],
    ]
  ),

  m4p2Match(
    66,
    "World & Logic",
    "Verbal Analogy Pairs Match",
    "🔗",
    "Match each first analogy stem on the left with its matching completion on the right.",
    [
      ["Stethoscope : Doctor ::", "Microscope : Biologist", "🩺", "🔬"],
      ["Caterpillar : Butterfly ::", "Tadpole : Frog", "🐛", "🐸"],
      ["Oasis : Desert ::", "Island : Ocean", "🌴", "🏝️"],
      ["Whisper : Speak ::", "Breeze : Gale", "🍃", "🌬️"],
      ["Canvas : Painter ::", "Marble : Sculptor", "🎨", "🗿"],
    ]
  ),

  m4p2Mcq(
    67,
    "World & Logic",
    "Number & Mathematical Analogies",
    "➗",
    "Discover the arithmetic rule in A : B and apply it to C : ?.",
    [
      ["a) 4 : 16  ::  7 : ______  (Square the number)", ["28", "42", "49", "56"], "49", "🟦"],
      ["b) 45 : 9  ::  65 : ______  (Divide by 5)", ["11", "12", "13", "15"], "13", "🔢"],
      ["c) 6 : 19  ::  9 : ______  (Multiply by 3 and add 1)", ["27", "28", "29", "30"], "28", "⚡"],
      ["d) 3 : 27  ::  5 : ______  (Cube the number: n³)", ["75", "100", "125", "150"], "125", "🧊"],
      ["e) 14 : 21  ::  18 : ______  (Ratio 2 : 3)", ["24", "27", "30", "32"], "27", "⚖️"],
    ]
  ),

  m4p2Write(
    68,
    "World & Logic",
    "Number Analogy Direct Solve",
    "🎯",
    "Find the hidden rule in the first pair and type the missing number for the second pair.",
    [
      ["a) 6 : 36  ::  9 : ______", "81", ["81"]],
      ["b) 8 : 24  ::  11 : ______", "33", ["33"]],
      ["c) 100 : 10  ::  144 : ______  (Square root)", "12", ["12", "twelve"]],
      ["d) 7 : 15  ::  12 : ______  (× 2 + 1)", "25", ["25"]],
      ["e) 36 : 12  ::  84 : ______  (÷ 3)", "28", ["28"]],
    ]
  ),

  // -------------------- C. MATH BRIDGE: SHEETS #69..#80 --------------------
  m4p2Mcq(
    69,
    "Math",
    "Percentage Benchmarks (10%, 20%, 25%, 50%, 75%)",
    "💯",
    "Use friendly benchmark fractions (1/10, 1/5, 1/4, 1/2, 3/4) to calculate each percentage.",
    [
      ["a) What is 10% of 640?", ["6.4", "64", "160", "32"], "64", "🔟"],
      ["b) What is 25% of 240? (Divide by 4)", ["48", "60", "80", "50"], "60", "¼"],
      ["c) What is 20% of 450? (Divide by 5)", ["80", "90", "95", "75"], "90", "⅕"],
      ["d) What is 50% of 370?", ["175", "180", "185", "190"], "185", "½"],
      ["e) What is 75% of 160? (Three-quarters of 160)", ["100", "110", "120", "125"], "120", "¾"],
    ]
  ),

  m4p2Write(
    70,
    "Math",
    "Mental Percentages Direct Solve",
    "⚡",
    "Compute each benchmark percentage mentally and type the exact number.",
    [
      ["a) 10% of 480 = ______", "48", ["48"]],
      ["b) 25% of 120 = ______", "30", ["30"]],
      ["c) 50% of 94 = ______", "47", ["47"]],
      ["d) 20% of 85 = ______", "17", ["17"]],
      ["e) 75% of 60 = ______", "45", ["45"]],
    ]
  ),

  m4p2Match(
    71,
    "Math",
    "Fractions, Decimals & Percentage Benchmarks Match",
    "🔄",
    "Connect each fraction on the left to its equivalent decimal and percentage on the right.",
    [
      ["1/4", "0.25  (25%)", "¼", "💯"],
      ["3/5", "0.60  (60%)", "⅗", "💯"],
      ["3/4", "0.75  (75%)", "¾", "💯"],
      ["4/5", "0.80  (80%)", "⅘", "💯"],
      ["1/10", "0.10  (10%)", "🔟", "💯"],
    ]
  ),

  m4p2Mcq(
    72,
    "Math",
    "Real-World Discounts, Savings & Quiz Scores",
    "🏷️",
    "Apply percentage basics to shopping tags, savings goals, and test results.",
    [
      ["a) A Rs. 2,000 cricket bat is on sale for 20% OFF. What is the NEW sale price?", ["Rs. 1,400", "Rs. 1,600", "Rs. 1,800", "Rs. 400"], "Rs. 1,600", "🏏"],
      ["b) Maryam answered 21 out of 28 questions right. Simplify 21/28 to find her percentage score:", ["70%", "75%", "80%", "85%"], "75%", "🏅"],
      ["c) A library goal is 500 books. Students have collected 50% in Week 1 and 25% in Week 2. How many books are STILL needed (25%)?", ["100", "125", "150", "250"], "125", "📚"],
      ["d) A Rs. 800 meal has a 10% service charge added. What is the TOTAL bill?", ["Rs. 810", "Rs. 840", "Rs. 880", "Rs. 900"], "Rs. 880", "🍽️"],
      ["e) Out of 60 orchard trees, 75% are mango trees and the rest are guava trees. How many GUAVA trees are there?", ["12", "15", "20", "45"], "15", "🌳"],
    ]
  ),

  m4p2Mcq(
    73,
    "Math",
    "Area & Perimeter of Rectangles, Squares & Triangles",
    "📐",
    "Distinguish carefully between Perimeter (distance around) and Area (surface covered).",
    [
      ["a) A badminton court rectangle measures 13 m by 6 m. What is its AREA?", ["38 m²", "78 m²", "72 m²", "19 m²"], "78 m²", "🏸"],
      ["b) What is the PERIMETER of that same 13 m by 6 m court?", ["19 m", "38 m", "78 m", "32 m"], "38 m", "📏"],
      ["c) A square solar panel has side length 11 dm. What is its AREA?", ["44 dm²", "121 dm²", "110 dm²", "22 dm²"], "121 dm²", "☀️"],
      ["d) A right-angled triangle sail has base 8 m and height 9 m. What is its AREA? (½ × b × h)", ["72 m²", "36 m²", "17 m²", "34 m²"], "36 m²", "⛵"],
      ["e) Two different rectangles both have area 24 cm²: Rectangle A is 6×4 and Rectangle B is 12×2. Which has the LARGER perimeter?", ["Rectangle A (20 cm)", "Rectangle B (28 cm)", "Both have equal perimeter", "Cannot determine"], "Rectangle B (28 cm)", "🧠"],
    ]
  ),

  m4p2Write(
    74,
    "Math",
    "Missing Side & Perimeter Detective",
    "📏",
    "Work backwards from the given Area or Perimeter and type the missing number.",
    [
      ["a) A rectangle has area 96 cm² and length 12 cm. Its width in cm = ______", "8", ["8", "8 cm"]],
      ["b) A square picture frame has perimeter 76 cm. One side length in cm = ______", "19", ["19", "19 cm"]],
      ["c) A rectangle has perimeter 54 m and width 10 m. Its length in m = ______", "17", ["17", "17 m"]],
      ["d) A square courtyard has area 144 m². Its PERIMETER (4 × side) in m = ______", "48", ["48", "48 m"]],
      ["e) A triangle has perimeter 42 cm. Two sides are 15 cm and 14 cm. The third side in cm = ______", "13", ["13", "13 cm"]],
    ]
  ),

  m4p2Mcq(
    75,
    "Math",
    "Compound Shapes, Walkways & Floor Tiling",
    "🧱",
    "Break L-shapes into clean rectangles or divide areas to count tiles.",
    [
      ["a) An L-shaped desk combines a 100 cm × 50 cm wing with a 60 cm × 40 cm wing (no overlap). Total surface area =", ["6,400 cm²", "7,400 cm²", "8,000 cm²", "5,400 cm²"], "7,400 cm²", "🪑"],
      ["b) A 12 m × 9 m hall is covered with 3 m × 3 m square carpets. How many carpets are needed? (108 ÷ 9)", ["9", "12", "15", "18"], "12", "🔲"],
      ["c) A 6 m × 4 m pool is surrounded by a 1 m wide walkway on ALL four sides (outer size 8 m × 6 m). Area of the WALKWAY alone =", ["20 m²", "24 m²", "48 m²", "16 m²"], "24 m²", "🏊"],
      ["d) Three 4 cm × 4 cm squares are lined up edge-to-edge into a 12 cm × 4 cm strip. What is the strip's PERIMETER?", ["48 cm", "32 cm", "36 cm", "24 cm"], "32 cm", "📏"],
      ["e) Wooden trim costs Rs. 80 per meter. What does it cost to frame a 3 m × 2 m whiteboard? (Perimeter = 10 m)", ["Rs. 480", "Rs. 800", "Rs. 600", "Rs. 960"], "Rs. 800", "🖼️"],
    ]
  ),

  m4p2Write(
    76,
    "Math",
    "Area & Perimeter Word Problems Direct Solve",
    "🏡",
    "Type the exact numerical answer for each geometry scenario.",
    [
      ["a) Area of a 15 m by 8 m basketball zone in m² = ______", "120", ["120", "120 m2"]],
      ["b) Perimeter of a regular pentagon (5 equal sides) where each side is 14 cm = ______ cm", "70", ["70", "70 cm"]],
      ["c) A 9 m × 9 m roof has a 2 m × 2 m skylight window. Remaining roof tile area in m² = ______", "77", ["77", "77 m2"]],
      ["d) Jogging 3 complete laps around a 40 m × 25 m park (1 lap = 130 m) gives total meters = ______", "390", ["390", "390 m"]],
      ["e) A triangle banner has base 16 cm and height 10 cm. Area in cm² = ______", "80", ["80", "80 cm2"]],
    ]
  ),

  m4p2Mcq(
    77,
    "Math",
    "Ratio & Equivalent Proportion Fundamentals",
    "⚖️",
    "Find equivalent ratios and part-to-whole fractions.",
    [
      ["a) Which ratio is equivalent to 4 : 7?", ["8 : 12", "12 : 21", "16 : 24", "7 : 4"], "12 : 21", "🔢"],
      ["b) In a fruit bowl of 9 apples and 6 pears, what is the simplified ratio of apples to pears?", ["9 : 6", "3 : 2", "2 : 3", "3 : 5"], "3 : 2", "🍎"],
      ["c) In that same bowl (9 apples, 6 pears), what is the ratio of PEARS to TOTAL fruits?", ["2 : 5", "3 : 5", "2 : 3", "6 : 9"], "2 : 5", "🍐"],
      ["d) Concrete mixes cement, sand, and gravel in 1 : 2 : 3. For 4 bags of cement, how many bags of GRAVEL are needed?", ["8", "10", "12", "16"], "12", "🏗️"],
      ["e) If 4 identical solar lamps cost Rs. 1,800, how much do 6 solar lamps cost?", ["Rs. 2,400", "Rs. 2,700", "Rs. 3,000", "Rs. 2,250"], "Rs. 2,700", "🏮"],
    ]
  ),

  m4p2Match(
    78,
    "Math",
    "Simplify Each Ratio to Lowest Terms",
    "🎯",
    "Divide both sides by their Greatest Common Factor (GCF) to match each ratio to simplest form.",
    [
      ["15 : 25", "3 : 5", "➗", "✅"],
      ["14 : 21", "2 : 3", "➗", "✅"],
      ["27 : 36", "3 : 4", "➗", "✅"],
      ["16 : 20", "4 : 5", "➗", "✅"],
      ["8 : 20", "2 : 5", "➗", "✅"],
    ]
  ),

  m4p2Mcq(
    79,
    "Math",
    "Sharing Quantities & Map Scale Proportions",
    "🗺️",
    "Add the ratio parts first to find the value of 1 unit part!",
    [
      ["a) Divide 56 marbles between Sara and Hina in a 3 : 5 ratio. How many marbles does Sara (3 parts) receive?", ["18", "21", "24", "35"], "21", "🔮"],
      ["b) The angles of a triangle are in the ratio 1 : 2 : 3 (total = 180°). What is the LARGEST angle?", ["60°", "90°", "100°", "120°"], "90°", "📐"],
      ["c) On a trail map, 2 cm represents 9 km. How many km does a 10 cm trail represent?", ["36 km", "40 km", "45 km", "50 km"], "45 km", "🥾"],
      ["d) A school choir has boys and girls in a 4 : 5 ratio. If there are 45 singers in total, how many are GIRLS?", ["20", "24", "25", "27"], "25", "🎶"],
      ["e) 6 printers print 180 pages in 1 minute. At the same rate, how many pages do 4 printers print in 1 minute?", ["100", "120", "140", "150"], "120", "🖨️"],
    ]
  ),

  m4p2Write(
    80,
    "Math",
    "Level 4 Master Grand Finale (#80): Percentages, Geometry & Ratios",
    "👑",
    "Final Master sheet! Solve each multi-skill problem and type your exact answer.",
    [
      ["a) 20% of 300 = ______", "60", ["60", "sixty"]],
      ["b) Simplify the ratio 21 : 28 to lowest terms → ______", "3:4", ["3:4", "3 : 4", "3 to 4"]],
      ["c) Area of a rectangle with length 16 cm and width 9 cm = ______ cm²", "144", ["144", "144 cm2"]],
      ["d) Share Rs. 400 in the ratio 3 : 5. What is the LARGER share in Rs.?", "250", ["250", "rs 250"]],
      ["e) If 5 storybooks cost Rs. 450, how much do 8 storybooks cost at the same rate?", "720", ["720", "rs 720"]],
    ]
  ),
];
