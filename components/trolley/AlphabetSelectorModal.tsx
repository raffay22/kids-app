"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Home,
  Lock,
  RotateCcw,
  ShoppingCart,
  Sparkles,
  Volume2,
} from "lucide-react";
import MotionPressable from "@/components/MotionPressable";
import {
  getTargetWordsForLetter,
  PRO_DAILY_TROLLEY_LIMIT,
  TROLLEY_LETTERS,
  type ShopperChoice,
} from "@/utils/trolleyCatalog";
import { triggerHaptic } from "@/utils/haptics";
import { playBoop, playDing } from "@/utils/celebrate";
import { speakEnglish } from "@/utils/speech";

/**
 * Exact Boy & Girl Shopper Portrait Cards from Coin Shop (/games/coin-shop)
 * matching the sculpted 3D Boy & Girl pushing the trolley inside the supermarket!
 */
function ShopperPortraitImage({ shopper }: { shopper: ShopperChoice }) {
  if (shopper === "boy") {
    return (
      <svg
        viewBox="0 0 240 220"
        className="h-full w-full"
        role="img"
        aria-label="Boy Shopper illustration"
      >
        <defs>
          <radialGradient id="trolleyBoyBg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="100%" stopColor="#bae6fd" />
          </radialGradient>
        </defs>
        <rect width="240" height="220" rx="20" fill="url(#trolleyBoyBg)" />
        <ellipse cx="120" cy="202" rx="64" ry="10" fill="#93c5fd" opacity="0.55" />
        <rect x="98" y="148" width="16" height="44" rx="8" fill="#1e293b" />
        <rect x="126" y="148" width="16" height="44" rx="8" fill="#1e293b" />
        <ellipse cx="104" cy="194" rx="14" ry="8" fill="#ef4444" />
        <ellipse cx="136" cy="194" rx="14" ry="8" fill="#ef4444" />
        <rect x="90" y="196" width="28" height="4" rx="2" fill="#ffffff" />
        <rect x="122" y="196" width="28" height="4" rx="2" fill="#ffffff" />
        <rect x="88" y="96" width="64" height="58" rx="18" fill="#1d4ed8" />
        <rect x="106" y="96" width="28" height="58" fill="#38bdf8" />
        <polygon
          points="120,112 123,120 131,120 125,125 127,133 120,128 113,133 115,125 109,120 117,120"
          fill="#facc15"
        />
        <path
          d="M90 106 Q72 122 76 142"
          stroke="#1d4ed8"
          strokeWidth="15"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="76" cy="145" r="8" fill="#f1b896" />
        <path
          d="M150 106 Q172 88 176 68"
          stroke="#1d4ed8"
          strokeWidth="15"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="177" cy="65" r="8" fill="#f1b896" />
        <rect x="112" y="84" width="16" height="16" rx="6" fill="#e5a782" />
        <circle cx="88" cy="58" r="8" fill="#f1b896" />
        <circle cx="152" cy="58" r="8" fill="#f1b896" />
        <circle cx="120" cy="56" r="32" fill="#f1b896" />
        <ellipse cx="101" cy="63" rx="6" ry="3.5" fill="#fb7185" opacity="0.45" />
        <ellipse cx="139" cy="63" rx="6" ry="3.5" fill="#fb7185" opacity="0.45" />
        <circle cx="107" cy="54" r="6" fill="#ffffff" />
        <circle cx="133" cy="54" r="6" fill="#ffffff" />
        <circle cx="108" cy="54" r="4" fill="#3b2314" />
        <circle cx="134" cy="54" r="4" fill="#3b2314" />
        <circle cx="109.5" cy="52.5" r="1.5" fill="#ffffff" />
        <circle cx="135.5" cy="52.5" r="1.5" fill="#ffffff" />
        <path d="M100 44 Q107 41 113 44" stroke="#3b2314" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M127 44 Q133 41 140 44" stroke="#3b2314" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <circle cx="120" cy="60" r="2.5" fill="#d9956f" />
        <path
          d="M108 68 Q120 79 132 68"
          stroke="#be123c"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M88 48 Q92 20 120 20 Q148 20 152 48 Q138 35 120 37 Q102 35 88 48 Z"
          fill="#3b2314"
        />
        <path d="M90 36 Q120 14 150 36 Z" fill="#2563eb" />
        <path d="M115 28 Q145 24 162 34 Q142 38 115 34 Z" fill="#facc15" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 240 220"
      className="h-full w-full"
      role="img"
      aria-label="Girl Shopper illustration"
    >
      <defs>
        <radialGradient id="trolleyGirlBg" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#fce7f3" />
          <stop offset="100%" stopColor="#fbcfe8" />
        </radialGradient>
      </defs>
      <rect width="240" height="220" rx="20" fill="url(#trolleyGirlBg)" />
      <ellipse cx="120" cy="202" rx="64" ry="10" fill="#f9a8d4" opacity="0.55" />
      <path
        d="M84 52 Q72 95 78 134 Q120 144 162 134 Q168 95 156 52 Z"
        fill="#5c2c16"
      />
      <rect x="100" y="152" width="14" height="40" rx="7" fill="#7e22ce" />
      <rect x="126" y="152" width="14" height="40" rx="7" fill="#7e22ce" />
      <ellipse cx="105" cy="194" rx="13" ry="8" fill="#f43f5e" />
      <ellipse cx="135" cy="194" rx="13" ry="8" fill="#f43f5e" />
      <rect x="92" y="196" width="26" height="4" rx="2" fill="#ffffff" />
      <rect x="122" y="196" width="26" height="4" rx="2" fill="#ffffff" />
      <rect x="90" y="96" width="60" height="44" rx="16" fill="#ec4899" />
      <rect x="108" y="96" width="24" height="44" fill="#fdf2f8" />
      <polygon points="82,156 158,156 146,132 94,132" fill="#f472b6" />
      <line x1="86" y1="153" x2="154" y2="153" stroke="#fdf2f8" strokeWidth="3" />
      <path
        d="M92 106 Q74 122 78 140"
        stroke="#ec4899"
        strokeWidth="14"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="78" cy="143" r="7.5" fill="#f4bfa0" />
      <path
        d="M148 106 Q170 88 174 68"
        stroke="#ec4899"
        strokeWidth="14"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="175" cy="65" r="7.5" fill="#f4bfa0" />
      <rect x="112" y="84" width="16" height="15" rx="6" fill="#e6ab8a" />
      <circle cx="88" cy="58" r="7.5" fill="#f4bfa0" />
      <circle cx="152" cy="58" r="7.5" fill="#f4bfa0" />
      <circle cx="120" cy="56" r="31" fill="#f4bfa0" />
      <ellipse cx="101" cy="63" rx="6.5" ry="3.8" fill="#fb7185" opacity="0.5" />
      <ellipse cx="139" cy="63" rx="6.5" ry="3.8" fill="#fb7185" opacity="0.5" />
      <circle cx="107" cy="54" r="6.2" fill="#ffffff" />
      <circle cx="133" cy="54" r="6.2" fill="#ffffff" />
      <circle cx="108" cy="54" r="4.2" fill="#1d4ed8" />
      <circle cx="134" cy="54" r="4.2" fill="#1d4ed8" />
      <circle cx="108" cy="54" r="2.1" fill="#090d16" />
      <circle cx="134" cy="54" r="2.1" fill="#090d16" />
      <circle cx="109.5" cy="52.5" r="1.6" fill="#ffffff" />
      <circle cx="135.5" cy="52.5" r="1.6" fill="#ffffff" />
      <path d="M100 44 Q107 41 113 44" stroke="#5c2c16" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M127 44 Q133 41 140 44" stroke="#5c2c16" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <circle cx="120" cy="60" r="2.3" fill="#dc9e7c" />
      <path
        d="M108 68 Q120 79 132 68"
        stroke="#be123c"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M88 50 Q92 20 120 20 Q148 20 152 50 Q136 34 120 40 Q104 34 88 50 Z"
        fill="#5c2c16"
      />
      <path
        d="M91 42 Q120 18 149 42"
        stroke="#f43f5e"
        strokeWidth="5.5"
        strokeLinecap="round"
        fill="none"
      />
      <polygon points="144,30 156,24 154,36" fill="#f43f5e" />
      <polygon points="144,30 134,22 135,34" fill="#f43f5e" />
      <circle cx="144" cy="30" r="3.5" fill="#fb7185" />
    </svg>
  );
}

type AlphabetSelectorModalProps = {
  selected: string[];
  maxLetters: number;
  isPro: boolean;
  /** Pro only: letters already committed to today's 10-alphabet allowance */
  proLockedLetters?: string[];
  /** Pro only: letters already completed (5/5 groceries) today */
  proCompletedLetters?: string[];
  onChangeSelected: (letters: string[]) => void;
  shopper: ShopperChoice;
  onChangeShopper: (shopper: ShopperChoice) => void;
  onStartShopping: () => void;
};

const spring = { type: "spring" as const, stiffness: 420, damping: 24 };

export default function AlphabetSelectorModal({
  selected,
  maxLetters,
  isPro,
  proLockedLetters = [],
  proCompletedLetters = [],
  onChangeSelected,
  shopper,
  onChangeShopper,
  onStartShopping,
}: AlphabetSelectorModalProps) {
  const router = useRouter();
  const [capNotice, setCapNotice] = useState<string | null>(null);

  const lockedSet = new Set(isPro ? proLockedLetters : []);
  const completedSet = new Set(isPro ? proCompletedLetters : []);

  // Pro daily total = already locked today + newly selected letters not yet locked
  const totalUsedIfStarted = isPro
    ? new Set([...proLockedLetters, ...selected]).size
    : selected.length;
  const effectiveCap = isPro ? PRO_DAILY_TROLLEY_LIMIT : maxLetters;

  const toggleLetter = (letter: string) => {
    triggerHaptic(25);
    setCapNotice(null);

    // Pro only: enforce strict 10-alphabets-per-day lock (Free account stays 100% untouched!)
    if (isPro) {
      if (completedSet.has(letter)) {
        playBoop();
        const msg = `You already completed letter ${letter} today!`;
        setCapNotice(msg);
        speakEnglish(msg, { rate: 0.95, pitch: 1.05 });
        return;
      }
      if (lockedSet.has(letter) && selected.includes(letter)) {
        playBoop();
        const msg = `Letter ${letter} is locked in today's ${PRO_DAILY_TROLLEY_LIMIT} alphabets — tap Take Trolley to shop it!`;
        setCapNotice(msg);
        speakEnglish(msg, { rate: 0.95, pitch: 1.05 });
        return;
      }
    }

    if (selected.includes(letter)) {
      onChangeSelected(selected.filter((l) => l !== letter));
      return;
    }

    if (isPro) {
      const nextDailyTotal = new Set([...proLockedLetters, ...selected, letter]).size;
      if (nextDailyTotal > PRO_DAILY_TROLLEY_LIMIT) {
        playBoop();
        const msg =
          proLockedLetters.length >= PRO_DAILY_TROLLEY_LIMIT
            ? `You already picked all ${PRO_DAILY_TROLLEY_LIMIT} alphabets for today! Come back tomorrow for ${PRO_DAILY_TROLLEY_LIMIT} new alphabets!`
            : `You picked ${PRO_DAILY_TROLLEY_LIMIT} alphabets for today — tap an unlocked letter to swap!`;
        setCapNotice(msg);
        speakEnglish(msg, { rate: 0.95, pitch: 1.05 });
        return;
      }
    } else if (selected.length >= maxLetters) {
      playBoop();
      const msg = `You picked ${maxLetters} letters — tap one to swap!`;
      setCapNotice(msg);
      speakEnglish(msg, { rate: 0.95, pitch: 1.05 });
      return;
    }

    playDing();
    const previewWord = getTargetWordsForLetter(letter)[0] ?? letter;
    speakEnglish(`Letter ${letter}, like ${previewWord}!`, {
      rate: 0.95,
      pitch: 1.08,
    });
    onChangeSelected([...selected, letter]);
  };

  const quickFill = () => {
    triggerHaptic(30);
    if (!isPro) {
      playDing();
      const next = TROLLEY_LETTERS.slice(0, maxLetters);
      onChangeSelected(next);
      setCapNotice(null);
      speakEnglish(`Picked the first ${maxLetters} letters. Ready to shop!`, {
        rate: 0.95,
        pitch: 1.08,
      });
      return;
    }

    // Pro quick-fill: keep uncompleted locked letters + fill remaining daily slots up to 10 total for today!
    const uncompletedLocked = proLockedLetters.filter((l) => !completedSet.has(l));
    const slotsForNew = Math.max(0, PRO_DAILY_TROLLEY_LIMIT - proLockedLetters.length);
    const candidates = TROLLEY_LETTERS.filter(
      (l) => !lockedSet.has(l) && !completedSet.has(l),
    ).slice(0, slotsForNew);
    const next = [...uncompletedLocked, ...candidates];
    if (next.length === 0) {
      playBoop();
      setCapNotice(
        `All ${PRO_DAILY_TROLLEY_LIMIT} alphabets for today are already picked!`,
      );
      return;
    }
    playDing();
    onChangeSelected(next);
    setCapNotice(null);
    speakEnglish(`Picked ${next.length} shopping letters for today!`, {
      rate: 0.95,
      pitch: 1.08,
    });
  };

  const clearAll = () => {
    triggerHaptic(25);
    if (isPro) {
      // Keep any uncompleted letters already locked today so daily 10-letter lock cannot be bypassed
      const mustKeep = proLockedLetters.filter((l) => !completedSet.has(l));
      onChangeSelected(mustKeep);
    } else {
      onChangeSelected([]);
    }
    setCapNotice(null);
  };

  const canStart = selected.length > 0;

  return (
    <div className="min-h-[75vh] rounded-3xl bg-gradient-to-b from-indigo-50/60 via-purple-50/40 to-slate-50 p-3 sm:p-5">
      <motion.section
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={spring}
        className="mx-auto max-w-4xl space-y-5 rounded-3xl border-4 border-white/90 bg-white/85 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.12)] backdrop-blur-2xl sm:p-7"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
              <ShoppingCart className="h-3.5 w-3.5" aria-hidden />
              Supermarket Trolley · Step 1
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-800 sm:text-3xl">
              Pick Your Shopping Letters
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600 sm:text-base">
              Each letter is a shop aisle: 5 treats and groceries that start with
              that letter, plus 10 other items. Collect all 5 for +5 stars!
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide text-emerald-900 shadow-sm">
              <Sparkles className="h-4 w-4 text-emerald-600" aria-hidden />
              {isPro
                ? `${PRO_DAILY_TROLLEY_LIMIT} Letters Per Day`
                : `Up to ${maxLetters} letters`}
            </span>
            <span className="text-sm font-extrabold text-slate-700">
              {isPro
                ? `Today's Alphabets: ${totalUsedIfStarted} / ${effectiveCap}`
                : `Selected: ${selected.length} / ${maxLetters}`}
            </span>
          </div>
        </div>

        <div>
          <p className="text-sm font-extrabold text-slate-700">Who is shopping?</p>
          <div className="mt-2.5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(
              [
                {
                  id: "boy" as const,
                  label: "Boy Shopper",
                  detail: "3D Varsity Jacket, Cap & Sneakers",
                  borderActive: "border-emerald-500 ring-4 ring-emerald-300/60",
                  borderIdle: "border-sky-200 hover:border-sky-400",
                  bg: "from-sky-100/80 via-white to-blue-50",
                },
                {
                  id: "girl" as const,
                  label: "Girl Shopper",
                  detail: "3D Pink Cardigan, Flowing Hair & Headband",
                  borderActive: "border-emerald-500 ring-4 ring-emerald-300/60",
                  borderIdle: "border-pink-200 hover:border-pink-400",
                  bg: "from-pink-100/80 via-white to-rose-50",
                },
              ]
            ).map((choice) => {
              const active = shopper === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onChangeShopper(choice.id);
                    playDing();
                    speakEnglish(`${choice.label} is pushing the trolley.`, {
                      rate: 0.95,
                      pitch: 1.08,
                    });
                  }}
                  className={`rounded-3xl border-4 bg-gradient-to-b ${choice.bg} ${
                    active ? choice.borderActive : choice.borderIdle
                  } p-3.5 text-left shadow-md transition hover:scale-[1.01]`}
                >
                  <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-white/70">
                    <ShopperPortraitImage shopper={choice.id} />
                    {active && (
                      <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-xs font-black text-white shadow">
                        <Check className="h-3.5 w-3.5" aria-hidden />
                        Selected
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5">
                    <span className="block text-lg font-black text-slate-800">
                      {choice.label}
                    </span>
                    <span className="block text-xs font-semibold text-slate-500">
                      {choice.detail}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MotionPressable
            onClick={quickFill}
            ariaLabel={`Auto pick ${effectiveCap} letters`}
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 shadow-sm"
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            {isPro
              ? `Quick pick up to ${PRO_DAILY_TROLLEY_LIMIT}`
              : `Quick pick ${maxLetters} (${TROLLEY_LETTERS.slice(0, maxLetters).join(", ")})`}
          </MotionPressable>
          {selected.length > 0 && (
            <MotionPressable
              onClick={clearAll}
              ariaLabel="Clear selected letters"
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Clear
            </MotionPressable>
          )}
          <MotionPressable
            onClick={() =>
              speakEnglish(
                isPro
                  ? `Pick any ${PRO_DAILY_TROLLEY_LIMIT} letters for today's supermarket trolley ride!`
                  : `Pick up to ${maxLetters} letters for your supermarket trolley ride!`,
                { rate: 0.95, pitch: 1.08 },
              )
            }
            ariaLabel="Hear instructions"
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-sky-200 bg-white px-3.5 py-2 text-xs font-bold text-sky-800 shadow-sm"
          >
            <Volume2 className="h-3.5 w-3.5" aria-hidden />
            Hear instructions
          </MotionPressable>
        </div>

        {capNotice && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-sm font-bold text-amber-900"
          >
            {capNotice}
          </motion.p>
        )}

        <div
          role="group"
          aria-label="Alphabet letters A to Z"
          className="grid grid-cols-6 gap-2.5 sm:grid-cols-9 md:grid-cols-9"
        >
          {TROLLEY_LETTERS.map((letter) => {
            const isDoneToday = isPro && completedSet.has(letter);
            const isPicked = selected.includes(letter);
            const orderBadge = isPicked ? selected.indexOf(letter) + 1 : null;
            const atCap = isPro
              ? !isPicked &&
                !lockedSet.has(letter) &&
                totalUsedIfStarted >= PRO_DAILY_TROLLEY_LIMIT
              : !isPicked && selected.length >= maxLetters;

            return (
              <motion.button
                key={letter}
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.92, y: 4 }}
                transition={spring}
                onClick={() => toggleLetter(letter)}
                aria-pressed={isPicked}
                aria-label={`Letter ${letter}${isPicked ? ", selected" : ""}`}
                className={`relative flex h-14 flex-col items-center justify-center rounded-2xl border-4 font-extrabold shadow-[0_10px_25px_rgba(0,0,0,0.08)] transition ${
                  isDoneToday
                    ? "border-emerald-300 bg-emerald-100 text-emerald-700"
                    : isPicked
                      ? "border-emerald-400 bg-gradient-to-b from-emerald-400 to-teal-500 text-white"
                      : atCap
                        ? "border-white/80 bg-white/60 text-slate-400"
                        : "border-white bg-white/95 text-slate-800 hover:border-sky-200"
                }`}
              >
                <span className="text-xl leading-none sm:text-2xl">{letter}</span>
                {isDoneToday && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shadow">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                  </span>
                )}
                {!isDoneToday && orderBadge != null && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-300 text-[11px] font-black text-amber-950 shadow">
                    {orderBadge}
                  </span>
                )}
                {!isDoneToday && !isPicked && atCap && isPro && (
                  <Lock
                    className="absolute bottom-1 right-1 h-3 w-3 text-slate-400"
                    aria-hidden
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <MotionPressable
              onClick={() => router.push("/games")}
              ariaLabel="Back to Games"
              className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow"
            >
              Back to Games
            </MotionPressable>
            <MotionPressable
              onClick={() => router.push("/")}
              ariaLabel="Go to homepage"
              className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow"
            >
              <Home className="h-4 w-4" aria-hidden />
              Home
            </MotionPressable>
          </div>

          <MotionPressable
            onClick={() => {
              if (!canStart) {
                playBoop();
                speakEnglish("Pick at least one letter to start shopping!", {
                  rate: 0.95,
                  pitch: 1.05,
                });
                return;
              }
              playDing();
              onStartShopping();
            }}
            ariaLabel="Take trolley and start shopping"
            className={`inline-flex items-center justify-center gap-2 rounded-3xl border-b-8 px-7 py-4 text-lg font-extrabold text-white shadow-xl ${
              canStart
                ? "border-emerald-700 bg-gradient-to-b from-emerald-400 to-teal-500"
                : "border-slate-400 bg-slate-300"
            }`}
          >
            <Check className="h-5 w-5" aria-hidden />
            Take Trolley &amp; Start ({selected.length}{" "}
            {selected.length === 1 ? "Shelf" : "Shelves"})
          </MotionPressable>
        </div>
      </motion.section>
    </div>
  );
}
