"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Home, Trophy } from "lucide-react";
import AlphabetSelectorModal from "@/components/trolley/AlphabetSelectorModal";

const SupermarketRide = dynamic(
  () => import("@/components/trolley/SupermarketRide"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[70vh] items-center justify-center rounded-3xl bg-slate-900 text-lg font-extrabold text-white">
        Loading Supermarket Trolley… 🛒
      </div>
    ),
  },
);
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import {
  FREE_MAX_TROLLEY_LETTERS,
  getMaxSelectableLetters,
  isProMembership,
} from "@/utils/membership";
import {
  lockProDailyTrolleyLetters,
  markProDailyTrolleyLetterCompleted,
  PRO_DAILY_TROLLEY_LIMIT,
  readProDailyTrolleyState,
  TROLLEY_LETTERS,
  type ProDailyTrolleyState,
  type ShopperChoice,
} from "@/utils/trolleyCatalog";

export default function TrolleyGame() {
  const router = useRouter();
  const { profile } = useAuth();
  const { activeChild } = useActiveChild();
  const childId = activeChild?.id ?? "guest-local";

  const isPro = isProMembership(profile);
  const maxLetters = getMaxSelectableLetters(profile);

  const [proDaily, setProDaily] = useState<ProDailyTrolleyState>(() => ({
    date: "",
    lockedLetters: [],
    completedLetters: [],
  }));

  const [selectedLetters, setSelectedLetters] = useState<string[]>(() =>
    TROLLEY_LETTERS.slice(0, FREE_MAX_TROLLEY_LETTERS),
  );
  const [rideLetters, setRideLetters] = useState<string[]>([]);
  const [inRide, setInRide] = useState(false);
  const [shopper, setShopper] = useState<ShopperChoice>("girl");

  // Hydrate Pro daily 10-alphabet state (Free tier stays 100% untouched!)
  useEffect(() => {
    if (!isPro) {
      setSelectedLetters((prev) =>
        prev.length > maxLetters ? prev.slice(0, maxLetters) : prev,
      );
      return;
    }

    const cur = readProDailyTrolleyState(childId);
    setProDaily(cur);
    const completedSet = new Set(cur.completedLetters);
    const uncompletedLocked = cur.lockedLetters.filter(
      (l) => !completedSet.has(l),
    );
    if (uncompletedLocked.length > 0) {
      setSelectedLetters(uncompletedLocked);
    } else if (cur.lockedLetters.length < PRO_DAILY_TROLLEY_LIMIT) {
      const remaining = PRO_DAILY_TROLLEY_LIMIT - cur.lockedLetters.length;
      const defaults = TROLLEY_LETTERS.filter(
        (l) => !cur.lockedLetters.includes(l) && !completedSet.has(l),
      ).slice(0, Math.min(3, remaining));
      setSelectedLetters(defaults);
    } else {
      setSelectedLetters([]);
    }
  }, [childId, isPro, maxLetters]);

  const handleStartShopping = useCallback(() => {
    if (!isPro) {
      // Free account: untouched!
      setRideLetters(selectedLetters);
      setInRide(true);
      return;
    }

    // Pro account: lock picked letters into today's 10-alphabet allowance!
    const nextDaily = lockProDailyTrolleyLetters(selectedLetters, childId);
    setProDaily(nextDaily);
    const completedSet = new Set(nextDaily.completedLetters);
    const toShopNow = selectedLetters.filter((l) => !completedSet.has(l));
    if (toShopNow.length === 0) return;
    setRideLetters(toShopNow);
    setInRide(true);
  }, [childId, isPro, selectedLetters]);

  const handleProLetterCompleted = useCallback(
    (letter: string) => {
      if (!isPro) return;
      const updated = markProDailyTrolleyLetterCompleted(letter, childId);
      setProDaily(updated);
    },
    [childId, isPro],
  );

  const handleBackToSelector = useCallback(() => {
    if (isPro) {
      const cur = readProDailyTrolleyState(childId);
      setProDaily(cur);
      const completedSet = new Set(cur.completedLetters);
      const uncompletedLocked = cur.lockedLetters.filter(
        (l) => !completedSet.has(l),
      );
      setSelectedLetters(uncompletedLocked);
    }
    setInRide(false);
  }, [childId, isPro]);

  // Pro Daily 10-Alphabet Limit Reached Screen (when returning after finishing all 10 alphabets today!)
  if (
    !inRide &&
    isPro &&
    proDaily.completedLetters.length >= PRO_DAILY_TROLLEY_LIMIT
  ) {
    return (
      <section className="mx-auto my-6 max-w-2xl space-y-5 rounded-3xl border-4 border-white bg-white/95 p-6 text-center shadow-xl sm:p-8">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 text-amber-600">
          <Trophy className="h-11 w-11" aria-hidden />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
          Today&apos;s {PRO_DAILY_TROLLEY_LIMIT} Shopping Alphabets Complete! 🎉
        </h1>
        <p className="text-base font-semibold text-slate-600">
          Superstar shopper! You already picked and completed all{" "}
          <span className="font-black text-emerald-700">
            {PRO_DAILY_TROLLEY_LIMIT} alphabets
          </span>{" "}
          for today. Come back tomorrow to choose {PRO_DAILY_TROLLEY_LIMIT} new
          alphabets!
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {proDaily.completedLetters.map((letter) => (
            <span
              key={letter}
              className="inline-flex items-center gap-1 rounded-2xl border-2 border-emerald-300 bg-emerald-100 px-3.5 py-2 text-base font-black text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />
              {letter}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.push("/games")}
            className="rounded-3xl bg-indigo-500 px-6 py-3.5 text-base font-extrabold text-white shadow"
          >
            Back to Games
          </button>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-2 rounded-3xl bg-slate-100 px-6 py-3.5 text-base font-extrabold text-slate-700 shadow"
          >
            <Home className="h-5 w-5" aria-hidden />
            Home
          </button>
        </div>
      </section>
    );
  }

  if (!inRide) {
    return (
      <AlphabetSelectorModal
        selected={selectedLetters}
        maxLetters={maxLetters}
        isPro={isPro}
        proLockedLetters={proDaily.lockedLetters}
        proCompletedLetters={proDaily.completedLetters}
        onChangeSelected={setSelectedLetters}
        shopper={shopper}
        onChangeShopper={setShopper}
        onStartShopping={handleStartShopping}
      />
    );
  }

  return (
    <SupermarketRide
      letters={rideLetters.length > 0 ? rideLetters : selectedLetters}
      shopper={shopper}
      isPro={isPro}
      proLockedCount={proDaily.lockedLetters.length}
      proCompletedCount={proDaily.completedLetters.length}
      onLetterCompleted={handleProLetterCompleted}
      onChangeLetters={handleBackToSelector}
    />
  );
}
