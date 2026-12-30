"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import {
  BookOpenCheck,
  CheckCircle,
  ChevronRight,
  Ear,
  Keyboard,
  Lightbulb,
  Lock,
  Palette,
  PenLine,
  Puzzle,
  RotateCcw,
  ShoppingBasket,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import { useTTS } from "@/hooks/useTTS";
import MotionPressable from "@/components/MotionPressable";
import ProUpgradeModal from "@/components/ProUpgradeModal";
import SentenceMediaThumb from "@/components/SentenceMediaThumb";
import SpeakBeforeNextPrompt from "@/components/SpeakBeforeNextPrompt";
import StarFly from "@/components/StarFly";
import { useParentAudioPrefs } from "@/utils/parentAudioPrefs";
import { burstConfetti, playBoop, playDing } from "@/utils/celebrate";
import {
  isInAdventureModeUrl,
  reportAdventureStepProgress,
  triggerAdventureStepComplete,
} from "@/utils/dailyAdventure";
import { handleGuestAward } from "@/utils/awardProgress";
import { logProgress } from "@/utils/logProgress";
import { hideProPaywalls, isProUser } from "@/lib/membership";
import {
  GRAMMAR_ROLE_META,
  SENTENCE_LEVEL_META,
  SENTENCE_LEVEL_ORDER,
  STARS_PER_SENTENCE,
  arraysEqual,
  buildWordPills,
  evaluateTypedSentence,
  getFreeSentencesByLevel,
  getSentencesByLevelAsync,
  isSentenceLevelUnlocked,
  loadSentenceMastery,
  recordSentenceMastery,
  type GrammarRole,
  type SentenceLevel,
  type SentenceMasteryMap,
  type SentencePracticeMode,
  type SentenceRecord,
  type TypedSentenceEvaluation,
} from "@/utils/sentences";
import { triggerHaptic } from "@/utils/haptics";

type WordPill = { id: string; word: string; role: GrammarRole };
type Phase = "read" | "write";

const springLayout = { type: "spring" as const, stiffness: 400, damping: 28 };
const ROLE_LEGEND: GrammarRole[] = [
  "subject",
  "verb",
  "object",
  "modifier",
  "connector",
  "question",
];

export default function DuolingoSentenceBuilder() {
  const { user, profile } = useAuth();
  const { activeChild } = useActiveChild();
  const { speak } = useTTS();
  const { requireSpeakingBeforeNext } = useParentAudioPrefs();
  const isPro = isProUser(profile);
  const openAccess = hideProPaywalls();

  const [level, setLevel] = useState<SentenceLevel>("level_1");
  const [allLevelSentences, setAllLevelSentences] = useState<SentenceRecord[]>(() =>
    getFreeSentencesByLevel("level_1"),
  );
  const [loadingLevel, setLoadingLevel] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("read");
  const [practiceMode, setPracticeMode] = useState<SentencePracticeMode>("build");
  const [showRoleHints, setShowRoleHints] = useState(true);
  const [showBlueprintTip, setShowBlueprintTip] = useState(true);

  // Word-pill builder state
  const [bank, setBank] = useState<WordPill[]>([]);
  const [selected, setSelected] = useState<WordPill[]>([]);

  // Missing Bridge (Cloze) state
  const [bridgeChoice, setBridgeChoice] = useState<string | null>(null);

  // Direct Typing state (Level 6 default + toggleable fallback)
  const [typedInput, setTypedInput] = useState("");
  const [typedEval, setTypedEval] = useState<TypedSentenceEvaluation | null>(null);

  // Shared UI & progress state
  const [feedback, setFeedback] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [starFly, setStarFly] = useState(0);
  const [mastery, setMastery] = useState<SentenceMasteryMap>({});
  const [proModalOpen, setProModalOpen] = useState(false);
  const [pendingSpeakSentence, setPendingSpeakSentence] =
    useState<SentenceRecord | null>(null);
  const adventureSentenceCountRef = useRef(0);

  const levelMeta = SENTENCE_LEVEL_META[level];
  const levelUnlocked = isSentenceLevelUnlocked(level, isPro, openAccess);

  // Load guest-first mastery map from localStorage immediately & on activeChild switch
  useEffect(() => {
    setMastery(loadSentenceMastery(activeChild?.id));
  }, [activeChild?.id]);

  // If membership expires or changes while on a Pro level, fall back safely to Level 1
  useEffect(() => {
    if (!levelUnlocked) {
      setLevel("level_1");
    }
  }, [levelUnlocked]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const s of allLevelSentences) {
      set.add(s.category);
    }
    return ["All", ...Array.from(set)];
  }, [allLevelSentences]);

  const filteredSentences = useMemo(() => {
    if (selectedCategory === "All") return allLevelSentences;
    return allLevelSentences.filter((s) => s.category === selectedCategory);
  }, [allLevelSentences, selectedCategory]);

  const current = filteredSentences[currentIndex] ?? null;

  const resetCurrentExercise = useCallback((sentence: SentenceRecord | null) => {
    if (!sentence) return;
    setBank(buildWordPills(sentence.word_bank_tokens));
    setSelected([]);
    setBridgeChoice(null);
    setTypedInput("");
    setTypedEval(null);
    setFeedback(null);
  }, []);

  // Load leveled sentences (Free decks instant; Pro decks cached async)
  useEffect(() => {
    let cancelled = false;
    setLoadingLevel(true);
    setSelectedCategory("All");
    setCurrentIndex(0);
    setPhase("read");
    setPracticeMode(SENTENCE_LEVEL_META[level].defaultMode);

    void getSentencesByLevelAsync(level).then((list) => {
      if (cancelled) return;
      setAllLevelSentences(list);
      setLoadingLevel(false);
      resetCurrentExercise(list[0] ?? null);
    });

    return () => {
      cancelled = true;
    };
  }, [level, resetCurrentExercise]);

  useEffect(() => {
    if (current) {
      resetCurrentExercise(current);
    }
  }, [current, resetCurrentExercise]);

  const availableModes = useMemo<SentencePracticeMode[]>(() => {
    if (levelMeta.levelNumber <= 2) return ["build", "bridge"];
    if (levelMeta.levelNumber <= 5) return ["build", "bridge", "type"];
    return ["type", "build", "bridge"];
  }, [levelMeta.levelNumber]);

  const bridgeOptions = useMemo(() => {
    if (!current) return [];
    const targetWord =
      current.tokens[current.bridge_index]?.word ?? current.correct_order[0] ?? "";
    const pool = new Set<string>([targetWord]);
    for (const d of current.distractor_tokens) {
      if (d.word) pool.add(d.word);
    }
    for (const t of current.tokens) {
      if (pool.size >= 4) break;
      if (t.word !== targetWord && t.word.length >= 2) pool.add(t.word);
    }
    return Array.from(pool).sort((a, b) => a.localeCompare(b));
  }, [current]);

  const selectWord = (pill: WordPill) => {
    triggerHaptic(25);
    setBank((prev) => prev.filter((p) => p.id !== pill.id));
    setSelected((prev) => [...prev, pill]);
    setFeedback(null);
  };

  const removeWord = (pill: WordPill) => {
    triggerHaptic(25);
    setSelected((prev) => prev.filter((p) => p.id !== pill.id));
    setBank((prev) => [...prev, pill]);
    setFeedback(null);
  };

  const goWritePhase = () => {
    if (!current) return;
    triggerHaptic(25);
    setPhase("write");
    resetCurrentExercise(current);
  };

  const completeSentenceSuccess = (usedSentence: SentenceRecord) => {
    // 1) Guest-first synchronous persistence (never blocked on network)
    const nextMastery = recordSentenceMastery(
      level,
      usedSentence.sentence_id,
      activeChild?.id,
    );
    setMastery(nextMastery);

    // 2) Award 2 stars per completed sentence (guest or signed-in)
    handleGuestAward({
      userId: user?.id,
      childId: activeChild?.id,
      deltaStars: STARS_PER_SENTENCE,
    });

    // 3) Fire-and-forget remote progress log when authenticated
    if (user && activeChild) {
      void logProgress({
        user_id: user.id,
        child_id: activeChild.id,
        feature_route: "/sentences",
        attempt_type: "tap",
        target_word: usedSentence.sentence_id,
        is_correct: true,
      });
    }

    triggerHaptic(30);
    burstConfetti();
    playDing();
    setStarFly((n) => n + 1);
    speak("Awesome sentence! You earned two stars!", 0.95);
    setFeedback(`Perfect sentence! +${STARS_PER_SENTENCE} stars!`);

    if (isInAdventureModeUrl()) {
      const nextCount = adventureSentenceCountRef.current + 1;
      adventureSentenceCountRef.current = nextCount;
      reportAdventureStepProgress(nextCount, 5, "sentences");
      if (nextCount >= 5 && !requireSpeakingBeforeNext) {
        window.setTimeout(() => {
          triggerAdventureStepComplete();
        }, 1100);
        return;
      }
    }

    if (requireSpeakingBeforeNext) {
      setPendingSpeakSentence(usedSentence);
      return;
    }

    window.setTimeout(() => {
      setCurrentIndex((prev) => {
        const len = filteredSentences.length;
        if (len <= 0) return 0;
        return (prev + 1) % len;
      });
      setPhase("read");
      setFeedback(null);
    }, 1350);
  };

  const logGentleMiss = (usedSentence: SentenceRecord) => {
    if (user && activeChild) {
      void logProgress({
        user_id: user.id,
        child_id: activeChild.id,
        feature_route: "/sentences",
        attempt_type: "tap",
        target_word: usedSentence.sentence_id,
        is_correct: false,
      });
    }
    playBoop();
    setShake(true);
    window.setTimeout(() => setShake(false), 450);
  };

  const handleCheck = () => {
    if (!current || !levelUnlocked) return;

    if (practiceMode === "build") {
      if (selected.length === 0) {
        playBoop();
        setFeedback("Tap word pills below to build your sentence first!");
        return;
      }
      const attempt = selected.map((p) => p.word);
      if (arraysEqual(attempt, current.correct_order)) {
        completeSentenceSuccess(current);
        return;
      }
      logGentleMiss(current);
      const firstMismatch = current.correct_order.findIndex(
        (expected, idx) => attempt[idx] !== expected,
      );
      if (attempt.length < current.correct_order.length) {
        setFeedback(
          `Almost! You used ${attempt.length} of ${current.correct_order.length} words — keep building!`,
        );
      } else if (attempt.length > current.correct_order.length) {
        setFeedback("Extra distractor word included — tap it to remove it!");
      } else if (firstMismatch >= 0) {
        const hintRole = current.tokens[firstMismatch]?.role;
        const roleName = hintRole ? GRAMMAR_ROLE_META[hintRole].label : "word";
        setFeedback(
          `Close! Check spot #${firstMismatch + 1} (needs a ${roleName} word).`,
        );
      } else {
        setFeedback("Almost! Adjust the word order and try again.");
      }
      return;
    }

    if (practiceMode === "bridge") {
      if (!bridgeChoice) {
        playBoop();
        setFeedback("Tap the word that completes the missing bridge!");
        return;
      }
      const targetWord =
        current.tokens[current.bridge_index]?.word ?? current.correct_order[0];
      if (bridgeChoice === targetWord) {
        completeSentenceSuccess(current);
      } else {
        logGentleMiss(current);
        setFeedback(`Not quite "${bridgeChoice}" — check the grammar tip or try another word!`);
      }
      return;
    }

    // practiceMode === "type" (Direct Typing with age-friendly spelling forgiveness)
    if (!typedInput.trim()) {
      playBoop();
      setFeedback("Type the sentence in the box above, or tap Word Bank Fallback!");
      return;
    }
    const evaluation = evaluateTypedSentence(typedInput, current.correct_order);
    setTypedEval(evaluation);
    if (evaluation.isCorrect) {
      completeSentenceSuccess(current);
    } else {
      logGentleMiss(current);
      setFeedback(evaluation.hintMessage);
    }
  };

  const masteredInCurrentLevel = mastery[level]?.length ?? 0;
  const totalInCurrentLevel = allLevelSentences.length;
  const masteredSet = useMemo(
    () => new Set(mastery[level] ?? []),
    [mastery, level],
  );

  const media = useMemo(() => {
    if (!current) {
      return {
        imageSrc: null as string | null,
        videoSrc: null as string | null,
        vectorKey: null as SentenceRecord["vectorKey"],
        emoji: null as string | null,
        label: "",
      };
    }
    return {
      imageSrc: current.imageSrc ?? null,
      videoSrc: current.videoSrc ?? null,
      vectorKey: current.vectorKey ?? null,
      emoji: current.emoji ?? null,
      label: current.target_vocabulary.word,
    };
  }, [current]);

  return (
    <div className="space-y-5">
      <StarFly trigger={starFly} />

      {/* 6-Level Progression Bar: Levels 1–3 Free, Levels 4–6 Pro */}
      <div
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
        role="tablist"
        aria-label="Sentence levels Ages 4 to 12"
      >
        {SENTENCE_LEVEL_ORDER.map((key) => {
          const meta = SENTENCE_LEVEL_META[key];
          const active = level === key;
          const unlocked = isSentenceLevelUnlocked(key, isPro, openAccess);
          const doneCount = mastery[key]?.length ?? 0;

          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                triggerHaptic(25);
                if (!unlocked) {
                  setProModalOpen(true);
                  return;
                }
                setLevel(key);
              }}
              className={`flex flex-col justify-between rounded-2xl border-b-4 px-3 py-2.5 text-left shadow-sm transition ${
                active
                  ? "border-sky-700 bg-sky-500 text-white shadow-md"
                  : !unlocked
                    ? "border-amber-200 bg-amber-50/80 text-slate-700 hover:bg-amber-100/80"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-sky-50/60"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold sm:text-sm">
                  {meta.shortLabel}
                </span>
                {!unlocked ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                    <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden />
                    Pro
                  </span>
                ) : meta.requiresPro ? (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-white/25 text-white"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    Pro
                  </span>
                ) : (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-white/25 text-white"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    Free
                  </span>
                )}
              </div>
              <p
                className={`mt-0.5 text-[11px] font-semibold ${
                  active ? "text-sky-100" : "text-slate-500"
                }`}
              >
                {meta.ages} {doneCount > 0 ? `· ${doneCount}✓` : ""}
              </p>
            </button>
          );
        })}
      </div>

      <ProUpgradeModal
        open={proModalOpen}
        onClose={() => setProModalOpen(false)}
        title="Unlock Levels 4–6 (Ages 7–12)"
        description="Levels 1–3 (Ages 4–7) are 100% Free! Upgrade to Growva Junior Pro to unlock Time & Tenses, Clause Bridges, and the Master Writer Typing Lab."
      />

      {/* Level Summary + Topic Filter + Progress Bar */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/90 p-3.5 shadow-sm sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-sky-600">
              {levelMeta.label} · {levelMeta.ages}
            </p>
            <p className="text-sm font-medium text-slate-600">{levelMeta.blurb}</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-700">
            <BookOpenCheck className="h-4 w-4" aria-hidden />
            <span>
              Mastered {masteredInCurrentLevel}/{totalInCurrentLevel}
            </span>
          </div>
        </div>

        {/* Topic Filter Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  triggerHaptic(20);
                  setSelectedCategory(cat);
                  setCurrentIndex(0);
                  setPhase("read");
                  setFeedback(null);
                }}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  active
                    ? "bg-indigo-600 text-white shadow"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {loadingLevel || !current ? (
        <div className="glass-card p-6 text-center text-sm font-semibold text-slate-600">
          {loadingLevel ? "Loading leveled sentences…" : "No sentences match this topic yet."}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-slate-500">
            <span>
              Sentence {currentIndex + 1}/{filteredSentences.length}{" "}
              {masteredSet.has(current.sentence_id) ? "· Mastered ✓" : ""} ·{" "}
              {phase === "read" ? "Step 1: Understand Pattern" : "Step 2: Build It"}
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800">
              +{STARS_PER_SENTENCE} Stars per sentence
            </span>
          </div>

          {phase === "read" ? (
            <section className="kid-card space-y-4 border-sky-300 bg-gradient-to-br from-sky-50 via-white to-blue-50 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold uppercase tracking-wide text-sky-600">
                  {current.category} · Read &amp; Notice Pattern
                </p>
                <button
                  type="button"
                  onClick={() => setShowBlueprintTip((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900"
                >
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden />
                  {showBlueprintTip ? "Hide tip" : "Why this order?"}
                </button>
              </div>

              <div className="flex items-start gap-4">
                <SentenceMediaThumb
                  imageSrc={media.imageSrc}
                  videoSrc={media.videoSrc}
                  vectorKey={media.vectorKey}
                  emoji={media.emoji}
                  alt={media.label}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-sky-700">
                    Focus word:{" "}
                    <span className="font-extrabold">{current.target_vocabulary.word}</span> —{" "}
                    <span className="font-normal text-slate-600">
                      {current.target_vocabulary.meaning}
                    </span>
                  </p>
                  <p className="mt-2.5 rounded-2xl bg-white/90 px-4 py-3 text-lg font-bold leading-snug text-slate-800 shadow-sm sm:text-xl">
                    &ldquo;{current.full_sentence}&rdquo;
                  </p>
                </div>
              </div>

              {/* Sentence Blueprint + Color-Coded Role Tokens */}
              {showBlueprintTip && (
                <div className="space-y-2.5 rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-amber-900">
                    Blueprint: <span className="text-indigo-700">{current.blueprint}</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {current.tokens.map((tok, i) => {
                      const rm = GRAMMAR_ROLE_META[tok.role];
                      return (
                        <span
                          key={`${tok.word}-${i}`}
                          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-bold ${rm.badgeClass}`}
                        >
                          <span>{tok.word}</span>
                          <span className="opacity-70 text-[10px]">({rm.label})</span>
                        </span>
                      );
                    })}
                  </div>
                  <p className="text-xs font-medium text-slate-700">{current.grammar_tip}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-2.5">
                <MotionPressable
                  onClick={() => speak(current.full_sentence, 0.95)}
                  ariaLabel="Hear sentence normal speed"
                  className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-indigo-200 bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow"
                >
                  <Volume2 className="h-4 w-4" aria-hidden />
                  Hear sentence
                </MotionPressable>
                <MotionPressable
                  onClick={() => speak(current.full_sentence, 0.72)}
                  ariaLabel="Hear sentence slowly"
                  className="inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-sky-200 bg-white px-3.5 py-2.5 text-sm font-bold text-sky-700 shadow"
                >
                  <Ear className="h-4 w-4" aria-hidden />
                  Slow
                </MotionPressable>
                <MotionPressable
                  onClick={goWritePhase}
                  ariaLabel="Next — practice making the sentence"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-600 bg-emerald-400 px-5 py-2.5 text-base font-extrabold text-emerald-950 shadow-lg sm:flex-none"
                >
                  Build Sentence
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </MotionPressable>
              </div>
            </section>
          ) : (
            <>
              {/* Practice Controls Header: Mode Switcher + Role Hints Toggle + Audio */}
              <section className="kid-card space-y-3 border-violet-200 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <SentenceMediaThumb
                      imageSrc={media.imageSrc}
                      videoSrc={media.videoSrc}
                      vectorKey={media.vectorKey}
                      emoji={media.emoji}
                      alt={media.label}
                    />
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wide text-violet-600">
                        {practiceMode === "type"
                          ? "Master Typing Lab"
                          : practiceMode === "bridge"
                            ? "Missing Bridge Challenge"
                            : "Build From Memory"}
                      </p>
                      <p className="text-sm font-semibold text-slate-700">
                        Pattern: <span className="font-bold text-indigo-700">{current.blueprint}</span>
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        <MotionPressable
                          onClick={() => speak(current.full_sentence, 0.92)}
                          ariaLabel="Hear sentence without showing text"
                          className="inline-flex items-center gap-1.5 rounded-xl border-b-2 border-violet-200 bg-white px-3 py-1.5 text-xs font-bold text-violet-700 shadow-sm"
                        >
                          <Ear className="h-3.5 w-3.5" aria-hidden />
                          Hear again
                        </MotionPressable>
                        <button
                          type="button"
                          onClick={() => setShowRoleHints((v) => !v)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                            showRoleHints
                              ? "border-amber-300 bg-amber-100 text-amber-900"
                              : "border-slate-200 bg-white text-slate-600"
                          }`}
                        >
                          <Palette className="h-3.5 w-3.5" aria-hidden />
                          {showRoleHints ? "Role Colors: ON" : "Role Colors: OFF"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Practice Mode Tabs */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {availableModes.map((m) => {
                    const active = practiceMode === m;
                    const label =
                      m === "build"
                        ? "Build It (Pills)"
                        : m === "bridge"
                          ? "Missing Bridge"
                          : "Type It";
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          triggerHaptic(20);
                          setPracticeMode(m);
                          resetCurrentExercise(current);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                          active
                            ? "bg-violet-600 text-white shadow"
                            : "bg-white text-slate-700 border border-slate-200 hover:bg-violet-50"
                        }`}
                      >
                        {m === "type" ? (
                          <Keyboard className="h-3.5 w-3.5" aria-hidden />
                        ) : m === "bridge" ? (
                          <Puzzle className="h-3.5 w-3.5" aria-hidden />
                        ) : (
                          <PenLine className="h-3.5 w-3.5" aria-hidden />
                        )}
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Grammar Role Legend when Hints are ON */}
                {showRoleHints && practiceMode === "build" && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {ROLE_LEGEND.map((role) => (
                      <span
                        key={role}
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${GRAMMAR_ROLE_META[role].badgeClass}`}
                      >
                        {GRAMMAR_ROLE_META[role].label}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              {/* MODE 1: BUILD IT (Word Pills with data-driven Role Hints) */}
              {practiceMode === "build" && (
                <LayoutGroup>
                  <motion.section
                    animate={shake ? { x: [0, -8, 8, -6, 6, 0] } : {}}
                    className="kid-card min-h-[92px] border-dashed border-indigo-300 bg-indigo-50/60 p-5"
                  >
                    <p className="mb-2 flex items-center gap-1.5 text-sm font-bold uppercase text-indigo-500">
                      <PenLine className="h-4 w-4" aria-hidden />
                      Your sentence ({selected.length}/{current.correct_order.length})
                    </p>
                    <div className="flex min-h-[52px] flex-wrap gap-2.5">
                      <AnimatePresence mode="popLayout">
                        {selected.length === 0 ? (
                          <motion.span
                            key="placeholder"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.7 }}
                            className="text-base text-slate-400"
                          >
                            Tap word pills below in order…
                          </motion.span>
                        ) : (
                          selected.map((pill) => (
                            <motion.button
                              key={pill.id}
                              layoutId={pill.id}
                              type="button"
                              transition={springLayout}
                              onClick={() => removeWord(pill)}
                              className="rounded-2xl border-b-4 border-indigo-600 bg-gradient-to-b from-indigo-400 to-indigo-500 px-4 py-2.5 text-base font-bold text-white shadow-md active:translate-y-1 sm:text-lg"
                            >
                              {pill.word}
                            </motion.button>
                          ))
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.section>

                  <section className="kid-card border-amber-200 bg-gradient-to-br from-amber-50/70 via-white to-orange-50/60 p-5">
                    <p className="mb-3 flex items-center gap-1.5 text-sm font-bold uppercase text-amber-600">
                      <ShoppingBasket className="h-4 w-4" aria-hidden />
                      Word bank
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      <AnimatePresence mode="popLayout">
                        {bank.map((pill) => {
                          const roleStyle = showRoleHints
                            ? GRAMMAR_ROLE_META[pill.role].pillClass
                            : "border-slate-200 bg-white text-slate-800";
                          return (
                            <motion.button
                              key={pill.id}
                              layoutId={pill.id}
                              type="button"
                              layout
                              transition={springLayout}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.94, y: 1 }}
                              onClick={() => selectWord(pill)}
                              className={`flex flex-col items-center rounded-2xl border-b-4 px-4 py-2.5 text-base font-bold shadow-md active:translate-y-1 sm:text-lg ${roleStyle}`}
                            >
                              <span>{pill.word}</span>
                              {showRoleHints && (
                                <span className="text-[10px] font-extrabold uppercase opacity-75">
                                  {GRAMMAR_ROLE_META[pill.role].label}
                                </span>
                              )}
                            </motion.button>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  </section>
                </LayoutGroup>
              )}

              {/* MODE 2: MISSING BRIDGE (Grammar Cloze) */}
              {practiceMode === "bridge" && (
                <motion.section
                  animate={shake ? { x: [0, -8, 8, -6, 6, 0] } : {}}
                  className="kid-card space-y-4 border-purple-200 bg-gradient-to-br from-purple-50/70 via-white to-indigo-50/60 p-5"
                >
                  <p className="text-xs font-extrabold uppercase tracking-wide text-purple-600">
                    Pick the exact missing word to complete the sentence
                  </p>
                  <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white/95 p-4 text-base font-bold text-slate-800 shadow-sm sm:text-lg">
                    {current.tokens.map((tok, idx) =>
                      idx === current.bridge_index ? (
                        <span
                          key={`slot-${idx}`}
                          className={`inline-flex min-w-[92px] items-center justify-center rounded-xl border-2 border-dashed px-3 py-1 text-center font-extrabold ${
                            bridgeChoice
                              ? "border-purple-500 bg-purple-100 text-purple-900"
                              : "border-purple-300 bg-purple-50 text-purple-400"
                          }`}
                        >
                          {bridgeChoice ?? "_____"}
                        </span>
                      ) : (
                        <span key={`${tok.word}-${idx}`}>{tok.word}</span>
                      ),
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {bridgeOptions.map((option) => {
                      const picked = bridgeChoice === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            triggerHaptic(25);
                            setBridgeChoice(option);
                            setFeedback(null);
                          }}
                          className={`rounded-2xl border-b-4 px-5 py-3 text-base font-extrabold shadow transition ${
                            picked
                              ? "border-purple-700 bg-purple-600 text-white"
                              : "border-slate-200 bg-white text-slate-800 hover:bg-purple-50"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </motion.section>
              )}

              {/* MODE 3: TYPE IT (Level 6 Default + Word Bank Fallback Toggle) */}
              {practiceMode === "type" && (
                <motion.section
                  animate={shake ? { x: [0, -8, 8, -6, 6, 0] } : {}}
                  className="kid-card space-y-4 border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/70 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-600">
                      Type the complete sentence ({current.correct_order.length} words)
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(25);
                        setPracticeMode("build");
                        resetCurrentExercise(current);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-900 hover:bg-amber-100"
                    >
                      <ShoppingBasket className="h-3.5 w-3.5" aria-hidden />
                      Word Bank Fallback
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={typedInput}
                    onChange={(e) => {
                      setTypedInput(e.target.value);
                      setTypedEval(null);
                      setFeedback(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleCheck();
                      }
                    }}
                    placeholder="Type the sentence here from memory… (punctuation & smart quotes are forgiven)"
                    className="w-full rounded-2xl border-2 border-indigo-200 bg-white p-4 text-base font-semibold text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none sm:text-lg"
                  />

                  {/* Gentle word-by-word diagnostics without harsh red-X states */}
                  {typedEval && !typedEval.isCorrect && (
                    <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50/80 p-3">
                      <p className="text-xs font-extrabold uppercase text-amber-900">
                        Word-by-Word Check
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {typedEval.wordChecks.map((wc, idx) => {
                          const chipStyle =
                            wc.status === "match"
                              ? "border-emerald-300 bg-emerald-100 text-emerald-900"
                              : wc.status === "typo"
                                ? "border-amber-300 bg-amber-100 text-amber-950"
                                : "border-sky-300 bg-sky-100 text-sky-900";
                          const label =
                            wc.status === "match"
                              ? wc.typed
                              : wc.status === "typo"
                                ? `${wc.typed} → ${wc.expected}`
                                : wc.status === "missing"
                                  ? `#${idx + 1} missing`
                                  : `#${idx + 1} (${wc.typed})`;
                          return (
                            <span
                              key={idx}
                              className={`rounded-xl border px-2.5 py-1 text-xs font-bold ${chipStyle}`}
                            >
                              {label}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </motion.section>
              )}

              <div className="flex flex-wrap gap-3">
                <MotionPressable
                  onClick={handleCheck}
                  ariaLabel="Check sentence"
                  className="btn-3d-success flex flex-1 items-center justify-center gap-2 py-4 text-lg"
                >
                  <CheckCircle className="h-6 w-6" aria-hidden />
                  Check Sentence
                </MotionPressable>
                <MotionPressable
                  onClick={() => resetCurrentExercise(current)}
                  ariaLabel="Reset current sentence"
                  className="btn-3d-white flex items-center justify-center gap-2 px-5 py-4 text-base"
                >
                  <RotateCcw className="h-5 w-5" aria-hidden />
                  Reset
                </MotionPressable>
                <MotionPressable
                  onClick={() => {
                    setPhase("read");
                    setFeedback(null);
                  }}
                  ariaLabel="Back to read the sentence"
                  className="btn-3d-white flex items-center justify-center gap-2 px-5 py-4 text-base"
                >
                  Peek sentence
                </MotionPressable>
              </div>
            </>
          )}

          {feedback && (
            <motion.p
              initial={{ opacity: 0, y: 6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="flex items-center justify-center gap-1.5 text-center text-base font-extrabold text-indigo-700 sm:text-lg"
            >
              {feedback.startsWith("Perfect sentence!") && (
                <Sparkles className="h-5 w-5 text-amber-500" aria-hidden />
              )}
              {feedback}
            </motion.p>
          )}
        </>
      )}
      <SpeakBeforeNextPrompt
        open={Boolean(pendingSpeakSentence)}
        targetWord={pendingSpeakSentence?.full_sentence ?? ""}
        displayLabel={pendingSpeakSentence?.full_sentence ?? ""}
        onHearWord={() => {
          if (pendingSpeakSentence) {
            speak(pendingSpeakSentence.full_sentence, 0.85);
          }
        }}
        onSuccess={() => {
          setPendingSpeakSentence(null);
          if (isInAdventureModeUrl() && adventureSentenceCountRef.current >= 5) {
            triggerAdventureStepComplete();
            return;
          }
          setCurrentIndex((prev) => {
            const len = filteredSentences.length;
            if (len <= 0) return 0;
            return (prev + 1) % len;
          });
          setPhase("read");
          setFeedback(null);
        }}
      />
    </div>
  );
}
