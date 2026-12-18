import type {
  PracticeSheet,
  PracticeSubject,
} from "@/utils/practiceSheetsData";

type RawMcq = [prompt: string, options: string[], answer: string, visual?: string];
type RawPair = [left: string, right: string, leftVis?: string, rightVis?: string];
type RawWrite = [prompt: string, sample: string, accepted: string[], hint?: string];

function m4Mcq(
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

function m4Match(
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

function m4Write(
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
// LEVEL 4 (MASTER • AGES 9–11) — PART 1: SHEETS #1..#40
//   #1..#20  : Advanced Grammar (English)
//   #21..#36 : Advanced Logic & IQ Building (World & Logic)
//   #37..#40 : Math Bridge Ages 9–11 (Math)
// ============================================================================
export const LEVEL_4_MASTER_SHEETS: PracticeSheet[] = [
  // -------------------- A. ADVANCED GRAMMAR (SHEETS #1..#20) --------------------
  m4Mcq(
    1,
    "English",
    "Tenses Transformation: Past vs. Present Perfect",
    "⏳",
    "Choose the verb form that accurately matches the time clue in each sentence.",
    [
      ["a) Sara ______ three chapters of her science book since morning.", ["read", "has read", "reads", "will read"], "has read", "📖"],
      ["b) Yesterday evening, Bilal ______ his grandfather in Lahore.", ["has visited", "visits", "visited", "have visited"], "visited", "🏡"],
      ["c) We ______ never ______ snow fall in our city before.", ["have / seen", "did / saw", "has / seen", "were / seeing"], "have / seen", "❄️"],
      ["d) The school bus ______ five minutes ago.", ["has left", "left", "leaves", "will leave"], "left", "🚌"],
      ["e) Ali ______ already ______ his project model.", ["has / completed", "did / completed", "have / completed", "was / complete"], "has / completed", "🏗️"],
    ]
  ),

  m4Write(
    2,
    "English",
    "Tense Shifter: Simple Past → Present Perfect",
    "🔄",
    "Type the two-word Present Perfect verb (has/have + past participle) for the verb in brackets.",
    [
      ["a) Maryam ______ (finish) her geometry homework already.", "has finished", ["has finished"]],
      ["b) The students ______ (write) thank-you letters to the librarian.", "have written", ["have written"]],
      ["c) Rayan ______ (break) his previous running record today.", "has broken", ["has broken"]],
      ["d) We ______ (know) our neighbors for six years.", "have known", ["have known"]],
      ["e) Fatima ______ (choose) an astronomy topic for the fair.", "has chosen", ["has chosen"]],
    ]
  ),

  m4Mcq(
    3,
    "English",
    "Future Simple, Continuous & Perfect Tenses",
    "🚀",
    "Pick the exact future tense verb phrase that fits each context.",
    [
      ["a) At 10 o'clock tomorrow morning, our class ______ the planetarium.", ["visits", "will be visiting", "visited", "has visited"], "will be visiting", "🔭"],
      ["b) By Friday evening, the painters ______ the library walls.", ["will have painted", "painted", "paint", "have painted"], "will have painted", "🎨"],
      ["c) Wait! Your bag looks heavy—I ______ you carry it.", ["will help", "helped", "have helped", "am helped"], "will help", "🎒"],
      ["d) Next month, Zain ______ ten years old.", ["turns", "will turn", "has turned", "turned"], "will turn", "🎂"],
      ["e) By next June, she ______ English for five years.", ["will have studied", "studied", "is studying", "studies"], "will have studied", "📚"],
    ]
  ),

  m4Mcq(
    4,
    "English",
    "Active vs. Passive Voice Detective",
    "🔍",
    "Select the correct Passive Voice transformation or identify the voice.",
    [
      ["a) Active: 'The chef baked a chocolate cake.' → Passive:", ["A chocolate cake was baked by the chef.", "A chocolate cake baked the chef.", "A chocolate cake is baking by the chef.", "The chef was baked by a cake."], "A chocolate cake was baked by the chef.", "🎂"],
      ["b) Which sentence is written in Passive Voice?", ["Omar kicked the football.", "The window was repaired by the carpenter.", "Birds build nests in spring.", "Hina solved the riddle quickly."], "The window was repaired by the carpenter.", "🪟"],
      ["c) Active: 'Bees make sweet honey.' → Passive:", ["Sweet honey was made by bees.", "Sweet honey is made by bees.", "Sweet honey makes bees.", "Sweet honey has made bees."], "Sweet honey is made by bees.", "🍯"],
      ["d) Passive: 'The trophy was won by Team Falcon.' → Active:", ["Team Falcon won the trophy.", "Team Falcon wins the trophy.", "Team Falcon was winning the trophy.", "The trophy won Team Falcon."], "Team Falcon won the trophy.", "🏆"],
      ["e) 'Hundreds of saplings ______ every monsoon by volunteers.'", ["plant", "are planted", "planted", "have planting"], "are planted", "🌱"],
    ]
  ),

  m4Match(
    5,
    "English",
    "Match Active Sentences to Passive Voice",
    "🔗",
    "Draw a line matching each Active sentence on the left with its Passive partner on the right.",
    [
      ["Sara waters the plants daily.", "The plants are watered daily by Sara.", "🌿", "💧"],
      ["Ali wrote a clever poem.", "A clever poem was written by Ali.", "✍️", "📜"],
      ["The teacher will check the papers.", "The papers will be checked by the teacher.", "👩‍🏫", "✅"],
      ["Mechanics have fixed the engine.", "The engine has been fixed by mechanics.", "🔧", "🚗"],
      ["Alexander Fleming discovered penicillin.", "Penicillin was discovered by Alexander Fleming.", "🔬", "💊"],
    ]
  ),

  m4Write(
    6,
    "English",
    "Write the Passive Verb Phrase",
    "🖊️",
    "Complete each passive sentence using was/were/is/are + past participle of the verb in brackets.",
    [
      ["a) This wooden bridge ______ (build) fifty years ago.", "was built", ["was built"]],
      ["b) All library books ______ (arrange) alphabetically every day.", "are arranged", ["are arranged"]],
      ["c) The lost keys ______ (find) under the garden bench yesterday.", "were found", ["were found"]],
      ["d) English ______ (speak) in many countries around the world.", "is spoken", ["is spoken"]],
      ["e) Two gold medals ______ (award) to the relay runners.", "were awarded", ["were awarded"]],
    ]
  ),

  m4Mcq(
    7,
    "English",
    "Direct & Indirect (Reported) Speech",
    "💬",
    "Choose the properly converted Indirect Speech sentence.",
    [
      ["a) Bilal said, 'I am reading an adventure book.'", ["Bilal said that he was reading an adventure book.", "Bilal said that I am reading an adventure book.", "Bilal said that he is read an adventure book.", "Bilal told he reads an adventure book."], "Bilal said that he was reading an adventure book.", "📘"],
      ["b) Mother said to Hina, 'Finish your soup.'", ["Mother advised Hina to finish her soup.", "Mother said Hina finish your soup.", "Mother told to Hina finished soup.", "Mother asked Hina if finish soup."], "Mother advised Hina to finish her soup.", "🥣"],
      ["c) Zara said, 'We won the quiz match yesterday!'", ["Zara said that they had won the quiz match the previous day.", "Zara said that we win the quiz match yesterday.", "Zara said that they will win the quiz match.", "Zara told they win yesterday."], "Zara said that they had won the quiz match the previous day.", "🎯"],
      ["d) Teacher asked Omar, 'Where is your notebook?'", ["The teacher asked Omar where his notebook was.", "The teacher asked Omar where was his notebook.", "The teacher said Omar where is your notebook.", "The teacher told Omar where his notebook is."], "The teacher asked Omar where his notebook was.", "📓"],
      ["e) Dad said, 'The Earth revolves around the Sun.' (universal truth)", ["Dad said that the Earth revolves around the Sun.", "Dad said that the Earth revolved around the Sun.", "Dad told the Earth was revolving.", "Dad asked if the Earth revolved."], "Dad said that the Earth revolves around the Sun.", "🌍"],
    ]
  ),

  m4Match(
    8,
    "English",
    "Reported Speech Time & Pronoun Shifts",
    "🗣️",
    "Match each Direct Speech word on the left to how it changes in Indirect Speech on the right.",
    [
      ["'today'", "that day", "📅", "➡️"],
      ["'tomorrow'", "the next day", "🌅", "➡️"],
      ["'yesterday'", "the previous day", "⏮️", "➡️"],
      ["'now'", "then", "⌚", "➡️"],
      ["'here'", "there", "📍", "➡️"],
    ]
  ),

  m4Write(
    9,
    "English",
    "Indirect Speech Verb Backshift",
    "📝",
    "Type the missing reported verb so the Indirect Speech sentence is grammatically accurate.",
    [
      ["a) Direct: Ali said, 'I like mangoes.' → Ali said that he ______ mangoes.", "liked", ["liked"]],
      ["b) Direct: Sara said, 'I can swim fast.' → Sara said that she ______ swim fast.", "could", ["could"]],
      ["c) Direct: Zain said, 'I will call later.' → Zain said that he ______ call later.", "would", ["would"]],
      ["d) Direct: They said, 'We are ready.' → They said that they ______ ready.", "were", ["were"]],
      ["e) Direct: Ayesha said, 'I have baked cookies.' → Ayesha said that she ______ baked cookies.", "had", ["had"]],
    ]
  ),

  m4Mcq(
    10,
    "English",
    "Prepositions of Time & Duration",
    "⏰",
    "Use the word bank to choose the exact preposition of time.",
    [
      ["a) Grandfather has lived in this cottage ______ 1998.", ["since", "for", "during", "until"], "since", "🏠"],
      ["b) The astronauts trained ______ eighteen months before launch.", ["since", "for", "by", "at"], "for", "👨‍🚀"],
      ["c) Many owls stay awake ______ the night.", ["since", "during", "from", "by"], "during", "🦉"],
      ["d) Please submit your science poster ______ Wednesday morning.", ["for", "since", "by", "during"], "by", "📌"],
      ["e) Wait on the sidewalk ______ the traffic light turns green.", ["during", "since", "until", "for"], "until", "🚦"],
    ],
    { wordBank: ["since", "for", "during", "by", "until"] }
  ),

  m4Mcq(
    11,
    "English",
    "Prepositions of Place & Movement",
    "🧭",
    "Select the most accurate spatial preposition for each sentence.",
    [
      ["a) Divide these twelve dates equally ______ the two brothers.", ["among", "between", "through", "across"], "between", "🌴"],
      ["b) The teacher distributed the art brushes ______ all twenty students.", ["between", "among", "beneath", "against"], "among", "🖌️"],
      ["c) The express train zoomed ______ the dark mountain tunnel.", ["across", "through", "among", "between"], "through", "🚆"],
      ["d) A wooden ferry carried passengers ______ the wide river.", ["through", "across", "among", "inside"], "across", "⛴️"],
      ["e) A cool stream flowed quietly ______ the stone bridge.", ["beneath", "among", "between", "above"], "beneath", "🌉"],
    ],
    { wordBank: ["between", "among", "through", "across", "beneath"] }
  ),

  m4Mcq(
    12,
    "English",
    "Conjunctions & Dependent Clauses",
    "🧩",
    "Pick the conjunction that logically connects the two clauses.",
    [
      ["a) ______ it was raining lightly, the hikers continued up the trail.", ["Although", "Unless", "Because", "So that"], "Although", "🌧️"],
      ["b) Seeds will not sprout ______ they receive water and warmth.", ["although", "unless", "whereas", "since"], "unless", "🌱"],
      ["c) Speak clearly into the microphone ______ everyone in the hall can hear you.", ["unless", "although", "so that", "neither"], "so that", "🎤"],
      ["d) Cheetahs sprint in short bursts, ______ wolves can trot for miles.", ["unless", "whereas", "so that", "until"], "whereas", "🐆"],
      ["e) ______ Ali nor Bilal forgot to bring a compass.", ["Either", "Neither", "Both", "Whether"], "Neither", "🧭"],
    ],
    { wordBank: ["Although", "unless", "so that", "whereas", "Neither"] }
  ),

  m4Match(
    13,
    "English",
    "Combine Clauses into Complex Sentences",
    "🪢",
    "Match each first clause on the left with the logical subordinate clause on the right.",
    [
      ["We stayed indoors", "because a dust storm blew outside.", "🏡", "🌬️"],
      ["Pack a flashlight", "in case the camp trail gets dark.", "🔦", "⛺"],
      ["Although the puzzle looked tricky,", "Maryam solved it in four minutes.", "🧠", "✨"],
      ["You may borrow my ruler", "provided that you return it today.", "📏", "🤝"],
      ["As soon as the bell rang,", "the students lined up quietly.", "🔔", "🚶"],
    ]
  ),

  m4Write(
    14,
    "English",
    "Prefix Word Builder (un-, dis-, mis-, im-, pre-)",
    "🏗️",
    "Add the correct prefix (un, dis, mis, im, or pre) to form the opposite or new word.",
    [
      ["a) Not patient → ______ (add a prefix to 'patient')", "impatient", ["impatient"]],
      ["b) Spell a word wrongly → ______ (add a prefix to 'spell')", "misspell", ["misspell"]],
      ["c) Heat the oven beforehand → ______ (add a prefix to 'heat')", "preheat", ["preheat"]],
      ["d) Not agree with an idea → ______ (add a prefix to 'agree')", "disagree", ["disagree"]],
      ["e) Not fair or not equal → ______ (add a prefix to 'fair')", "unfair", ["unfair"]],
    ]
  ),

  m4Write(
    15,
    "English",
    "Suffix Word Builder (-ment, -tion, -ous, -able, -ness)",
    "🔤",
    "Transform the root word in brackets into the correct noun or adjective using a suffix.",
    [
      ["a) Their team showed great ______ (kind) to the new classmate.", "kindness", ["kindness"]],
      ["b) Thomas Edison's ______ (invent) changed home lighting forever.", "invention", ["invention"]],
      ["c) Climbing wet rocks without shoes is ______ (danger).", "dangerous", ["dangerous"]],
      ["d) Is tap water in this mountain village ______ (drink)?", "drinkable", ["drinkable"]],
      ["e) Everyone clapped after the principal's ______ (announce).", "announcement", ["announcement"]],
    ]
  ),

  m4Mcq(
    16,
    "English",
    "Idioms & Proverbs in Context",
    "💡",
    "Read each sentence carefully and pick what the idiom or proverb truly means.",
    [
      ["a) 'The math test was a piece of cake for Fatima.' What does 'a piece of cake' mean?", ["Something very easy", "A sweet dessert party", "Something impossible", "A messy mistake"], "Something very easy", "🍰"],
      ["b) 'Rayan decided to hit the books before Monday's exam.' What did Rayan do?", ["Study seriously", "Drop his books", "Return books to a shop", "Write a storybook"], "Study seriously", "📚"],
      ["c) Proverb: 'Actions speak louder than words.' means:", ["What you actually do matters more than promises", "Shouting helps people listen", "Actors have loud voices", "Never write letters"], "What you actually do matters more than promises", "🌟"],
      ["d) 'Zain accidentally let the cat out of the bag about the surprise party.' means:", ["Revealed a secret by mistake", "Lost his pet kitten", "Opened a grocery sack", "Cleaned his room"], "Revealed a secret by mistake", "🐱"],
      ["e) Proverb: 'A stitch in time saves nine.' means:", ["Fixing a small problem early prevents a bigger one later", "Sewing takes nine minutes", "Clocks need thread", "Wait until tomorrow"], "Fixing a small problem early prevents a bigger one later", "🧵"],
    ]
  ),

  m4Match(
    17,
    "English",
    "Match Idioms to Their Meanings",
    "🎭",
    "Connect each English idiom on the left with its real-world meaning on the right.",
    [
      ["Under the weather", "Feeling slightly sick or tired", "🌦️", "🤒"],
      ["Once in a blue moon", "Happening very rarely", "🌙", "⏳"],
      ["Break the ice", "Start a friendly conversation", "🧊", "😊"],
      ["Burn the midnight oil", "Work or study late into the night", "🕯️", "📖"],
      ["Hit the nail on the head", "Describe the exact right point", "🔨", "🎯"],
    ]
  ),

  m4Mcq(
    18,
    "English",
    "Error Spotting: Subject–Verb Agreement",
    "🩺",
    "Spot the grammatical error and choose the corrected sentence.",
    [
      ["a) Incorrect: 'Each of the players have a water bottle.'", ["Each of the players has a water bottle.", "Each of the players having a water bottle.", "Each of the player have water bottles.", "Each players has a water bottle."], "Each of the players has a water bottle.", "🥤"],
      ["b) Incorrect: 'The bouquet of red roses smell wonderful.'", ["The bouquet of red roses smells wonderful.", "The bouquet of red roses smelling wonderful.", "The bouquets of red rose smells wonderful.", "The bouquet of red roses are smelling."], "The bouquet of red roses smells wonderful.", "🌹"],
      ["c) Incorrect: 'Mathematics are my favorite school subject.'", ["Mathematics is my favorite school subject.", "Mathematics were my favorite school subject.", "Mathematics have been my favorite subjects.", "Mathematics be my favorite subject."], "Mathematics is my favorite school subject.", "📐"],
      ["d) Incorrect: 'Neither the coach nor the players was late.'", ["Neither the coach nor the players were late.", "Neither the coach nor the players is late.", "Neither the coach or players was late.", "Neither coach nor players be late."], "Neither the coach nor the players were late.", "⏱️"],
      ["e) Incorrect: 'The news about the flood were alarming.'", ["The news about the flood was alarming.", "The news about the flood have alarming.", "The news about the floods were alarm.", "The news are alarming."], "The news about the flood was alarming.", "📰"],
    ]
  ),

  m4Mcq(
    19,
    "English",
    "Error Spotting: Pronouns, Comparatives & Modifiers",
    "✏️",
    "Choose the grammatically clean, corrected version of each sentence.",
    [
      ["a) Incorrect: 'Me and Bilal built a solar oven.'", ["Bilal and I built a solar oven.", "Me and Bilal has built a solar oven.", "Bilal and me builds a solar oven.", "I and Bilal was building a solar oven."], "Bilal and I built a solar oven.", "☀️"],
      ["b) Incorrect: 'This telescope is more stronger than that one.'", ["This telescope is stronger than that one.", "This telescope is most strongest than that one.", "This telescope is more strong that one.", "This telescope stronger from that one."], "This telescope is stronger than that one.", "🔭"],
      ["c) Incorrect: 'She plays the violin very good.'", ["She plays the violin very well.", "She plays the violin more good.", "She play the violin very well.", "She playing the violin goodly."], "She plays the violin very well.", "🎻"],
      ["d) Incorrect: 'The dog wagged it's tail happily.'", ["The dog wagged its tail happily.", "The dog wagged its' tail happily.", "The dog wagging it's tail happily.", "The dog wagged it tail happily."], "The dog wagged its tail happily.", "🐕"],
      ["e) Incorrect: 'I didn't see nobody in the courtyard.'", ["I didn't see anybody in the courtyard.", "I didn't saw anybody in the courtyard.", "I haven't saw nobody in the courtyard.", "I no saw anybody in the courtyard."], "I didn't see anybody in the courtyard.", "🏫"],
    ]
  ),

  m4Write(
    20,
    "English",
    "Proofreader's Challenge: Fix the Wrong Word",
    "🧐",
    "Read the paragraph, then type ONLY the corrected single word that replaces each bracketed mistake.",
    [
      ["a) Replace [went] in 'Yesterday we have [went] to the museum' → have ______", "gone", ["gone"]],
      ["b) Replace [childrens] in 'All the [childrens] took notes' → ______", "children", ["children"]],
      ["c) Replace [an] in 'We saw [an] huge dinosaur skeleton' → ______", "a", ["a"]],
      ["d) Replace [quick] in 'Our guide explained fossils very [quick]' → ______", "quickly", ["quickly"]],
      ["e) Replace [their] in 'Every student wrote [their] own summary' (singular gender-neutral/his or her, or 'a') → write plural noun of 'summary': three ______", "summaries", ["summaries"]],
    ],
    {
      title: "Museum Field Trip Notes",
      emoji: "🏛️",
      text: "Careful writers proofread verb participles (go → went → gone), irregular plurals (child → children, summary → summaries), articles before consonant sounds (a huge), and adverbs (-ly).",
    }
  ),

  // ---------------- B. ADVANCED LOGIC & IQ BUILDING (SHEETS #21..#36) ----------------
  m4Mcq(
    21,
    "World & Logic",
    "IQ Number Series: Growing Differences",
    "🔢",
    "Find the hidden rule between terms and pick the next number in each sequence.",
    [
      ["a) 2, 6, 12, 20, 30, ______  (Hint: differences are +4, +6, +8, +10...)", ["38", "40", "42", "44"], "42", "🧠"],
      ["b) 3, 6, 12, 24, 48, ______", ["72", "84", "96", "108"], "96", "⚡"],
      ["c) 1, 4, 9, 16, 25, ______  (Perfect squares!)", ["30", "32", "36", "49"], "36", "🟦"],
      ["d) 100, 91, 82, 73, 64, ______", ["53", "54", "55", "56"], "55", "📉"],
      ["e) 1, 1, 2, 3, 5, 8, 13, ______  (Add the previous two terms!)", ["18", "20", "21", "24"], "21", "🐚"],
    ]
  ),

  m4Write(
    22,
    "World & Logic",
    "IQ Number Series: Direct Solve",
    "🎯",
    "Work out the pattern and type the missing number.",
    [
      ["a) 5, 11, 17, 23, 29, ______", "35", ["35", "thirty-five", "thirty five"]],
      ["b) 2, 5, 10, 17, 26, ______  (+3, +5, +7, +9, +11)", "37", ["37", "thirty-seven", "thirty seven"]],
      ["c) 81, 27, 9, 3, ______", "1", ["1", "one"]],
      ["d) 4, 9, 19, 39, ______  (Double and add 1 each step)", "79", ["79", "seventy-nine", "seventy nine"]],
      ["e) 1, 8, 27, 64, ______  (1³, 2³, 3³, 4³, 5³)", "125", ["125"]],
    ]
  ),

  m4Mcq(
    23,
    "World & Logic",
    "Alphanumeric Series (Letters + Numbers)",
    "🔠",
    "Track both the alphabet jump and the number jump to complete each code series.",
    [
      ["a) A1, C3, E5, G7, ______", ["H8", "I9", "J10", "I8"], "I9", "🔤"],
      ["b) Z26, X24, V22, T20, ______", ["S19", "R18", "Q17", "R19"], "R18", "🔡"],
      ["c) B2, E5, H8, K11, ______", ["M13", "N14", "O15", "L12"], "N14", "🧩"],
      ["d) A2, C6, E10, G14, ______", ["H16", "I18", "J20", "I16"], "I18", "💫"],
      ["e) A1, C3, F6, J10, ______  (Letter positions jump +2, +3, +4, +5)", ["N14", "O15", "P16", "M13"], "O15", "🏆"],
    ]
  ),

  m4Mcq(
    24,
    "World & Logic",
    "Deductive Grid Riddle: Who Is Taller?",
    "📏",
    "Read the 4 height clues in the box, line up all 5 children in order, and answer each question.",
    [
      ["a) Who is the TALLEST child of all five?", ["Ali", "Zain", "Sara", "Bilal"], "Zain", "🥇"],
      ["b) Who is the SHORTEST child of all five?", ["Bilal", "Sara", "Hina", "Ali"], "Hina", "🌱"],
      ["c) Who stands exactly in the MIDDLE (3rd tallest)?", ["Ali", "Sara", "Bilal", "Zain"], "Sara", "⚖️"],
      ["d) Who is taller than Sara but shorter than Zain?", ["Ali", "Bilal", "Hina", "Nobody"], "Ali", "🧍"],
      ["e) How many children are shorter than Sara?", ["1", "2", "3", "4"], "2", "🔢"],
    ],
    {
      passage: {
        title: "Clues: Playground Height Chart",
        emoji: "📏",
        text: "1) Ali is taller than Sara.  2) Sara is taller than Bilal.  3) Zain is taller than Ali.  4) Hina is shorter than Bilal.",
      },
    }
  ),

  m4Mcq(
    25,
    "World & Logic",
    "Deductive Grid Riddle: School Clubs",
    "♟️",
    "Use elimination on the clues below to deduce which student joined which club.",
    [
      ["a) Which club did Fatima join?", ["Chess", "Robotics", "Art", "Debate"], "Robotics", "🤖"],
      ["b) Which club did Omar join?", ["Art", "Debate", "Chess", "Robotics"], "Chess", "♟️"],
      ["c) Which club did Maryam join?", ["Art", "Chess", "Robotics", "Debate"], "Art", "🎨"],
      ["d) Which club did Rayan join?", ["Chess", "Art", "Debate", "Robotics"], "Debate", "🎙️"],
      ["e) Who uses gears and sensors in their club?", ["Omar", "Fatima", "Maryam", "Rayan"], "Fatima", "⚙️"],
    ],
    {
      passage: {
        title: "Clues: Four Students, Four Clubs",
        emoji: "🏫",
        text: "Omar, Fatima, Maryam, and Rayan each picked a different club: Robotics, Chess, Art, or Debate. 1) Fatima builds robots with sensors. 2) Omar plays on a 64-square board. 3) Rayan did NOT join Art.",
      },
    }
  ),

  m4Write(
    26,
    "World & Logic",
    "Deductive Tower Riddle: Five School Floors",
    "🏢",
    "Use the floor clues in the passage and type the exact floor number (1, 2, 3, 4, or 5).",
    [
      ["a) Which floor is the Library on?", "3", ["3", "three", "third", "floor 3"]],
      ["b) Which floor is the Science Lab on?", "5", ["5", "five", "fifth", "floor 5"]],
      ["c) Which floor is the Music Room on?", "1", ["1", "one", "first", "floor 1"]],
      ["d) Which floor is the Art Room on?", "4", ["4", "four", "fourth", "floor 4"]],
      ["e) Which floor is the Math Lab on?", "2", ["2", "two", "second", "floor 2"]],
    ],
    {
      title: "Clues: The 5-Floor Learning Tower",
      emoji: "🏢",
      text: "Floors are numbered 1 (ground) to 5 (top). • The Science Lab is on the very top floor (5). • The Music Room is on the ground floor (1). • The Library is dead center on Floor 3. • The Art Room is directly below the Science Lab. • The Math Lab takes the remaining floor.",
    }
  ),

  m4Write(
    27,
    "World & Logic",
    "Cipher Decoding: A=1, B=2, C=3 Code",
    "🔐",
    "Decode each number string using A=1, B=2, C=3 ... Z=26 and type the secret English word.",
    [
      ["a) 3 - 1 - 20 → ______", "cat", ["cat"]],
      ["b) 19 - 20 - 1 - 18 → ______", "star", ["star"]],
      ["c) 2 - 18 - 1 - 9 - 14 → ______", "brain", ["brain"]],
      ["d) 12 - 15 - 7 - 9 - 3 → ______", "logic", ["logic"]],
      ["e) 5 - 1 - 18 - 20 - 8 → ______", "earth", ["earth"]],
    ]
  ),

  m4Mcq(
    28,
    "World & Logic",
    "Caesar Shift Cipher (+1 & -1 Letter Code)",
    "🕵️",
    "Follow the shift rule in each clue to encode or decode the message.",
    [
      ["a) Rule: Shift each letter +1 forward (A→B, B→C). How is 'BOOK' coded?", ["CPPL", "ANNJ", "DPPM", "COOL"], "CPPL", "📕"],
      ["b) Rule: Shift +1 forward was used to make 'NBUIT'. Decode the original word (-1 back):", ["MUSIC", "MATHS", "MINDS", "MARKS"], "MATHS", "➗"],
      ["c) Rule: Shift each letter +2 forward (A→C, B→D). How is 'SUN' coded?", ["TVO", "UWP", "RTM", "VXQ"], "UWP", "☀️"],
      ["d) If 'COLD' is written backwards as 'DLOC', how is 'PLANET' written backwards?", ["TENALP", "TNEALP", "TEANLP", "PENALT"], "TENALP", "🪐"],
      ["e) Mirror Pair Code (A↔Z, B↔Y, C↔X). What does 'C - A - T' become?", ["X - Z - G", "X - Z - F", "D - B - U", "Y - A - H"], "X - Z - G", "🪞"],
    ]
  ),

  m4Match(
    29,
    "World & Logic",
    "Cipher Key & Decoded Word Match",
    "🗝️",
    "Use A=1, B=2 ... Z=26 to connect each number cipher on the left with its decoded word on the right.",
    [
      ["13 - 15 - 15 - 14", "MOON", "🌙", "✨"],
      ["18 - 9 - 22 - 5 - 18", "RIVER", "🏞️", "💧"],
      ["19 - 13 - 9 - 12 - 5", "SMILE", "😊", "💛"],
      ["20 - 18 - 21 - 20 - 8", "TRUTH", "⚖️", "🌟"],
      ["16 - 5 - 1 - 3 - 5", "PEACE", "🕊️", "🌿"],
    ]
  ),

  m4Mcq(
    30,
    "World & Logic",
    "Syllogisms & Logical Conclusions • Set 1",
    "⚖️",
    "Assume the two given statements are 100% true. Pick the ONLY conclusion that MUST follow.",
    [
      ["a) All mammals are warm-blooded. Whales are mammals. Therefore:", ["Whales live on land.", "Whales are warm-blooded.", "All warm-blooded animals are whales.", "Fish are mammals."], "Whales are warm-blooded.", "🐋"],
      ["b) All squares are rectangles. All rectangles have four right angles. Therefore:", ["All rectangles are squares.", "All squares have four right angles.", "Triangles are rectangles.", "No square has right angles."], "All squares have four right angles.", "📐"],
      ["c) No reptiles have feathers. All eagles have feathers. Therefore:", ["Some eagles are reptiles.", "No eagles are reptiles.", "All birds are eagles.", "Reptiles can fly."], "No eagles are reptiles.", "🦅"],
      ["d) Every library book has a barcode. This dictionary is a library book. Therefore:", ["This dictionary has a barcode.", "Every book in the world is a dictionary.", "Only dictionaries have barcodes.", "This dictionary is brand new."], "This dictionary has a barcode.", "📖"],
      ["e) All roses are flowers. Some flowers fade quickly. Can we be 100% certain ALL roses fade quickly?", ["Yes, definitely true", "No, it does not logically follow", "Only yellow roses fade", "No flowers ever fade"], "No, it does not logically follow", "🌹"],
    ]
  ),

  m4Mcq(
    31,
    "World & Logic",
    "True, False, or Cannot Tell? Deductive Logic",
    "🧭",
    "Judge each statement strictly from the facts given—never guess outside the clue!",
    [
      ["a) Fact: 'Every student in Room 4 speaks Urdu, and half of them also speak Arabic.' Bilal is in Room 4. Does Bilal speak Urdu?", ["True", "False", "Cannot Tell"], "True", "🗣️"],
      ["b) Using the same fact above: Bilal is in Room 4. Does Bilal definitely speak Arabic?", ["True", "False", "Cannot Tell"], "Cannot Tell", "🤔"],
      ["c) Fact: 'The museum is closed on Mondays and open all other days.' Today is Monday. Is the museum open?", ["True", "False", "Cannot Tell"], "False", "🏛️"],
      ["d) Fact: 'Box A is heavier than Box B, and Box B is heavier than Box C.' Is Box C heavier than Box A?", ["True", "False", "Cannot Tell"], "False", "📦"],
      ["e) Fact: 'If the solar panel gets sunlight, the garden lamp charges.' The garden lamp is charging, and no battery is plugged in. Did it get sunlight?", ["True", "False", "Cannot Tell"], "True", "☀️"],
    ]
  ),

  m4Mcq(
    32,
    "World & Logic",
    "Visual Matrix & Symbol Pattern Grids",
    "🎛️",
    "Spot the row-and-column rule in each 3×3 matrix and pick the missing corner tile.",
    [
      ["a) Row 1: 🔺 🔵 🟩 | Row 2: 🔵 🟩 🔺 | Row 3: 🟩 🔺 ?", ["🔺", "🔵", "🟩", "⭐"], "🔵", "🎛️"],
      ["b) Row 1: ⭐ (1), ⭐⭐ (2), ⭐⭐⭐ (3) | Row 2: 🌙🌙 (2), 🌙🌙🌙 (3), 🌙🌙🌙🌙 (4) | Row 3: ☀️☀️☀️ (3), ☀️☀️☀️☀️ (4), ?", ["3 suns", "4 suns", "5 suns", "6 suns"], "5 suns", "☀️"],
      ["c) Arrow rotation (+90° clockwise each step): ⬆️ → ➡️ → ⬇️ → ?", ["⬆️", "⬅️", "➡️", "⬇️"], "⬅️", "🔄"],
      ["d) Grid totals: [4, 6 → 10] | [7, 8 → 15] | [9, 12 → ?]", ["19", "20", "21", "22"], "21", "➕"],
      ["e) Grid products: [3, 4 → 12] | [5, 6 → 30] | [7, 8 → ?]", ["48", "54", "56", "64"], "56", "✖️"],
    ]
  ),

  m4Mcq(
    33,
    "World & Logic",
    "Odd-Rule-Out: Mathematical & Structural Rules",
    "🔎",
    "Three options follow one secret rule; find the single option that breaks the rule!",
    [
      ["a) Which number breaks the Prime Number rule? (2, 11, 17, 21, 29)", ["11", "17", "21", "29"], "21", "🔢"],
      ["b) Which word is NOT a palindrome (reads the same forwards and backwards)?", ["LEVEL", "RADAR", "CIVIC", "PLANET"], "PLANET", "🪞"],
      ["c) Which shape does NOT have straight polygon sides?", ["Hexagon", "Pentagon", "Oval", "Octagon"], "Oval", "⭕"],
      ["d) Which pair breaks the '× 3' relationship?", ["(4, 12)", "(7, 21)", "(9, 27)", "(8, 26)"], "(8, 26)", "🧮"],
      ["e) Which item is a measurement of MASS rather than LENGTH?", ["Kilometer", "Kilogram", "Centimeter", "Millimeter"], "Kilogram", "⚖️"],
    ]
  ),

  m4Mcq(
    34,
    "World & Logic",
    "Multi-Step Word Logic: Queues, Calendars & Handshakes",
    "🧠",
    "Think carefully step-by-step before tapping your answer—watch out for classic traps!",
    [
      ["a) In a single line, Sara is 6th from the front and 5th from the back. How many children are in the line?", ["10", "11", "12", "9"], "10", "🚶‍♀️"],
      ["b) If March 1st is a Tuesday, what day of the week is March 16th? (15 days later = 2 weeks + 1 day)", ["Tuesday", "Wednesday", "Thursday", "Monday"], "Wednesday", "📅"],
      ["c) Four chess players shake hands with every other player exactly once. How many handshakes happen in total?", ["4", "6", "8", "12"], "6", "🤝"],
      ["d) A snail climbs 3 m up a 10 m wall each day and slips down 2 m each night. On which DAY does it reach the top (10 m)?", ["Day 7", "Day 8", "Day 10", "Day 5"], "Day 8", "🐌"],
      ["e) A wooden log needs to be sawed into 6 pieces. Each cut takes 2 minutes. How many minutes do ALL cuts take? (5 cuts!)", ["12 minutes", "10 minutes", "8 minutes", "6 minutes"], "10 minutes", "🪵"],
    ]
  ),

  m4Write(
    35,
    "World & Logic",
    "Multi-Step Age & Number Logic Riddles",
    "⏳",
    "Solve each riddle and type the exact final number.",
    [
      ["a) Ali is 10 years old today, and his sister is half his age (5). When Ali turns 20, how old will his sister be?", "15", ["15", "fifteen"]],
      ["b) I am a 2-digit number. My tens digit is 3 more than my ones digit, and my ones digit is 4. What number am I?", "74", ["74", "seventy-four", "seventy four"]],
      ["c) Three consecutive numbers add up to 33 (10 + 11 + 12). What is the LARGEST of the three numbers?", "12", ["12", "twelve"]],
      ["d) A basket has apples and oranges totaling 24 fruits. There are twice as many apples as oranges. How many ORANGES are there?", "8", ["8", "eight"]],
      ["e) Every spider has 8 legs and every beetle has 6 legs. How many legs do 2 spiders and 3 beetles have altogether?", "34", ["34", "thirty-four", "thirty four"]],
    ]
  ),

  m4Mcq(
    36,
    "World & Logic",
    "Master IQ Grand Challenge",
    "👑",
    "Put all your deductive, spatial, and numerical reasoning skills together!",
    [
      ["a) Analogy: Book is to Author as Symphony is to ______.", ["Instrument", "Composer", "Audience", "Stage"], "Composer", "🎼"],
      ["b) Clock Angle: At exactly 3:00, what angle do the hour hand and minute hand form?", ["45°", "60°", "90°", "180°"], "90°", "🕒"],
      ["c) If 5 machines take 5 minutes to make 5 notebooks, how long does 1 machine take to make 1 notebook?", ["1 minute", "5 minutes", "10 minutes", "25 minutes"], "5 minutes", "⚙️"],
      ["d) You face North, turn 90° clockwise, then turn 180°. Which direction are you facing now?", ["East", "South", "West", "North"], "West", "🧭"],
      ["e) How many small 1×1 squares PLUS 2×2 squares PLUS the big 3×3 square exist inside a 3×3 grid? (9 + 4 + 1)", ["9", "13", "14", "16"], "14", "⊞"],
    ]
  ),

  // ------------------ C. MATH BRIDGE AGES 9–11 (SHEETS #37..#48) ------------------
  m4Mcq(
    37,
    "Math",
    "Multi-Step Money & Budgeting Problems",
    "💰",
    "Solve both steps carefully to pick the exact final amount.",
    [
      ["a) Omar buys 3 notebooks at Rs. 120 each and a pen for Rs. 80. How much change does he get from Rs. 500?", ["Rs. 40", "Rs. 60", "Rs. 80", "Rs. 140"], "Rs. 60", "💵"],
      ["b) Four friends share the cost of a Rs. 640 board game and a Rs. 160 puzzle equally. How much does EACH friend pay?", ["Rs. 180", "Rs. 200", "Rs. 220", "Rs. 240"], "Rs. 200", "🎲"],
      ["c) Sara saves Rs. 75 per week for 8 weeks, then spends Rs. 180 on a storybook. How much savings remain?", ["Rs. 400", "Rs. 420", "Rs. 450", "Rs. 520"], "Rs. 420", "🏦"],
      ["d) A box of 12 pencils costs Rs. 180. At the same rate, how much do 5 pencils cost?", ["Rs. 65", "Rs. 70", "Rs. 75", "Rs. 80"], "Rs. 75", "✏️"],
      ["e) Tickets cost $12 for adults and $7 for children. What is the total for 2 adults and 3 children?", ["$38", "$43", "$45", "$48"], "$45", "🎟️"],
    ]
  ),

  m4Write(
    38,
    "Math",
    "Multi-Step Distance, Speed & Grouping Problems",
    "🚴",
    "Calculate step-by-step and type the numerical answer (number only).",
    [
      ["a) A cyclist rides at 15 km/h for 3 hours, then rests and rides 12 km more. Total distance in km = ______", "57", ["57", "57 km"]],
      ["b) A bakery bakes 144 muffins and packs them into boxes of 6. If 9 boxes are sold, how many BOXES are left?", "15", ["15", "15 boxes"]],
      ["c) A school hall has 14 rows with 18 chairs in each row, plus 8 extra chairs on stage. Total chairs = ______", "260", ["260", "260 chairs"]],
      ["d) A water tank holds 500 liters. Two pipes pour in 35 L/min and 25 L/min together for 6 minutes. How many liters are still needed to fill it?", "140", ["140", "140 liters", "140 l"]],
      ["e) Zain read 24 pages on Monday, 31 on Tuesday, and 29 on Wednesday. What is his average pages per day?", "28", ["28", "28 pages"]],
    ]
  ),

  m4Mcq(
    39,
    "Math",
    "Order of Operations (BODMAS) & Remainders",
    "🧮",
    "Evaluate brackets, multiplication/division, then addition/subtraction!",
    [
      ["a) 18 + 6 × 4 − 10 = ______", ["86", "32", "42", "28"], "32", "➗"],
      ["b) (25 + 15) ÷ 8 + 7 = ______", ["10", "12", "14", "9"], "12", "🔢"],
      ["c) 72 ÷ (9 − 3) × 2 = ______", ["6", "16", "24", "18"], "24", "✨"],
      ["d) 125 scouts are placed into tents that hold 6 scouts each. How many TENTS are needed so nobody sleeps outside?", ["20", "21", "22", "19"], "21", "⛺"],
      ["e) When 89 is divided by 7, what is the REMAINDER?", ["3", "4", "5", "6"], "5", "📦"],
    ]
  ),

  m4Mcq(
    40,
    "Math",
    "Fractions & Decimals Comparison Bridge",
    "🍕",
    "Compare fractions and decimals carefully to select the accurate answer.",
    [
      ["a) Which value is GREATER: 3/4 or 0.7?", ["3/4 (which is 0.75)", "0.7 (which is 7/10)", "They are equal", "Cannot compare"], "3/4 (which is 0.75)", "⚖️"],
      ["b) Convert the improper fraction 17/5 into a mixed number:", ["2 2/5", "3 2/5", "3 1/5", "4 2/5"], "3 2/5", "🍰"],
      ["c) Add unlike fractions: 2/3 + 1/6 = ______", ["3/9", "1/2", "5/6", "4/6"], "5/6", "➕"],
      ["d) Which list orders the decimals from SMALLEST to LARGEST?", ["0.405, 0.45, 0.5, 0.54", "0.5, 0.45, 0.405, 0.54", "0.405, 0.5, 0.45, 0.54", "0.54, 0.5, 0.45, 0.405"], "0.405, 0.45, 0.5, 0.54", "📊"],
      ["e) What decimal equals 5/8?", ["0.58", "0.625", "0.65", "0.85"], "0.625", "🎯"],
    ]
  ),
];
