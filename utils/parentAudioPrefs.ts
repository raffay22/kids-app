"use client";

import { useEffect, useState } from "react";

export const BGM_VOLUME_KEY = "kids_app_bgm_volume";
export const SFX_VOLUME_KEY = "kids_app_sfx_volume";
export const APP_LANG_KEY = "kids_app_parent_lang";
export const REQUIRE_SPEAKING_KEY = "kids_app_require_speaking_before_next";
export const PARENT_PREFS_CHANGE_EVENT = "kids-app-parent-prefs-change";

export type ParentLanguage = "en" | "ur";

export type ParentAudioPrefs = {
  bgmVolume: number;
  sfxVolume: number;
  language: ParentLanguage;
  requireSpeakingBeforeNext: boolean;
};

export const DEFAULT_BGM_VOLUME = 65;
export const DEFAULT_SFX_VOLUME = 80;
export const DEFAULT_PARENT_LANGUAGE: ParentLanguage = "en";
export const DEFAULT_REQUIRE_SPEAKING = false;

export const DEFAULT_PARENT_AUDIO_PREFS: ParentAudioPrefs = {
  bgmVolume: DEFAULT_BGM_VOLUME,
  sfxVolume: DEFAULT_SFX_VOLUME,
  language: DEFAULT_PARENT_LANGUAGE,
  requireSpeakingBeforeNext: DEFAULT_REQUIRE_SPEAKING,
};

function clampVolume(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(100, Math.max(0, Math.round(value)));
}

function readStoredVolume(key: string, fallback: number): number {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw == null) return fallback;
    return clampVolume(Number(raw), fallback);
  } catch {
    return fallback;
  }
}

export function getBgmVolume(): number {
  return readStoredVolume(BGM_VOLUME_KEY, DEFAULT_BGM_VOLUME);
}

export function getSfxVolume(): number {
  return readStoredVolume(SFX_VOLUME_KEY, DEFAULT_SFX_VOLUME);
}

export function getBgmVolumeScale(): number {
  return getBgmVolume() / 100;
}

export function getSfxVolumeScale(): number {
  return getSfxVolume() / 100;
}

export function getParentLanguage(): ParentLanguage {
  if (typeof window === "undefined") return DEFAULT_PARENT_LANGUAGE;
  try {
    const raw = window.localStorage.getItem(APP_LANG_KEY);
    return raw === "ur" ? "ur" : "en";
  } catch {
    return DEFAULT_PARENT_LANGUAGE;
  }
}

export function getRequireSpeakingBeforeNext(): boolean {
  if (typeof window === "undefined") return DEFAULT_REQUIRE_SPEAKING;
  try {
    return window.localStorage.getItem(REQUIRE_SPEAKING_KEY) === "1";
  } catch {
    return DEFAULT_REQUIRE_SPEAKING;
  }
}

export function getParentAudioPrefs(): ParentAudioPrefs {
  return {
    bgmVolume: getBgmVolume(),
    sfxVolume: getSfxVolume(),
    language: getParentLanguage(),
    requireSpeakingBeforeNext: getRequireSpeakingBeforeNext(),
  };
}

export function applyParentLanguageDocumentAttrs(lang: ParentLanguage): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.parentLang = lang;
  document.documentElement.lang = lang === "ur" ? "ur" : "en-US";
}

function emitParentPrefsChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(PARENT_PREFS_CHANGE_EVENT, {
      detail: getParentAudioPrefs(),
    }),
  );
}

export function setBgmVolumePref(value: number): number {
  const clamped = clampVolume(value, DEFAULT_BGM_VOLUME);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(BGM_VOLUME_KEY, String(clamped));
    } catch {
      // ignore storage quota errors
    }
    emitParentPrefsChange();
  }
  return clamped;
}

export function setSfxVolumePref(value: number): number {
  const clamped = clampVolume(value, DEFAULT_SFX_VOLUME);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(SFX_VOLUME_KEY, String(clamped));
    } catch {
      // ignore storage quota errors
    }
    emitParentPrefsChange();
  }
  return clamped;
}

export function setParentLanguagePref(lang: ParentLanguage): ParentLanguage {
  const next: ParentLanguage = lang === "ur" ? "ur" : "en";
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(APP_LANG_KEY, next);
    } catch {
      // ignore storage quota errors
    }
    applyParentLanguageDocumentAttrs(next);
    emitParentPrefsChange();
  }
  return next;
}

export function setRequireSpeakingBeforeNextPref(enabled: boolean): boolean {
  const next = Boolean(enabled);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(REQUIRE_SPEAKING_KEY, next ? "1" : "0");
    } catch {
      // ignore storage quota errors
    }
    emitParentPrefsChange();
  }
  return next;
}

/** Reactive hook exposing parent BGM/SFX volume sliders, language & speaking-gate prefs. */
export function useParentAudioPrefs(): ParentAudioPrefs {
  const [prefs, setPrefs] = useState<ParentAudioPrefs>(DEFAULT_PARENT_AUDIO_PREFS);

  useEffect(() => {
    const sync = () => {
      const current = getParentAudioPrefs();
      setPrefs(current);
      applyParentLanguageDocumentAttrs(current.language);
    };
    sync();

    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<ParentAudioPrefs>).detail;
      if (detail) {
        setPrefs(detail);
      } else {
        sync();
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (
        !event.key ||
        event.key === BGM_VOLUME_KEY ||
        event.key === SFX_VOLUME_KEY ||
        event.key === APP_LANG_KEY ||
        event.key === REQUIRE_SPEAKING_KEY
      ) {
        sync();
      }
    };

    window.addEventListener(PARENT_PREFS_CHANGE_EVENT, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(PARENT_PREFS_CHANGE_EVENT, onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return prefs;
}
