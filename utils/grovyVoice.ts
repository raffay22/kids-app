"use client";

import { registerBeforeSpeakHook, stopKidsSpeech } from "@/utils/speech";

/**
 * Exact mapping from Grovy's spoken lines to real pre-generated ElevenLabs MP3 audio clips
 * in `/home/grovy/voice/*.mp3` — NEVER uses robotic browser speechSynthesis TTS!
 */
export const GROVY_ELEVENLABS_AUDIO_MAP: Record<string, string> = {
  "Good morning! Ready to play?": "/home/grovy/voice/enter-morning-1.mp3",
  "Rise and shine, let's decorate!": "/home/grovy/voice/enter-morning-2.mp3",
  "Good morning, superstar! Our house looks so sunny!":
    "/home/grovy/voice/enter-morning-3.mp3",
  "Hello, friend! I missed you.": "/home/grovy/voice/enter-afternoon-1.mp3",
  "What shall we do today?": "/home/grovy/voice/enter-afternoon-2.mp3",
  "Welcome home! Let's make our room super cozy!":
    "/home/grovy/voice/enter-afternoon-3.mp3",
  "Almost bedtime. Let's make it cozy.":
    "/home/grovy/voice/enter-evening-1.mp3",
  "One last game before sleep?": "/home/grovy/voice/enter-evening-2.mp3",
  "Cozy evening time! I love hanging out in our home.":
    "/home/grovy/voice/enter-evening-3.mp3",
  "Hee hee, that tickles!": "/home/grovy/voice/tap-1.mp3",
  "Hello, best friend!": "/home/grovy/voice/tap-2.mp3",
  "Hello!": "/home/grovy/voice/tap-2.mp3",
  "You're my best friend!": "/home/grovy/voice/tap-3.mp3",
  "Rawr! Let's play together!": "/home/grovy/voice/tap-4.mp3",
  "Wheee! Super lion hop! Hee hee!": "/home/grovy/voice/tap-surprise-1.mp3",
  "Rawr! Look how high I can jump!": "/home/grovy/voice/tap-surprise-2.mp3",
  "Wow, so pretty!": "/home/grovy/voice/placed-1.mp3",
  "I love it there!": "/home/grovy/voice/placed-2.mp3",
  "What a cozy spot!": "/home/grovy/voice/placed-3.mp3",
  "Nice choice!": "/home/grovy/voice/placed-4.mp3",
  "A new treasure!": "/home/grovy/voice/bought-1.mp3",
  "Yay, you got it!": "/home/grovy/voice/bought-2.mp3",
  "Ooh, that will look amazing in our house!":
    "/home/grovy/voice/bought-3.mp3",
  "Three days in a row! You're amazing!": "/home/grovy/voice/streak-3-1.mp3",
  "Yay! A three day learning streak! High paw!":
    "/home/grovy/voice/streak-3-2.mp3",
  "A whole week! I'm so proud of you!": "/home/grovy/voice/streak-7-1.mp3",
  "Seven days in a row! You're a true champion!":
    "/home/grovy/voice/streak-7-2.mp3",
  "Thirty days! You're a superstar!": "/home/grovy/voice/streak-30-1.mp3",
  "Wow, thirty days of learning! You did it!":
    "/home/grovy/voice/streak-30-2.mp3",
  "You found my wish! Thank you!": "/home/grovy/voice/wish-done-1.mp3",
  "Hooray! My wish came true! Thank you, best friend!":
    "/home/grovy/voice/wish-done-2.mp3",
  "Shh... Grovy is sleeping.": "/home/grovy/voice/sleep-tap-1.mp3",
  "Wheee! Look at me jump up here!": "/home/grovy/voice/jump-up.mp3",
  "Yay! I love hanging out right here!": "/home/grovy/voice/hang-out.mp3",
};

const audioCache = new Map<string, HTMLAudioElement>();
let activeGrovyAudio: HTMLAudioElement | null = null;
let queuedAutoplaySrc: string | null = null;
let unlockBound = false;

function getOrCreateAudio(src: string): HTMLAudioElement {
  const existing = audioCache.get(src);
  if (existing) return existing;
  const el = new Audio(src);
  el.preload = "auto";
  el.volume = 1.0;
  audioCache.set(src, el);
  return el;
}

export function preloadGrovyVoices() {
  if (typeof window === "undefined") return;
  const starterClips = [
    "/home/grovy/voice/tap-1.mp3",
    "/home/grovy/voice/tap-2.mp3",
    "/home/grovy/voice/tap-3.mp3",
    "/home/grovy/voice/tap-4.mp3",
    "/home/grovy/voice/placed-1.mp3",
    "/home/grovy/voice/jump-up.mp3",
  ];
  starterClips.forEach((src) => {
    const el = getOrCreateAudio(src);
    el.load();
  });
}

function bindFirstInteractionUnlock() {
  if (unlockBound || typeof window === "undefined") return;
  unlockBound = true;

  const unlock = () => {
    window.removeEventListener("pointerdown", unlock, true);
    window.removeEventListener("keydown", unlock, true);
    unlockBound = false;
    const pending = queuedAutoplaySrc;
    queuedAutoplaySrc = null;
    if (pending) {
      playSrcImmediate(pending);
    }
  };

  window.addEventListener("pointerdown", unlock, true);
  window.addEventListener("keydown", unlock, true);
}

function playSrcImmediate(src: string) {
  stopGrovyVoice();
  stopKidsSpeech();

  try {
    const audio = getOrCreateAudio(src);
    audio.currentTime = 0;
    audio.volume = 1.0;
    activeGrovyAudio = audio;
    audio.onended = () => {
      if (activeGrovyAudio === audio) activeGrovyAudio = null;
    };
    audio.onerror = () => {
      if (activeGrovyAudio === audio) activeGrovyAudio = null;
    };
    void audio.play().catch((err: unknown) => {
      if (
        err instanceof DOMException &&
        (err.name === "NotAllowedError" || err.message.includes("interact"))
      ) {
        // Browser blocked autoplay before first tap — play immediately on first pointerdown!
        queuedAutoplaySrc = src;
        bindFirstInteractionUnlock();
      }
    });
  } catch {
    // ignore audio playback errors
  }
}

export function stopGrovyVoice() {
  queuedAutoplaySrc = null;
  if (activeGrovyAudio) {
    activeGrovyAudio.onended = null;
    activeGrovyAudio.onerror = null;
    activeGrovyAudio.pause();
    try {
      activeGrovyAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeGrovyAudio = null;
  }
}

registerBeforeSpeakHook(stopGrovyVoice);

/**
 * Plays Grovy's real ElevenLabs voice MP3 (never browser speechSynthesis TTS!).
 * If called on initial page load before user gesture, automatically plays on first click/tap!
 */
export function playGrovyVoice(line: string) {
  if (typeof window === "undefined") return;
  const src =
    GROVY_ELEVENLABS_AUDIO_MAP[line] ?? "/home/grovy/voice/tap-2.mp3";
  playSrcImmediate(src);
}
