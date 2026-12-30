"use client";

import { resolveKidsMediaRate } from "@/utils/kidsPlaybackSpeed";
import { getSfxVolumeScale } from "@/utils/parentAudioPrefs";
import { getPhonicsAudioSrc } from "@/utils/phonics";
import {
  createEnglishUtterance,
  KIDS_STORY_PLAYBACK_RATE,
  registerBeforeSpeakHook,
  stopKidsSpeech,
} from "@/utils/speech";
import type { PhonicsCardMedia } from "@/utils/phonicsCatalog";

export type PhonicsVoiceHandlers = {
  onStart?: () => void;
  onEnded?: () => void;
};

let activeAudio: HTMLAudioElement | null = null;
let pendingSpeakTimer: number | null = null;
let playbackToken = 0;

function stopPhonicsAudioOnly() {
  playbackToken += 1;
  if (pendingSpeakTimer !== null) {
    if (typeof window !== "undefined") {
      window.clearTimeout(pendingSpeakTimer);
    }
    pendingSpeakTimer = null;
  }
  if (activeAudio) {
    activeAudio.onplay = null;
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    try {
      activeAudio.currentTime = 0;
    } catch {
      // ignore if media not yet seekable
    }
    activeAudio.src = "";
    activeAudio = null;
  }
}

// Mutual audio guard: if any TTS line starts speaking, stop active phonics audio immediately
registerBeforeSpeakHook(stopPhonicsAudioOnly);

export function stopPhonicsVoice() {
  stopPhonicsAudioOnly();
  stopKidsSpeech();
}

/**
 * Clean Montessori Hybrid Audio Flow (strictly 1-time playback):
 * 1. Immediately stops all Web Speech + active Audio so rapid taps never queue or repeat.
 * 2. Plays the pure human phoneme clip from `public/audio/phonics/` ONCE (respecting Parents Zone volume/mute).
 * 3. On `audio.onended`, speaks ONLY the clean `exampleWord` ONCE via Web Speech TTS.
 * 4. Gracefully falls back to speaking `exampleWord` ONCE via TTS if no clip exists or playback fails.
 */
export function playMontessoriPhonics(
  phonicsKey: string,
  exampleWord: string,
  handlers: PhonicsVoiceHandlers = {},
) {
  stopPhonicsVoice();
  const token = playbackToken;
  const volume = getSfxVolumeScale();
  const cleanWord = exampleWord.trim();

  // Respect Parents Zone mute setting (0%)
  if (volume <= 0) {
    handlers.onEnded?.();
    return;
  }

  handlers.onStart?.();

  const finish = () => {
    if (token !== playbackToken) return;
    activeAudio = null;
    handlers.onEnded?.();
  };

  let wordSpoken = false;
  const speakWordOnce = (delayMs = 0) => {
    if (wordSpoken || token !== playbackToken) return;
    wordSpoken = true;
    if (!cleanWord) {
      finish();
      return;
    }
    if (delayMs > 0 && typeof window !== "undefined") {
      pendingSpeakTimer = window.setTimeout(() => {
        pendingSpeakTimer = null;
        if (token !== playbackToken) return;
        speakScript(cleanWord, finish, volume);
      }, delayMs);
      return;
    }
    speakScript(cleanWord, finish, volume);
  };

  const clipSrc = getPhonicsAudioSrc(phonicsKey);
  if (clipSrc && typeof Audio !== "undefined") {
    const audio = new Audio(clipSrc);
    activeAudio = audio;
    audio.volume = volume;

    audio.onplay = () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };

    audio.onended = () => {
      if (token !== playbackToken) return;
      activeAudio = null;
      // Brief 180ms breath so the phoneme clip never overlaps the spoken example word
      speakWordOnce(180);
    };

    audio.onerror = () => {
      if (token !== playbackToken) return;
      activeAudio = null;
      speakWordOnce(0);
    };

    void audio.play().catch((err: unknown) => {
      if (token !== playbackToken) return;
      if (err instanceof DOMException && err.name === "AbortError") return;
      activeAudio = null;
      speakWordOnce(0);
    });
    return;
  }

  // Fallback when no .m4a clip exists
  speakWordOnce(0);
}

/** Play legacy phonics VO: English MP3 when present, else TTS (unless allowTts is false). */
export function playPhonicsVoice(
  media: PhonicsCardMedia | null,
  handlers: PhonicsVoiceHandlers = {},
  allowTts = true,
) {
  const script = media?.variation.elevenlabs_script;
  if (!script) return;

  stopPhonicsVoice();
  const token = playbackToken;
  const volume = getSfxVolumeScale();
  if (volume <= 0) {
    handlers.onEnded?.();
    return;
  }

  handlers.onStart?.();

  const finish = () => {
    if (token !== playbackToken) return;
    activeAudio = null;
    handlers.onEnded?.();
  };

  if (media?.localAudioSrc) {
    const audio = new Audio(media.localAudioSrc);
    activeAudio = audio;
    audio.volume = volume;
    const rate = resolveKidsMediaRate(KIDS_STORY_PLAYBACK_RATE);
    try {
      audio.playbackRate = rate;
      audio.defaultPlaybackRate = rate;
    } catch {
      // ignore
    }
    audio.onplay = () => {
      // Guarantee TTS is never speaking while native phonics MP3 plays
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
    audio.onended = finish;
    void audio.play().catch((err: unknown) => {
      // Ignore abort/superseded errors so cancelled MP3 never triggers overlapping TTS
      if (token !== playbackToken) return;
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (allowTts) {
        speakScript(script, finish, volume);
      } else {
        finish();
      }
    });
    return;
  }

  if (allowTts) {
    speakScript(script, finish, volume);
  } else {
    finish();
  }
}

function speakScript(script: string, onEnded: () => void, volume = 1) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnded();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = createEnglishUtterance(script, { rate: 0.85, pitch: 1.05 });
  utterance.volume = Math.min(1, Math.max(0, volume));
  utterance.onend = onEnded;
  utterance.onerror = onEnded;
  window.speechSynthesis.speak(utterance);
}
