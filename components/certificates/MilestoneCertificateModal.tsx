"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Award, Lock, Sparkles, X } from "lucide-react";
import { useActiveChild } from "@/hooks/useActiveChild";
import { useSensoryPrefs } from "@/hooks/useSensoryPrefs";
import ParentalGate from "@/components/ParentalGate";
import PrintableCertificate from "@/components/certificates/PrintableCertificate";
import { burstConfetti, playDing, starShower } from "@/utils/celebrate";
import { triggerHaptic } from "@/utils/haptics";
import { STREAK_UPDATED_EVENT, type StreakUpdatedDetail } from "@/utils/streaks";
import {
  MILESTONE_CERTIFICATE_EVENT,
  checkAndTriggerStarBankMilestone,
  checkAndTriggerStreakCertificate,
  type MilestoneCertificateUnlockedDetail,
} from "@/utils/certificateMilestones";

const EXCLUDED_PREFIXES = [
  "/calm",
  "/pecs",
  "/asd",
  "/login",
  "/signup",
  "/sign-up",
  "/onboarding",
  "/admin",
  "/splash-preview",
];

type ModalView = "celebration" | "certificate";

/**
 * Global Milestone Trigger Listener + Full-Screen Celebration Modal.
 * Watches:
 *  - 3-Day & 7-Day Learning Streaks (🔥)
 *  - 50 Stars in the Learning & Colouring Star Bank (⭐)
 *  - All Level 1 Starter Picture Reading Topics Completed (📖)
 *
 * Protected by the existing Math Parental Gate before revealing the
 * personalized printable Growva Junior Certificate.
 * Never renders on /calm, /pecs, /asd/*, or /admin*.
 */
export default function MilestoneCertificateModal() {
  const pathname = usePathname();
  const { activeChild } = useActiveChild();
  const { prefs } = useSensoryPrefs();
  const osReducedMotion = useReducedMotion();

  const reduceMotion = Boolean(prefs.reducedMotion || osReducedMotion);
  const isExcludedRoute = EXCLUDED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  const [queue, setQueue] = useState<MilestoneCertificateUnlockedDetail[]>([]);
  const [view, setView] = useState<ModalView>("celebration");
  const [gateOpen, setGateOpen] = useState(false);

  const current = queue[0] ?? null;

  // 1. Listen for unlocked milestone certificate events
  useEffect(() => {
    if (isExcludedRoute) return;

    const onUnlocked = (event: Event) => {
      const detail = (
        event as CustomEvent<MilestoneCertificateUnlockedDetail>
      ).detail;
      if (!detail?.milestone) return;

      setQueue((prev) =>
        prev.some(
          (item) =>
            item.milestone.id === detail.milestone.id &&
            item.childId === detail.childId,
        )
          ? prev
          : [...prev, detail],
      );

      triggerHaptic(40);
      playDing();
      if (!reduceMotion) {
        burstConfetti();
        starShower();
      }
    };

    window.addEventListener(MILESTONE_CERTIFICATE_EVENT, onUnlocked);
    return () => {
      window.removeEventListener(MILESTONE_CERTIFICATE_EVENT, onUnlocked);
    };
  }, [isExcludedRoute, reduceMotion]);

  // 2. Watch Star Bank (>= 50 stars from learning & colouring)
  useEffect(() => {
    if (isExcludedRoute || !activeChild) return;
    if ((activeChild.stars ?? 0) >= 50) {
      checkAndTriggerStarBankMilestone(activeChild.stars, {
        childId: activeChild.id,
        childName: activeChild.nickname,
      });
    }
  }, [activeChild, isExcludedRoute]);

  // 3. Watch Streak updates (3-Day or 7-Day streak)
  useEffect(() => {
    if (isExcludedRoute) return;

    const onStreakUpdated = (event: Event) => {
      const detail = (event as CustomEvent<StreakUpdatedDetail>).detail;
      if (!detail || !Number.isFinite(detail.current)) return;
      if (detail.current >= 3) {
        checkAndTriggerStreakCertificate(detail.current, {
          childId: detail.childId,
          childName: activeChild?.nickname,
        });
      }
    };

    window.addEventListener(STREAK_UPDATED_EVENT, onStreakUpdated);
    return () => {
      window.removeEventListener(STREAK_UPDATED_EVENT, onStreakUpdated);
    };
  }, [activeChild?.nickname, isExcludedRoute]);

  const handleClose = () => {
    setGateOpen(false);
    setView("celebration");
    setQueue((prev) => prev.slice(1));
  };

  if (isExcludedRoute) return null;

  return (
    <>
      <AnimatePresence>
        {current && (
          <motion.div
            key={current.milestone.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.15 : 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="milestone-cert-heading"
            className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/70 p-3 backdrop-blur-md sm:p-6"
          >
            <motion.div
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 20 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
              transition={
                reduceMotion
                  ? { duration: 0.15 }
                  : { type: "spring", stiffness: 320, damping: 24 }
              }
              className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[2rem] border-4 border-amber-300 bg-gradient-to-b from-amber-50 via-white to-indigo-50/70 p-5 shadow-2xl sm:p-8"
            >
              {/* Close button */}
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close celebration modal"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-500 shadow transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>

              {view === "celebration" ? (
                <div className="flex flex-col items-center text-center">
                  {/* Animated Gold Seal Medallion */}
                  <motion.div
                    animate={
                      reduceMotion
                        ? undefined
                        : { rotate: [-3, 3, -3], scale: [1, 1.05, 1] }
                    }
                    transition={{ repeat: Infinity, duration: 2.8 }}
                    className="mb-4 flex h-28 w-28 items-center justify-center rounded-full border-4 border-dashed border-amber-100 bg-gradient-to-br from-yellow-300 via-amber-500 to-orange-500 text-white shadow-xl"
                  >
                    <div className="flex flex-col items-center">
                      <span className="text-4xl leading-none" aria-hidden>
                        {current.milestone.emoji}
                      </span>
                      <Award className="mt-1 h-6 w-6 text-amber-50" aria-hidden />
                    </div>
                  </motion.div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden />
                    {current.milestone.shortTitle}
                  </span>

                  <h2
                    id="milestone-cert-heading"
                    className="mt-4 text-2xl font-extrabold leading-snug text-slate-900 sm:text-3xl"
                  >
                    🎉 SUPERSTAR MILESTONE REACHED!
                  </h2>

                  <p className="mt-2 max-w-lg text-base font-bold text-indigo-800 sm:text-lg">
                    You&apos;ve unlocked an official physical printable award!
                  </p>

                  <p className="mt-2 max-w-md text-sm font-medium text-slate-600">
                    {current.milestone.description} Ask a parent to solve a quick
                    math check to personalize and print{" "}
                    <span className="font-bold text-slate-800">
                      {current.childName || activeChild?.nickname || "your"}
                    </span>
                    &apos;s official Growva Junior Certificate at home!
                  </p>

                  <div className="mt-6 flex w-full max-w-md flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => setGateOpen(true)}
                      className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 px-6 py-4 text-base font-extrabold text-white shadow-xl transition hover:brightness-105 active:scale-[0.98]"
                    >
                      <Lock className="h-5 w-5" aria-hidden />
                      Unlock &amp; Print Certificate (For Parents)
                    </button>

                    <button
                      type="button"
                      onClick={handleClose}
                      className="w-full rounded-2xl border-2 border-slate-200 bg-white py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                    >
                      Keep Playing
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="mb-4 pr-10">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                      <Award className="h-3.5 w-3.5" aria-hidden />
                      Parent Studio Unlocked
                    </span>
                    <h2
                      id="milestone-cert-heading"
                      className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl"
                    >
                      Official Printable Certificate
                    </h2>
                  </div>

                  <PrintableCertificate
                    childName={
                      activeChild?.nickname || current.childName || "Superstar Learner"
                    }
                    milestone={current.milestone}
                    earnedAt={current.earnedAt}
                    onClose={handleClose}
                  />
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Existing Math Parental Gate (e.g., "7 + 2 = ?") */}
      <ParentalGate
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onSuccess={() => setView("certificate")}
        title="Parent Check — Printable Award"
      />
    </>
  );
}
