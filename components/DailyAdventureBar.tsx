"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Bell, BookOpen, Check, Gift, Home, Sparkles, Star, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import { isProUser } from "@/lib/membership";
import { markDailyReminderEnabled } from "@/lib/reminderFrequency";
import { handleGuestAward } from "@/utils/awardProgress";
import { burstConfetti, playDing, starShower } from "@/utils/celebrate";
import { triggerHaptic } from "@/utils/haptics";
import {
  enablePracticeReminders,
  getReminderPermission,
} from "@/utils/notifications";
import {
  awardRandomStickerForDailyAdventure,
  playStickerRewardChime,
  type StickerDef,
} from "@/utils/stickers";
import { recordDailyPractice } from "@/utils/streaks";
import { createClient } from "@/utils/supabase/client";
import {
  ADVENTURE_COMPLETION_STARS,
  ADVENTURE_STEP_COMPLETE_EVENT,
  ADVENTURE_STEP_PROGRESS_EVENT,
  buildAdventureStepHref,
  buildDailyAdventureSteps,
  finalizeAdventurePattern,
  getSavedAdventureAge,
  getTodayDateKey,
  loadDailyAdventureState,
  markAdventureStepComplete,
  markAdventureStreakRecordedToday,
  type AdventureStepProgressDetail,
} from "@/utils/dailyAdventure";

/**
 * Pattern-Mode step bar.
 * ONLY renders when launched from Today's Adventure (`?adventure=1`).
 * Direct visits from "Explore All Activities" never see this bar.
 */
export default function DailyAdventureBar() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, refreshProfile } = useAuth();
  const { activeChild, refreshChildren } = useActiveChild();
  const [finishing, setFinishing] = useState(false);
  const [liveProgress, setLiveProgress] =
    useState<AdventureStepProgressDetail | null>(null);
  const [claimedSticker, setClaimedSticker] = useState<StickerDef | null>(null);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [canPromptNotif, setCanPromptNotif] = useState(false);
  const [notifEnabledNow, setNotifEnabledNow] = useState(false);
  const finishingRef = useRef(false);

  const isAdventureMode = searchParams.get("adventure") === "1";
  const stepParam = Number(searchParams.get("step") ?? "0");
  const childId = activeChild?.id ?? null;
  const isPro = isProUser(profile);

  const ageGroup = getSavedAdventureAge() ?? "2-4";
  const state = loadDailyAdventureState(childId);
  const todayKey = state.dateKey || getTodayDateKey();

  const steps = useMemo(
    () =>
      buildDailyAdventureSteps(ageGroup, todayKey, state.patternIndex, isPro),
    [ageGroup, todayKey, state.patternIndex, isPro],
  );

  const activeStepNum =
    Number.isInteger(stepParam) && stepParam >= 1 && stepParam <= 6
      ? stepParam
      : 1;
  const currentStep =
    steps.find((s) => s.stepNumber === activeStepNum) ?? steps[0];
  const isFinalStep = activeStepNum === 6;

  const handleCompleteCurrentStep = useCallback(async () => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    triggerHaptic(30);

    if (!isFinalStep) {
      playDing();
      const latestBefore = loadDailyAdventureState(childId);
      markAdventureStepComplete(activeStepNum, childId);

      // Award Day Streak immediately on completing Step 1 (strictly once per local calendar day)
      if (activeStepNum === 1 && !latestBefore.streakRecordedToday) {
        markAdventureStreakRecordedToday(childId);
        const wasGuest = handleGuestAward({
          userId: user?.id,
          childId,
          deltaStars: 0,
          recordPractice: true,
        });
        if (!wasGuest && user && activeChild) {
          void recordDailyPractice(user.id, activeChild.id);
        }
      }

      const nextStep = steps.find((s) => s.stepNumber === activeStepNum + 1);
      finishingRef.current = false;
      if (nextStep) {
        router.push(buildAdventureStepHref(nextStep));
      } else {
        router.push("/");
      }
      return;
    }

    // Step 6 completion -> Immediate Sticker + Stars (streak already recorded on Step 1)
    setFinishing(true);
    try {
      const latestBeforeFinal = loadDailyAdventureState(childId);
      const shouldRecordStreak = !latestBeforeFinal.streakRecordedToday;
      if (shouldRecordStreak) {
        markAdventureStreakRecordedToday(childId);
      }

      const sticker = await awardRandomStickerForDailyAdventure(childId);
      playStickerRewardChime();
      burstConfetti();
      starShower();

      const wasGuest = handleGuestAward({
        userId: user?.id,
        childId,
        deltaStars: ADVENTURE_COMPLETION_STARS,
        recordPractice: shouldRecordStreak,
      });

      if (!wasGuest && user && activeChild) {
        if (shouldRecordStreak) {
          void recordDailyPractice(user.id, activeChild.id);
        }
        try {
          const supabase = createClient();
          const newStars = (activeChild.stars ?? 0) + ADVENTURE_COMPLETION_STARS;
          await supabase
            .from("children")
            .update({ stars: newStars })
            .eq("id", activeChild.id);
          await refreshChildren();
          await refreshProfile();
        } catch {
          // offline — syncs on next refresh
        }
      }

      finalizeAdventurePattern(sticker?.id ?? null, childId);
      // Automatically show the full celebratory Sticker Reveal modal before returning Home!
      setClaimedSticker(sticker);
      setCanPromptNotif(getReminderPermission() === "default");
      setNotifEnabledNow(false);
      setShowClaimModal(true);
    } finally {
      finishingRef.current = false;
      setFinishing(false);
    }
  }, [
    activeChild,
    activeStepNum,
    childId,
    isFinalStep,
    refreshChildren,
    refreshProfile,
    router,
    steps,
    user,
  ]);

  // Reset live progress badge whenever route or Adventure step changes
  useEffect(() => {
    setLiveProgress(null);
  }, [pathname, activeStepNum]);

  // Listen for live progress updates (strictly suppressed on /shorts per hidden-rules policy)
  useEffect(() => {
    if (!isAdventureMode) return;
    const onProgress = (event: Event) => {
      if (pathname.startsWith("/shorts")) return;
      const detail = (event as CustomEvent<AdventureStepProgressDetail>).detail;
      if (detail && detail.target > 0) {
        setLiveProgress(detail);
      }
    };
    window.addEventListener(ADVENTURE_STEP_PROGRESS_EVENT, onProgress);
    return () => {
      window.removeEventListener(ADVENTURE_STEP_PROGRESS_EVENT, onProgress);
    };
  }, [isAdventureMode, pathname]);

  // Silent fallback timers so kids never get stuck in open-ended steps:
  // - Trolley / Coin Shop: 3 minutes
  // - Coloring Board: 2 minutes
  useEffect(() => {
    if (!isAdventureMode) return;
    let durationMs: number | null = null;
    if (
      pathname.startsWith("/games/trolley") ||
      pathname.startsWith("/games/coin-shop")
    ) {
      durationMs = 3 * 60 * 1000;
    } else if (pathname.startsWith("/coloring")) {
      durationMs = 2 * 60 * 1000;
    }
    if (!durationMs) return;

    const timer = window.setTimeout(() => {
      void handleCompleteCurrentStep();
    }, durationMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [handleCompleteCurrentStep, isAdventureMode, pathname, activeStepNum]);

  // Listen for automatic step-completion events dispatched by activities (e.g., finishing a 5-card phonics round)
  useEffect(() => {
    if (!isAdventureMode) return;
    const onAutoComplete = () => {
      void handleCompleteCurrentStep();
    };
    window.addEventListener(ADVENTURE_STEP_COMPLETE_EVENT, onAutoComplete);
    return () => {
      window.removeEventListener(ADVENTURE_STEP_COMPLETE_EVENT, onAutoComplete);
    };
  }, [handleCompleteCurrentStep, isAdventureMode]);

  if (!isAdventureMode && !showClaimModal) {
    return null;
  }

  return (
    <>
      {isAdventureMode && (
        <div
          role="region"
          aria-label="Today's Adventure Progress"
          className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-3.5 py-2.5 text-white shadow-lg"
        >
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-xs font-black">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden />
          Step {activeStepNum}/6
        </span>

        <div className="hidden items-center gap-1 sm:flex" aria-hidden>
          {steps.map((s) => {
            const done =
              state.completedSteps.includes(s.stepNumber) ||
              s.stepNumber < activeStepNum;
            const current = s.stepNumber === activeStepNum;
            return (
              <span
                key={s.stepNumber}
                className={`h-2.5 w-2.5 rounded-full transition ${
                  done
                    ? "bg-emerald-300"
                    : current
                      ? "scale-125 bg-amber-300 ring-2 ring-white"
                      : "bg-white/30"
                }`}
              />
            );
          })}
        </div>

        <p className="text-xs font-extrabold sm:text-sm">
          <span className="mr-1" aria-hidden>
            {currentStep.emoji}
          </span>
          {currentStep.title}
        </p>

        {liveProgress && !pathname.startsWith("/shorts") && (
          <span className="rounded-full bg-amber-300/95 px-2.5 py-0.5 text-[11px] font-black text-amber-950 shadow-sm">
            {liveProgress.current}/{liveProgress.target} {liveProgress.unit}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={finishing}
          onClick={() => void handleCompleteCurrentStep()}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border-b-2 px-3.5 py-1.5 text-xs font-black shadow transition active:translate-y-0.5 disabled:opacity-60 sm:text-sm ${
            isFinalStep
              ? "border-amber-600 bg-amber-300 text-amber-950 hover:bg-amber-200"
              : "border-emerald-700 bg-emerald-400 text-emerald-950 hover:bg-emerald-300"
          }`}
        >
          {isFinalStep ? (
            <>
              <Gift className="h-4 w-4" aria-hidden />
              {finishing ? "Claiming…" : "Finish & Claim Sticker!"}
            </>
          ) : (
            <>
              <Check className="h-4 w-4 stroke-[3]" aria-hidden />
              Done! Next Step
              <ArrowRight className="h-4 w-4" aria-hidden />
            </>
          )}
        </button>

        <Link
          href="/"
          aria-label="Exit Today's Adventure"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
        >
          <X className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </div>
      )}

      {/* Automatic Celebratory Sticker Reveal Modal on completing all 6 steps */}
      {showClaimModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="New Sticker Unlocked"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-[2rem] border-4 border-amber-300 bg-gradient-to-b from-amber-50 via-white to-fuchsia-50 p-6 text-center shadow-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-600 px-4 py-1 text-xs font-black uppercase tracking-wider text-white shadow">
              <Sparkles className="h-4 w-4" aria-hidden />
              6 / 6 Adventure Complete!
            </span>

            <div className="mx-auto mt-4 flex h-36 w-36 items-center justify-center rounded-3xl border-4 border-amber-200 bg-white p-3 shadow-xl">
              {claimedSticker ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={claimedSticker.imageUrl}
                  alt={claimedSticker.name}
                  className="h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.22)]"
                />
              ) : (
                <Gift className="h-16 w-16 text-amber-500" aria-hidden />
              )}
            </div>

            <h2 className="mt-4 text-2xl font-black text-slate-900">
              {claimedSticker
                ? `You Unlocked ${claimedSticker.name}!`
                : "New Sticker Unlocked!"}
            </h2>
            <p className="mt-1 text-sm font-bold text-slate-600">
              Saved straight into your Sticker Book!
            </p>

            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-4 py-1.5 text-sm font-black text-amber-900">
              <Star
                className="h-4 w-4 fill-amber-400 text-amber-500"
                aria-hidden
              />
              +{ADVENTURE_COMPLETION_STARS} Stars Earned!
            </div>

            {canPromptNotif && (
              <div className="mt-4 rounded-2xl border-2 border-indigo-200 bg-indigo-50/90 p-3">
                {notifEnabledNow ? (
                  <p className="text-xs font-extrabold text-emerald-700">
                    🔔 Daily Sticker Notifications Enabled!
                  </p>
                ) : (
                  <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
                    <p className="text-xs font-extrabold text-indigo-900">
                      🔔 Get a daily reminder for tomorrow&apos;s Sticker?
                    </p>
                    <button
                      type="button"
                      onClick={async () => {
                        triggerHaptic(20);
                        const res = await enablePracticeReminders();
                        if (res === "granted") {
                          markDailyReminderEnabled();
                          setNotifEnabledNow(true);
                        } else {
                          setCanPromptNotif(false);
                        }
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-black text-white shadow transition hover:bg-indigo-700"
                    >
                      <Bell className="h-3.5 w-3.5" aria-hidden />
                      Turn On
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(25);
                  setShowClaimModal(false);
                  router.push("/stickers");
                }}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border-b-4 border-purple-700 bg-purple-600 px-4 py-2.5 text-sm font-black text-white shadow-lg transition hover:bg-purple-700 active:translate-y-0.5"
              >
                <BookOpen className="h-4 w-4" aria-hidden />
                Open Sticker Book
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(25);
                  setShowClaimModal(false);
                  router.push("/");
                }}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-4 py-2.5 text-sm font-black text-white shadow-lg transition hover:bg-emerald-600 active:translate-y-0.5"
              >
                <Home className="h-4 w-4" aria-hidden />
                Continue Home
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
