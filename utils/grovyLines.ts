export type GrovyLineContext =
  | "enter_morning"
  | "enter_afternoon"
  | "enter_evening"
  | "tap"
  | "tap_surprise"
  | "placed_item"
  | "bought_item"
  | "streak_3"
  | "streak_7"
  | "streak_30"
  | "wish_set"
  | "wish_done"
  | "sleep_tap";

export const GROVY_LINES: Record<GrovyLineContext, readonly string[]> = {
  enter_morning: [
    "Good morning! Ready to play?",
    "Rise and shine, let's decorate!",
    "Good morning, superstar! Our house looks so sunny!",
  ],
  enter_afternoon: [
    "Hello, friend! I missed you.",
    "What shall we do today?",
    "Welcome home! Let's make our room super cozy!",
  ],
  enter_evening: [
    "Almost bedtime. Let's make it cozy.",
    "One last game before sleep?",
    "Cozy evening time! I love hanging out in our home.",
  ],
  tap: [
    "Hee hee, that tickles!",
    "Hello, best friend!",
    "You're my best friend!",
    "Rawr! Let's play together!",
  ],
  tap_surprise: [
    "Wheee! Super lion hop! Hee hee!",
    "Rawr! Look how high I can jump!",
  ],
  placed_item: [
    "Wow, so pretty!",
    "I love it there!",
    "What a cozy spot!",
    "Nice choice!",
  ],
  bought_item: [
    "A new treasure!",
    "Yay, you got it!",
    "Ooh, that will look amazing in our house!",
  ],
  streak_3: [
    "Three days in a row! You're amazing!",
    "Yay! A three day learning streak! High paw!",
  ],
  streak_7: [
    "A whole week! I'm so proud of you!",
    "Seven days in a row! You're a true champion!",
  ],
  streak_30: [
    "Thirty days! You're a superstar!",
    "Wow, thirty days of learning! You did it!",
  ],
  wish_set: [
    "Grovy would love a {item} today!",
    "Ooh, a {item} would look so cozy in here today!",
  ],
  wish_done: [
    "You found my wish! Thank you!",
    "Hooray! My wish came true! Thank you, best friend!",
  ],
  sleep_tap: ["Shh... Grovy is sleeping."],
};

let lastLinePicked = "";

/**
 * Picks a line from the context pool and NEVER repeats the last line used
 * (whenever the pool has more than 1 option).
 */
export function pickLine(
  context: GrovyLineContext,
  vars?: { item?: string },
): string {
  const pool = GROVY_LINES[context];
  if (!pool || pool.length === 0) return "Hello!";

  const candidates =
    pool.length > 1 ? pool.filter((line) => line !== lastLinePicked) : pool;
  const chosenTemplate =
    candidates[Math.floor(Math.random() * candidates.length)] ?? pool[0];

  lastLinePicked = chosenTemplate;
  if (vars?.item) {
    return chosenTemplate.replace("{item}", vars.item);
  }
  return chosenTemplate;
}
