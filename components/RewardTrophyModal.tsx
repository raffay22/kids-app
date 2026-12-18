"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";

const DotLottieReact = dynamic(
  () => import("@lottiefiles/dotlottie-react").then((m) => m.DotLottieReact),
  { ssr: false },
);
import MotionPressable from "@/components/MotionPressable";
import Particles from "@/components/scenes/Particles";
import { TrophyScene } from "@/components/scenes/CoreScenes";
import { starShower } from "@/utils/celebrate";

/** Public vector confetti DotLottie (no local raster assets) */
const CONFETTI_LOTTIE =
  "https://lottie.host/4aeaab49-7329-4e92-a9f3-8c0c0b87f7a9/9mLs42Ez2H.lottie";

type RewardTrophyModalProps = {
  open: boolean;
  accuracy?: number;
  milestoneName?: string;
  milestoneDescription?: string;
  onClose: () => void;
};

export default function RewardTrophyModal({
  open,
  accuracy,
  milestoneName,
  milestoneDescription,
  onClose,
}: RewardTrophyModalProps) {
  useEffect(() => {
    if (open) starShower();
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] bg-slate-900/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-x-4 top-1/2 z-[81] mx-auto max-w-md -translate-y-1/2"
          >
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
              <DotLottieReact src={CONFETTI_LOTTIE} autoplay loop className="h-full w-full" />
            </div>

            <div className="kid-card relative border-amber-300 bg-gradient-to-b from-amber-50 via-white to-white p-7 text-center">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close trophy modal"
                className="absolute right-4 top-4 text-slate-500 hover:text-slate-800"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>

              <div className="relative mx-auto mb-4 flex h-36 w-36 items-center justify-center rounded-[2rem] border-4 border-white bg-gradient-to-br from-white to-amber-50 shadow-2xl">
                <Particles color="#fbbf24" />
                <TrophyScene size={110} />
              </div>

              <h2 className="text-2xl font-black text-slate-800 sm:text-3xl">
                {milestoneName
                  ? `🏆 UNLOCKED NEW TROPHY: ${milestoneName}!`
                  : "🏆 UNLOCKED NEW TROPHY!"}
              </h2>
              <p className="mt-2 text-base font-medium text-slate-600">
                {milestoneDescription ? (
                  <span className="font-bold text-amber-700">{milestoneDescription}</span>
                ) : accuracy != null ? (
                  <>
                    Amazing! You reached{" "}
                    <span className="font-bold text-amber-700">{accuracy}%</span> accuracy this
                    session!
                  </>
                ) : (
                  "Amazing milestone achieved!"
                )}
              </p>
              <p className="mt-1 text-sm font-semibold text-indigo-600">
                Trophy unlocked (+1 🏆) and saved to your profile.
              </p>

              <MotionPressable
                onClick={onClose}
                ariaLabel="Celebrate and continue"
                className="btn-3d-primary mt-6 flex w-full items-center justify-center gap-2 py-4 text-lg"
              >
                <Sparkles className="h-5 w-5" aria-hidden />
                Yay! Keep Going
              </MotionPressable>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
