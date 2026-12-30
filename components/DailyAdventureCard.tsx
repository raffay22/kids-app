"use client";

import { useEffect, useMemo, useState, type KeyboardEvent, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import {
  Check,
  Crown,
  Flame,
  Gift,
  Play,
  RefreshCw,
  Sparkles,
  Star,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { SunScene, TrophyScene } from "@/components/scenes/CoreScenes";
import { useActiveChild } from "@/hooks/useActiveChild";
import { useSensoryPrefs } from "@/hooks/useSensoryPrefs";
import { isProUser } from "@/lib/membership";
import { triggerHaptic } from "@/utils/haptics";
import { readGuestProgress } from "@/utils/guestProgress";
import { getStickerById } from "@/utils/stickers";
import {
  readCachedStreak,
  STREAK_UPDATED_EVENT,
  type StreakUpdatedDetail,
} from "@/utils/streaks";
import {
  ADVENTURE_AGE_GROUPS,
  ADVENTURE_COMPLETION_STARS,
  buildAdventureStepHref,
  buildDailyAdventureSteps,
  canStartAnotherPatternToday,
  DAILY_ADVENTURE_UPDATED_EVENT,
  getAgeGroupMeta,
  getNextPendingStepNumber,
  getSavedAdventureAge,
  getTodayDateKey,
  loadDailyAdventureState,
  saveAdventureAge,
  startNextAdventurePatternToday,
  type AdventureAgeGroup,
  type AdventureStep,
  type DailyAdventureState,
} from "@/utils/dailyAdventure";

/** Bright local vector hero banner for Today's Adventure (zero external URLs). */
function AdventureHeroBanner({
  currentStep,
  completedCount,
  reducedMotion,
}: {
  currentStep: AdventureStep;
  completedCount: number;
  reducedMotion: boolean;
}) {
  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
      <div
        aria-hidden
        className="relative mt-3.5 overflow-hidden rounded-2xl border-2 border-white/30 bg-gradient-to-br from-sky-400 via-indigo-400 to-fuchsia-400 px-4 py-4 shadow-inner"
      >
      {/* Soft clouds & rolling hills SVG backdrop */}
      <svg
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="advHillA" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="advHillB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        {/* Rainbow arc */}
        <path
          d="M 45 115 A 155 105 0 0 1 355 115"
          fill="none"
          stroke="#fde047"
          strokeWidth="8"
          strokeOpacity="0.45"
        />
        <path
          d="M 58 115 A 142 94 0 0 1 342 115"
          fill="none"
          stroke="#f9a8d4"
          strokeWidth="8"
          strokeOpacity="0.45"
        />
        <path
          d="M 71 115 A 129 83 0 0 1 329 115"
          fill="none"
          stroke="#93c5fd"
          strokeWidth="8"
          strokeOpacity="0.45"
        />
        {/* Soft clouds */}
        <g fill="#ffffff" fillOpacity="0.7">
          <ellipse cx="62" cy="30" rx="26" ry="11" />
          <ellipse cx="78" cy="26" rx="18" ry="10" />
          <ellipse cx="332" cy="34" rx="28" ry="11" />
          <ellipse cx="314" cy="30" rx="16" ry="9" />
        </g>
        {/* Hills & golden stepping trail */}
        <path
          d="M 0 92 Q 110 60 220 90 T 400 84 L 400 120 L 0 120 Z"
          fill="url(#advHillB)"
        />
        <path
          d="M 0 100 Q 130 74 260 102 T 400 94 L 400 120 L 0 120 Z"
          fill="url(#advHillA)"
        />
        <path
          d="M 38 112 Q 125 94 205 106 T 362 98"
          fill="none"
          stroke="#fef08a"
          strokeWidth="5"
          strokeDasharray="6 8"
          strokeLinecap="round"
        />
      </svg>

      {/* Floating sparkles (paused when reduced-motion is enabled) */}
      <motion.span
        className="pointer-events-none absolute left-5 top-2.5 text-lg text-amber-200 drop-shadow"
        animate={
          reducedMotion
            ? undefined
            : { y: [0, -5, 0], rotate: [0, 12, 0], opacity: [0.75, 1, 0.75] }
        }
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      >
        ✨
      </motion.span>
      <motion.span
        className="pointer-events-none absolute right-6 top-2.5 text-base text-yellow-200 drop-shadow"
        animate={
          reducedMotion
            ? undefined
            : { y: [0, -6, 0], scale: [0.92, 1.12, 0.92] }
        }
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
      >
        ⭐
      </motion.span>

      {/* Foreground Adventure Trio: Smiling Sun · Active Step Hero Badge · Sticker Trophy */}
      <div className="relative z-10 flex items-center justify-between gap-2 sm:px-2">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/25 backdrop-blur-sm sm:h-16 sm:w-16">
          <SunScene size={56} />
        </div>

        <motion.div
          className="flex flex-col items-center text-center"
          animate={reducedMotion ? undefined : { y: [0, -4, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl border-4 border-white bg-gradient-to-br from-amber-100 via-white to-violet-100 text-4xl shadow-xl sm:h-[72px] sm:w-[72px]">
            <span>{currentStep.emoji}</span>
          </div>
          <span className="mt-1.5 rounded-full bg-slate-900/55 px-2.5 py-0.5 text-[11px] font-black text-white backdrop-blur-sm">
            {completedCount === 0
              ? "Tap Anywhere to Start!"
              : `Step ${currentStep.stepNumber} Ready!`}
          </span>
        </motion.div>

        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white/25 backdrop-blur-sm sm:h-16 sm:w-16">
          <TrophyScene size={52} />
        </div>
      </div>
    </div>
    </MotionConfig>
  );
}

export default function DailyAdventureCard() {
  const router = useRouter();
  const { profile } = useAuth();
  const { activeChild } = useActiveChild();
  const { prefs } = useSensoryPrefs();
  const reducedMotion = prefs.reducedMotion;
  const isPro = isProUser(profile);
  const childId = activeChild?.id ?? null;

  const [ready, setReady] = useState(false);
  const [ageGroup, setAgeGroup] = useState<AdventureAgeGroup | null>(null);
  const [pickingAge, setPickingAge] = useState(false);
  const [state, setState] = useState<DailyAdventureState>(() =>
    loadDailyAdventureState(null),
  );
  const [streakCount, setStreakCount] = useState(0);

  useEffect(() => {
    const syncAll = () => {
      setAgeGroup(getSavedAdventureAge());
      setState(loadDailyAdventureState(childId));
      const cached = readCachedStreak(childId);
      const guest = readGuestProgress();
      setStreakCount(Math.max(cached.current, guest.streakCount ?? 0));
    };

    syncAll();
    setReady(true);

    const onAdventureChange = () => syncAll();
    const onStreakChange = (event: Event) => {
      const detail = (event as CustomEvent<StreakUpdatedDetail>).detail;
      if (detail && Number.isFinite(detail.current)) {
        setStreakCount(detail.current);
      } else {
        syncAll();
      }
    };

    window.addEventListener(DAILY_ADVENTURE_UPDATED_EVENT, onAdventureChange);
    window.addEventListener(STREAK_UPDATED_EVENT, onStreakChange);
    return () => {
      window.removeEventListener(
        DAILY_ADVENTURE_UPDATED_EVENT,
        onAdventureChange,
      );
      window.removeEventListener(STREAK_UPDATED_EVENT, onStreakChange);
    };
  }, [childId]);

  const effectiveAge: AdventureAgeGroup = ageGroup ?? "2-4";
  const ageMeta = getAgeGroupMeta(effectiveAge);
  const todayKey = state.dateKey || getTodayDateKey();

  const steps = useMemo(
    () =>
      buildDailyAdventureSteps(
        effectiveAge,
        todayKey,
        state.patternIndex,
        isPro,
      ),
    [effectiveAge, todayKey, state.patternIndex, isPro],
  );

  const nextStepNum = getNextPendingStepNumber(state.completedSteps);
  const completedCount = state.completedSteps.length;
  const currentStep =
    steps.find((s) => s.stepNumber === (nextStepNum ?? 6)) ?? steps[0];

  const canPlayMore = canStartAnotherPatternToday(
    isPro,
    state.completedPatternsToday,
  );
  const showRewardView =
    state.showingReward || (!canPlayMore && state.completedPatternsToday >= 1);
  const earnedSticker = state.lastEarnedStickerId
    ? getStickerById(state.lastEarnedStickerId)
    : null;

  const isWholeCardClickable = Boolean(ageGroup && !pickingAge && !showRewardView);

  const handleSelectAge = (selected: AdventureAgeGroup) => {
    triggerHaptic(25);
    saveAdventureAge(selected);
    setAgeGroup(selected);
    setPickingAge(false);
  };

  const handleStartNextStep = () => {
    if (!currentStep) return;
    triggerHaptic(30);
    router.push(buildAdventureStepHref(currentStep));
  };

  const handleCardKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!isWholeCardClickable) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleStartNextStep();
    }
  };

  const handleChangeAgeClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    triggerHaptic(20);
    setPickingAge(true);
  };

  const handleStartNewProPattern = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    triggerHaptic(30);
    const next = startNextAdventurePatternToday(childId);
    setState(next);
  };

  if (!ready) {
    return (
      <section className="flex h-full flex-col justify-between rounded-3xl border-4 border-white/90 bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-5 shadow-xl sm:p-6">
        <div className="h-64 animate-pulse rounded-2xl bg-indigo-100/60" />
      </section>
    );
  }

  // Required Age Selection on First Visit (or when parent taps "Change Age")
  if (!ageGroup || pickingAge) {
    return (
      <section
        aria-label="Choose Child Age for Today's Adventure"
        className="flex h-full flex-col justify-between rounded-3xl border-4 border-white/95 bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-5 shadow-2xl ring-2 ring-indigo-200/70 sm:p-6"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-indigo-100 shadow-inner">
                <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
                  <SunScene size={44} />
                </MotionConfig>
              </div>
              <div>
                <p className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-indigo-700">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden />
                  Today&apos;s Adventure · 6 Steps
                </p>
                <h2 className="mt-1 text-lg font-black text-slate-900 sm:text-xl">
                  Choose your child&apos;s age!
                </h2>
              </div>
            </div>
            {ageGroup && (
              <button
                type="button"
                onClick={() => setPickingAge(false)}
                className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>

          <p className="mt-2.5 text-sm font-medium text-slate-600">
            We&apos;ll build a fun 6-step mix of learning, rotating games &amp;
            a story ending with an instant Sticker reward.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {ADVENTURE_AGE_GROUPS.map((group) => {
            const isSelected = ageGroup === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => handleSelectAge(group.id)}
                className={`flex min-h-[104px] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-b-4 bg-gradient-to-br p-3 text-center shadow-md transition active:scale-95 hover:scale-[1.02] ${
                  group.accentClass
                } ${isSelected ? "ring-4 ring-indigo-400" : ""}`}
              >
                <span className="text-3xl" aria-hidden>
                  {group.emoji}
                </span>
                <span className="text-base font-black">{group.label}</span>
                <span className="text-xs font-bold opacity-80">
                  {group.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <motion.section
      aria-label={
        isWholeCardClickable
          ? `Today's Adventure — ${
              completedCount === 0
                ? "Play Step 1 of 6"
                : `Resume Step ${currentStep.stepNumber} of 6`
            }: ${currentStep.title}`
          : "Today's Adventure Daily Pattern"
      }
      role={isWholeCardClickable ? "button" : undefined}
      tabIndex={isWholeCardClickable ? 0 : undefined}
      onClick={isWholeCardClickable ? handleStartNextStep : undefined}
      onKeyDown={isWholeCardClickable ? handleCardKeyDown : undefined}
      whileHover={
        isWholeCardClickable && !reducedMotion
          ? { scale: 1.01, y: -2 }
          : undefined
      }
      whileTap={
        isWholeCardClickable && !reducedMotion ? { scale: 0.985 } : undefined
      }
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={`flex h-full flex-col justify-between overflow-hidden rounded-3xl border-4 border-white/95 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 p-5 text-white shadow-2xl ring-2 ring-indigo-300/70 sm:p-6 ${
        isWholeCardClickable
          ? "cursor-pointer select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
          : ""
      }`}
    >
      {/* Top Row: Title, Age Badge + Change Age Pill, Day Streak */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold tracking-wide backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden />
              Today&apos;s Adventure
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-xs font-bold backdrop-blur-sm">
              <span aria-hidden>{ageMeta.emoji}</span>
              {ageMeta.label}
            </span>
            <button
              type="button"
              onClick={handleChangeAgeClick}
              className="rounded-full border border-white/35 bg-white/15 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-white/30"
            >
              Change Age
            </button>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2.5 py-1 text-xs font-black text-amber-950 shadow">
            <Flame
              className="h-3.5 w-3.5 fill-orange-500 text-orange-600"
              aria-hidden
            />
            {streakCount} Day Streak
          </div>
        </div>

        {/* Rich Kid-Friendly Visual Hero Banner (active adventure view) */}
        {!showRewardView && (
          <AdventureHeroBanner
            currentStep={currentStep}
            completedCount={completedCount}
            reducedMotion={reducedMotion}
          />
        )}
      </div>

      {/* Post-Completion Sticker Reward View */}
      {showRewardView ? (
        <div
          className="mt-4 flex-1 rounded-2xl bg-white p-5 text-slate-900 shadow-inner"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-amber-200 bg-gradient-to-br from-amber-50 to-yellow-100 p-2 shadow-md">
              {earnedSticker ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={earnedSticker.imageUrl}
                  alt={earnedSticker.name}
                  className="h-full w-full object-contain drop-shadow"
                />
              ) : (
                <Gift className="h-12 w-12 text-amber-500" aria-hidden />
              )}
            </div>

            <div className="flex-1">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-800">
                <Check className="h-3.5 w-3.5" aria-hidden />
                6 / 6 Adventure Complete!
              </p>
              <h3 className="mt-1.5 text-xl font-black text-slate-900">
                {earnedSticker
                  ? `You unlocked ${earnedSticker.name}!`
                  : "You earned today's Sticker Reward!"}
              </h3>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                  <Star
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                    aria-hidden
                  />
                  +{ADVENTURE_COMPLETION_STARS} Stars
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-800">
                  <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden />
                  {streakCount} Day Streak
                </span>
                <Link
                  href="/stickers"
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs font-extrabold text-indigo-600 underline-offset-2 hover:underline"
                >
                  View Sticker Book →
                </Link>
              </div>
            </div>
          </div>

          {/* Single Separate Pro Check: Free = 1/day, Pro = Unlimited */}
          <div className="mt-4 border-t border-slate-100 pt-4">
            {canPlayMore ? (
              <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <p className="text-sm font-bold text-slate-700">
                  Ready for another fresh 6-step pattern with new rotating games?
                </p>
                <button
                  type="button"
                  onClick={handleStartNewProPattern}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 px-5 py-2.5 text-base font-black text-white shadow-lg transition hover:bg-indigo-700 active:translate-y-0.5 sm:w-auto"
                >
                  <RefreshCw className="h-5 w-5" aria-hidden />
                  Play More Today
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-amber-50 to-indigo-50 p-3.5 sm:flex-row">
                <p className="text-center text-sm font-bold text-slate-800 sm:text-left">
                  Want to play more patterns today? Unlock Pro for unlimited
                  daily adventures!
                </p>
                <Link
                  href="/upgrade"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-2xl border-b-4 border-amber-600 bg-amber-400 px-5 py-2.5 text-sm font-black text-amber-950 shadow-md transition hover:bg-amber-300 active:translate-y-0.5 sm:w-auto"
                >
                  <Crown className="h-4 w-4" aria-hidden />
                  Unlock Pro
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Active 6-Step Progress & Next Step CTA */
        <div className="mt-4 space-y-3.5">
          {/* Visual 6-Step Progress Dots (1/6 -> 6/6) */}
          <div className="flex items-center justify-between gap-2">
            <div
              className="flex flex-1 items-center gap-1.5"
              aria-label={`Progress: ${completedCount} of 6 steps completed`}
            >
              {steps.map((step) => {
                const isDone = state.completedSteps.includes(step.stepNumber);
                const isCurrent = step.stepNumber === currentStep.stepNumber;
                return (
                  <div
                    key={step.stepNumber}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <div
                      className={`flex h-9 w-full items-center justify-center rounded-xl text-sm font-black transition ${
                        isDone
                          ? "bg-emerald-400 text-emerald-950 shadow"
                          : isCurrent
                            ? "bg-amber-300 text-amber-950 ring-2 ring-white shadow-md"
                            : "bg-white/15 text-white/85"
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-4 w-4 stroke-[3]" aria-hidden />
                      ) : (
                        <span aria-hidden>{step.emoji}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="shrink-0 rounded-xl bg-white/15 px-2.5 py-1 text-center backdrop-blur-sm">
              <p className="text-sm font-black leading-tight">
                {completedCount}/6
              </p>
            </div>
          </div>

          {/* Current Step Summary + Bold Play CTA */}
          <div className="rounded-2xl bg-white/95 p-3.5 text-slate-900 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-2xl shadow-inner">
                <span aria-hidden>{currentStep.emoji}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                  Step {currentStep.stepNumber} of 6 · {currentStep.slotLabel}
                </p>
                <h3 className="truncate text-lg font-black text-slate-900">
                  {currentStep.title}
                </h3>
                <p className="truncate text-xs font-semibold text-slate-600">
                  {currentStep.subtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleStartNextStep();
              }}
              className="mt-3 inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-5 py-3 text-base font-black text-white shadow-lg transition hover:bg-emerald-600 active:translate-y-0.5 sm:text-lg"
            >
              <Play className="h-5 w-5 fill-white" aria-hidden />
              {completedCount === 0
                ? "Play Step 1/6"
                : `Resume Step ${currentStep.stepNumber}/6`}
            </button>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-indigo-100">
            <Gift className="h-4 w-4 shrink-0 text-amber-300" aria-hidden />
            Finish all 6 steps to unlock an instant Sticker +{" "}
            {ADVENTURE_COMPLETION_STARS} Stars!
          </p>
        </div>
      )}
    </motion.section>
  );
}
