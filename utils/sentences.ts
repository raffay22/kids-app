import { resolveSentenceMedia, type SentenceVectorKey } from "@/utils/sentenceMedia";

export type GrammarRole =
  | "subject"
  | "verb"
  | "object"
  | "modifier"
  | "connector"
  | "question";

export type SentenceToken = {
  word: string;
  role: GrammarRole;
};

export type TaggedWord = [word: string, role: GrammarRole];

export type TargetVocabulary = {
  word: string;
  meaning: string;
  icon_name: string;
};

/** 6 leveled stages covering Ages 4–12 (Levels 1–3 Free · Levels 4–6 Pro). */
export type SentenceLevel =
  | "level_1"
  | "level_2"
  | "level_3"
  | "level_4"
  | "level_5"
  | "level_6";

export type SentencePracticeMode = "build" | "bridge" | "type";

export type SentenceLevelMeta = {
  id: SentenceLevel;
  levelNumber: number;
  label: string;
  shortLabel: string;
  ages: string;
  blurb: string;
  defaultBlueprint: string;
  requiresPro: boolean;
  defaultMode: SentencePracticeMode;
};

export type SentenceRecord = {
  id: string;
  sentence_id: string;
  category: string;
  target_age_group: string;
  level: SentenceLevel;
  target_vocabulary: TargetVocabulary;
  full_sentence: string;
  blueprint: string;
  grammar_tip: string;
  tokens: SentenceToken[];
  distractor_tokens: SentenceToken[];
  word_bank_tokens: SentenceToken[];
  word_bank: string[];
  correct_order: string[];
  bridge_index: number;
  is_active: boolean;
  created_at?: string;
  lottie_url?: string | null;
  imageSrc?: string | null;
  videoSrc?: string | null;
  vectorKey?: SentenceVectorKey | null;
  emoji?: string | null;
};

export const GRAMMAR_ROLE_META: Record<
  GrammarRole,
  { label: string; pillClass: string; badgeClass: string }
> = {
  subject: {
    label: "Who",
    pillClass: "border-sky-400 bg-sky-100 text-sky-950",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
  },
  verb: {
    label: "Action",
    pillClass: "border-emerald-400 bg-emerald-100 text-emerald-950",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  object: {
    label: "What",
    pillClass: "border-indigo-400 bg-indigo-100 text-indigo-950",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  modifier: {
    label: "Detail",
    pillClass: "border-amber-400 bg-amber-100 text-amber-950",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-200",
  },
  connector: {
    label: "Bridge",
    pillClass: "border-purple-400 bg-purple-100 text-purple-950",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
  },
  question: {
    label: "Ask",
    pillClass: "border-rose-400 bg-rose-100 text-rose-950",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
  },
};

export const SENTENCE_LEVEL_ORDER: SentenceLevel[] = [
  "level_1",
  "level_2",
  "level_3",
  "level_4",
  "level_5",
  "level_6",
];

export const FREE_SENTENCE_LEVEL_COUNT = 3;
export const STARS_PER_SENTENCE = 2;

export const SENTENCE_LEVEL_META: Record<SentenceLevel, SentenceLevelMeta> = {
  level_1: {
    id: "level_1",
    levelNumber: 1,
    label: "Level 1 · Starter Words",
    shortLabel: "L1 · Starter",
    ages: "Ages 4–5",
    blurb: "Tiny 3–4 word Who + Action sentences",
    defaultBlueprint: "[Who] + [Action]",
    requiresPro: false,
    defaultMode: "build",
  },
  level_2: {
    id: "level_2",
    levelNumber: 2,
    label: "Level 2 · Daily Phrases",
    shortLabel: "L2 · Daily",
    ages: "Ages 5–6",
    blurb: "4–6 word routines with describing words",
    defaultBlueprint: "[Who] + [Action] + [Detail] + [What]",
    requiresPro: false,
    defaultMode: "build",
  },
  level_3: {
    id: "level_3",
    levelNumber: 3,
    label: "Level 3 · Questions & Places",
    shortLabel: "L3 · Ask & Place",
    ages: "Ages 6–7",
    blurb: "Prepositions, negatives & question order",
    defaultBlueprint: "[Ask] + [Action] + [Detail] + [What]",
    requiresPro: false,
    defaultMode: "build",
  },
  level_4: {
    id: "level_4",
    levelNumber: 4,
    label: "Level 4 · Time & Tenses",
    shortLabel: "L4 · Tenses",
    ages: "Ages 7–9",
    blurb: "Past, present & future time shifts",
    defaultBlueprint: "[Time] + [Who] + [Past/Future Action] + [What]",
    requiresPro: true,
    defaultMode: "build",
  },
  level_5: {
    id: "level_5",
    levelNumber: 5,
    label: "Level 5 · Clause Bridges",
    shortLabel: "L5 · Bridges",
    ages: "Ages 9–10",
    blurb: "Join 2 ideas with because, while & although",
    defaultBlueprint: "[Idea 1] + [Bridge] + [Idea 2]",
    requiresPro: true,
    defaultMode: "bridge",
  },
  level_6: {
    id: "level_6",
    levelNumber: 6,
    label: "Level 6 · Master Writer",
    shortLabel: "L6 · Master",
    ages: "Ages 10–12",
    blurb: "Complex writing with smart typing lab",
    defaultBlueprint: "[Bridge/Time] + [Idea 1] + [Idea 2] + [Detail]",
    requiresPro: true,
    defaultMode: "type",
  },
};

/** Single source of truth for Free (Levels 1–3) vs Pro (Levels 4–6) access. */
export function isSentenceLevelUnlocked(
  level: SentenceLevel,
  isPro: boolean,
  openAccess: boolean,
): boolean {
  const meta = SENTENCE_LEVEL_META[level];
  return meta.levelNumber <= FREE_SENTENCE_LEVEL_COUNT || isPro || openAccess;
}

export function pickDefaultBridgeIndex(tokens: SentenceToken[]): number {
  const byConnector = tokens.findIndex((t) => t.role === "connector");
  if (byConnector >= 0) return byConnector;
  const byQuestion = tokens.findIndex((t) => t.role === "question");
  if (byQuestion >= 0) return byQuestion;
  const byVerb = tokens.findIndex(
    (t, idx) => idx > 0 && t.role === "verb",
  );
  if (byVerb >= 0) return byVerb;
  return Math.max(0, Math.floor(tokens.length / 2));
}

export function makeSentence(opts: {
  id: string;
  level: SentenceLevel;
  category: string;
  word: string;
  meaning: string;
  sentence: string;
  blueprint: string;
  grammarTip: string;
  tokens: TaggedWord[];
  distractors?: TaggedWord[];
  bridgeIndex?: number;
}): SentenceRecord {
  const tokens: SentenceToken[] = opts.tokens.map(([word, role]) => ({
    word,
    role,
  }));
  const distractor_tokens: SentenceToken[] = (opts.distractors ?? []).map(
    ([word, role]) => ({ word, role }),
  );
  const correct_order = tokens.map((t) => t.word);
  const combined = [...tokens, ...distractor_tokens];

  const seed = opts.id.split("").reduce((n, c) => n + c.charCodeAt(0), 0);
  const word_bank_tokens = [...combined].sort((a, b) => {
    const ha = (a.word.charCodeAt(0) + seed) % 7;
    const hb = (b.word.charCodeAt(0) + seed) % 7;
    return ha - hb || a.word.localeCompare(b.word);
  });

  const media = resolveSentenceMedia(opts.sentence, opts.word);
  const meta = SENTENCE_LEVEL_META[opts.level];
  const rawBridge =
    typeof opts.bridgeIndex === "number"
      ? opts.bridgeIndex
      : pickDefaultBridgeIndex(tokens);
  const bridge_index = Math.max(0, Math.min(tokens.length - 1, rawBridge));

  return {
    id: opts.id,
    sentence_id: opts.id,
    category: opts.category,
    target_age_group: meta.ages,
    level: opts.level,
    target_vocabulary: {
      word: opts.word,
      meaning: opts.meaning,
      icon_name: "Sparkles",
    },
    full_sentence: opts.sentence,
    blueprint: opts.blueprint,
    grammar_tip: opts.grammarTip,
    tokens,
    distractor_tokens,
    word_bank_tokens,
    word_bank: word_bank_tokens.map((t) => t.word),
    correct_order,
    bridge_index,
    is_active: true,
    imageSrc: media.imageSrc ?? null,
    videoSrc: media.videoSrc ?? null,
    vectorKey: media.vectorKey ?? null,
    emoji: media.emoji ?? null,
  };
}

/** LEVEL 1 (FREE · Ages 4–5): 20 tiny 3–4 word starter sentences. */
export const LEVEL_1_SENTENCES: SentenceRecord[] = [
  makeSentence({
    id: "l1_01",
    level: "level_1",
    category: "Actions",
    word: "Run",
    meaning: "Move fast with your legs",
    sentence: "I am running",
    blueprint: "[Who] + [Helper] + [Action]",
    grammarTip: "Start with 'I', add 'am', then the action ending in -ing.",
    tokens: [["I", "subject"], ["am", "verb"], ["running", "verb"]],
    distractors: [["jumping", "verb"], ["sleep", "verb"]],
  }),
  makeSentence({
    id: "l1_02",
    level: "level_1",
    category: "Actions",
    word: "Jump",
    meaning: "Push up into the air",
    sentence: "I am jumping",
    blueprint: "[Who] + [Helper] + [Action]",
    grammarTip: "Use 'I am' before an action happening right now.",
    tokens: [["I", "subject"], ["am", "verb"], ["jumping", "verb"]],
    distractors: [["running", "verb"], ["apple", "object"]],
  }),
  makeSentence({
    id: "l1_03",
    level: "level_1",
    category: "Animals",
    word: "Cat",
    meaning: "A soft furry pet",
    sentence: "The cat sleeps",
    blueprint: "[Who] + [Action]",
    grammarTip: "One cat takes an -s on the action word: 'sleeps'.",
    tokens: [["The", "modifier"], ["cat", "subject"], ["sleeps", "verb"]],
    distractors: [["barks", "verb"], ["chair", "object"]],
  }),
  makeSentence({
    id: "l1_04",
    level: "level_1",
    category: "Animals",
    word: "Dog",
    meaning: "A friendly pet that barks",
    sentence: "The dog runs",
    blueprint: "[Who] + [Action]",
    grammarTip: "Put the animal first, then what it does.",
    tokens: [["The", "modifier"], ["dog", "subject"], ["runs", "verb"]],
    distractors: [["flies", "verb"], ["cup", "object"]],
  }),
  makeSentence({
    id: "l1_05",
    level: "level_1",
    category: "Animals",
    word: "Bird",
    meaning: "An animal with wings",
    sentence: "A bird flies",
    blueprint: "[Who] + [Action]",
    grammarTip: "Use 'A' before a single animal: 'A bird flies'.",
    tokens: [["A", "modifier"], ["bird", "subject"], ["flies", "verb"]],
    distractors: [["swims", "verb"], ["book", "object"]],
  }),
  makeSentence({
    id: "l1_06",
    level: "level_1",
    category: "Animals",
    word: "Fish",
    meaning: "A water animal with fins",
    sentence: "The fish swims",
    blueprint: "[Who] + [Action]",
    grammarTip: "Say who ('The fish') first, then the action ('swims').",
    tokens: [["The", "modifier"], ["fish", "subject"], ["swims", "verb"]],
    distractors: [["hops", "verb"], ["bed", "object"]],
  }),
  makeSentence({
    id: "l1_07",
    level: "level_1",
    category: "Food",
    word: "Apple",
    meaning: "A sweet crunchy fruit",
    sentence: "I eat apples",
    blueprint: "[Who] + [Action] + [What]",
    grammarTip: "Who ('I') -> Action ('eat') -> What ('apples').",
    tokens: [["I", "subject"], ["eat", "verb"], ["apples", "object"]],
    distractors: [["drink", "verb"], ["shoes", "object"]],
  }),
  makeSentence({
    id: "l1_08",
    level: "level_1",
    category: "Food",
    word: "Drink",
    meaning: "Sip water or milk",
    sentence: "I drink milk",
    blueprint: "[Who] + [Action] + [What]",
    grammarTip: "Put the drink right after the action 'drink'.",
    tokens: [["I", "subject"], ["drink", "verb"], ["milk", "object"]],
    distractors: [["eat", "verb"], ["hat", "object"]],
  }),
  makeSentence({
    id: "l1_09",
    level: "level_1",
    category: "Nature",
    word: "Sun",
    meaning: "The bright star in the sky",
    sentence: "The sun shines",
    blueprint: "[What] + [Action]",
    grammarTip: "A single sun takes an -s: 'The sun shines'.",
    tokens: [["The", "modifier"], ["sun", "subject"], ["shines", "verb"]],
    distractors: [["sleeps", "verb"], ["spoon", "object"]],
  }),
  makeSentence({
    id: "l1_10",
    level: "level_1",
    category: "Nature",
    word: "Rain",
    meaning: "Water drops from clouds",
    sentence: "Rain falls down",
    blueprint: "[What] + [Action] + [Where]",
    grammarTip: "Action first ('falls'), then direction ('down').",
    tokens: [["Rain", "subject"], ["falls", "verb"], ["down", "modifier"]],
    distractors: [["climbs", "verb"], ["car", "object"]],
  }),
  makeSentence({
    id: "l1_11",
    level: "level_1",
    category: "Play",
    word: "Ball",
    meaning: "A round toy to kick or throw",
    sentence: "Kick the ball",
    blueprint: "[Action] + [What]",
    grammarTip: "Action-first sentences give a friendly instruction!",
    tokens: [["Kick", "verb"], ["the", "modifier"], ["ball", "object"]],
    distractors: [["drink", "verb"], ["tree", "object"]],
  }),
  makeSentence({
    id: "l1_12",
    level: "level_1",
    category: "Manners",
    word: "Smile",
    meaning: "A happy curve on your face",
    sentence: "We can smile",
    blueprint: "[Who] + [Helper] + [Action]",
    grammarTip: "'We' can describe you and your friends together!",
    tokens: [["We", "subject"], ["can", "verb"], ["smile", "verb"]],
    distractors: [["table", "object"], ["bark", "verb"]],
  }),
  makeSentence({
    id: "l1_13",
    level: "level_1",
    category: "Actions",
    word: "Clap",
    meaning: "Tap your hands together",
    sentence: "Clap your hands",
    blueprint: "[Action] + [Whose] + [What]",
    grammarTip: "Start with the action 'Clap', then 'your hands'.",
    tokens: [["Clap", "verb"], ["your", "modifier"], ["hands", "object"]],
    distractors: [["ears", "object"], ["walk", "verb"]],
  }),
  makeSentence({
    id: "l1_14",
    level: "level_1",
    category: "Family",
    word: "Hug",
    meaning: "Hold someone with love",
    sentence: "I hug Mom",
    blueprint: "[Who] + [Action] + [Who]",
    grammarTip: "Names and 'Mom' start with a capital letter.",
    tokens: [["I", "subject"], ["hug", "verb"], ["Mom", "object"]],
    distractors: [["jump", "verb"], ["pencil", "object"]],
  }),
  makeSentence({
    id: "l1_15",
    level: "level_1",
    category: "Nature",
    word: "Tree",
    meaning: "A tall plant with leaves",
    sentence: "See the green tree",
    blueprint: "[Action] + [Detail] + [What]",
    grammarTip: "Color words like 'green' come right before the thing ('tree').",
    tokens: [
      ["See", "verb"],
      ["the", "modifier"],
      ["green", "modifier"],
      ["tree", "object"],
    ],
    distractors: [["sing", "verb"], ["milk", "object"]],
  }),
  makeSentence({
    id: "l1_16",
    level: "level_1",
    category: "School",
    word: "Read",
    meaning: "Look at words in a book",
    sentence: "I read a book",
    blueprint: "[Who] + [Action] + [What]",
    grammarTip: "Put 'a' between 'read' and 'book'.",
    tokens: [
      ["I", "subject"],
      ["read", "verb"],
      ["a", "modifier"],
      ["book", "object"],
    ],
    distractors: [["kick", "verb"], ["grass", "object"]],
  }),
  makeSentence({
    id: "l1_17",
    level: "level_1",
    category: "Actions",
    word: "Wave",
    meaning: "Move your hand to say hello",
    sentence: "I wave hello",
    blueprint: "[Who] + [Action] + [Greeting]",
    grammarTip: "'I' -> action 'wave' -> greeting 'hello'.",
    tokens: [["I", "subject"], ["wave", "verb"], ["hello", "object"]],
    distractors: [["chair", "object"], ["sleep", "verb"]],
  }),
  makeSentence({
    id: "l1_18",
    level: "level_1",
    category: "Play",
    word: "Sing",
    meaning: "Make music with your voice",
    sentence: "She sings loudly",
    blueprint: "[Who] + [Action] + [How]",
    grammarTip: "Words ending in -ly tell HOW an action happens.",
    tokens: [["She", "subject"], ["sings", "verb"], ["loudly", "modifier"]],
    distractors: [["blue", "modifier"], ["desk", "object"]],
  }),
  makeSentence({
    id: "l1_19",
    level: "level_1",
    category: "Actions",
    word: "Sleep",
    meaning: "Rest with eyes closed",
    sentence: "Baby is sleeping",
    blueprint: "[Who] + [Helper] + [Action]",
    grammarTip: "Use 'is' for one person, plus the -ing action word.",
    tokens: [["Baby", "subject"], ["is", "verb"], ["sleeping", "verb"]],
    distractors: [["running", "verb"], ["kite", "object"]],
  }),
  makeSentence({
    id: "l1_20",
    level: "level_1",
    category: "School",
    word: "Draw",
    meaning: "Make pictures with a pencil",
    sentence: "He draws stars",
    blueprint: "[Who] + [Action] + [What]",
    grammarTip: "With 'He' or 'She', add -s to 'draw' -> 'draws'.",
    tokens: [["He", "subject"], ["draws", "verb"], ["stars", "object"]],
    distractors: [["eats", "verb"], ["cloud", "object"]],
  }),
];

/** LEVEL 2 (FREE · Ages 5–6): 20 daily-routine sentences with describing words. */
export const LEVEL_2_SENTENCES: SentenceRecord[] = [
  makeSentence({
    id: "l2_01",
    level: "level_2",
    category: "Morning",
    word: "Brush",
    meaning: "Clean teeth with a toothbrush",
    sentence: "I brush my teeth early",
    blueprint: "[Who] + [Action] + [What] + [When]",
    grammarTip: "Time words like 'early' sound smooth at the end!",
    tokens: [
      ["I", "subject"],
      ["brush", "verb"],
      ["my", "modifier"],
      ["teeth", "object"],
      ["early", "modifier"],
    ],
    distractors: [["shoes", "object"], ["sleep", "verb"]],
  }),
  makeSentence({
    id: "l2_02",
    level: "level_2",
    category: "Health",
    word: "Wash",
    meaning: "Clean with soap and water",
    sentence: "We wash dirty hands",
    blueprint: "[Who] + [Action] + [Detail] + [What]",
    grammarTip: "Describing word ('dirty') goes right before the noun ('hands').",
    tokens: [
      ["We", "subject"],
      ["wash", "verb"],
      ["dirty", "modifier"],
      ["hands", "object"],
    ],
    distractors: [["eat", "verb"], ["pillow", "object"]],
  }),
  makeSentence({
    id: "l2_03",
    level: "level_2",
    category: "Family",
    word: "Cook",
    meaning: "Make warm food in the kitchen",
    sentence: "Mom cooks warm soup",
    blueprint: "[Who] + [Action] + [Detail] + [What]",
    grammarTip: "Put 'warm' before 'soup' to describe what Mom makes.",
    tokens: [
      ["Mom", "subject"],
      ["cooks", "verb"],
      ["warm", "modifier"],
      ["soup", "object"],
    ],
    distractors: [["reads", "verb"], ["rocket", "object"]],
  }),
  makeSentence({
    id: "l2_04",
    level: "level_2",
    category: "School",
    word: "Write",
    meaning: "Form letters neatly on paper",
    sentence: "I write my full name",
    blueprint: "[Who] + [Action] + [Detail] + [What]",
    grammarTip: "'my' + describing word 'full' + noun 'name'.",
    tokens: [
      ["I", "subject"],
      ["write", "verb"],
      ["my", "modifier"],
      ["full", "modifier"],
      ["name", "object"],
    ],
    distractors: [["kick", "verb"], ["apple", "object"]],
  }),
  makeSentence({
    id: "l2_05",
    level: "level_2",
    category: "School",
    word: "Backpack",
    meaning: "A bag carried on your back",
    sentence: "My red bag is heavy",
    blueprint: "[Whose] + [Color] + [What] + [Link] + [Detail]",
    grammarTip: "Color ('red') goes before 'bag'; 'is heavy' tells about it.",
    tokens: [
      ["My", "modifier"],
      ["red", "modifier"],
      ["bag", "subject"],
      ["is", "verb"],
      ["heavy", "modifier"],
    ],
    distractors: [["are", "verb"], ["swim", "verb"]],
  }),
  makeSentence({
    id: "l2_06",
    level: "level_2",
    category: "Animals",
    word: "Bunny",
    meaning: "A soft hopping rabbit",
    sentence: "Two white bunnies hop away",
    blueprint: "[Count] + [Color] + [Who] + [Action] + [Where]",
    grammarTip: "Numbers come BEFORE colors: 'Two white bunnies'.",
    tokens: [
      ["Two", "modifier"],
      ["white", "modifier"],
      ["bunnies", "subject"],
      ["hop", "verb"],
      ["away", "modifier"],
    ],
    distractors: [["climbs", "verb"], ["purple", "modifier"]],
  }),
  makeSentence({
    id: "l2_07",
    level: "level_2",
    category: "Nature",
    word: "Flower",
    meaning: "A colorful garden bloom",
    sentence: "Yellow flowers bloom in spring",
    blueprint: "[Detail] + [What] + [Action] + [When]",
    grammarTip: "Use 'in' before seasons like 'spring'.",
    tokens: [
      ["Yellow", "modifier"],
      ["flowers", "subject"],
      ["bloom", "verb"],
      ["in", "connector"],
      ["spring", "modifier"],
    ],
    distractors: [["sleep", "verb"], ["spoon", "object"]],
  }),
  makeSentence({
    id: "l2_08",
    level: "level_2",
    category: "Play",
    word: "Play",
    meaning: "Have fun with toys or friends",
    sentence: "Friends play in the park",
    blueprint: "[Who] + [Action] + [Where]",
    grammarTip: "'in the park' tells WHERE friends play.",
    tokens: [
      ["Friends", "subject"],
      ["play", "verb"],
      ["in", "connector"],
      ["the", "modifier"],
      ["park", "object"],
    ],
    distractors: [["eats", "verb"], ["window", "object"]],
  }),
  makeSentence({
    id: "l2_09",
    level: "level_2",
    category: "Food",
    word: "Banana",
    meaning: "A soft yellow fruit",
    sentence: "Peel the sweet yellow banana",
    blueprint: "[Action] + [Size/Taste] + [Color] + [What]",
    grammarTip: "Put describing words ('sweet yellow') right before 'banana'.",
    tokens: [
      ["Peel", "verb"],
      ["the", "modifier"],
      ["sweet", "modifier"],
      ["yellow", "modifier"],
      ["banana", "object"],
    ],
    distractors: [["drive", "verb"], ["lamp", "object"]],
  }),
  makeSentence({
    id: "l2_10",
    level: "level_2",
    category: "Manners",
    word: "Share",
    meaning: "Let a friend have a turn",
    sentence: "Good kids share their toys",
    blueprint: "[Detail] + [Who] + [Action] + [What]",
    grammarTip: "Use 'their' when talking about more than one kid.",
    tokens: [
      ["Good", "modifier"],
      ["kids", "subject"],
      ["share", "verb"],
      ["their", "modifier"],
      ["toys", "object"],
    ],
    distractors: [["his", "modifier"], ["throws", "verb"]],
  }),
  makeSentence({
    id: "l2_11",
    level: "level_2",
    category: "School",
    word: "Teacher",
    meaning: "The person who helps you learn",
    sentence: "Our kind teacher reads stories",
    blueprint: "[Whose] + [Detail] + [Who] + [Action] + [What]",
    grammarTip: "Add -s to 'reads' because 'teacher' is one person.",
    tokens: [
      ["Our", "modifier"],
      ["kind", "modifier"],
      ["teacher", "subject"],
      ["reads", "verb"],
      ["stories", "object"],
    ],
    distractors: [["read", "verb"], ["shoes", "object"]],
  }),
  makeSentence({
    id: "l2_12",
    level: "level_2",
    category: "Travel",
    word: "Bus",
    meaning: "A big vehicle for many riders",
    sentence: "The school bus stops here",
    blueprint: "[Detail] + [What] + [Action] + [Where]",
    grammarTip: "Place words like 'here' go cleanly at the end.",
    tokens: [
      ["The", "modifier"],
      ["school", "modifier"],
      ["bus", "subject"],
      ["stops", "verb"],
      ["here", "modifier"],
    ],
    distractors: [["swims", "verb"], ["cup", "object"]],
  }),
  makeSentence({
    id: "l2_13",
    level: "level_2",
    category: "Animals",
    word: "Duck",
    meaning: "A bird that swims on ponds",
    sentence: "Five ducks swim across water",
    blueprint: "[Count] + [Who] + [Action] + [Where]",
    grammarTip: "'across' tells how the ducks move over the water.",
    tokens: [
      ["Five", "modifier"],
      ["ducks", "subject"],
      ["swim", "verb"],
      ["across", "connector"],
      ["water", "object"],
    ],
    distractors: [["swims", "verb"], ["carpet", "object"]],
  }),
  makeSentence({
    id: "l2_14",
    level: "level_2",
    category: "Play",
    word: "Paint",
    meaning: "Color pictures with a brush",
    sentence: "Sara paints a bright rainbow",
    blueprint: "[Who] + [Action] + [Detail] + [What]",
    grammarTip: "Name first ('Sara'), then 'paints', then what she made.",
    tokens: [
      ["Sara", "subject"],
      ["paints", "verb"],
      ["a", "modifier"],
      ["bright", "modifier"],
      ["rainbow", "object"],
    ],
    distractors: [["sleep", "verb"], ["hammer", "object"]],
  }),
  makeSentence({
    id: "l2_15",
    level: "level_2",
    category: "Nature",
    word: "Moon",
    meaning: "The glowing light in night sky",
    sentence: "The silver moon shines tonight",
    blueprint: "[Detail] + [What] + [Action] + [When]",
    grammarTip: "'tonight' tells WHEN the moon shines.",
    tokens: [
      ["The", "modifier"],
      ["silver", "modifier"],
      ["moon", "subject"],
      ["shines", "verb"],
      ["tonight", "modifier"],
    ],
    distractors: [["yesterday", "modifier"], ["barks", "verb"]],
  }),
  makeSentence({
    id: "l2_16",
    level: "level_2",
    category: "Family",
    word: "Dad",
    meaning: "Your father",
    sentence: "Dad fixes the broken bicycle",
    blueprint: "[Who] + [Action] + [Detail] + [What]",
    grammarTip: "'broken' describes the bicycle before 'fixes'!",
    tokens: [
      ["Dad", "subject"],
      ["fixes", "verb"],
      ["the", "modifier"],
      ["broken", "modifier"],
      ["bicycle", "object"],
    ],
    distractors: [["cookies", "object"], ["swims", "verb"]],
  }),
  makeSentence({
    id: "l2_17",
    level: "level_2",
    category: "Health",
    word: "Water",
    meaning: "Fresh clear drink we need daily",
    sentence: "Drink fresh water every day",
    blueprint: "[Action] + [Detail] + [What] + [How Often]",
    grammarTip: "'every day' fits cleanly at the end of a habit sentence.",
    tokens: [
      ["Drink", "verb"],
      ["fresh", "modifier"],
      ["water", "object"],
      ["every", "modifier"],
      ["day", "modifier"],
    ],
    distractors: [["eat", "verb"], ["stones", "object"]],
  }),
  makeSentence({
    id: "l2_18",
    level: "level_2",
    category: "Manners",
    word: "Thank",
    meaning: "Say thank you kindly",
    sentence: "We always say thank you",
    blueprint: "[Who] + [How Often] + [Action] + [Words]",
    grammarTip: "Words like 'always' go RIGHT BEFORE the action ('say').",
    tokens: [
      ["We", "subject"],
      ["always", "modifier"],
      ["say", "verb"],
      ["thank", "object"],
      ["you", "object"],
    ],
    distractors: [["never", "modifier"], ["jump", "verb"]],
  }),
  makeSentence({
    id: "l2_19",
    level: "level_2",
    category: "Play",
    word: "Kite",
    meaning: "A light toy flown in wind",
    sentence: "My colorful kite flies high",
    blueprint: "[Whose] + [Detail] + [What] + [Action] + [How]",
    grammarTip: "'high' comes after 'flies' to show how far up it goes!",
    tokens: [
      ["My", "modifier"],
      ["colorful", "modifier"],
      ["kite", "subject"],
      ["flies", "verb"],
      ["high", "modifier"],
    ],
    distractors: [["digs", "verb"], ["boots", "object"]],
  }),
  makeSentence({
    id: "l2_20",
    level: "level_2",
    category: "Actions",
    word: "Clean",
    meaning: "Tidy up toys and books",
    sentence: "Children tidy their neat room",
    blueprint: "[Who] + [Action] + [Whose] + [Detail] + [What]",
    grammarTip: "'Children' means more than one kid, so use 'tidy' (no -s).",
    tokens: [
      ["Children", "subject"],
      ["tidy", "verb"],
      ["their", "modifier"],
      ["neat", "modifier"],
      ["room", "object"],
    ],
    distractors: [["tidies", "verb"], ["ocean", "object"]],
  }),
];

/** LEVEL 3 (FREE · Ages 6–7): 20 sentences teaching prepositions, questions & negatives. */
export const LEVEL_3_SENTENCES: SentenceRecord[] = [
  makeSentence({
    id: "l3_01",
    level: "level_3",
    category: "Grammar Lab",
    word: "Where",
    meaning: "Question word asking about a place",
    sentence: "Where is my blue bag?",
    blueprint: "[Question] + [Helper] + [Detail] + [What]",
    grammarTip: "Questions put the helper 'is' BEFORE the subject ('my blue bag')!",
    tokens: [
      ["Where", "question"],
      ["is", "verb"],
      ["my", "modifier"],
      ["blue", "modifier"],
      ["bag", "object"],
    ],
    distractors: [["Who", "question"], ["are", "verb"]],
    bridgeIndex: 0,
  }),
  makeSentence({
    id: "l3_02",
    level: "level_3",
    category: "Grammar Lab",
    word: "Under",
    meaning: "Lower down beneath something",
    sentence: "The sleepy puppy hides under the chair",
    blueprint: "[Who] + [Action] + [Place Word] + [What]",
    grammarTip: "Place words like 'under' connect the action to the hiding spot.",
    tokens: [
      ["The", "modifier"],
      ["sleepy", "modifier"],
      ["puppy", "subject"],
      ["hides", "verb"],
      ["under", "connector"],
      ["the", "modifier"],
      ["chair", "object"],
    ],
    distractors: [["above", "connector"], ["flies", "verb"]],
    bridgeIndex: 4,
  }),
  makeSentence({
    id: "l3_03",
    level: "level_3",
    category: "Grammar Lab",
    word: "Does",
    meaning: "Helper verb for questions or negatives",
    sentence: "She does not like loud noise",
    blueprint: "[Who] + [Helper] + [Not] + [Action] + [What]",
    grammarTip: "Use 'does not' for he/she/it before the base action word ('like').",
    tokens: [
      ["She", "subject"],
      ["does", "verb"],
      ["not", "modifier"],
      ["like", "verb"],
      ["loud", "modifier"],
      ["noise", "object"],
    ],
    distractors: [["do", "verb"], ["likes", "verb"]],
    bridgeIndex: 1,
  }),
  makeSentence({
    id: "l3_04",
    level: "level_3",
    category: "School",
    word: "Between",
    meaning: "In the middle of two things",
    sentence: "Sit between your two best friends",
    blueprint: "[Action] + [Place Word] + [Detail] + [Who]",
    grammarTip: "Use 'between' for TWO people or things; 'among' for three or more.",
    tokens: [
      ["Sit", "verb"],
      ["between", "connector"],
      ["your", "modifier"],
      ["two", "modifier"],
      ["best", "modifier"],
      ["friends", "object"],
    ],
    distractors: [["under", "connector"], ["jumps", "verb"]],
    bridgeIndex: 1,
  }),
  makeSentence({
    id: "l3_05",
    level: "level_3",
    category: "Grammar Lab",
    word: "Do",
    meaning: "Helper word to start a yes/no question",
    sentence: "Do you hear the singing bird?",
    blueprint: "[Ask Helper] + [Who] + [Action] + [What]",
    grammarTip: "Yes/No questions with 'you' start with 'Do' before 'you'!",
    tokens: [
      ["Do", "question"],
      ["you", "subject"],
      ["hear", "verb"],
      ["the", "modifier"],
      ["singing", "modifier"],
      ["bird", "object"],
    ],
    distractors: [["Does", "question"], ["sleeping", "verb"]],
    bridgeIndex: 0,
  }),
  makeSentence({
    id: "l3_06",
    level: "level_3",
    category: "Family",
    word: "Kitchen",
    meaning: "Room where meals are cooked",
    sentence: "Grandma puts warm cookies on the plate",
    blueprint: "[Who] + [Action] + [What] + [Place Word] + [Where]",
    grammarTip: "Use 'on' when something rests right on top of a flat surface.",
    tokens: [
      ["Grandma", "subject"],
      ["puts", "verb"],
      ["warm", "modifier"],
      ["cookies", "object"],
      ["on", "connector"],
      ["the", "modifier"],
      ["plate", "object"],
    ],
    distractors: [["under", "connector"], ["swims", "verb"]],
    bridgeIndex: 4,
  }),
  makeSentence({
    id: "l3_07",
    level: "level_3",
    category: "Grammar Lab",
    word: "When",
    meaning: "Question word asking about time",
    sentence: "When does the school bus arrive?",
    blueprint: "[Question] + [Helper] + [Subject] + [Action]",
    grammarTip: "'When' asks about TIME, followed by helper 'does' + subject + base verb.",
    tokens: [
      ["When", "question"],
      ["does", "verb"],
      ["the", "modifier"],
      ["school", "modifier"],
      ["bus", "subject"],
      ["arrive", "verb"],
    ],
    distractors: [["Where", "question"], ["arrives", "verb"]],
    bridgeIndex: 0,
  }),
  makeSentence({
    id: "l3_08",
    level: "level_3",
    category: "Animals",
    word: "Behind",
    meaning: "At the back of something",
    sentence: "The shy turtle hides behind a rock",
    blueprint: "[Who] + [Action] + [Place Word] + [What]",
    grammarTip: "'behind' tells us the turtle is at the back side of the rock.",
    tokens: [
      ["The", "modifier"],
      ["shy", "modifier"],
      ["turtle", "subject"],
      ["hides", "verb"],
      ["behind", "connector"],
      ["a", "modifier"],
      ["rock", "object"],
    ],
    distractors: [["inside", "connector"], ["writes", "verb"]],
    bridgeIndex: 4,
  }),
  makeSentence({
    id: "l3_09",
    level: "level_3",
    category: "Grammar Lab",
    word: "Cannot",
    meaning: "Not able to do something",
    sentence: "Tiny penguins cannot fly in the sky",
    blueprint: "[Who] + [Cannot] + [Action] + [Where]",
    grammarTip: "Use the base verb ('fly') after 'cannot' — never 'flies'!",
    tokens: [
      ["Tiny", "modifier"],
      ["penguins", "subject"],
      ["cannot", "verb"],
      ["fly", "verb"],
      ["in", "connector"],
      ["the", "modifier"],
      ["sky", "object"],
    ],
    distractors: [["flies", "verb"], ["under", "connector"]],
    bridgeIndex: 2,
  }),
  makeSentence({
    id: "l3_10",
    level: "level_3",
    category: "Nature",
    word: "Beside",
    meaning: "Next to something",
    sentence: "Bright flowers grow beside the wooden fence",
    blueprint: "[What] + [Action] + [Place Word] + [Detail]",
    grammarTip: "'beside' means right next to something.",
    tokens: [
      ["Bright", "modifier"],
      ["flowers", "subject"],
      ["grow", "verb"],
      ["beside", "connector"],
      ["the", "modifier"],
      ["wooden", "modifier"],
      ["fence", "object"],
    ],
    distractors: [["inside", "connector"], ["grows", "verb"]],
    bridgeIndex: 3,
  }),
  makeSentence({
    id: "l3_11",
    level: "level_3",
    category: "Grammar Lab",
    word: "Why",
    meaning: "Question word asking for a reason",
    sentence: "Why do stars twinkle at night?",
    blueprint: "[Question] + [Helper] + [Who] + [Action] + [When]",
    grammarTip: "Plural nouns like 'stars' pair with 'do' in a question!",
    tokens: [
      ["Why", "question"],
      ["do", "verb"],
      ["stars", "subject"],
      ["twinkle", "verb"],
      ["at", "connector"],
      ["night", "modifier"],
    ],
    distractors: [["does", "verb"], ["in", "connector"]],
    bridgeIndex: 1,
  }),
  makeSentence({
    id: "l3_12",
    level: "level_3",
    category: "Manners",
    word: "Please",
    meaning: "Polite word when asking for help",
    sentence: "Could you please pass the green crayon?",
    blueprint: "[Polite Ask] + [Who] + [Please] + [Action] + [What]",
    grammarTip: "Starting with 'Could you please' makes any request super polite!",
    tokens: [
      ["Could", "question"],
      ["you", "subject"],
      ["please", "modifier"],
      ["pass", "verb"],
      ["the", "modifier"],
      ["green", "modifier"],
      ["crayon", "object"],
    ],
    distractors: [["kicks", "verb"], ["never", "modifier"]],
    bridgeIndex: 2,
  }),
  makeSentence({
    id: "l3_13",
    level: "level_3",
    category: "School",
    word: "Inside",
    meaning: "In an enclosed space",
    sentence: "Keep your sharp pencils inside the box",
    blueprint: "[Action] + [What] + [Place Word] + [Where]",
    grammarTip: "'inside' shows the pencils belong tucked within the box.",
    tokens: [
      ["Keep", "verb"],
      ["your", "modifier"],
      ["sharp", "modifier"],
      ["pencils", "object"],
      ["inside", "connector"],
      ["the", "modifier"],
      ["box", "object"],
    ],
    distractors: [["above", "connector"], ["drink", "verb"]],
    bridgeIndex: 4,
  }),
  makeSentence({
    id: "l3_14",
    level: "level_3",
    category: "Play",
    word: "Above",
    meaning: "Higher up over something",
    sentence: "A colorful kite floats above the tall trees",
    blueprint: "[What] + [Action] + [Place Word] + [Detail]",
    grammarTip: "'above' tells us the kite is higher than the tree tops.",
    tokens: [
      ["A", "modifier"],
      ["colorful", "modifier"],
      ["kite", "subject"],
      ["floats", "verb"],
      ["above", "connector"],
      ["the", "modifier"],
      ["tall", "modifier"],
      ["trees", "object"],
    ],
    distractors: [["below", "connector"], ["digs", "verb"]],
    bridgeIndex: 4,
  }),
  makeSentence({
    id: "l3_15",
    level: "level_3",
    category: "Daily Life",
    word: "Before",
    meaning: "Earlier in time than another action",
    sentence: "Wash your hands before eating dinner",
    blueprint: "[Action] + [What] + [Time Word] + [Next Action]",
    grammarTip: "'before' clearly marks which healthy habit comes first!",
    tokens: [
      ["Wash", "verb"],
      ["your", "modifier"],
      ["hands", "object"],
      ["before", "connector"],
      ["eating", "verb"],
      ["dinner", "object"],
    ],
    distractors: [["behind", "connector"], ["sleeping", "verb"]],
    bridgeIndex: 3,
  }),
  makeSentence({
    id: "l3_16",
    level: "level_3",
    category: "Grammar Lab",
    word: "Whose",
    meaning: "Question word asking who owns something",
    sentence: "Whose shiny water bottle is this?",
    blueprint: "[Question] + [Detail] + [What] + [Verb] + [This]",
    grammarTip: "Use 'Whose' right before the item to ask who owns it!",
    tokens: [
      ["Whose", "question"],
      ["shiny", "modifier"],
      ["water", "modifier"],
      ["bottle", "subject"],
      ["is", "verb"],
      ["this", "object"],
    ],
    distractors: [["Who", "question"], ["are", "verb"]],
    bridgeIndex: 0,
  }),
  makeSentence({
    id: "l3_17",
    level: "level_3",
    category: "Animals",
    word: "Through",
    meaning: "Moving in one side and out the other",
    sentence: "The speedy train zooms through a dark tunnel",
    blueprint: "[What] + [Action] + [Path Word] + [Detail]",
    grammarTip: "'through' shows moving right into and out of a tunnel.",
    tokens: [
      ["The", "modifier"],
      ["speedy", "modifier"],
      ["train", "subject"],
      ["zooms", "verb"],
      ["through", "connector"],
      ["a", "modifier"],
      ["dark", "modifier"],
      ["tunnel", "object"],
    ],
    distractors: [["above", "connector"], ["sleeps", "verb"]],
    bridgeIndex: 4,
  }),
  makeSentence({
    id: "l3_18",
    level: "level_3",
    category: "Grammar Lab",
    word: "Did",
    meaning: "Past-time helper for questions",
    sentence: "Did you finish all your reading today?",
    blueprint: "[Past Ask] + [Who] + [Base Action] + [What] + [When]",
    grammarTip: "In 'Did you ...' questions, keep the action in base form ('finish')!",
    tokens: [
      ["Did", "question"],
      ["you", "subject"],
      ["finish", "verb"],
      ["all", "modifier"],
      ["your", "modifier"],
      ["reading", "object"],
      ["today", "modifier"],
    ],
    distractors: [["finished", "verb"], ["Does", "question"]],
    bridgeIndex: 2,
  }),
  makeSentence({
    id: "l3_19",
    level: "level_3",
    category: "Nature",
    word: "And",
    meaning: "Connector that joins two similar ideas",
    sentence: "Warm sun and gentle rain help plants grow",
    blueprint: "[Thing 1] + [And] + [Thing 2] + [Action]",
    grammarTip: "Two subjects joined with 'and' take the plural verb 'help'!",
    tokens: [
      ["Warm", "modifier"],
      ["sun", "subject"],
      ["and", "connector"],
      ["gentle", "modifier"],
      ["rain", "subject"],
      ["help", "verb"],
      ["plants", "object"],
      ["grow", "verb"],
    ],
    distractors: [["helps", "verb"], ["or", "connector"]],
    bridgeIndex: 2,
  }),
  makeSentence({
    id: "l3_20",
    level: "level_3",
    category: "Daily Life",
    word: "But",
    meaning: "Connector showing a contrast",
    sentence: "The backpack looked small but held many books",
    blueprint: "[Idea 1] + [But] + [Opposite Idea]",
    grammarTip: "Use 'but' to join two surprising or contrasting facts.",
    tokens: [
      ["The", "modifier"],
      ["backpack", "subject"],
      ["looked", "verb"],
      ["small", "modifier"],
      ["but", "connector"],
      ["held", "verb"],
      ["many", "modifier"],
      ["books", "object"],
    ],
    distractors: [["because", "connector"], ["sleep", "verb"]],
    bridgeIndex: 4,
  }),
];

export const FREE_SENTENCE_DECK: SentenceRecord[] = [
  ...LEVEL_1_SENTENCES,
  ...LEVEL_2_SENTENCES,
  ...LEVEL_3_SENTENCES,
];

/** @deprecated Prefer LEVEL_1_SENTENCES .. LEVEL_3_SENTENCES */
export const FALLBACK_SENTENCES = LEVEL_2_SENTENCES;

let proDeckPromise: Promise<SentenceRecord[]> | null = null;
let proDeckCache: SentenceRecord[] | null = null;

export async function getSentencesByLevelAsync(
  level: SentenceLevel,
): Promise<SentenceRecord[]> {
  if (!SENTENCE_LEVEL_META[level].requiresPro) {
    return FREE_SENTENCE_DECK.filter((s) => s.level === level && s.is_active);
  }
  if (!proDeckCache) {
    if (!proDeckPromise) {
      proDeckPromise = import("@/utils/sentencesAdvanced").then((m) => {
        proDeckCache = m.PRO_SENTENCE_DECK;
        return proDeckCache;
      });
    }
    await proDeckPromise;
  }
  return (proDeckCache ?? []).filter((s) => s.level === level && s.is_active);
}

export function getFreeSentencesByLevel(level: SentenceLevel): SentenceRecord[] {
  return FREE_SENTENCE_DECK.filter((s) => s.level === level && s.is_active);
}

export function buildWordPills(
  wordBank: SentenceToken[],
): Array<{ id: string; word: string; role: GrammarRole }> {
  const counts = new Map<string, number>();
  return wordBank.map((token) => {
    const n = counts.get(token.word) ?? 0;
    counts.set(token.word, n + 1);
    return { id: `${token.word}-${n}`, word: token.word, role: token.role };
  });
}

export function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i]);
}

/* ——— Age-matched spelling forgiveness for Level 6 / Type It mode ——— */

export type TypedWordEval = {
  expected: string;
  typed: string;
  status: "match" | "typo" | "wrong" | "missing";
};

export type TypedSentenceEvaluation = {
  isCorrect: boolean;
  wordChecks: TypedWordEval[];
  extraWords: string[];
  hintMessage: string;
};

function cleanTokenForCompare(raw: string): string {
  return raw
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/^[.,!?;:"'()]+|[.,!?;:"'()]+$/g, "")
    .trim();
}

export function tokenizeTypedInput(raw: string): string[] {
  return raw
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .split(/\s+/)
    .map(cleanTokenForCompare)
    .filter(Boolean);
}

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array.from({ length: n + 1 }, () => 0),
  );
  for (let i = 0; i <= m; i++) dp[i]![0] = i;
  for (let j = 0; j <= n; j++) dp[0]![j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i]![j] = Math.min(
        dp[i - 1]![j]! + 1,
        dp[i]![j - 1]! + 1,
        dp[i - 1]![j - 1]! + cost,
      );
    }
  }
  return dp[m]![n]!;
}

/**
 * Evaluates typed sentence with age-friendly punctuation/quote/case forgiveness
 * and pinpoint typo/missing-word hints (zero harsh red-X states).
 */
export function evaluateTypedSentence(
  rawInput: string,
  correctOrder: string[],
): TypedSentenceEvaluation {
  const typedWords = tokenizeTypedInput(rawInput);
  const expectedWords = correctOrder.map(cleanTokenForCompare);

  const wordChecks: TypedWordEval[] = expectedWords.map((expected, idx) => {
    const typed = typedWords[idx] ?? "";
    if (!typed) {
      return { expected, typed: "", status: "missing" };
    }
    if (typed.toLowerCase() === expected.toLowerCase()) {
      return { expected, typed, status: "match" };
    }
    const maxDist = expected.length >= 5 ? 2 : 1;
    const dist = editDistance(typed.toLowerCase(), expected.toLowerCase());
    if (dist <= maxDist) {
      return { expected, typed, status: "typo" };
    }
    return { expected, typed, status: "wrong" };
  });

  const extraWords =
    typedWords.length > expectedWords.length
      ? typedWords.slice(expectedWords.length)
      : [];

  const allMatch =
    wordChecks.every((w) => w.status === "match") && extraWords.length === 0;

  if (allMatch) {
    return {
      isCorrect: true,
      wordChecks,
      extraWords,
      hintMessage: "Perfect sentence!",
    };
  }

  const firstTypoIdx = wordChecks.findIndex((w) => w.status === "typo");
  if (firstTypoIdx >= 0) {
    const w = wordChecks[firstTypoIdx]!;
    return {
      isCorrect: false,
      wordChecks,
      extraWords,
      hintMessage: `Almost! Check spelling on word #${firstTypoIdx + 1} ("${w.typed}" → "${w.expected}").`,
    };
  }

  const firstMissingIdx = wordChecks.findIndex((w) => w.status === "missing");
  if (firstMissingIdx >= 0) {
    return {
      isCorrect: false,
      wordChecks,
      extraWords,
      hintMessage: `Keep going — word #${firstMissingIdx + 1} is still missing!`,
    };
  }

  const firstWrongIdx = wordChecks.findIndex((w) => w.status === "wrong");
  if (firstWrongIdx >= 0) {
    return {
      isCorrect: false,
      wordChecks,
      extraWords,
      hintMessage: `Close! Check word #${firstWrongIdx + 1} — tap "Hear again" or switch to Word Bank anytime.`,
    };
  }

  return {
    isCorrect: false,
    wordChecks,
    extraWords,
    hintMessage: `Extra word${extraWords.length > 1 ? "s" : ""} at the end (${extraWords.join(" ")}).`,
  };
}

/* ——— Guest-first localStorage mastery store (syncs cleanly per child) ——— */

const MASTERY_STORAGE_KEY = "growva_sentences_mastery_v1";

export type SentenceMasteryMap = Partial<Record<SentenceLevel, string[]>>;
type MasteryStorePayload = Record<string, SentenceMasteryMap>;

function readMasteryStore(): MasteryStorePayload {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as MasteryStorePayload)
      : {};
  } catch {
    return {};
  }
}

function writeMasteryStore(store: MasteryStorePayload) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota/private mode errors
  }
}

function mergeMasteryMaps(
  base: SentenceMasteryMap | undefined,
  extra: SentenceMasteryMap | undefined,
): SentenceMasteryMap {
  const merged: SentenceMasteryMap = {};
  for (const lvl of SENTENCE_LEVEL_ORDER) {
    const set = new Set<string>([
      ...(base?.[lvl] ?? []),
      ...(extra?.[lvl] ?? []),
    ]);
    if (set.size > 0) merged[lvl] = Array.from(set);
  }
  return merged;
}

/**
 * Loads per-level mastered sentence IDs for the active child (or guest),
 * seamlessly folding guest completions into a signed-in child's bucket.
 */
export function loadSentenceMastery(childId?: string | null): SentenceMasteryMap {
  const store = readMasteryStore();
  const guestMap = store.guest;
  if (!childId) {
    return mergeMasteryMaps(guestMap, undefined);
  }
  const merged = mergeMasteryMaps(store[childId], guestMap);
  if (guestMap && Object.keys(guestMap).length > 0) {
    store[childId] = merged;
    delete store.guest;
    writeMasteryStore(store);
  }
  return merged;
}

/** Synchronously persists a mastered sentence ID before any network progress call. */
export function recordSentenceMastery(
  level: SentenceLevel,
  sentenceId: string,
  childId?: string | null,
): SentenceMasteryMap {
  const key = childId || "guest";
  const store = readMasteryStore();
  const current = store[key] ?? {};
  const existing = current[level] ?? [];
  if (!existing.includes(sentenceId)) {
    store[key] = {
      ...current,
      [level]: [...existing, sentenceId],
    };
    writeMasteryStore(store);
  }
  return store[key] ?? {};
}

/** Maps legacy basic/explorer/pro identifiers safely if needed. */
export function mapLegacySentenceLevel(raw: unknown): SentenceLevel {
  if (
    raw === "level_1" ||
    raw === "level_2" ||
    raw === "level_3" ||
    raw === "level_4" ||
    raw === "level_5" ||
    raw === "level_6"
  ) {
    return raw;
  }
  if (raw === "basic") return "level_1";
  if (raw === "explorer") return "level_2";
  if (raw === "pro") return "level_4";
  return "level_1";
}
