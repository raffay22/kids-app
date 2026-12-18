"use client";

import { useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import {
  APP_LANG_KEY,
  PARENT_PREFS_CHANGE_EVENT,
  applyParentLanguageDocumentAttrs,
  getParentLanguage,
  type ParentAudioPrefs,
} from "@/utils/parentAudioPrefs";
import {
  getSensoryPrefs,
  setSensoryPrefs,
} from "@/utils/sensoryPrefs";

/** Syncs profile.reduce_motion and parent audio/language preferences on the root document. */
export default function SensoryBootstrap() {
  const { profile, loading } = useAuth();

  useEffect(() => {
    applyParentLanguageDocumentAttrs(getParentLanguage());

    const onParentPrefs = (event: Event) => {
      const detail = (event as CustomEvent<ParentAudioPrefs>).detail;
      applyParentLanguageDocumentAttrs(detail?.language ?? getParentLanguage());
    };

    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === APP_LANG_KEY) {
        applyParentLanguageDocumentAttrs(getParentLanguage());
      }
    };

    window.addEventListener(PARENT_PREFS_CHANGE_EVENT, onParentPrefs);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(PARENT_PREFS_CHANGE_EVENT, onParentPrefs);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    const local = getSensoryPrefs();
    // Apply data attribute immediately for CSS.
    document.documentElement.dataset.reducedMotion = local.reducedMotion
      ? "true"
      : "false";

    if (!profile) return;
    if (profile.reduce_motion && !local.reducedMotion) {
      setSensoryPrefs({ reducedMotion: true });
    }
  }, [loading, profile]);

  return null;
}
