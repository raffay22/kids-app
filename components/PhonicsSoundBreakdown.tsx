"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ChevronLeft, ChevronRight, Mic } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useTTS } from "@/hooks/useTTS";
import PhonicsVideoCard from "@/components/PhonicsVideoCard";
import MotionPressable from "@/components/MotionPressable";
import SpeakBeforeNextPrompt from "@/components/SpeakBeforeNextPrompt";
import { useParentAudioPrefs } from "@/utils/parentAudioPrefs";
import {
  buildBlendsDigraphsDeck,
  buildPhonicsDeck,
  getSchemaMedia,
} from "@/utils/phonicsCatalog";
import { createClient } from "@/utils/supabase/client";
import { burstConfetti, playBoop, playDing } from "@/utils/celebrate";
import { handleGuestAward } from "@/utils/awardProgress";
import { logProgress } from "@/utils/logProgress";
import {
  BLENDS_ROUND_SIZE,
  FALLBACK_PHONICS,
  type PhonicsBlend,
} from "@/utils/phonics";
import {
  isInAdventureModeUrl,
  reportAdventureStepProgress,
  triggerAdventureStepComplete,
} from "@/utils/dailyAdventure";
import { playMontessoriPhonics, stopPhonicsVoice } from "@/utils/playPhonicsVoice";
import { formatPhonicsDisplay } from "@/utils/phonicsSounds";
import { triggerHaptic } from "@/utils/haptics";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const ADVENTURE_PHONICS_ROUND_SIZE = 5;
const BLENDS_ROUND_LABELS = [
  "Round 1 · Digraphs",
  "Round 2 · L & R Blends",
  "Round 3 · S & T Blends",
];

type PhonicsSoundBreakdownProps = {
  onBlendChange?: (blend: PhonicsBlend) => void;
};

export default function PhonicsSoundBreakdown({ onBlendChange }: PhonicsSoundBreakdownProps) {
  const { user } = useAuth();
  const { activeChild } = useActiveChild();
  const { speak } = useTTS();
  const { requireSpeakingBeforeNext } = useParentAudioPrefs();
  const { speechAvailable, isListening, isInitializingVosk, useVoskPath, initVosk, listen } =
    useSpeechRecognition();

  const [deckMode, setDeckMode] = useState<"basic" | "blends">("basic");
  const [blendsRound, setBlendsRound] = useState(0);
  const [isAdventureMode, setIsAdventureMode] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("deck") === "blends") {
      setDeckMode("blends");
    }
    setIsAdventureMode(params.get("adventure") === "1");
  }, []);
  const [basicDeck, setBasicDeck] = useState<PhonicsBlend[]>([]);
  const [blendsDeck, setBlendsDeck] = useState<PhonicsBlend[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showLetterPicker, setShowLetterPicker] = useState(false);
  const [spokenBlendId, setSpokenBlendId] = useState<string | null>(null);
  const [pendingNextDelta, setPendingNextDelta] = useState<number | null>(null);
  const [answeredCorrect, setAnsweredCorrect] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [advancingAdventure, setAdvancingAdventure] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("phonics_blends")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true });

        const rows = error || !data?.length ? FALLBACK_PHONICS : (data as PhonicsBlend[]);
        setBasicDeck(buildPhonicsDeck(rows));
        setBlendsDeck(buildBlendsDigraphsDeck(rows));
      } catch {
        setBasicDeck(buildPhonicsDeck(FALLBACK_PHONICS));
        setBlendsDeck(buildBlendsDigraphsDeck(FALLBACK_PHONICS));
      }
      setLoading(false);
    };
    void load();
  }, []);

  const totalBlendsRounds = Math.max(
    1,
    Math.ceil(blendsDeck.length / BLENDS_ROUND_SIZE),
  );

  // Bite-sized 5-card rounds for Blends & Digraphs (and 5-card mini-round in Today's Adventure Basic A–Z)
  const phonicsList = useMemo(() => {
    if (deckMode === "blends") {
      const start = blendsRound * BLENDS_ROUND_SIZE;
      return blendsDeck.slice(start, start + BLENDS_ROUND_SIZE);
    }
    if (isAdventureMode) {
      return basicDeck.slice(0, ADVENTURE_PHONICS_ROUND_SIZE);
    }
    return basicDeck;
  }, [basicDeck, blendsDeck, blendsRound, deckMode, isAdventureMode]);

  const current = phonicsList[currentIndex] ?? null;
  const displayBlend = current ? formatPhonicsDisplay(current.blend) : "";

  // Build 3 crisp answer choices ("Which sound starts <word>?") for active learning
  const soundChoices = useMemo(() => {
    if (!current) return [];
    const correctLabel = formatPhonicsDisplay(current.blend);
    const pool = deckMode === "blends" ? blendsDeck : basicDeck;
    const distractorLabels = Array.from(
      new Set(
        pool
          .map((item) => formatPhonicsDisplay(item.blend))
          .filter((label) => label !== correctLabel),
      ),
    );
    // Deterministic pick per card so options don't jump on re-render
    let seed = 0;
    for (let i = 0; i < current.id.length; i += 1) {
      seed = (seed * 31 + current.id.charCodeAt(i)) >>> 0;
    }
    const picked: string[] = [];
    if (distractorLabels.length > 0) {
      picked.push(distractorLabels[seed % distractorLabels.length]);
    }
    if (distractorLabels.length > 1) {
      let secondIdx = (seed + 3) % distractorLabels.length;
      if (distractorLabels[secondIdx] === picked[0]) {
        secondIdx = (secondIdx + 1) % distractorLabels.length;
      }
      picked.push(distractorLabels[secondIdx]);
    }
    const options = [correctLabel, ...picked];
    // Deterministic shuffle of the 3 buttons
    return options.sort((a, b) => {
      const ha = (seed + a.charCodeAt(0) * 17) % 97;
      const hb = (seed + b.charCodeAt(0) * 17) % 97;
      return ha - hb;
    });
  }, [basicDeck, blendsDeck, current, deckMode]);

  const switchDeckMode = useCallback((nextMode: "basic" | "blends") => {
    stopPhonicsVoice();
    setDeckMode(nextMode);
    setBlendsRound(0);
    setCurrentIndex(0);
    setFeedback(null);
    setShowLetterPicker(false);
    setPendingNextDelta(null);
    setSpokenBlendId(null);
    setAnsweredCorrect(false);
    setWrongChoice(null);
  }, []);

  const selectBlendsRound = useCallback((roundIdx: number) => {
    stopPhonicsVoice();
    setBlendsRound(roundIdx);
    setCurrentIndex(0);
    setFeedback(null);
    setPendingNextDelta(null);
    setSpokenBlendId(null);
    setAnsweredCorrect(false);
    setWrongChoice(null);
  }, []);

  useEffect(() => {
    if (current) onBlendChange?.(current);
  }, [current, onBlendChange]);

  useEffect(() => {
    if (isAdventureMode && phonicsList.length > 0) {
      reportAdventureStepProgress(currentIndex, phonicsList.length, "sounds");
    }
  }, [currentIndex, isAdventureMode, phonicsList.length]);

  const advance = useCallback(
    (delta: number, bypassSpeakGate = false) => {
      if (phonicsList.length === 0 || advancingAdventure) return;
      if (
        !bypassSpeakGate &&
        delta > 0 &&
        requireSpeakingBeforeNext &&
        current &&
        spokenBlendId !== current.id
      ) {
        setPendingNextDelta(delta);
        return;
      }
      stopPhonicsVoice();
      setPendingNextDelta(null);
      setSpokenBlendId(null);
      setAnsweredCorrect(false);
      setWrongChoice(null);

      // Finished the last card of the 5-card round!
      if (delta > 0 && currentIndex >= phonicsList.length - 1) {
        if (isAdventureMode || isInAdventureModeUrl()) {
          setAdvancingAdventure(true);
          burstConfetti();
          playDing();
          setFeedback("Round complete! Moving to Step 2 of Today's Adventure…");
          window.setTimeout(() => {
            triggerAdventureStepComplete();
          }, 750);
          return;
        }
        if (deckMode === "blends") {
          const nextRound = (blendsRound + 1) % totalBlendsRounds;
          setBlendsRound(nextRound);
          setCurrentIndex(0);
          setFeedback(`Awesome! Starting ${BLENDS_ROUND_LABELS[nextRound] ?? `Round ${nextRound + 1}`}!`);
          return;
        }
      }

      setCurrentIndex((prev) => (prev + delta + phonicsList.length) % phonicsList.length);
      setFeedback(null);
    },
    [
      advancingAdventure,
      blendsRound,
      current,
      currentIndex,
      deckMode,
      isAdventureMode,
      phonicsList.length,
      requireSpeakingBeforeNext,
      spokenBlendId,
      totalBlendsRounds,
    ],
  );

  const handleSelectSoundChoice = (choiceLabel: string) => {
    if (!current || answeredCorrect || advancingAdventure) return;
    triggerHaptic(25);
    stopPhonicsVoice();
    if (choiceLabel === displayBlend) {
      setWrongChoice(null);
      setAnsweredCorrect(true);
      burstConfetti();
      playDing();
      handleGuestAward({
        userId: user?.id,
        childId: activeChild?.id,
        deltaStars: 2,
        recordPractice: true,
      });
      if (user && activeChild) {
        void logProgress({
          user_id: user.id,
          child_id: activeChild.id,
          feature_route: "/phonics",
          attempt_type: "tap",
          target_word: current.blend,
          is_correct: true,
        });
      }
      setFeedback(`Correct! "${displayBlend}" is for ${current.example_word}! +2 Stars`);
      if (requireSpeakingBeforeNext && spokenBlendId !== current.id) {
        setPendingNextDelta(1);
        return;
      }
      window.setTimeout(() => {
        advance(1, true);
      }, 850);
    } else {
      setWrongChoice(choiceLabel);
      playBoop();
      setFeedback("Almost! Tap the card above to listen, then try again!");
    }
  };

  const currentRoundMatch = current?.variant_id?.match(/(\d+)$/);
  const currentRoundSuffix = currentRoundMatch ? currentRoundMatch[1] : null;

  const jumpToLetter = useCallback(
    (letter: string) => {
      const targetUpper = letter.toUpperCase();
      let idx = -1;
      if (currentRoundSuffix) {
        idx = phonicsList.findIndex(
          (row) =>
            row.letter.toUpperCase() === targetUpper &&
            row.variant_id?.endsWith(currentRoundSuffix),
        );
      }
      if (idx < 0) {
        idx = phonicsList.findIndex(
          (row) => row.letter.toUpperCase() === targetUpper,
        );
      }
      if (idx < 0) return;
      stopPhonicsVoice();
      setCurrentIndex(idx);
      setFeedback(null);
      setShowLetterPicker(false);
      speak(`Letter ${letter}`, 0.95);
    },
    [currentRoundSuffix, phonicsList, speak],
  );

  const availableLetters = new Set(
    phonicsList.map((row) => row.letter.toUpperCase()),
  );
  const activeLetter = current?.letter?.toUpperCase() ?? "";

  const handleCardTap = async () => {
    if (!current) return;

    void import("@/utils/stickers").then(
      ({ recordPhonicsSoundListenedForSticker }) =>
        recordPhonicsSoundListenedForSticker(current.letter, activeChild?.id),
    );

    if (
      handleGuestAward({
        userId: user?.id,
        childId: activeChild?.id,
        deltaStars: 0,
        recordPractice: true,
      })
    ) {
      return;
    }

    if (user && activeChild) {
      void logProgress({
        user_id: user.id,
        child_id: activeChild.id,
        feature_route: "/phonics",
        attempt_type: "tap",
        target_word: current.blend,
        is_correct: true,
      });
    }
  };

  const handleSpeechPractice = async () => {
    if (!current || !speechAvailable) return;
    stopPhonicsVoice();

    if (useVoskPath) {
      const ready = await initVosk();
      if (!ready) return;
    }

    setFeedback("Listening…");
    const { matched, transcript } = await listen(current.example_word);

    if (user && activeChild) {
      void logProgress({
        user_id: user.id,
        child_id: activeChild.id,
        feature_route: "/phonics",
        attempt_type: "speech",
        target_word: current.blend,
        is_correct: matched,
      });
    }

    if (matched) {
      handleGuestAward({
        userId: user?.id,
        childId: activeChild?.id,
        deltaStars: 2,
        recordPractice: true,
      });
      burstConfetti();
      playDing();
      speak("Wonderful!", 0.95);
      setSpokenBlendId(current.id);
      setFeedback(`Great echo: "${transcript}"`);
    } else {
      playBoop();
      setFeedback(transcript ? `Try again — heard "${transcript}"` : "Tap the card to hear it first!");
    }
  };

  if (loading) {
    return (
      <div className="glass-card p-6 text-center text-slate-600">Loading phonics sounds…</div>
    );
  }

  if (!current) {
    return (
      <div className="glass-card p-6 text-center text-slate-600">No phonics blends available.</div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Level switcher: Pure Beginner A–Z vs. Blends & Digraphs */}
      <div
        role="tablist"
        aria-label="Phonics level"
        className="flex flex-wrap items-center justify-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={deckMode === "basic"}
          onClick={() => switchDeckMode("basic")}
          className={`min-h-[44px] rounded-full border-2 px-4 py-1.5 text-sm font-extrabold transition ${
            deckMode === "basic"
              ? "border-violet-600 bg-violet-600 text-white shadow-md"
              : "border-violet-200 bg-white text-violet-700 hover:bg-violet-50"
          }`}
        >
          Basic A–Z · Pure Sounds
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={deckMode === "blends"}
          onClick={() => switchDeckMode("blends")}
          className={`min-h-[44px] rounded-full border-2 px-4 py-1.5 text-sm font-extrabold transition ${
            deckMode === "blends"
              ? "border-indigo-600 bg-indigo-600 text-white shadow-md"
              : "border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
          }`}
        >
          Blends &amp; Digraphs
        </button>
      </div>

      {/* 5-card round picker for Blends & Digraphs */}
      {deckMode === "blends" && totalBlendsRounds > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: totalBlendsRounds }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => selectBlendsRound(idx)}
              className={`rounded-full border px-3 py-1 text-xs font-extrabold transition ${
                blendsRound === idx
                  ? "border-indigo-600 bg-indigo-100 text-indigo-900 ring-2 ring-indigo-300"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {BLENDS_ROUND_LABELS[idx] ?? `Round ${idx + 1}`} (5)
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => advance(-1)}
          aria-label="Previous sound"
          className="kid-card flex h-14 w-14 items-center justify-center border-indigo-200 text-indigo-600"
        >
          <ChevronLeft className="h-7 w-7" aria-hidden />
        </motion.button>
        {deckMode === "basic" ? (
          <button
            type="button"
            onClick={() => setShowLetterPicker((open) => !open)}
            aria-expanded={showLetterPicker}
            aria-label={`Jump to a letter. Current letter ${activeLetter}`}
            className="rounded-full bg-violet-100 px-4 py-1.5 text-base font-extrabold text-violet-800 shadow ring-2 ring-violet-200 transition hover:bg-violet-200"
          >
            {currentRoundSuffix ? `Round ${currentRoundSuffix} · ` : ""}
            {activeLetter || "?"} · {currentIndex + 1} / {phonicsList.length}
            <span className="ml-2 text-xs font-bold uppercase tracking-wide text-violet-600">
              {showLetterPicker ? "Hide A–Z" : "Pick letter"}
            </span>
          </button>
        ) : (
          <span className="rounded-full bg-indigo-100 px-4 py-1.5 text-base font-extrabold text-indigo-800 shadow ring-2 ring-indigo-200">
            {displayBlend} · {currentIndex + 1} / {phonicsList.length}
          </span>
        )}
        <motion.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => advance(1)}
          aria-label="Next sound"
          className="kid-card flex h-14 w-14 items-center justify-center border-indigo-200 text-indigo-600"
        >
          <ChevronRight className="h-7 w-7" aria-hidden />
        </motion.button>
      </div>

      <AnimatePresence initial={false}>
        {deckMode === "basic" && showLetterPicker && (
          <motion.div
            key="letter-picker"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="kid-card space-y-3 border-violet-200 bg-gradient-to-br from-violet-50 via-white to-pink-50 p-3 sm:p-4">
              <p className="text-center text-sm font-bold text-violet-700">
                Jump to any letter
              </p>
              <div
                className="grid grid-cols-7 gap-2 sm:grid-cols-9 md:grid-cols-[repeat(13,minmax(0,1fr))]"
                role="listbox"
                aria-label="Alphabet letters"
              >
                {ALPHABET.map((letter) => {
                  const enabled = availableLetters.has(letter);
                  const selected = letter === activeLetter;
                  return (
                    <motion.button
                      key={letter}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      disabled={!enabled}
                      whileHover={enabled ? { scale: 1.08 } : undefined}
                      whileTap={enabled ? { scale: 0.92 } : undefined}
                      onClick={() => jumpToLetter(letter)}
                      className={`flex h-11 w-full items-center justify-center rounded-xl text-lg font-black shadow-sm transition sm:h-12 sm:text-xl ${
                        selected
                          ? "bg-violet-500 text-white ring-2 ring-violet-300"
                          : enabled
                            ? "border-2 border-violet-100 bg-white text-violet-800 hover:border-violet-300 hover:bg-violet-50"
                            : "cursor-not-allowed bg-slate-100 text-slate-300"
                      }`}
                    >
                      {letter}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div>
        <PhonicsVideoCard
          media={
            deckMode === "basic"
              ? getSchemaMedia(current.letter, current.example_word, current.id)
              : getSchemaMedia(undefined, current.example_word, current.id)
          }
          fallbackWord={current.example_word}
          lottieUrl={current.lottie_url}
          title={displayBlend}
          subtitle={current.example_word}
          montessoriPhonics={{
            phonicsKey: current.blend,
            exampleWord: current.example_word,
          }}
          onTap={() => void handleCardTap()}
          className="border-purple-300 bg-gradient-to-br from-purple-50 via-white to-pink-50"
        />
      </div>

      {/* Interactive 3-choice sound picker so kids actively select the right sound */}
      {soundChoices.length >= 2 && (
        <div className="kid-card border-indigo-200 bg-white/95 p-4">
          <p className="text-center text-sm font-extrabold text-indigo-700 sm:text-base">
            Tap the right sound for{" "}
            <span className="text-purple-700">{current.example_word}</span>:
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2.5 sm:gap-3">
            {soundChoices.map((choice) => {
              const isCorrectChoice = answeredCorrect && choice === displayBlend;
              const isWrongChoice = wrongChoice === choice;
              return (
                <motion.button
                  key={`${current.id}-${choice}`}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  disabled={answeredCorrect || advancingAdventure}
                  onClick={() => handleSelectSoundChoice(choice)}
                  className={`flex min-h-[56px] items-center justify-center gap-1.5 rounded-2xl border-2 border-b-4 px-3 py-3 text-xl font-black shadow-sm transition sm:text-2xl ${
                    isCorrectChoice
                      ? "border-emerald-600 bg-emerald-500 text-white"
                      : isWrongChoice
                        ? "border-amber-400 bg-amber-50 text-amber-800"
                        : "border-indigo-200 bg-indigo-50/70 text-indigo-900 hover:border-indigo-400 hover:bg-indigo-100"
                  }`}
                >
                  {isCorrectChoice && (
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden />
                  )}
                  <span>{choice}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <MotionPressable
          onClick={() => advance(1)}
          ariaLabel={
            currentIndex >= phonicsList.length - 1 && isAdventureMode
              ? "Finish step and go to next adventure step"
              : "Next phonic blend"
          }
          className="btn-3d-primary flex-1 py-4 text-lg"
        >
          {currentIndex >= phonicsList.length - 1 && isAdventureMode
            ? "Finish Round → Next Step"
            : "Next Sound →"}
        </MotionPressable>

        {speechAvailable && (
          <MotionPressable
            onClick={() => void handleSpeechPractice()}
            ariaLabel="Repeat the sound"
            className="btn-3d-white flex items-center justify-center gap-2 px-6 py-4 text-lg text-indigo-700"
          >
            <Mic className={`h-6 w-6 ${isListening ? "animate-pulse text-rose-500" : ""}`} aria-hidden />
            {isInitializingVosk ? "Initializing…" : "Repeat"}
          </MotionPressable>
        )}
      </div>

      {feedback && (
        <p className="text-center text-lg font-bold text-indigo-700">{feedback}</p>
      )}

      <SpeakBeforeNextPrompt
        open={Boolean(pendingNextDelta !== null && current)}
        targetWord={current.example_word}
        displayLabel={`${displayBlend} — ${current.example_word}`}
        onHearWord={() => {
          playMontessoriPhonics(current.blend, current.example_word);
        }}
        onSuccess={() => {
          const delta = pendingNextDelta ?? 1;
          setSpokenBlendId(current.id);
          setPendingNextDelta(null);
          advance(delta, true);
        }}
      />
    </div>
  );
}
