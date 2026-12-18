/** Shape Ninja speech — uses shared kids speech so parent prefs & tab cancel work app-wide. */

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
export function nextNinjaPraise(): string {
  const word = ENCOURAGING_PRAISE[praiseIdx % ENCOURAGING_PRAISE.length]!;
  praiseIdx = (praiseIdx + 1) % ENCOURAGING_PRAISE.length;
  return word;
}

/** Speak one line cleanly, canceling prior speech first and respecting parent TTS speed. */
export function speakBloomLine(text: string) {
  stopKidsSpeech();
  const line = String(text || "").trim();
  if (!line) return;
  if (typeof window !== "undefined") {
    window.setTimeout(() => {
      speakEnglish(line, { rate: 0.95, pitch: 1.18 });
    }, 45);
    return;
  }
  speakEnglish(line, { rate: 0.95, pitch: 1.18 });
}

/** Speak sliced item label paired with short encouraging praise (never "boom"). */
export function speakNinjaHit(label: string, customPraise?: string) {
  const cleanLabel = String(label || "").trim() || "Great match";
  const praise = customPraise ?? nextNinjaPraise();
  speakBloomLine(`${cleanLabel}! ${praise}`);
}

export function stopNinjaSpeech() {
  stopKidsSpeech();
}
