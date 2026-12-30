"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  LayoutGrid,
  Pencil,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
} from "lucide-react";
import {
  PRACTICE_LEVELS,
  TOTAL_PRACTICE_SHEETS_COUNT,
  getCachedPracticeSheetsByLevel,
  getPracticeLevelMeta,
  loadCompletedSheetIds,
  loadPracticeSheetsByLevel,
  saveCompletedSheetIds,
  type PracticeLevel,
  type PracticeMode,
  type PracticeSheet,
  type PracticeSubject,
} from "@/utils/practiceSheetsData";
import {
  isInAdventureModeUrl,
  triggerAdventureStepComplete,
} from "@/utils/dailyAdventure";
import CanvasPenTool, {
  PenToolbar,
  usePenState,
} from "@/components/practice-sheets/CanvasPenTool";
import MultipleChoiceSheet from "@/components/practice-sheets/MultipleChoiceSheet";
import FingerLineMatcher from "@/components/practice-sheets/FingerLineMatcher";
import DirectWriteSheet from "@/components/practice-sheets/DirectWriteSheet";
import { speakPracticeText, stopKidsSpeech } from "@/utils/speech";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import { logProgress } from "@/utils/logProgress";
import { getParentLanguage } from "@/utils/parentAudioPrefs";
import { burstConfetti, playDing, starShower } from "@/utils/celebrate";
import { triggerHaptic } from "@/utils/haptics";

const URDU_FONT_STYLE = {
  fontFamily:
    '"Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Urdu Typesetting", serif, sans-serif',
} as const;

type HubStep = "levels" | "browser" | "player";

const MODE_LABELS: Record<PracticeMode, { label: string; pillClass: string }> = {
  multiple_choice: {
    label: "Tap Answer",
    pillClass: "bg-sky-100 text-sky-800",
  },
  finger_match: {
    label: "Finger Match",
    pillClass: "bg-emerald-100 text-emerald-800",
  },
  direct_write: {
    label: "Write Answer",
    pillClass: "bg-purple-100 text-purple-800",
  },
};

export default function PracticeHub() {
  const { user } = useAuth();
  const { activeChild } = useActiveChild();
  const [step, setStep] = useState<HubStep>("levels");
  const [level, setLevel] = useState<PracticeLevel>(1);
  const [levelSheets, setLevelSheets] = useState<PracticeSheet[]>([]);
  const [loadingLevel, setLoadingLevel] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState<"All" | PracticeSubject>("All");
  const [modeFilter, setModeFilter] = useState<"All" | PracticeMode>("All");
  const [activeSheetId, setActiveSheetId] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [resetSignal, setResetSignal] = useState(0);
  const [sheetCelebration, setSheetCelebration] = useState(false);

  const pen = usePenState();

  useEffect(() => {
    setCompletedIds(loadCompletedSheetIds());
    if (getParentLanguage() === "ur") {
      setSubjectFilter("Urdu");
    }
    return () => {
      stopKidsSpeech();
    };
  }, []);

  useEffect(() => {
    if (step === "levels") return;
    const cached = getCachedPracticeSheetsByLevel(level);
    if (cached.length > 0) {
      setLevelSheets(cached);
      setLoadingLevel(false);
      return;
    }
    let cancelled = false;
    setLoadingLevel(true);
    void loadPracticeSheetsByLevel(level)
      .then((sheets) => {
        if (!cancelled) {
          setLevelSheets(sheets);
          setLoadingLevel(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingLevel(false);
      });
    return () => {
      cancelled = true;
    };
  }, [level, step]);

  const levelMeta = getPracticeLevelMeta(level);

  const filteredSheets = useMemo(
    () =>
      levelSheets.filter(
        (s) =>
          (subjectFilter === "All" || s.subject === subjectFilter) &&
          (modeFilter === "All" || s.mode === modeFilter)
      ),
    [levelSheets, subjectFilter, modeFilter]
  );

  const activeSheet: PracticeSheet =
    levelSheets.find((s) => s.id === activeSheetId) ?? levelSheets[0];

  const activeIndexInLevel = levelSheets.findIndex(
    (s) => s.id === activeSheet?.id
  );

  // STRICT ZERO AUTO-PLAY: whenever sheet changes, cancel any active speech and reset celebration
  useEffect(() => {
    stopKidsSpeech();
    setSheetCelebration(false);
    pen.setPenActive(false);
    setResetSignal((n) => n + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSheet?.id]);

  const markSheetDone = (sheetId: string) => {
    setCompletedIds((prev) => {
      if (prev.has(sheetId)) return prev;
      const next = new Set(prev);
      next.add(sheetId);
      saveCompletedSheetIds(next);
      return next;
    });
  };

  const handleSheetCompleted = () => {
    if (!activeSheet) return;
    markSheetDone(activeSheet.id);
    setSheetCelebration(true);
    playDing();
    burstConfetti();
    starShower();
    void import("@/utils/stickers").then(
      ({ recordPracticeSheetCompletedForSticker }) =>
        recordPracticeSheetCompletedForSticker(),
    );
    if (isInAdventureModeUrl()) {
      window.setTimeout(() => {
        triggerAdventureStepComplete();
      }, 1200);
    }
    if (user && activeChild && activeChild.parent_user_id !== "guest") {
      void logProgress({
        user_id: user.id,
        child_id: activeChild.id,
        feature_route: "/practice-sheets",
        attempt_type: "tap",
        target_word: `${activeSheet.subject}:${activeSheet.id}`,
        is_correct: true,
      });
    }
    // STRICT RULE: Zero automatic TTS — only gentle celebratory sound + visual stars!
  };

  const openNextSheet = () => {
    triggerHaptic(25);
    stopKidsSpeech();
    if (activeIndexInLevel < levelSheets.length - 1) {
      setActiveSheetId(levelSheets[activeIndexInLevel + 1].id);
    } else {
      setStep("browser");
    }
  };

  const openPrevSheet = () => {
    if (activeIndexInLevel <= 0) return;
    triggerHaptic(25);
    stopKidsSpeech();
    setActiveSheetId(levelSheets[activeIndexInLevel - 1].id);
  };

  // ==================== STEP 1: LEVEL SELECTOR ====================
  if (step === "levels") {
    return (
      <div className="space-y-6">
        <div className="flex flex-col items-center justify-between gap-3 rounded-3xl border-4 border-white/90 bg-gradient-to-r from-indigo-50 via-amber-50 to-emerald-50 p-5 text-center shadow-lg sm:flex-row sm:p-6 sm:text-left">
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg">
              <Pencil className="h-8 w-8" aria-hidden />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
                Digital Practice Sheets ✏️
              </h1>
              <p className="mt-1 text-base text-slate-600">
                Solve {TOTAL_PRACTICE_SHEETS_COUNT} interactive homeschool sheets online — zero printer needed!
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-amber-200 bg-white/90 px-4 py-2.5 shadow-sm">
            <Star className="h-6 w-6 fill-amber-400 text-amber-500" aria-hidden />
            <span className="text-base font-extrabold text-slate-800">
              {completedIds.size} / {TOTAL_PRACTICE_SHEETS_COUNT}
            </span>
            <span className="text-sm font-medium text-slate-500">Solved</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {PRACTICE_LEVELS.map((meta, idx) => {
            const prefix = `ps-l${meta.level}-`;
            let doneCount = 0;
            completedIds.forEach((id) => {
              if (id.startsWith(prefix)) doneCount += 1;
            });
            const pct = Math.round((doneCount / meta.sheetCount) * 100);

            return (
              <motion.button
                key={meta.level}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.06 }}
                whileHover={{ scale: 1.03, y: -3 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  triggerHaptic(30);
                  stopKidsSpeech();
                  const cached = getCachedPracticeSheetsByLevel(meta.level);
                  setLevelSheets(cached);
                  setLoadingLevel(cached.length === 0);
                  setLevel(meta.level);
                  setSubjectFilter("All");
                  setModeFilter("All");
                  setStep("browser");
                }}
                className={`group flex min-h-[17rem] flex-col justify-between rounded-3xl border-4 bg-gradient-to-br p-6 text-left shadow-xl transition ${meta.gradient} ${meta.borderClass}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold shadow-sm sm:text-sm ${meta.badgeBg}`}
                    >
                      <span aria-hidden>{meta.emoji}</span>
                      {meta.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-700 shadow-xs">
                      <Star
                        className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                        aria-hidden
                      />
                      {doneCount}/{meta.sheetCount}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-800">
                      {meta.title}
                    </h2>
                    <p className={`mt-1 text-sm font-bold sm:text-base ${meta.accentText}`}>
                      {meta.subtitle}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {meta.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/80">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${meta.badgeBg}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div
                    className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-base font-extrabold shadow-md ${meta.buttonBg}`}
                  >
                    <span>Open {meta.sheetCount} Sheets</span>
                    <ArrowRight
                      className="h-5 w-5 transition-transform group-hover:translate-x-1"
                      aria-hidden
                    />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  if (loadingLevel || levelSheets.length === 0) {
    return (
      <div className="flex min-h-[18rem] items-center justify-center rounded-3xl border-4 border-white/90 bg-white/80 p-8 text-center shadow-lg">
        <p className="text-lg font-extrabold text-slate-700">
          Loading Level {level} practice sheets...
        </p>
      </div>
    );
  }

  // ==================== STEP 2: SHEET BROWSER GRID ====================
  if (step === "browser") {
    const doneInLevel = levelSheets.filter((s) => completedIds.has(s.id)).length;
    const availableModes: Array<"All" | PracticeMode> =
      level >= 3
        ? ["All", "direct_write", "multiple_choice", "finger_match"]
        : ["All", "multiple_choice", "finger_match"];

    return (
      <div className="space-y-5">
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-3xl border-4 border-white/90 bg-gradient-to-r p-4 shadow-lg sm:p-5 ${levelMeta.gradient}`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(25);
                stopKidsSpeech();
                setStep("levels");
              }}
              className="inline-flex min-h-[3rem] items-center gap-2 rounded-2xl border-2 border-white bg-white px-4 py-2 text-sm font-extrabold text-slate-800 shadow hover:bg-slate-50 sm:text-base"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden />
              <span>Levels</span>
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-extrabold ${levelMeta.badgeBg}`}
                >
                  {levelMeta.emoji} {levelMeta.ageRange}
                </span>
                <h1 className="text-xl font-extrabold text-slate-800 sm:text-2xl">
                  {levelMeta.title}
                </h1>
              </div>
              <p className="text-xs font-semibold text-slate-600 sm:text-sm">
                {levelSheets.length} interactive sheets • Tap any sheet to start solving!
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-amber-200 bg-white/90 px-4 py-2 shadow-xs">
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" aria-hidden />
            <span className="text-base font-extrabold text-slate-800">
              {doneInLevel} / {levelSheets.length}
            </span>
          </div>
        </div>

        {/* Subject & Interaction Mode Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-white bg-white/85 p-3.5 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            {(["All", "English", "Math", "World & Logic", "Urdu"] as const).map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  setSubjectFilter(subj);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition sm:text-sm ${
                  subjectFilter === subj
                    ? "bg-slate-800 text-white shadow"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {subj === "All"
                  ? "All Subjects"
                  : subj === "Urdu"
                    ? "Urdu (اردو)"
                    : subj}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {availableModes.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  setModeFilter(m);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition sm:text-sm ${
                  modeFilter === m
                    ? "bg-indigo-600 text-white shadow"
                    : "bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
                }`}
              >
                {m === "All" ? "All Modes" : MODE_LABELS[m].label}
              </button>
            ))}
          </div>
        </div>

        {/* Sheets Grid */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSheets.map((sheet) => {
            const isDone = completedIds.has(sheet.id);
            const modeMeta = MODE_LABELS[sheet.mode];
            const isUrduCard = sheet.subject === "Urdu";

            return (
              <motion.button
                key={sheet.id}
                type="button"
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  triggerHaptic(25);
                  stopKidsSpeech();
                  setActiveSheetId(sheet.id);
                  setStep("player");
                }}
                className={`flex flex-col justify-between rounded-3xl border-4 bg-white p-4 text-left shadow-md transition ${
                  isDone
                    ? "border-amber-300 ring-2 ring-amber-100"
                    : "border-white/95 hover:border-sky-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-2xl shadow-xs">
                      {sheet.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                        Sheet #{sheet.sheetNumber} •{" "}
                        {isUrduCard ? "Urdu (اردو)" : sheet.subject}
                      </span>
                      <h3
                        dir={isUrduCard ? "rtl" : undefined}
                        lang={isUrduCard ? "ur" : undefined}
                        style={isUrduCard ? URDU_FONT_STYLE : undefined}
                        className={`line-clamp-2 text-base font-extrabold text-slate-800 sm:text-lg ${
                          isUrduCard ? "text-right leading-loose" : "leading-snug"
                        }`}
                      >
                        {sheet.title}
                      </h3>
                    </div>
                  </div>

                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isDone
                        ? "bg-amber-400 text-white"
                        : "bg-slate-100 text-slate-300"
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5" aria-hidden />
                    ) : (
                      <Star className="h-4 w-4" aria-hidden />
                    )}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-extrabold ${modeMeta.pillClass}`}
                  >
                    {modeMeta.label}
                  </span>
                  <span className="text-xs font-extrabold text-indigo-600">
                    Solve Online →
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== STEP 3: INTERACTIVE SHEET PLAYER ====================
  const modeMeta = MODE_LABELS[activeSheet.mode];
  const isUrduSheet = activeSheet.subject === "Urdu";

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-3xl border-4 border-white bg-white/95 p-3 shadow-md sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(25);
              stopKidsSpeech();
              setStep("browser");
            }}
            className="inline-flex min-h-[2.9rem] items-center gap-2 rounded-2xl bg-slate-100 px-3.5 py-2 text-sm font-extrabold text-slate-800 hover:bg-slate-200"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden />
            <span>Sheets</span>
          </button>

          <Link
            href="/"
            onClick={() => stopKidsSpeech()}
            className="inline-flex min-h-[2.9rem] items-center gap-1.5 rounded-2xl bg-sky-50 px-3.5 py-2 text-sm font-extrabold text-sky-700 hover:bg-sky-100"
          >
            <Home className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Home</span>
          </Link>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${levelMeta.badgeBg}`}
          >
            {levelMeta.emoji} {levelMeta.ageRange}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-extrabold ${modeMeta.pillClass}`}
          >
            {modeMeta.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Independent Audio-On-Demand Instruction Button */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic(20);
              speakPracticeText(
                `${activeSheet.title}. ${activeSheet.instruction}`,
                isUrduSheet
              );
            }}
            className="inline-flex min-h-[2.9rem] items-center gap-2 rounded-2xl bg-sky-500 px-4 py-2 text-sm font-extrabold text-white shadow hover:bg-sky-600"
          >
            <Volume2 className="h-4 w-4" aria-hidden />
            <span>Hear Instruction</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(20);
              stopKidsSpeech();
              setSheetCelebration(false);
              setResetSignal((n) => n + 1);
            }}
            className="inline-flex min-h-[2.9rem] items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Digital Pen & Eraser Toolbar */}
      <PenToolbar
        active={pen.penActive}
        onToggleActive={() => pen.setPenActive((v) => !v)}
        color={pen.penColor}
        onSelectColor={pen.selectColor}
        isEraser={pen.isEraser}
        onToggleEraser={pen.toggleEraser}
        onClearInk={pen.clearInk}
      />

      {/* Homeschool Worksheet Paper Frame (inspired by reference worksheet) */}
      <div className="relative overflow-hidden rounded-[2rem] border-4 border-slate-800 bg-[#FFFEF9] p-4 shadow-2xl sm:p-7">
        {/* Transparent On-Screen Pen Overlay */}
        <CanvasPenTool
          active={pen.penActive}
          resetSignal={resetSignal}
          color={pen.penColor}
          isEraser={pen.isEraser}
          clearSignal={pen.clearSignal}
        />

        {/* Worksheet Classic Header Banner */}
        <div className="mb-6 flex flex-col items-center justify-between gap-3 border-b-2 border-dashed border-slate-300 pb-5 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <img
              src="/brand/growvajuniorstudio-logo-transparent.png"
              alt="Growva Junior"
              className="h-12 w-auto"
            />
            <div className="text-left">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                Growva Homeschooling
              </p>
              <p className="text-xs font-semibold text-slate-500">
                Sheet #{activeSheet.sheetNumber} of {levelSheets.length} •{" "}
                {activeSheet.subject}
              </p>
            </div>
          </div>

          <div className="rounded-full border-2 border-slate-800 bg-amber-100/90 px-6 py-2 text-center shadow-xs">
            <h1
              dir={isUrduSheet ? "rtl" : undefined}
              lang={isUrduSheet ? "ur" : undefined}
              style={isUrduSheet ? URDU_FONT_STYLE : undefined}
              className={`text-lg font-extrabold text-slate-900 sm:text-2xl ${
                isUrduSheet ? "leading-loose" : ""
              }`}
            >
              {activeSheet.emoji} {activeSheet.title}
            </h1>
          </div>

          <div className="rounded-2xl border-2 border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600">
            <div>Age Group: {levelMeta.ageRange}</div>
            <div>
              Status:{" "}
              {completedIds.has(activeSheet.id) ? (
                <span className="font-extrabold text-emerald-600">★ Solved</span>
              ) : (
                "In Progress"
              )}
            </div>
          </div>
        </div>

        {/* Instruction Box with Independent Hear Button */}
        <div
          className={`mb-5 flex items-center justify-between gap-3 rounded-2xl border-2 border-slate-700 bg-slate-50 px-4 py-3 ${
            isUrduSheet ? "flex-row-reverse" : ""
          }`}
        >
          <p
            dir={isUrduSheet ? "rtl" : undefined}
            lang={isUrduSheet ? "ur" : undefined}
            style={isUrduSheet ? URDU_FONT_STYLE : undefined}
            className={`text-sm font-extrabold text-slate-800 sm:text-base ${
              isUrduSheet ? "flex-1 text-right leading-loose" : ""
            }`}
          >
            📌 {activeSheet.instruction}
          </p>
          <button
            type="button"
            aria-label="Hear worksheet instruction"
            onClick={() => {
              triggerHaptic(15);
              speakPracticeText(activeSheet.instruction, isUrduSheet);
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white shadow-xs hover:bg-sky-600"
          >
            <Volume2 className="h-4 w-4" aria-hidden />
          </button>
        </div>

        {/* Dynamic Interaction Mode Body */}
        {activeSheet.mode === "multiple_choice" && activeSheet.mcqQuestions && (
          <MultipleChoiceSheet
            questions={activeSheet.mcqQuestions}
            wordBank={activeSheet.wordBank}
            passage={activeSheet.passage}
            isUrdu={isUrduSheet}
            resetSignal={resetSignal}
            onAllCompleted={handleSheetCompleted}
          />
        )}

        {activeSheet.mode === "finger_match" && activeSheet.matchPairs && (
          <FingerLineMatcher
            pairs={activeSheet.matchPairs}
            isUrdu={isUrduSheet}
            resetSignal={resetSignal}
            onAllCompleted={handleSheetCompleted}
          />
        )}

        {activeSheet.mode === "direct_write" && activeSheet.writeQuestions && (
          <DirectWriteSheet
            questions={activeSheet.writeQuestions}
            passage={activeSheet.passage}
            isUrdu={isUrduSheet}
            resetSignal={resetSignal}
            onAllCompleted={handleSheetCompleted}
          />
        )}
      </div>

      {/* Sheet Completion Celebration Banner */}
      {sheetCelebration && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="flex flex-col items-center justify-between gap-4 rounded-3xl border-4 border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50 to-emerald-50 p-5 text-center shadow-2xl sm:flex-row sm:text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-white shadow-lg">
              <Sparkles className="h-8 w-8" aria-hidden />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-800 sm:text-2xl">
                Awesome Work! Sheet Solved! 🌟
              </h2>
              <p className="text-sm font-semibold text-slate-600">
                You earned a gold star for Sheet #{activeSheet.sheetNumber}!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openNextSheet}
            className="inline-flex min-h-[3.25rem] items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3 text-base font-extrabold text-white shadow-lg hover:bg-emerald-600"
          >
            <span>
              {activeIndexInLevel < levelSheets.length - 1
                ? "Next Sheet"
                : "Back to All Sheets"}
            </span>
            <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </motion.div>
      )}

      {/* Prev / Next Sheet Bottom Navigation */}
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          disabled={activeIndexInLevel <= 0}
          onClick={openPrevSheet}
          className="inline-flex min-h-[3.75rem] items-center justify-center gap-2 rounded-3xl border-4 border-white bg-white px-5 py-3 text-base font-extrabold text-slate-800 shadow-lg hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 sm:text-lg"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
          <span>Previous Sheet</span>
        </button>

        <button
          type="button"
          onClick={openNextSheet}
          className="inline-flex min-h-[3.75rem] items-center justify-center gap-2 rounded-3xl border-4 border-white bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-3 text-base font-extrabold text-white shadow-lg hover:from-indigo-600 hover:to-purple-700 sm:text-lg"
        >
          <span>
            {activeIndexInLevel < levelSheets.length - 1
              ? "Next Sheet"
              : "Finish Level"}
          </span>
          <ArrowRight className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
