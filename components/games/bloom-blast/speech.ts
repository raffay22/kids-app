/** Bloom Blast speech — uses shared kids speech so cancel/stop works app-wide. */

import { speakEnglish, stopKidsSpeech } from "@/utils/speech";

const ENCOURAGING_PRAISE = [
  "Awesome!",
  "Great!",
  "Nice!",
  "Good job!",
  "Well done!",
] as const;

let praiseIdx = 0;

/** Rotate lightly through short encouraging praise phrases (no "boom"). */
export function nextBloomPraise(): string {
  const word = ENCOURAGING_PRAISE[praiseIdx % ENCOURAGING_PRAISE.length]!;
  praiseIdx = (praiseIdx + 1) % ENCOURAGING_PRAISE.length;
  return word;
}

/** Normalize TTS-safe object label and pair with a short praise word. */
export function formatBloomPraiseLine(speakLabel: string, praise?: string): string {
  const raw = String(speakLabel || "").trim() || "Great match";
  // Chrome TTS often reads "Sun" as "Sunday" — keep sun phrasing clear & short.
  const safeLabel =
    /^(the\s+)?sun$/i.test(raw) || /^sunshine$/i.test(raw)
      ? "Bright sun"
      : raw.replace(/\.{2,}.*$/, "").trim();
  const suffix = praise ?? nextBloomPraise();
  return `${safeLabel}! ${suffix}`;
}

/** Speak one line; always cancels whatever was speaking first. */
export function speakBloomLine(text: string) {
  stopKidsSpeech();
  const line = String(text);
  // Chrome can replay the previous utterance if speak() runs in the same tick as cancel().
  if (typeof window !== "undefined") {
    window.setTimeout(() => {
      speakEnglish(line, { rate: 0.95, pitch: 1.2 });
    }, 50);
    return;
  }
  speakEnglish(line, { rate: 0.95, pitch: 1.2 });
}

/** Speak short object/target label + encouraging praise (never "boom"). */
export function speakBloomBoom(speakLabel: string, praise?: string) {
  speakBloomLine(formatBloomPraiseLine(speakLabel, praise));
}

/** Hard stop for leaving the game / hiding the tab. */
export function stopBloomSpeech() {
  stopKidsSpeech();
}
