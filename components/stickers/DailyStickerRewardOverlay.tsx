"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useSensoryPrefs } from "@/hooks/useSensoryPrefs";
import {
  STICKERS_UPDATED_EVENT,
  getStickerById,
  playStickerRewardChime,
  type StickerDef,
  type StickersUpdatedDetail,
} from "@/utils/stickers";
import { triggerHaptic } from "@/utils/haptics";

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

type FlightPhase = "pop" | "fly";

/**
 * Achievement-only Sticker Reward Overlay.
 * NEVER grants a free unearned sticker on page open — only celebrates when
 * awardSticker() is triggered by a real completed task!
 * Never renders on /calm or /pecs.
 */
export default function DailyStickerRewardOverlay() {
  const pathname = usePathname();
  const { prefs } = useSensoryPrefs();
  const osReducedMotion = useReducedMotion();

  const reduceMotion = Boolean(prefs.reducedMotion || osReducedMotion);
  const isExcludedRoute = EXCLUDED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  const [reward, setReward] = useState<StickerDef | null>(null);
  const [phase, setPhase] = useState<FlightPhase>("pop");
  const [flyDelta, setFlyDelta] = useState<{ x: number; y: number }>({
    x: 0,
    y: -260,
  });

  useEffect(() => {
    if (isExcludedRoute) return;

    const onStickerEarned = (event: Event) => {
      const detail = (event as CustomEvent<StickersUpdatedDetail>).detail;
      if (!detail?.stickerId) return;
      const def = getStickerById(detail.stickerId);
      if (!def) return;

      const targetEl = document.querySelector(
        '[data-sticker-book-target="true"]',
      );
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        setFlyDelta({
          x: rect.left + rect.width / 2 - window.innerWidth / 2,
          y: rect.top + rect.height / 2 - window.innerHeight / 2,
        });
      }

      setPhase("pop");
      setReward(def);
      triggerHaptic(30);
      playStickerRewardChime();
    };

    window.addEventListener(STICKERS_UPDATED_EVENT, onStickerEarned);
    return () => {
      window.removeEventListener(STICKERS_UPDATED_EVENT, onStickerEarned);
    };
  }, [isExcludedRoute]);

  useEffect(() => {
    if (!reward) return;

    if (reduceMotion) {
      const hideTimer = window.setTimeout(() => setReward(null), 2600);
      return () => window.clearTimeout(hideTimer);
    }

    const flyTimer = window.setTimeout(() => setPhase("fly"), 1450);
    const doneTimer = window.setTimeout(() => setReward(null), 2350);
    return () => {
      window.clearTimeout(flyTimer);
      window.clearTimeout(doneTimer);
    };
  }, [reward, reduceMotion]);

  if (isExcludedRoute) return null;

  return (
    <AnimatePresence>
      {reward && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            key={reward.id}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.35, y: 24 }
            }
            animate={
              reduceMotion
                ? { opacity: 1 }
                : phase === "pop"
                  ? { opacity: 1, scale: 1, x: 0, y: 0 }
                  : {
                      opacity: 0.15,
                      scale: 0.22,
                      x: flyDelta.x,
                      y: flyDelta.y,
                    }
            }
            exit={{ opacity: 0 }}
            transition={
              reduceMotion
                ? { duration: 0.25 }
                : phase === "pop"
                  ? { type: "spring", stiffness: 360, damping: 20 }
                  : { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
            }
            className="flex flex-col items-center gap-3 rounded-[2rem] border-4 border-white/95 bg-white/95 bg-gradient-to-br from-amber-50/95 via-fuchsia-50/90 to-sky-50/95 px-7 py-6 text-center shadow-2xl backdrop-blur-xl"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-600 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              New 3D Sticker Unlocked!
            </span>

            <div className="relative flex h-32 w-32 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={reward.imageUrl}
                alt={reward.name}
                className="h-full w-full object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.22)]"
              />
            </div>

            <div>
              <p className="text-xl font-extrabold text-slate-800">
                {reward.name}
              </p>
              <p className="text-xs font-bold text-slate-500">
                Flying to your Sticker Book!
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
