/** Kids Web Speech — English only. */

import { resolveKidsMediaRate } from "@/utils/kidsPlaybackSpeed";
import { getSensoryTtsSpeed } from "@/utils/sensoryPrefs";

export const APP_SPEECH_LANG = "en-US" as const;
export const APP_SPEECH_LANG_FALLBACK = "en-GB" as const;

/**
 * Toddler-first speech pace (Khan Academy Kids style).
 * 1–2 year olds need slower, clearer delivery across phonics, games, and stories.
 */
export const KIDS_SPEECH_RATE = 0.72;
export const KIDS_SPEECH_PITCH = 1.05;

/** Playback for moral / story films so picture timing matches slower narration. */
export const KIDS_STORY_PLAYBACK_RATE = 0.88;

/** Default ElevenLabs `speed` for future moral-story VO (was 0.85). */
export const KIDS_ELEVENLABS_SPEED = 0.72;

/**
 * Keep intentional slow phonics; cap anything faster than the parent TTS slider
 * (or toddler default when slider matches).
 */
export function normalizeKidsSpeechRate(rate?: number): number {
  const parentCap = getSensoryTtsSpeed();
  const baseline = Math.min(KIDS_SPEECH_RATE, parentCap);
  if (rate == null || Number.isNaN(rate)) return baseline;
  const clamped = Math.min(Math.max(rate, 0.5), 1.2);
  // Honor explicit parent slider when callers pass sensory rate; otherwise stay toddler-soft.
  if (Math.abs(clamped - parentCap) < 0.001) return parentCap;
  return clamped <= baseline ? clamped : baseline;
}

export function normalizeKidsSpeechPitch(pitch?: number): number {
  if (pitch == null || Number.isNaN(pitch)) return KIDS_SPEECH_PITCH;
  return Math.min(Math.max(pitch, 0.8), 1.3);
}

function isEnglishVoice(voice: SpeechSynthesisVoice) {
  const lang = voice.lang.toLowerCase();
  return lang.startsWith("en-us") || lang.startsWith("en-gb") || lang.startsWith("en");
}

export function pickEnglishVoice(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | undefined {
  return (
    voices.find(
      (v) =>
        (v.name.includes("Google") ||
          v.name.includes("Natural") ||
          v.name.includes("Jenny") ||
          v.name.includes("Zira") ||
          v.name.includes("Samantha") ||
          v.name.includes("Aria")) &&
        v.lang.toLowerCase().startsWith("en"),
    ) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en-us")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("en-gb")) ??
    voices.find(isEnglishVoice)
  );
}

export function pickAppVoice(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | undefined {
  return pickEnglishVoice(voices);
}

export function createEnglishUtterance(
  text: string,
  options?: { rate?: number; pitch?: number },
): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = APP_SPEECH_LANG;
  utterance.rate = normalizeKidsSpeechRate(options?.rate);
  utterance.pitch = normalizeKidsSpeechPitch(options?.pitch);

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    const voices = window.speechSynthesis.getVoices();
    const voice = pickEnglishVoice(voices);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang.startsWith("en-GB")
        ? APP_SPEECH_LANG_FALLBACK
        : APP_SPEECH_LANG;
    }
  }

  return utterance;
}

let speakToken = 0;
let pendingVoiceTimer: number | null = null;
let pendingVoiceHandler: (() => void) | null = null;
const beforeSpeakHooks = new Set<() => void>();

/** Register a callback (e.g. external MP3 player) to stop before TTS speaks. */
export function registerBeforeSpeakHook(hook: () => void): () => void {
  beforeSpeakHooks.add(hook);
  return () => {
    beforeSpeakHooks.delete(hook);
  };
}

function notifyBeforeSpeak() {
  beforeSpeakHooks.forEach((hook) => {
    try {
      hook();
    } catch {
      // ignore hook errors
    }
  });
}

/** Stop any current or pending spoken line immediately (page leave / navigate). */
export function stopKidsSpeech() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  speakToken += 1;
  if (pendingVoiceTimer != null) {
    window.clearTimeout(pendingVoiceTimer);
    pendingVoiceTimer = null;
  }
  if (pendingVoiceHandler) {
    window.speechSynthesis.removeEventListener(
      "voiceschanged",
      pendingVoiceHandler,
    );
    pendingVoiceHandler = null;
  }
  try {
    window.speechSynthesis.cancel();
    // Chrome can get stuck paused after cancel — nudge it.
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}

/** Speak English text with the device English TTS voice. */
export function speakEnglish(
  text: string,
  options?: { rate?: number; pitch?: number },
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  notifyBeforeSpeak();
  const myToken = ++speakToken;

  const speakNow = () => {
    if (myToken !== speakToken) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = createEnglishUtterance(text, options);
      // Prevent Chrome from restarting the same utterance in a stuck loop.
      utterance.onend = () => {
        if (myToken !== speakToken) return;
        try {
          if (window.speechSynthesis.speaking) window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      };
      utterance.onerror = () => {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      // ignore speech failures — never block taps/navigation
    }
  };

  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    const runOnce = () => {
      if (myToken !== speakToken) return;
      if (pendingVoiceHandler) {
        window.speechSynthesis.removeEventListener(
          "voiceschanged",
          pendingVoiceHandler,
        );
        pendingVoiceHandler = null;
      }
      if (pendingVoiceTimer != null) {
        window.clearTimeout(pendingVoiceTimer);
        pendingVoiceTimer = null;
      }
      speakNow();
    };
    pendingVoiceHandler = runOnce;
    window.speechSynthesis.addEventListener("voiceschanged", runOnce);
    pendingVoiceTimer = window.setTimeout(runOnce, 150);
    return;
  }

  speakNow();
}

const URDU_SCRIPT_RE = /[\u0600-\u06FF]/;

function pickUrduVoice(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  return (
    voices.find((v) => v.lang.toLowerCase() === "ur-pk") ??
    voices.find((v) => v.lang.toLowerCase().startsWith("ur")) ??
    voices.find((v) => /urdu/i.test(v.name)) ??
    null
  );
}

/** Speak Urdu text only when an Urdu (`ur-PK` / `ur`) browser voice is installed; silently no-op otherwise. */
export function speakUrduIfAvailable(
  text: string,
  options?: { rate?: number; pitch?: number },
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  notifyBeforeSpeak();
  const myToken = ++speakToken;

  const speakNow = () => {
    if (myToken !== speakToken) return;
    try {
      const voices = window.speechSynthesis.getVoices();
      const voice = pickUrduVoice(voices);
      if (!voice) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang || "ur-PK";
      utterance.rate = normalizeKidsSpeechRate(options?.rate ?? 0.85);
      utterance.pitch = normalizeKidsSpeechPitch(options?.pitch ?? 1.0);
      utterance.onend = () => {
        if (myToken !== speakToken) return;
        try {
          if (window.speechSynthesis.speaking) window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      };
      utterance.onerror = () => {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      // ignore speech failures — never block taps/navigation
    }
  };

  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    const runOnce = () => {
      if (myToken !== speakToken) return;
      if (pendingVoiceHandler) {
        window.speechSynthesis.removeEventListener(
          "voiceschanged",
          pendingVoiceHandler,
        );
        pendingVoiceHandler = null;
      }
      if (pendingVoiceTimer != null) {
        window.clearTimeout(pendingVoiceTimer);
        pendingVoiceTimer = null;
      }
      speakNow();
    };
    pendingVoiceHandler = runOnce;
    window.speechSynthesis.addEventListener("voiceschanged", runOnce);
    pendingVoiceTimer = window.setTimeout(runOnce, 150);
    return;
  }

  speakNow();
}

/** Speak practice-sheet text: routes Urdu script cleanly to `speakUrduIfAvailable`, else `speakEnglish`. */
export function speakPracticeText(
  text: string,
  isUrdu?: boolean,
  options?: { rate?: number; pitch?: number },
) {
  if (isUrdu || URDU_SCRIPT_RE.test(text)) {
    speakUrduIfAvailable(text, options);
    return;
  }
  speakEnglish(text, options);
}

/** Apply toddler-friendly playback to video/audio (moral films + scene narration). */
export function applyKidsMediaPlaybackRate(
  el: HTMLMediaElement | null | undefined,
  rate: number = KIDS_STORY_PLAYBACK_RATE,
) {
  if (!el) return;
  try {
    const next = resolveKidsMediaRate(rate);
    el.playbackRate = next;
    el.defaultPlaybackRate = next;
  } catch {
    // some browsers reject extreme rates — ignore
  }
}
