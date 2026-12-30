"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart, Sparkles, Star, Trophy, Volume2 } from "lucide-react";
import GameCanvas from "@/components/games/shape-ninja/GameCanvas";
import {
  getBloomLevel,
  MAX_SHAPE_NINJA_LEVEL,
  readUnlockedLevel,
  writeUnlockedLevel,
  type BloomLevelConfig,
  type BloomSpawnItem,
  type ShapeNinjaPrompt,
} from "@/components/games/shape-ninja/levelsConfig";
import { playBloomWin } from "@/components/games/shape-ninja/audio";
import { speakBloomLine } from "@/components/games/shape-ninja/speech";
import {
  isInAdventureModeUrl,
  triggerAdventureStepComplete,
} from "@/utils/dailyAdventure";
import { burstConfetti, starShower } from "@/utils/celebrate";
import { speakEnglish, stopKidsSpeech } from "@/utils/speech";
import { triggerHaptic } from "@/utils/haptics";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import { handleGuestAward } from "@/utils/awardProgress";
import { logProgress } from "@/utils/logProgress";
import { createClient } from "@/utils/supabase/client";

const STARS_PER_NINJA_WIN = 2;

type Phase = "playing" | "won" | "lost";

export default function ShapeNinjaGame({
  initialLevelId = 1,
}: {
  initialLevelId?: number;
}) {
  const { user, refreshProfile } = useAuth();
  const { activeChild, refreshChildren } = useActiveChild();
  const [levelId, setLevelId] = useState(initialLevelId);
  const level = getBloomLevel(levelId) ?? getBloomLevel(1)!;
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [phase, setPhase] = useState<Phase>("playing");
  const [runKey, setRunKey] = useState(0);
  const [unlocked, setUnlocked] = useState(1);
  const [targetItem, setTargetItem] = useState<BloomSpawnItem | null>(null);
  const [prompt, setPrompt] = useState<ShapeNinjaPrompt | null>(null);
  const phaseRef = useRef<Phase>("playing");

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    setUnlocked(readUnlockedLevel());
    return () => stopKidsSpeech();
  }, []);

  const restart = useCallback((nextLevel?: BloomLevelConfig) => {
    stopKidsSpeech();
    setScore(0);
    setMisses(0);
    setTargetItem(null);
    setPrompt(null);
    phaseRef.current = "playing";
    setPhase("playing");
    if (nextLevel) setLevelId(nextLevel.id);
    setRunKey((k) => k + 1);
  }, []);

  const onScore = useCallback(() => {
    if (phaseRef.current !== "playing") return;
    triggerHaptic(25);
    setScore((s) => {
      const next = s + 1;
      if (next >= level.targetScore) {
        phaseRef.current = "won";
        setPhase("won");
        writeUnlockedLevel(Math.min(MAX_SHAPE_NINJA_LEVEL, level.id + 1));
        setUnlocked(readUnlockedLevel());
        playBloomWin();
        burstConfetti();
        starShower();
        const earnedStars = STARS_PER_NINJA_WIN;
        void import("@/utils/stickers").then(({ recordGameWinForSticker }) =>
          recordGameWinForSticker(activeChild?.id),
        );
        if (isInAdventureModeUrl()) {
          window.setTimeout(() => {
            triggerAdventureStepComplete();
          }, 1200);
        }
        if (
          !handleGuestAward({
            userId: user?.id,
            childId: activeChild?.id,
            deltaStars: earnedStars,
          }) &&
          user &&
          activeChild
        ) {
          void (async () => {
            try {
              const supabase = createClient();
              await supabase
                .from("children")
                .update({ stars: (activeChild.stars ?? 0) + earnedStars })
                .eq("id", activeChild.id);
              void logProgress({
                user_id: user.id,
                child_id: activeChild.id,
                feature_route: "/games/shape-ninja",
                attempt_type: "tap",
                target_word: `shape_ninja_level_${level.id}`,
                is_correct: true,
              });
              await refreshChildren();
              await refreshProfile();
            } catch {
              // offline
            }
          })();
        }
        speakEnglish(
          level.id >= MAX_SHAPE_NINJA_LEVEL
            ? "Champion Victory! All eight levels complete!"
            : "You win! Awesome slicing!",
          { rate: 0.95, pitch: 1.2 },
        );
      }
      return next;
    });
  }, [
    activeChild,
    level.id,
    level.targetScore,
    refreshChildren,
    refreshProfile,
    user,
  ]);

  const onMiss = useCallback(() => {
    if (phaseRef.current !== "playing") return;
    setMisses((m) => {
      const next = m + 1;
      if (next >= level.maxMisses) {
        phaseRef.current = "lost";
        setPhase("lost");
        speakEnglish("Try again! You can do it!", { rate: 0.95, pitch: 1.1 });
      }
      return next;
    });
  }, [level.maxMisses]);

  const livesLeft = Math.max(0, level.maxMisses - misses);
  const nextLevel = getBloomLevel(level.id + 1);
  const canGoNext = Boolean(nextLevel?.enabled) && unlocked >= level.id + 1;
  const activeSwatches =
    prompt?.swatches ??
    (targetItem ? [{ fill: targetItem.fill, glow: targetItem.glow }] : []);
  const activeSpeech =
    prompt?.speechText ?? (targetItem ? `Slice the ${targetItem.label}!` : "");

  if (!level.enabled) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-white/20 bg-slate-900/80 p-6 text-center text-white backdrop-blur-xl">
        <h1 className="text-2xl font-extrabold">Level {levelId} locked</h1>
        <p className="mt-2 text-sm text-indigo-100">
          Complete earlier levels to unlock this stage. Play Level 1 anytime!
        </p>
        <button
          type="button"
          onClick={() => restart(getBloomLevel(1))}
          className="mt-4 rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-extrabold text-slate-900"
        >
          Play Level 1
        </button>
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-3xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/games"
          className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-3 py-2 text-sm font-bold text-white backdrop-blur-md"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Games
        </Link>
        <div className="rounded-2xl border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold uppercase tracking-wide text-cyan-100 backdrop-blur-md">
          Group {level.group} · Level {level.id}/{MAX_SHAPE_NINJA_LEVEL}
        </div>
      </div>

      <section className="rounded-[1.75rem] border border-white/25 bg-white/10 p-3 shadow-xl backdrop-blur-xl sm:p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-200">
              Shape Ninja ⚔️
            </p>
            <h1 className="text-xl font-black text-white sm:text-2xl">
              {level.title}
            </h1>
            <p className="mt-0.5 text-sm font-medium text-indigo-100">
              {level.blurb}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1.5 rounded-2xl border border-white/30 bg-white/15 px-3 py-2 text-sm font-extrabold text-white backdrop-blur-md">
              <Star className="h-4 w-4 text-amber-300" aria-hidden />
              {score}/{level.targetScore}
            </div>
            <div className="flex items-center gap-1 rounded-2xl border border-white/30 bg-white/15 px-3 py-2 text-sm font-extrabold text-white backdrop-blur-md">
              {Array.from({ length: level.maxMisses }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 ${
                    i < livesLeft ? "fill-rose-400 text-rose-400" : "text-white/25"
                  }`}
                  aria-hidden
                />
              ))}
              <span className="sr-only">{livesLeft} lives left</span>
            </div>
          </div>
        </div>
      </section>

      {phase === "playing" && (prompt || targetItem) && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-cyan-300/50 bg-slate-900/80 px-4 py-3 shadow-lg backdrop-blur-md">
          <div className="flex items-center gap-3">
            {activeSwatches.length > 0 && (
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden>
                {activeSwatches.map((sw, idx) => (
                  <span
                    key={idx}
                    className="inline-block h-6 w-6 rounded-full border-2 border-white/80 shadow"
                    style={{
                      backgroundColor: sw.fill,
                      boxShadow: `0 0 12px ${sw.glow}`,
                    }}
                  />
                ))}
              </div>
            )}
            {level.id === 1 && targetItem ? (
              <p className="text-base font-black text-white sm:text-lg">
                Slice the{" "}
                <span style={{ color: targetItem.glow }}>
                  {targetItem.label}
                </span>
                !
              </p>
            ) : (
              <p className="text-base font-black text-white sm:text-lg">
                {prompt?.text ?? `Slice the ${targetItem?.label ?? "target"}!`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => speakBloomLine(activeSpeech)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-cyan-400 px-3 py-2 text-xs font-extrabold text-slate-950 shadow active:scale-95"
            aria-label={`Hear instruction: ${activeSpeech}`}
          >
            <Volume2 className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Hear</span>
          </button>
        </div>
      )}

      <div className="relative overflow-hidden rounded-[1.75rem] border border-white/20 shadow-[0_20px_60px_rgba(15,23,42,0.45)]">
        <GameCanvas
          key={runKey}
          level={level}
          running={phase === "playing"}
          onScore={onScore}
          onMiss={onMiss}
          onTargetChange={setTargetItem}
          onPromptChange={setPrompt}
        />

        {phase === "won" && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-3xl border border-white/30 bg-white/15 p-6 text-center text-white shadow-2xl backdrop-blur-xl">
              <Trophy className="mx-auto h-10 w-10 text-amber-300" aria-hidden />
              <h2 className="mt-2 text-2xl font-black">
                {level.id >= MAX_SHAPE_NINJA_LEVEL
                  ? "Champion Victory!"
                  : "Level Clear!"}
              </h2>
              <p className="mt-1 text-sm text-indigo-100">
                You sliced {level.targetScore} targets and earned +{STARS_PER_NINJA_WIN} stars!
              </p>
              <div className="mt-5 flex flex-col gap-2">
                {canGoNext ? (
                  <button
                    type="button"
                    onClick={() => restart(nextLevel!)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-extrabold text-slate-900"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden />
                    Next Level
                  </button>
                ) : (
                  <p className="rounded-2xl bg-indigo-500/30 px-3 py-2 text-xs font-semibold text-indigo-100">
                    All {MAX_SHAPE_NINJA_LEVEL} Levels Complete! Replay anytime!
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => restart(level)}
                  className="rounded-2xl border border-white/30 bg-white/10 px-4 py-3 text-sm font-bold"
                >
                  Play Again
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === "lost" && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-3xl border border-white/30 bg-white/15 p-6 text-center text-white shadow-2xl backdrop-blur-xl">
              <h2 className="text-2xl font-black">Try Again!</h2>
              <p className="mt-1 text-sm text-indigo-100">
                Almost there! Listen closely and slice the matching crystal shape.
              </p>
              <button
                type="button"
                onClick={() => restart(level)}
                className="mt-5 w-full rounded-2xl bg-rose-400 px-4 py-3 text-sm font-extrabold text-slate-900"
              >
                Restart Level {level.id}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-xs font-semibold text-indigo-200/90">
        Swipe or tap the matching crystal · Follow the voice cue · Score{" "}
        {level.targetScore} to win
      </p>
    </div>
  );
}
